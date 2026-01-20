"""
Achievement Service - Business logic for achievements
"""

from typing import List, Dict, Optional
from datetime import datetime
from sqlalchemy.orm import Session

from app.models.achievement import Achievement, UserAchievement
from app.models.user import User


# Predefined achievements
ACHIEVEMENTS = [
    # Quest-based achievements
    {
        "achievement_id": "first_quest",
        "name": "First Steps",
        "description": "Complete your first quest",
        "icon": "🚀",
        "category": "quest",
        "requirement_type": "quests_completed",
        "requirement_value": 1,
        "xp_reward": 100,
        "rarity": "common",
        "color": "green",
    },
    {
        "achievement_id": "quest_apprentice",
        "name": "Quest Apprentice",
        "description": "Complete 5 quests",
        "icon": "📜",
        "category": "quest",
        "requirement_type": "quests_completed",
        "requirement_value": 5,
        "xp_reward": 250,
        "rarity": "common",
        "color": "blue",
    },
    {
        "achievement_id": "quest_master",
        "name": "Quest Master",
        "description": "Complete 20 quests",
        "icon": "🗡️",
        "category": "quest",
        "requirement_type": "quests_completed",
        "requirement_value": 20,
        "xp_reward": 1000,
        "rarity": "rare",
        "color": "purple",
    },
    {
        "achievement_id": "quest_legend",
        "name": "Quest Legend",
        "description": "Complete all 50 quests",
        "icon": "👑",
        "category": "quest",
        "requirement_type": "quests_completed",
        "requirement_value": 50,
        "xp_reward": 5000,
        "rarity": "legendary",
        "color": "gold",
    },
    
    # XP-based achievements  
    {
        "achievement_id": "xp_collector",
        "name": "XP Collector",
        "description": "Earn 1,000 total XP",
        "icon": "⚡",
        "category": "xp",
        "requirement_type": "total_xp",
        "requirement_value": 1000,
        "xp_reward": 100,
        "rarity": "common",
        "color": "yellow",
    },
    {
        "achievement_id": "xp_hunter",
        "name": "XP Hunter",
        "description": "Earn 10,000 total XP",
        "icon": "💎",
        "category": "xp",
        "requirement_type": "total_xp",
        "requirement_value": 10000,
        "xp_reward": 500,
        "rarity": "rare",
        "color": "cyan",
    },
    {
        "achievement_id": "xp_legend",
        "name": "XP Legend",
        "description": "Earn 50,000 total XP",
        "icon": "🌟",
        "category": "xp",
        "requirement_type": "total_xp",
        "requirement_value": 50000,
        "xp_reward": 2000,
        "rarity": "epic",
        "color": "purple",
    },
    
    # Streak achievements
    {
        "achievement_id": "streak_starter",
        "name": "Streak Starter",
        "description": "Maintain a 3-day streak",
        "icon": "🔥",
        "category": "streak",
        "requirement_type": "streak_days",
        "requirement_value": 3,
        "xp_reward": 150,
        "rarity": "common",
        "color": "orange",
    },
    {
        "achievement_id": "week_warrior",
        "name": "Week Warrior",
        "description": "Maintain a 7-day streak",
        "icon": "🎯",
        "category": "streak",
        "requirement_type": "streak_days",
        "requirement_value": 7,
        "xp_reward": 350,
        "rarity": "rare",
        "color": "red",
    },
    {
        "achievement_id": "month_master",
        "name": "Month Master",
        "description": "Maintain a 30-day streak",
        "icon": "🏆",
        "category": "streak",
        "requirement_type": "streak_days",
        "requirement_value": 30,
        "xp_reward": 1500,
        "rarity": "epic",
        "color": "gold",
    },
    
    # Tier achievements
    {
        "achievement_id": "bronze_complete",
        "name": "Bronze Champion",
        "description": "Complete all Bronze tier quests",
        "icon": "🥉",
        "category": "medallion",
        "requirement_type": "bronze_complete",
        "requirement_value": 1,
        "xp_reward": 500,
        "rarity": "rare",
        "color": "orange",
    },
    {
        "achievement_id": "silver_complete",
        "name": "Silver Sentinel",
        "description": "Complete all Silver tier quests",
        "icon": "🥈",
        "category": "medallion",
        "requirement_type": "silver_complete",
        "requirement_value": 1,
        "xp_reward": 1000,
        "rarity": "epic",
        "color": "gray",
    },
    {
        "achievement_id": "gold_complete",
        "name": "Gold Guardian",
        "description": "Complete all Gold tier quests",
        "icon": "🥇",
        "category": "medallion",
        "requirement_type": "gold_complete",
        "requirement_value": 1,
        "xp_reward": 2000,
        "rarity": "epic",
        "color": "yellow",
    },
    {
        "achievement_id": "platinum_complete",
        "name": "Platinum Legend",
        "description": "Complete all Platinum tier quests",
        "icon": "💠",
        "category": "medallion",
        "requirement_type": "platinum_complete",
        "requirement_value": 1,
        "xp_reward": 5000,
        "rarity": "legendary",
        "color": "purple",
    },
    
    # Special achievements
    {
        "achievement_id": "perfect_score",
        "name": "Perfectionist",
        "description": "Get a 100% score on any quest",
        "icon": "💯",
        "category": "special",
        "requirement_type": "perfect_score",
        "requirement_value": 1,
        "xp_reward": 200,
        "rarity": "common",
        "color": "green",
    },
    {
        "achievement_id": "daily_master",
        "name": "Daily Master",
        "description": "Complete 7 daily challenges",
        "icon": "📅",
        "category": "daily",
        "requirement_type": "daily_challenges",
        "requirement_value": 7,
        "xp_reward": 500,
        "rarity": "rare",
        "color": "blue",
    },
]


class AchievementService:
    """Service for achievement operations"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def seed_achievements(self) -> None:
        """Seed the database with all achievements"""
        for ach_data in ACHIEVEMENTS:
            existing = self.db.query(Achievement).filter(
                Achievement.achievement_id == ach_data["achievement_id"]
            ).first()
            
            if not existing:
                achievement = Achievement(**ach_data)
                self.db.add(achievement)
        
        self.db.commit()
    
    def get_all_achievements(self) -> List[Dict]:
        """Get all available achievements"""
        achievements = self.db.query(Achievement).all()
        
        # If no achievements in DB, return predefined ones
        if not achievements:
            return ACHIEVEMENTS
        
        return [{
            "id": a.id,
            "achievement_id": a.achievement_id,
            "name": a.name,
            "description": a.description,
            "icon": a.icon,
            "category": a.category,
            "requirement_type": a.requirement_type,
            "requirement_value": a.requirement_value,
            "xp_reward": a.xp_reward,
            "rarity": a.rarity,
            "color": a.color,
            "hidden": a.hidden,
        } for a in achievements]
    
    def get_user_achievements(self, user_id: int) -> Dict:
        """Get user's achievements with progress"""
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            return {"unlocked": [], "progress": []}
        
        # Get all achievements
        all_achievements = self.get_all_achievements()
        
        # Get user's unlocked achievements
        user_achievements = self.db.query(UserAchievement).filter(
            UserAchievement.user_id == user_id
        ).all()
        unlocked_ids = [ua.achievement_id for ua in user_achievements]
        
        unlocked = []
        in_progress = []
        
        for ach in all_achievements:
            progress = self._calculate_progress(user, ach)
            
            if ach["achievement_id"] in unlocked_ids:
                unlocked.append({
                    **ach,
                    "unlocked": True,
                    "progress": 100,
                    "unlocked_at": next(
                        (ua.unlocked_at.isoformat() for ua in user_achievements 
                         if ua.achievement_id == ach["achievement_id"]),
                        None
                    ),
                })
            else:
                in_progress.append({
                    **ach,
                    "unlocked": False,
                    "progress": progress,
                })
        
        return {
            "unlocked": unlocked,
            "in_progress": in_progress,
            "total_unlocked": len(unlocked),
            "total_available": len(all_achievements),
        }
    
    def _calculate_progress(self, user: User, achievement: Dict) -> int:
        """Calculate progress toward an achievement"""
        req_type = achievement["requirement_type"]
        req_value = achievement["requirement_value"]
        
        current_value = 0
        
        if req_type == "quests_completed":
            current_value = user.quests_completed
        elif req_type == "total_xp":
            current_value = user.total_xp
        elif req_type == "streak_days":
            current_value = user.streak
        elif req_type == "level":
            current_value = user.level
        
        if req_value == 0:
            return 100
        
        progress = int((current_value / req_value) * 100)
        return min(progress, 100)
    
    def check_and_unlock_achievements(self, user_id: int) -> List[Dict]:
        """Check if user has unlocked any new achievements"""
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            return []
        
        newly_unlocked = []
        all_achievements = self.get_all_achievements()
        
        for ach in all_achievements:
            # Skip if already unlocked
            existing = self.db.query(UserAchievement).filter(
                UserAchievement.user_id == user_id,
                UserAchievement.achievement_id == ach["achievement_id"]
            ).first()
            
            if existing:
                continue
            
            # Check if requirement is met
            if self._check_requirement(user, ach):
                # Unlock the achievement
                user_achievement = UserAchievement(
                    user_id=user_id,
                    achievement_id=ach["achievement_id"],
                    progress=100,
                )
                self.db.add(user_achievement)
                
                # Award XP if any
                if ach.get("xp_reward", 0) > 0:
                    user.total_xp += ach["xp_reward"]
                    user.xp += ach["xp_reward"]
                
                newly_unlocked.append(ach)
        
        if newly_unlocked:
            self.db.commit()
        
        return newly_unlocked
    
    def _check_requirement(self, user: User, achievement: Dict) -> bool:
        """Check if user meets achievement requirement"""
        req_type = achievement["requirement_type"]
        req_value = achievement["requirement_value"]
        
        if req_type == "quests_completed":
            return user.quests_completed >= req_value
        elif req_type == "total_xp":
            return user.total_xp >= req_value
        elif req_type == "streak_days":
            return user.streak >= req_value
        elif req_type == "level":
            return user.level >= req_value
        elif req_type == "perfect_score":
            # This would need additional tracking
            return False
        
        return False
    
    def unlock_achievement(self, user_id: int, achievement_id: str) -> Optional[Dict]:
        """Manually unlock an achievement for a user"""
        # Check if already unlocked
        existing = self.db.query(UserAchievement).filter(
            UserAchievement.user_id == user_id,
            UserAchievement.achievement_id == achievement_id
        ).first()
        
        if existing:
            return None
        
        # Find the achievement
        achievement = next(
            (a for a in ACHIEVEMENTS if a["achievement_id"] == achievement_id),
            None
        )
        
        if not achievement:
            return None
        
        # Unlock
        user_achievement = UserAchievement(
            user_id=user_id,
            achievement_id=achievement_id,
            progress=100,
        )
        self.db.add(user_achievement)
        
        # Award XP
        user = self.db.query(User).filter(User.id == user_id).first()
        if user and achievement.get("xp_reward", 0) > 0:
            user.total_xp += achievement["xp_reward"]
            user.xp += achievement["xp_reward"]
        
        self.db.commit()
        
        return achievement
