"""
Daily Challenge Service - Business logic for daily challenges
"""

from typing import Optional, Dict, List
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
import random
import json

from app.models.daily_challenge import DailyChallenge, DailyChallengeCompletion
from app.data.seed_data import QUESTS


# Pre-defined daily challenge templates
DAILY_CHALLENGE_TYPES = [
    {
        "title": "Speed Coder Challenge",
        "description": "Complete a quest in under 5 minutes for bonus XP!",
        "challenge_type": "speed",
        "xp_reward": 600,
        "bonus_multiplier": 2,
    },
    {
        "title": "Perfect Score Challenge",
        "description": "Achieve a 100% validation score on your first try!",
        "challenge_type": "perfect",
        "xp_reward": 750,
        "bonus_multiplier": 3,
    },
    {
        "title": "Mystery Quest",
        "description": "A random quest from the archives. Extra XP awaits!",
        "challenge_type": "mystery",
        "xp_reward": 500,
        "bonus_multiplier": 2,
    },
    {
        "title": "Boss Battle Blitz",
        "description": "Face a boss-level challenge for massive rewards!",
        "challenge_type": "boss",
        "xp_reward": 1000,
        "bonus_multiplier": 3,
    },
    {
        "title": "Code Review Challenge",
        "description": "Find and fix the bugs in the provided code!",
        "challenge_type": "debug",
        "xp_reward": 550,
        "bonus_multiplier": 2,
    },
]


class DailyChallengeService:
    """Service for daily challenge operations"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_today_challenge(self) -> Optional[Dict]:
        """Get today's daily challenge, creating one if it doesn't exist"""
        today = datetime.utcnow().strftime("%Y-%m-%d")
        
        # Check if today's challenge exists
        challenge = self.db.query(DailyChallenge).filter(
            DailyChallenge.date == today
        ).first()
        
        if not challenge:
            # Generate a new daily challenge
            challenge = self._generate_daily_challenge(today)
        
        return self._challenge_to_dict(challenge)
    
    def _generate_daily_challenge(self, date: str) -> DailyChallenge:
        """Generate a new daily challenge for the given date"""
        # Pick a random challenge type
        challenge_type = random.choice(DAILY_CHALLENGE_TYPES)
        
        # Pick a random quest to base it on
        available_quests = [q for q in QUESTS if q["tier"] in ["bronze", "silver"]]
        selected_quest = random.choice(available_quests)
        
        # Create expiry time (end of day)
        expires_at = datetime.strptime(date, "%Y-%m-%d") + timedelta(days=1)
        
        # Adjust difficulty based on quest tier
        difficulty = "easy" if selected_quest["tier"] == "bronze" else "medium"
        if challenge_type["challenge_type"] == "boss":
            difficulty = "hard"
        
        challenge = DailyChallenge(
            date=date,
            title=challenge_type["title"],
            description=challenge_type["description"],
            challenge_type=challenge_type["challenge_type"],
            difficulty=difficulty,
            xp_reward=challenge_type["xp_reward"],
            bonus_multiplier=challenge_type["bonus_multiplier"],
            quest_id=selected_quest["quest_id"],
            custom_code_template=selected_quest.get("code_template"),
            custom_validation_patterns=json.dumps(selected_quest.get("validation_patterns", [])),
            expires_at=expires_at,
        )
        
        self.db.add(challenge)
        self.db.commit()
        self.db.refresh(challenge)
        
        return challenge
    
    def _challenge_to_dict(self, challenge: DailyChallenge) -> Dict:
        """Convert challenge model to dictionary"""
        # Get the linked quest details
        linked_quest = None
        for q in QUESTS:
            if q["quest_id"] == challenge.quest_id:
                linked_quest = q
                break
        
        return {
            "id": challenge.id,
            "date": challenge.date,
            "title": challenge.title,
            "description": challenge.description,
            "challenge_type": challenge.challenge_type,
            "difficulty": challenge.difficulty,
            "xp_reward": challenge.xp_reward,
            "bonus_multiplier": challenge.bonus_multiplier,
            "expires_at": challenge.expires_at.isoformat() if challenge.expires_at else None,
            "quest": {
                "id": linked_quest["quest_id"],
                "name": linked_quest["name"],
                "technical_skill": linked_quest["technical_skill"],
                "code_template": linked_quest.get("code_template"),
                "validation_hints": linked_quest.get("validation_hints", []),
                "tier": linked_quest["tier"],
            } if linked_quest else None,
        }
    
    def get_user_daily_status(self, user_id: int) -> Dict:
        """Get user's status for today's daily challenge"""
        today = datetime.utcnow().strftime("%Y-%m-%d")
        
        challenge = self.db.query(DailyChallenge).filter(
            DailyChallenge.date == today
        ).first()
        
        if not challenge:
            return {"completed": False, "available": False}
        
        completion = self.db.query(DailyChallengeCompletion).filter(
            DailyChallengeCompletion.user_id == user_id,
            DailyChallengeCompletion.challenge_id == challenge.id
        ).first()
        
        return {
            "completed": completion.completed if completion else False,
            "available": True,
            "score": completion.score if completion else 0,
            "xp_earned": completion.xp_earned if completion else 0,
            "time_taken_seconds": completion.time_taken_seconds if completion else 0,
        }
    
    def start_daily_challenge(self, user_id: int, challenge_id: int) -> Dict:
        """Start the daily challenge for a user"""
        # Check if already started
        existing = self.db.query(DailyChallengeCompletion).filter(
            DailyChallengeCompletion.user_id == user_id,
            DailyChallengeCompletion.challenge_id == challenge_id
        ).first()
        
        if existing:
            return {"already_started": True, "completion_id": existing.id}
        
        completion = DailyChallengeCompletion(
            user_id=user_id,
            challenge_id=challenge_id,
        )
        self.db.add(completion)
        self.db.commit()
        self.db.refresh(completion)
        
        return {"started": True, "completion_id": completion.id}
    
    def complete_daily_challenge(
        self, 
        user_id: int, 
        challenge_id: int, 
        score: int,
        time_taken_seconds: int = 0
    ) -> Dict:
        """Complete the daily challenge"""
        challenge = self.db.query(DailyChallenge).filter(
            DailyChallenge.id == challenge_id
        ).first()
        
        if not challenge:
            return {"error": "Challenge not found"}
        
        completion = self.db.query(DailyChallengeCompletion).filter(
            DailyChallengeCompletion.user_id == user_id,
            DailyChallengeCompletion.challenge_id == challenge_id
        ).first()
        
        if not completion:
            completion = DailyChallengeCompletion(
                user_id=user_id,
                challenge_id=challenge_id,
            )
            self.db.add(completion)
        
        # Calculate XP with bonus multiplier
        base_xp = int(challenge.xp_reward * (score / 100))
        bonus_xp = base_xp * (challenge.bonus_multiplier - 1) if score >= 80 else 0
        total_xp = base_xp + bonus_xp
        
        completion.completed = True
        completion.score = score
        completion.xp_earned = total_xp
        completion.time_taken_seconds = time_taken_seconds
        completion.completed_at = datetime.utcnow()
        
        self.db.commit()
        self.db.refresh(completion)
        
        return {
            "success": True,
            "score": score,
            "base_xp": base_xp,
            "bonus_xp": bonus_xp,
            "total_xp": total_xp,
            "bonus_multiplier": challenge.bonus_multiplier,
        }
    
    def get_challenge_history(self, user_id: int, limit: int = 7) -> List[Dict]:
        """Get user's recent daily challenge history"""
        completions = self.db.query(DailyChallengeCompletion).filter(
            DailyChallengeCompletion.user_id == user_id,
            DailyChallengeCompletion.completed == True
        ).order_by(DailyChallengeCompletion.completed_at.desc()).limit(limit).all()
        
        history = []
        for c in completions:
            challenge = self.db.query(DailyChallenge).filter(
                DailyChallenge.id == c.challenge_id
            ).first()
            
            if challenge:
                history.append({
                    "date": challenge.date,
                    "title": challenge.title,
                    "score": c.score,
                    "xp_earned": c.xp_earned,
                    "completed_at": c.completed_at.isoformat() if c.completed_at else None,
                })
        
        return history
