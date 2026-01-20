"""
Achievements API Router
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.services.achievement_service import AchievementService
from app.services.user_service import UserService

router = APIRouter(prefix="/api/achievements", tags=["achievements"])


@router.get("")
async def get_all_achievements(
    db: Session = Depends(get_db)
):
    """
    Get all available achievements.
    
    Returns list of all achievements with their requirements and rewards.
    """
    service = AchievementService(db)
    achievements = service.get_all_achievements()
    
    return {
        "success": True,
        "achievements": achievements,
        "total": len(achievements),
    }


@router.get("/me")
async def get_my_achievements(
    db: Session = Depends(get_db)
):
    """
    Get current user's achievements with progress.
    
    Returns unlocked achievements and progress toward locked ones.
    """
    achievement_service = AchievementService(db)
    user_service = UserService(db)
    
    user = user_service.get_or_create_default_user()
    user_achievements = achievement_service.get_user_achievements(user.id)
    
    return {
        "success": True,
        **user_achievements,
    }


@router.post("/check")
async def check_achievements(
    db: Session = Depends(get_db)
):
    """
    Check and unlock any new achievements for current user.
    
    Returns newly unlocked achievements if any.
    """
    achievement_service = AchievementService(db)
    user_service = UserService(db)
    
    user = user_service.get_or_create_default_user()
    newly_unlocked = achievement_service.check_and_unlock_achievements(user.id)
    
    return {
        "success": True,
        "newly_unlocked": newly_unlocked,
        "count": len(newly_unlocked),
    }


@router.get("/category/{category}")
async def get_achievements_by_category(
    category: str,
    db: Session = Depends(get_db)
):
    """
    Get achievements filtered by category.
    
    Categories: quest, xp, streak, medallion, special, daily
    """
    service = AchievementService(db)
    all_achievements = service.get_all_achievements()
    
    filtered = [a for a in all_achievements if a.get("category") == category]
    
    return {
        "success": True,
        "category": category,
        "achievements": filtered,
        "total": len(filtered),
    }


@router.post("/seed")
async def seed_achievements(
    db: Session = Depends(get_db)
):
    """Seed the database with all predefined achievements"""
    service = AchievementService(db)
    service.seed_achievements()
    
    return {
        "success": True,
        "message": "Achievements seeded successfully",
    }
