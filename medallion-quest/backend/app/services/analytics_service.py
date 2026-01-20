"""
Analytics Service - Track and analyze user progress
"""

from typing import Dict, List, Optional
from datetime import datetime, date, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

from app.models.user import User
from app.models.progress import QuestCompletion
from app.models.daily_challenge import DailyChallengeCompletion
from app.models.streak import StreakRecord


class AnalyticsService:
    """Service for user analytics and progress tracking"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_user_analytics(self, user_id: int) -> Dict:
        """Get comprehensive analytics for a user"""
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            return {"error": "User not found"}
        
        # Get activity data
        activity_data = self._get_activity_summary(user_id)
        xp_history = self._get_xp_history(user_id, days=30)
        quest_stats = self._get_quest_stats(user_id)
        time_stats = self._get_time_stats(user_id)
        
        return {
            "user_id": user_id,
            "username": user.username,
            "overview": {
                "total_xp": user.total_xp,
                "level": user.level,
                "quests_completed": user.quests_completed,
                "current_streak": user.streak,
                "days_active": activity_data.get("days_active", 0),
            },
            "activity": activity_data,
            "xp_history": xp_history,
            "quest_stats": quest_stats,
            "time_stats": time_stats,
        }
    
    def _get_activity_summary(self, user_id: int) -> Dict:
        """Get activity summary statistics"""
        today = date.today()
        week_ago = today - timedelta(days=7)
        month_ago = today - timedelta(days=30)
        
        # Count active days this week
        week_active = self.db.query(StreakRecord).filter(
            StreakRecord.user_id == user_id,
            StreakRecord.date >= week_ago
        ).distinct(StreakRecord.date).count()
        
        # Count active days this month
        month_active = self.db.query(StreakRecord).filter(
            StreakRecord.user_id == user_id,
            StreakRecord.date >= month_ago
        ).distinct(StreakRecord.date).count()
        
        # Total active days
        total_active = self.db.query(StreakRecord).filter(
            StreakRecord.user_id == user_id
        ).distinct(StreakRecord.date).count()
        
        return {
            "days_active_this_week": week_active,
            "days_active_this_month": month_active, 
            "days_active": total_active,
            "weekly_activity_rate": round((week_active / 7) * 100, 1),
        }
    
    def _get_xp_history(self, user_id: int, days: int = 30) -> List[Dict]:
        """Get XP earned per day for the past N days"""
        today = date.today()
        start_date = today - timedelta(days=days - 1)
        
        # Get XP from streak records
        records = self.db.query(StreakRecord).filter(
            StreakRecord.user_id == user_id,
            StreakRecord.date >= start_date
        ).order_by(StreakRecord.date).all()
        
        record_map = {r.date: r.xp_earned for r in records}
        
        # Build history
        history = []
        current = start_date
        while current <= today:
            history.append({
                "date": current.isoformat(),
                "xp": record_map.get(current, 0),
            })
            current += timedelta(days=1)
        
        return history
    
    def _get_quest_stats(self, user_id: int) -> Dict:
        """Get quest completion statistics"""
        completions = self.db.query(QuestCompletion).filter(
            QuestCompletion.user_id == user_id,
            QuestCompletion.status == "completed"
        ).all()
        
        if not completions:
            return {
                "total_completed": 0,
                "average_score": 0,
                "by_tier": {},
            }
        
        # Calculate stats
        total = len(completions)
        avg_score = sum(c.score or 0 for c in completions) / total if total > 0 else 0
        
        # Group by tier (from quest_id naming)
        tier_counts = {"bronze": 0, "silver": 0, "gold": 0, "platinum": 0}
        for c in completions:
            quest_id = c.quest_id or ""
            if "bronze" in quest_id.lower():
                tier_counts["bronze"] += 1
            elif "silver" in quest_id.lower():
                tier_counts["silver"] += 1
            elif "gold" in quest_id.lower():
                tier_counts["gold"] += 1
            elif "platinum" in quest_id.lower():
                tier_counts["platinum"] += 1
        
        return {
            "total_completed": total,
            "average_score": round(avg_score, 1),
            "by_tier": tier_counts,
        }
    
    def _get_time_stats(self, user_id: int) -> Dict:
        """Get time-based statistics"""
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user or not user.created_at:
            return {}
        
        days_since_join = (datetime.now() - user.created_at.replace(tzinfo=None)).days + 1
        
        return {
            "days_since_join": days_since_join,
            "xp_per_day": round(user.total_xp / days_since_join, 1) if days_since_join > 0 else 0,
            "quests_per_week": round((user.quests_completed / days_since_join) * 7, 1) if days_since_join > 0 else 0,
        }
    
    def get_weekly_summary(self, user_id: int) -> Dict:
        """Get weekly activity summary"""
        today = date.today()
        week_start = today - timedelta(days=today.weekday())
        
        records = self.db.query(StreakRecord).filter(
            StreakRecord.user_id == user_id,
            StreakRecord.date >= week_start
        ).all()
        
        total_xp = sum(r.xp_earned for r in records)
        total_quests = sum(r.quests_completed for r in records)
        active_days = len(set(r.date for r in records))
        
        return {
            "week_start": week_start.isoformat(),
            "total_xp": total_xp,
            "quests_completed": total_quests,
            "active_days": active_days,
            "target_days": 7,
            "completion_rate": round((active_days / 7) * 100, 1),
        }
