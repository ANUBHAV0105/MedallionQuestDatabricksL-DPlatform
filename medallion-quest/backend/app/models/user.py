"""
User SQLAlchemy Model
"""

from sqlalchemy import Column, Integer, String, DateTime, JSON
from sqlalchemy.sql import func
from app.database import Base


class User(Base):
    """User model for storing player data"""
    
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True)
    hashed_password = Column(String(255))
    
    # Profile
    avatar_url = Column(String(500))
    title = Column(String(100), default="Data Novice")
    current_tier = Column(String(20), default="bronze")
    
    # Progress
    xp = Column(Integer, default=0)
    total_xp = Column(Integer, default=0)
    level = Column(Integer, default=1)
    spark_energy = Column(Integer, default=100)
    max_spark_energy = Column(Integer, default=100)
    streak = Column(Integer, default=0)
    quests_completed = Column(Integer, default=0)
    
    # JSON fields for complex data
    unlocked_medallions = Column(JSON, default=["bronze"])
    achievements = Column(JSON, default=[])
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_active = Column(DateTime(timezone=True), server_default=func.now())
    
    def __repr__(self):
        return f"<User {self.username} (Level {self.level})>"
