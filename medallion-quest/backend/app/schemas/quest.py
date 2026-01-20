"""
Quest Pydantic Schemas
"""

from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class ObjectiveResponse(BaseModel):
    """Quest objective schema"""
    id: str
    description: str
    completed: bool = False
    type: str = "code"  # code, quiz, challenge


class QuestResponse(BaseModel):
    """Schema for quest response"""
    id: str
    name: str
    description: str
    tier: str
    category: str
    difficulty: str
    xp_reward: int
    spark_cost: int
    estimated_time: str
    status: str = "locked"  # locked, available, in_progress, completed
    prerequisites: List[str] = []
    objectives: List[ObjectiveResponse] = []
    boss_description: Optional[str] = None
    technical_skill: str
    code_template: Optional[str] = None
    validation_hints: List[str] = []
    completed_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class MedallionResponse(BaseModel):
    """Schema for medallion response"""
    tier: str
    name: str
    title: str
    description: str
    required_xp: int
    icon: str
    color: str
    unlocked: bool = False
    progress: int = 0  # 0-100 percentage
    quest_count: int = 0
    
    class Config:
        from_attributes = True


class QuestStats(BaseModel):
    """Quest statistics"""
    total_quests: int
    available_quests: int
    completed_quests: int
    in_progress_quests: int


class QuestListResponse(BaseModel):
    """Response for quest list"""
    success: bool
    quests: List[QuestResponse]
    medallions: List[MedallionResponse]
    stats: QuestStats
