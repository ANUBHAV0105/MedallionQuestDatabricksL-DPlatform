"""
Daily Challenge SQLAlchemy Model
"""

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, Text
from sqlalchemy.sql import func
from app.database import Base


class DailyChallenge(Base):
    """Daily challenge model - a special quest available for 24 hours"""
    
    __tablename__ = "daily_challenges"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Challenge details
    date = Column(String(10), unique=True, index=True, nullable=False)  # YYYY-MM-DD
    title = Column(String(200), nullable=False)
    description = Column(Text)
    challenge_type = Column(String(50), default="code")  # code, quiz, speed
    difficulty = Column(String(20), default="medium")  # easy, medium, hard
    
    # Rewards
    xp_reward = Column(Integer, default=500)
    bonus_multiplier = Column(Integer, default=2)  # 2x XP bonus for daily
    
    # Content
    quest_id = Column(String(50), ForeignKey("quests.quest_id"), nullable=True)  # Link to a quest
    custom_code_template = Column(Text, nullable=True)
    custom_validation_patterns = Column(Text, nullable=True)  # JSON string
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    expires_at = Column(DateTime(timezone=True))


class DailyChallengeCompletion(Base):
    """Track user completions of daily challenges"""
    
    __tablename__ = "daily_challenge_completions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    challenge_id = Column(Integer, ForeignKey("daily_challenges.id"), nullable=False)
    
    # Completion details
    completed = Column(Boolean, default=False)
    score = Column(Integer, default=0)
    xp_earned = Column(Integer, default=0)
    time_taken_seconds = Column(Integer, default=0)
    
    # Timestamps
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)
    
    def __repr__(self):
        return f"<DailyChallengeCompletion user={self.user_id} challenge={self.challenge_id}>"
