"""
Quest Service - Business logic for quests and medallions
"""

from typing import List, Optional, Dict
from sqlalchemy.orm import Session
from app.models.progress import QuestCompletion
from app.data.seed_data import QUESTS, MEDALLIONS


class QuestService:
    """Service for quest-related operations"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_all_quests(
        self, 
        tier: Optional[str] = None, 
        status: Optional[str] = None,
        user_id: Optional[int] = None
    ) -> List[Dict]:
        """Get all quests with optional filtering"""
        # Create deep copies to avoid modifying original data
        quests = [q.copy() for q in QUESTS]
        
        # Filter by tier
        if tier:
            quests = [q for q in quests if q["tier"] == tier]
        
        # Add status based on user progress from database
        if user_id:
            completions = self.db.query(QuestCompletion).filter(
                QuestCompletion.user_id == user_id
            ).all()
            completion_map = {c.quest_id: c for c in completions}
            
            # Get list of completed quest IDs
            completed_ids = [c.quest_id for c in completions if c.status == "completed"]
            
            for i, quest in enumerate(quests):
                quest_id = quest["quest_id"]
                
                if quest_id in completion_map:
                    # Use stored status
                    quest["status"] = completion_map[quest_id].status
                    quest["score"] = completion_map[quest_id].score
                    quest["xp_earned"] = completion_map[quest_id].xp_earned
                else:
                    # Determine if quest should be available based on prerequisites
                    quest["status"] = self._calculate_quest_status(quest, completed_ids, i)
        else:
            # No user - default status logic
            for i, quest in enumerate(quests):
                if i == 0:
                    quest["status"] = "available"
                else:
                    quest["status"] = "locked"
        
        # Filter by status
        if status:
            quests = [q for q in quests if q.get("status") == status]
        
        return quests
    
    def _calculate_quest_status(self, quest: Dict, completed_ids: List[str], quest_index: int) -> str:
        """Calculate quest status based on prerequisites and completions"""
        prerequisites = quest.get("prerequisites", [])
        
        # First quest is always available
        if quest_index == 0 or not prerequisites:
            return "available"
        
        # Check if all prerequisites are completed
        all_prereqs_completed = all(prereq in completed_ids for prereq in prerequisites)
        
        if all_prereqs_completed:
            return "available"
        
        # Also unlock if the previous quest in sequence is completed
        if quest_index > 0:
            prev_quest_id = QUESTS[quest_index - 1]["quest_id"]
            if prev_quest_id in completed_ids:
                return "available"
        
        return "locked"
    
    def get_quest_by_id(self, quest_id: str, user_id: Optional[int] = None) -> Optional[Dict]:
        """Get a specific quest by ID with user progress"""
        for quest in QUESTS:
            if quest["quest_id"] == quest_id:
                result = quest.copy()
                
                # Add user-specific status if user_id provided
                if user_id:
                    completion = self.db.query(QuestCompletion).filter(
                        QuestCompletion.user_id == user_id,
                        QuestCompletion.quest_id == quest_id
                    ).first()
                    
                    if completion:
                        result["status"] = completion.status
                        result["score"] = completion.score
                        result["xp_earned"] = completion.xp_earned
                    else:
                        result["status"] = "available"
                
                return result
        return None
    
    def get_all_medallions(self, user_id: Optional[int] = None) -> List[Dict]:
        """Get all medallions with progress based on completed quests"""
        medallions = []
        
        # Get completed quests for this user
        completed_quests = []
        if user_id:
            completions = self.db.query(QuestCompletion).filter(
                QuestCompletion.user_id == user_id,
                QuestCompletion.status == "completed"
            ).all()
            completed_quests = [c.quest_id for c in completions]
        
        for m in MEDALLIONS:
            medallion = m.copy()
            tier_quests = [q for q in QUESTS if q["tier"] == m["tier"]]
            medallion["quest_count"] = len(tier_quests)
            
            # Calculate actual progress
            tier_completed = len([q for q in tier_quests if q["quest_id"] in completed_quests])
            medallion["progress"] = round((tier_completed / len(tier_quests)) * 100) if tier_quests else 0
            
            # Unlock based on tier or if any quest in tier is completed
            if m["tier"] == "bronze":
                medallion["unlocked"] = True
            else:
                # Unlock if previous tier is 100% complete
                prev_tier = self._get_previous_tier(m["tier"])
                if prev_tier:
                    prev_tier_quests = [q for q in QUESTS if q["tier"] == prev_tier]
                    prev_completed = len([q for q in prev_tier_quests if q["quest_id"] in completed_quests])
                    medallion["unlocked"] = prev_completed == len(prev_tier_quests)
                else:
                    medallion["unlocked"] = False
            
            medallions.append(medallion)
        
        return medallions
    
    def _get_previous_tier(self, tier: str) -> Optional[str]:
        """Get the previous tier in progression"""
        tier_order = ["bronze", "silver", "gold", "platinum"]
        try:
            idx = tier_order.index(tier)
            return tier_order[idx - 1] if idx > 0 else None
        except ValueError:
            return None
    
    def get_quest_stats(self, user_id: Optional[int] = None) -> Dict:
        """Get quest statistics"""
        quests = self.get_all_quests(user_id=user_id)
        return {
            "total_quests": len(QUESTS),
            "available_quests": len([q for q in quests if q.get("status") == "available"]),
            "completed_quests": len([q for q in quests if q.get("status") == "completed"]),
            "in_progress_quests": len([q for q in quests if q.get("status") == "in_progress"]),
        }
    
    def get_user_completions(self, user_id: int) -> List[Dict]:
        """Get all quest completions for a user"""
        completions = self.db.query(QuestCompletion).filter(
            QuestCompletion.user_id == user_id
        ).all()
        
        return [{
            "quest_id": c.quest_id,
            "status": c.status,
            "score": c.score,
            "xp_earned": c.xp_earned,
            "completed_at": c.completed_at.isoformat() if c.completed_at else None,
            "attempts": c.attempts,
        } for c in completions]
    
    def start_quest(self, user_id: int, quest_id: str) -> Optional[QuestCompletion]:
        """Start a quest for a user"""
        # Check if already started
        existing = self.db.query(QuestCompletion).filter(
            QuestCompletion.user_id == user_id,
            QuestCompletion.quest_id == quest_id
        ).first()
        
        if existing:
            # If completed before, don't restart
            if existing.status == "completed":
                return existing
            # Update attempts
            existing.attempts += 1
            self.db.commit()
            return existing
        
        # Create new completion record
        completion = QuestCompletion(
            user_id=user_id,
            quest_id=quest_id,
            status="in_progress"
        )
        self.db.add(completion)
        self.db.commit()
        self.db.refresh(completion)
        
        return completion
    
    def complete_quest(
        self, 
        user_id: int, 
        quest_id: str, 
        score: int, 
        xp_earned: int
    ) -> Optional[QuestCompletion]:
        """Mark a quest as completed"""
        from datetime import datetime
        
        completion = self.db.query(QuestCompletion).filter(
            QuestCompletion.user_id == user_id,
            QuestCompletion.quest_id == quest_id
        ).first()
        
        if not completion:
            completion = QuestCompletion(
                user_id=user_id,
                quest_id=quest_id
            )
            self.db.add(completion)
        
        # Only update if not already completed or if new score is higher
        if completion.status != "completed" or score > (completion.score or 0):
            completion.status = "completed"
            completion.score = score
            completion.xp_earned = xp_earned
            completion.completed_at = datetime.utcnow()
        
        self.db.commit()
        self.db.refresh(completion)
        
        return completion
