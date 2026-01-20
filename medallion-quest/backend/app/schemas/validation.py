"""
Validation Pydantic Schemas
"""

from pydantic import BaseModel
from typing import Optional, List


class CodeError(BaseModel):
    """Code error/warning schema"""
    line: int
    message: str
    severity: str = "error"  # error, warning, info


class ValidationRequest(BaseModel):
    """Request schema for code validation"""
    quest_id: str
    code: str


class ValidationResponse(BaseModel):
    """Response schema for code validation"""
    success: bool
    message: str
    score: int  # 0-100
    hints: List[str] = []
    xp_earned: Optional[int] = None
    errors: List[CodeError] = []
