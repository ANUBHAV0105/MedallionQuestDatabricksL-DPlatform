"""
Enhanced Streak Service - Calendar, Freeze, and Milestone tracking
"""

from typing import List, Dict, Optional
from datetime import datetime, date, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.models.streak import StreakRecord, StreakFreeze, StreakMilestone
from app.models.user import User


# Streak milestone rewards
STREAK_MILESTONES = [
    {"days": 3, "xp_reward": 100, "badge": "🔥", "name": "Warming Up"},
    {"days": 7, "xp_reward": 250, "badge": "🔥", "name": "Week Warrior"},
    {"days": 14, "xp_reward": 500, "badge": "🔥🔥", "name": "Two Week Champion"},
    {"days": 30, "xp_reward": 1000, "badge": "🔥🔥🔥", "name": "Monthly Master"},
    {"days": 60, "xp_reward": 2500, "badge": "⭐", "name": "Streak Legend"},
    {"days": 100, "xp_reward": 5000, "badge": "👑", "name": "Century Champion"},
]


class StreakService:
    """Service for enhanced streak operations"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def record_daily_activity(self, user_id: int, activity_type: str = "quest", xp_earned: int = 0) -> Dict:
        """Record activity for today, updating streak if needed"""
        today = date.today()
        
        # Check for existing record today
        existing = self.db.query(StreakRecord).filter(
            StreakRecord.user_id == user_id,
            StreakRecord.date == today
        ).first()
        
        if existing:
            # Update existing record
            existing.quests_completed += 1
            existing.xp_earned += xp_earned
            self.db.commit()
            return {"streak_updated": False, "record": self._record_to_dict(existing)}
        
        # Create new record for today
        record = StreakRecord(
            user_id=user_id,
            date=today,
            activity_type=activity_type,
            quests_completed=1,
            xp_earned=xp_earned,
        )
        self.db.add(record)
        
        # Update user streak
        user = self.db.query(User).filter(User.id == user_id).first()
        if user:
            yesterday = today - timedelta(days=1)
            had_activity_yesterday = self.db.query(StreakRecord).filter(
                StreakRecord.user_id == user_id,
                StreakRecord.date == yesterday
            ).first() is not None
            
            if had_activity_yesterday or user.streak == 0:
                user.streak += 1
            else:
                # Check for streak freeze
                freeze_used = self._try_use_freeze(user_id, yesterday)
                if freeze_used:
                    user.streak += 1
                else:
                    user.streak = 1  # Reset streak
            
            # Check for milestones
            self._check_milestones(user_id, user.streak)
        
        self.db.commit()
        return {"streak_updated": True, "new_streak": user.streak if user else 1}
    
    def get_streak_calendar(self, user_id: int, days: int = 30) -> List[Dict]:
        """Get activity calendar for the past N days"""
        today = date.today()
        start_date = today - timedelta(days=days - 1)
        
        # Get all records in range
        records = self.db.query(StreakRecord).filter(
            StreakRecord.user_id == user_id,
            StreakRecord.date >= start_date,
            StreakRecord.date <= today
        ).all()
        
        record_map = {r.date: r for r in records}
        
        # Build calendar
        calendar = []
        current = start_date
        while current <= today:
            record = record_map.get(current)
            calendar.append({
                "date": current.isoformat(),
                "active": record is not None,
                "quests_completed": record.quests_completed if record else 0,
                "xp_earned": record.xp_earned if record else 0,
                "is_today": current == today,
            })
            current += timedelta(days=1)
        
        return calendar
    
    def get_streak_stats(self, user_id: int) -> Dict:
        """Get comprehensive streak statistics"""
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            return {"error": "User not found"}
        
        # Get longest streak
        longest_streak = self._calculate_longest_streak(user_id)
        
        # Get available freezes
        available_freezes = self.db.query(StreakFreeze).filter(
            StreakFreeze.user_id == user_id,
            StreakFreeze.used == False
        ).count()
        
        # Get next milestone
        next_milestone = None
        for milestone in STREAK_MILESTONES:
            if milestone["days"] > user.streak:
                next_milestone = milestone
                break
        
        # Get claimed milestones
        claimed_milestones = self.db.query(StreakMilestone).filter(
            StreakMilestone.user_id == user_id,
            StreakMilestone.reward_claimed == True
        ).all()
        
        return {
            "current_streak": user.streak,
            "longest_streak": longest_streak,
            "available_freezes": available_freezes,
            "streak_multiplier": self._get_streak_multiplier(user.streak),
            "next_milestone": next_milestone,
            "milestones_reached": len(claimed_milestones),
            "total_milestones": len(STREAK_MILESTONES),
        }
    
    def _calculate_longest_streak(self, user_id: int) -> int:
        """Calculate user's longest streak from records"""
        records = self.db.query(StreakRecord).filter(
            StreakRecord.user_id == user_id
        ).order_by(StreakRecord.date).all()
        
        if not records:
            return 0
        
        longest = 1
        current = 1
        
        for i in range(1, len(records)):
            if records[i].date == records[i-1].date + timedelta(days=1):
                current += 1
                longest = max(longest, current)
            else:
                current = 1
        
        return longest
    
    def _get_streak_multiplier(self, streak: int) -> float:
        """Get XP multiplier based on streak"""
        if streak >= 30:
            return 2.0
        elif streak >= 14:
            return 1.75
        elif streak >= 7:
            return 1.5
        elif streak >= 3:
            return 1.25
        return 1.0
    
    def _try_use_freeze(self, user_id: int, freeze_date: date) -> bool:
        """Try to use a streak freeze for a missed day"""
        freeze = self.db.query(StreakFreeze).filter(
            StreakFreeze.user_id == user_id,
            StreakFreeze.used == False
        ).first()
        
        if freeze:
            freeze.used = True
            freeze.used_date = freeze_date
            return True
        
        return False
    
    def _check_milestones(self, user_id: int, current_streak: int) -> Optional[Dict]:
        """Check and award streak milestones"""
        for milestone in STREAK_MILESTONES:
            if current_streak >= milestone["days"]:
                # Check if already claimed
                existing = self.db.query(StreakMilestone).filter(
                    StreakMilestone.user_id == user_id,
                    StreakMilestone.days_reached == milestone["days"]
                ).first()
                
                if not existing:
                    # Award milestone
                    new_milestone = StreakMilestone(
                        user_id=user_id,
                        days_reached=milestone["days"],
                        reward_claimed=True,
                        xp_reward=milestone["xp_reward"],
                    )
                    self.db.add(new_milestone)
                    
                    # Award XP
                    user = self.db.query(User).filter(User.id == user_id).first()
                    if user:
                        user.total_xp += milestone["xp_reward"]
                        user.xp += milestone["xp_reward"]
                    
                    return milestone
        
        return None
    
    def add_streak_freeze(self, user_id: int, source: str = "reward") -> Dict:
        """Add a streak freeze to user's inventory"""
        freeze = StreakFreeze(
            user_id=user_id,
            source=source,
        )
        self.db.add(freeze)
        self.db.commit()
        
        return {"success": True, "message": "Streak freeze added"}
    
    def get_streak_freezes(self, user_id: int) -> List[Dict]:
        """Get user's available streak freezes"""
        freezes = self.db.query(StreakFreeze).filter(
            StreakFreeze.user_id == user_id,
            StreakFreeze.used == False
        ).all()
        
        return [{
            "id": f.id,
            "source": f.source,
            "acquired_at": f.acquired_at.isoformat() if f.acquired_at else None,
        } for f in freezes]
    
    def _record_to_dict(self, record: StreakRecord) -> Dict:
        return {
            "date": record.date.isoformat(),
            "quests_completed": record.quests_completed,
            "xp_earned": record.xp_earned,
        }
