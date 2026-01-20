"""
Achievement SQLAlchemy Model
"""

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, Text
from sqlalchemy.sql import func
from app.database import Base


class Achievement(Base):
    """Achievement definition model"""
    
    __tablename__ = "achievements"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Achievement details
    achievement_id = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text)
    icon = Column(String(10), default="🏆")  # Emoji icon
    category = Column(String(50), default="general")  # general, streak, quest, xp, social
    
    # Unlock requirements
    requirement_type = Column(String(50), nullable=False)  # quests_completed, xp_earned, streak_days, etc.
    requirement_value = Column(Integer, default=1)
    
    # Rewards
    xp_reward = Column(Integer, default=0)
    rarity = Column(String(20), default="common")  # common, rare, epic, legendary
    
    # Display
    color = Column(String(20), default="gray")
    hidden = Column(Boolean, default=False)  # Hidden achievements
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class UserAchievement(Base):
    """User's unlocked achievements"""
    
    __tablename__ = "user_achievements"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    achievement_id = Column(String(50), ForeignKey("achievements.achievement_id"), nullable=False)
    
    # Unlock details
    unlocked_at = Column(DateTime(timezone=True), server_default=func.now())
    progress = Column(Integer, default=0)  # Progress toward unlock (0-100)
    notified = Column(Boolean, default=False)  # Has user been notified?
    
    def __repr__(self):
        return f"<UserAchievement user={self.user_id} achievement={self.achievement_id}>"
