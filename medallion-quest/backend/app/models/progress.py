"""
Progress Tracking SQLAlchemy Models
"""

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean
from sqlalchemy.sql import func
from app.database import Base


class UserProgress(Base):
    """Track user's overall progress"""
    
    __tablename__ = "user_progress"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Daily tracking
    date = Column(String(10), index=True)  # YYYY-MM-DD
    xp_earned = Column(Integer, default=0)
    quests_completed = Column(Integer, default=0)
    time_spent_minutes = Column(Integer, default=0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class QuestCompletion(Base):
    """Track individual quest completions"""
    
    __tablename__ = "quest_completions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    quest_id = Column(String(50), ForeignKey("quests.quest_id"), nullable=False)
    
    # Completion details
    status = Column(String(20), default="in_progress")  # in_progress, completed, failed
    score = Column(Integer, default=0)  # 0-100
    xp_earned = Column(Integer, default=0)
    attempts = Column(Integer, default=1)
    hints_used = Column(Integer, default=0)
    
    # Timestamps
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True))
    
    def __repr__(self):
        return f"<QuestCompletion user={self.user_id} quest={self.quest_id} status={self.status}>"
