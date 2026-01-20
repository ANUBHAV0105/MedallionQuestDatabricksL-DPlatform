"""
User Service - Business logic for user management and progress
"""

from typing import Optional, Dict, List
from sqlalchemy.orm import Session
from app.models.user import User
from app.data.seed_data import RANK_TITLES, XP_LEVELS


class UserService:
    """Service for user-related operations"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_user(self, user_id: int) -> Optional[User]:
        """Get user by ID"""
        return self.db.query(User).filter(User.id == user_id).first()
    
    def get_user_by_username(self, username: str) -> Optional[User]:
        """Get user by username"""
        return self.db.query(User).filter(User.username == username).first()
    
    def create_user(self, username: str, email: Optional[str] = None) -> User:
        """Create a new user"""
        user = User(
            username=username,
            email=email,
            title="Data Novice",
            current_tier="bronze",
            xp=0,
            total_xp=0,
            level=1,
            spark_energy=100,
            max_spark_energy=100,
            streak=0,
            quests_completed=0,
            unlocked_medallions=["bronze"],
            achievements=[],
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user
    
    def get_or_create_default_user(self) -> User:
        """Get or create the default demo user"""
        user = self.get_user_by_username("DataExplorer")
        if not user:
            user = User(
                username="DataExplorer",
                title="Spark Initiate",
                current_tier="bronze",
                xp=1250,
                total_xp=1250,
                level=2,
                spark_energy=85,
                max_spark_energy=100,
                streak=7,
                quests_completed=3,
                unlocked_medallions=["bronze"],
                achievements=[{
                    "id": "ach_first_quest",
                    "name": "First Steps",
                    "description": "Complete your first quest",
                    "icon": "🎯",
                    "rarity": "common",
                }],
            )
            self.db.add(user)
            self.db.commit()
            self.db.refresh(user)
        return user
    
    def add_xp(self, user_id: int, xp_amount: int) -> Dict:
        """Add XP to user and handle level ups"""
        user = self.get_user(user_id)
        if not user:
            return {"error": "User not found"}
        
        previous_level = user.level
        previous_tier = user.current_tier
        
        # Apply streak multiplier
        multiplier = self.get_streak_multiplier(user.streak)
        final_xp = int(xp_amount * multiplier)
        
        # Update XP
        user.xp += final_xp
        user.total_xp += final_xp
        
        # Calculate new level
        new_level = self.calculate_level(user.xp)
        new_tier = self.get_tier_from_level(new_level)
        new_title = RANK_TITLES.get(new_level, user.title)
        
        # Update user
        user.level = new_level
        user.current_tier = new_tier
        user.title = new_title
        
        # Unlock new medallion if tier changed
        medallion_unlocked = None
        if new_tier != previous_tier:
            if new_tier not in user.unlocked_medallions:
                unlocked = list(user.unlocked_medallions)
                unlocked.append(new_tier)
                user.unlocked_medallions = unlocked
                medallion_unlocked = new_tier
        
        self.db.commit()
        self.db.refresh(user)
        
        return {
            "xp_gained": final_xp,
            "new_total_xp": user.xp,
            "level_up": new_level > previous_level,
            "new_level": new_level if new_level > previous_level else None,
            "new_title": new_title if new_level > previous_level else None,
            "medallion_unlocked": medallion_unlocked,
            "multiplier_applied": multiplier,
        }
    
    def use_spark_energy(self, user_id: int, cost: int) -> Dict:
        """Consume spark energy"""
        user = self.get_user(user_id)
        if not user:
            return {"error": "User not found"}
        
        if user.spark_energy < cost:
            return {"error": "Not enough Spark Energy", "current": user.spark_energy}
        
        user.spark_energy -= cost
        self.db.commit()
        
        return {"success": True, "remaining": user.spark_energy}
    
    def restore_spark_energy(self, user_id: int, amount: int = 10) -> Dict:
        """Restore spark energy"""
        user = self.get_user(user_id)
        if not user:
            return {"error": "User not found"}
        
        user.spark_energy = min(user.spark_energy + amount, user.max_spark_energy)
        self.db.commit()
        
        return {"success": True, "current": user.spark_energy}
    
    def update_streak(self, user_id: int, increment: bool = True) -> Dict:
        """Update user streak"""
        user = self.get_user(user_id)
        if not user:
            return {"error": "User not found"}
        
        if increment:
            user.streak += 1
        else:
            user.streak = 0
        
        self.db.commit()
        
        return {"streak": user.streak, "multiplier": self.get_streak_multiplier(user.streak)}
    
    def complete_quest(self, user_id: int) -> Dict:
        """Increment quest completion count"""
        user = self.get_user(user_id)
        if not user:
            return {"error": "User not found"}
        
        user.quests_completed += 1
        self.db.commit()
        
        return {"quests_completed": user.quests_completed}
    
    def get_user_with_extras(self, user_id: int) -> Optional[Dict]:
        """Get user with computed fields"""
        user = self.get_user(user_id)
        if not user:
            return None
        
        level = user.level
        return {
            "id": user.id,
            "username": user.username,
            "avatar_url": user.avatar_url,
            "title": user.title,
            "current_tier": user.current_tier,
            "xp": user.xp,
            "total_xp": user.total_xp,
            "level": level,
            "spark_energy": user.spark_energy,
            "max_spark_energy": user.max_spark_energy,
            "streak": user.streak,
            "quests_completed": user.quests_completed,
            "unlocked_medallions": user.unlocked_medallions,
            "achievements": user.achievements,
            "created_at": user.created_at,
            "next_level_xp": XP_LEVELS[level] if level < len(XP_LEVELS) else XP_LEVELS[-1],
            "current_level_xp": XP_LEVELS[level - 1] if level > 0 else 0,
            "streak_multiplier": self.get_streak_multiplier(user.streak),
        }
    
    @staticmethod
    def calculate_level(xp: int) -> int:
        """Calculate level from XP"""
        for i in range(len(XP_LEVELS) - 1, -1, -1):
            if xp >= XP_LEVELS[i]:
                return i + 1
        return 1
    
    @staticmethod
    def get_tier_from_level(level: int) -> str:
        """Get medallion tier from level"""
        if level <= 4:
            return "bronze"
        elif level <= 8:
            return "silver"
        elif level <= 12:
            return "gold"
        return "platinum"
    
    @staticmethod
    def get_streak_multiplier(streak: int) -> float:
        """Get XP multiplier based on streak"""
        if streak >= 100:
            return 2.5
        elif streak >= 30:
            return 2.0
        elif streak >= 14:
            return 1.5
        elif streak >= 7:
            return 1.25
        elif streak >= 3:
            return 1.1
        return 1.0
