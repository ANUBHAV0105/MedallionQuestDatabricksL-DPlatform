"""
User Pydantic Schemas
"""

from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


class Achievement(BaseModel):
    """Achievement schema"""
    id: str
    name: str
    description: str
    icon: str
    rarity: str  # common, rare, epic, legendary
    unlocked_at: Optional[datetime] = None


class UserCreate(BaseModel):
    """Schema for creating a new user"""
    username: str
    email: Optional[EmailStr] = None
    password: Optional[str] = None


class UserResponse(BaseModel):
    """Schema for user response"""
    id: int
    username: str
    avatar_url: Optional[str] = None
    title: str
    current_tier: str
    xp: int
    total_xp: int
    level: int
    spark_energy: int
    max_spark_energy: int
    streak: int
    quests_completed: int
    unlocked_medallions: List[str]
    achievements: List[Achievement] = []
    created_at: datetime
    
    # Computed fields (added by service)
    next_level_xp: Optional[int] = None
    current_level_xp: Optional[int] = None
    streak_multiplier: Optional[float] = None
    
    class Config:
        from_attributes = True


class UserProgress(BaseModel):
    """User progress details"""
    user_id: int
    date: str
    xp_earned: int
    quests_completed: int
    time_spent_minutes: int


class ProgressUpdate(BaseModel):
    """Schema for progress update request"""
    action: str  # add_xp, complete_quest, use_spark, restore_spark, update_streak, reset_streak
    xp_amount: Optional[int] = None
    quest_id: Optional[str] = None
    spark_cost: Optional[int] = None


class ProgressUpdateResult(BaseModel):
    """Result of a progress update"""
    xp_gained: int = 0
    new_total_xp: int = 0
    level_up: bool = False
    new_level: Optional[int] = None
    new_title: Optional[str] = None
    medallion_unlocked: Optional[str] = None
    achievements_unlocked: List[Achievement] = []


class ProgressUpdateResponse(BaseModel):
    """Response for progress update"""
    success: bool
    user: UserResponse
    progress_update: ProgressUpdateResult
