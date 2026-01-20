"""
Authentication Schemas for Request/Response
"""

from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


class UserRegister(BaseModel):
    """User registration request"""
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)
    
    class Config:
        json_schema_extra = {
            "example": {
                "username": "DataExplorer",
                "email": "explorer@example.com",
                "password": "securepass123"
            }
        }


class UserLogin(BaseModel):
    """User login request"""
    email: EmailStr
    password: str
    
    class Config:
        json_schema_extra = {
            "example": {
                "email": "explorer@example.com",
                "password": "securepass123"
            }
        }


class Token(BaseModel):
    """JWT token response"""
    access_token: str
    token_type: str = "bearer"
    expires_in: int  # seconds


class TokenData(BaseModel):
    """Decoded token data"""
    user_id: Optional[int] = None


class UserResponse(BaseModel):
    """User profile response"""
    id: int
    username: str
    email: str
    title: str
    level: int
    xp: int
    total_xp: int
    streak: int
    quests_completed: int
    spark_energy: int
    max_spark_energy: int
    created_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class AuthResponse(BaseModel):
    """Authentication response with user and token"""
    success: bool
    message: str
    user: Optional[UserResponse] = None
    token: Optional[Token] = None
