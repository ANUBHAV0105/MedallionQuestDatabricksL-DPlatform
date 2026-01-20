"""
Streak SQLAlchemy Model
"""

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, Date
from sqlalchemy.sql import func
from app.database import Base


class StreakRecord(Base):
    """Daily streak activity tracking"""
    
    __tablename__ = "streak_records"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    date = Column(Date, nullable=False, index=True)
    
    # Activity tracking
    activity_type = Column(String(50), default="quest")  # quest, daily, login
    quests_completed = Column(Integer, default=0)
    xp_earned = Column(Integer, default=0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    class Config:
        unique_together = [("user_id", "date")]


class StreakFreeze(Base):
    """Streak freeze power-ups"""
    
    __tablename__ = "streak_freezes"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    
    # Freeze status
    used = Column(Boolean, default=False)
    used_date = Column(Date, nullable=True)
    
    # Acquisition
    acquired_at = Column(DateTime(timezone=True), server_default=func.now())
    expires_at = Column(DateTime(timezone=True), nullable=True)
    
    # Source
    source = Column(String(50), default="reward")  # reward, purchase, achievement


class StreakMilestone(Base):
    """Streak milestones and rewards"""
    
    __tablename__ = "streak_milestones"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Milestone details
    days_reached = Column(Integer, nullable=False)
    reward_claimed = Column(Boolean, default=False)
    xp_reward = Column(Integer, default=0)
    
    reached_at = Column(DateTime(timezone=True), server_default=func.now())
