"""
Streak API Router
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.streak_service import StreakService, STREAK_MILESTONES
from app.services.user_service import UserService

router = APIRouter(prefix="/api/streak", tags=["streak"])


@router.get("/stats")
async def get_streak_stats(
    db: Session = Depends(get_db)
):
    """
    Get comprehensive streak statistics for current user.
    
    Includes current streak, longest streak, available freezes,
    multiplier, and milestone progress.
    """
    streak_service = StreakService(db)
    user_service = UserService(db)
    
    user = user_service.get_or_create_default_user()
    stats = streak_service.get_streak_stats(user.id)
    
    return {
        "success": True,
        **stats,
    }


@router.get("/calendar")
async def get_streak_calendar(
    days: int = 30,
    db: Session = Depends(get_db)
):
    """
    Get activity calendar for the past N days.
    
    Shows daily activity status for streak visualization.
    """
    streak_service = StreakService(db)
    user_service = UserService(db)
    
    user = user_service.get_or_create_default_user()
    calendar = streak_service.get_streak_calendar(user.id, days)
    
    return {
        "success": True,
        "calendar": calendar,
        "days": len(calendar),
    }


@router.get("/milestones")
async def get_milestones(
    db: Session = Depends(get_db)
):
    """Get all streak milestones and user's progress"""
    streak_service = StreakService(db)
    user_service = UserService(db)
    
    user = user_service.get_or_create_default_user()
    stats = streak_service.get_streak_stats(user.id)
    
    milestones = []
    for milestone in STREAK_MILESTONES:
        milestones.append({
            **milestone,
            "reached": user.streak >= milestone["days"],
            "progress": min(100, int((user.streak / milestone["days"]) * 100)),
        })
    
    return {
        "success": True,
        "milestones": milestones,
        "current_streak": user.streak,
    }


@router.get("/freezes")
async def get_streak_freezes(
    db: Session = Depends(get_db)
):
    """Get user's available streak freezes"""
    streak_service = StreakService(db)
    user_service = UserService(db)
    
    user = user_service.get_or_create_default_user()
    freezes = streak_service.get_streak_freezes(user.id)
    
    return {
        "success": True,
        "freezes": freezes,
        "available_count": len(freezes),
    }


@router.post("/record")
async def record_activity(
    db: Session = Depends(get_db)
):
    """
    Record activity for today.
    
    Updates streak if user hasn't been active today.
    """
    streak_service = StreakService(db)
    user_service = UserService(db)
    
    user = user_service.get_or_create_default_user()
    result = streak_service.record_daily_activity(user.id)
    
    # Get updated stats
    stats = streak_service.get_streak_stats(user.id)
    
    return {
        "success": True,
        **result,
        "stats": stats,
    }


@router.post("/freeze/add")
async def add_streak_freeze(
    db: Session = Depends(get_db)
):
    """Add a streak freeze to user's inventory (for testing/rewards)"""
    streak_service = StreakService(db)
    user_service = UserService(db)
    
    user = user_service.get_or_create_default_user()
    result = streak_service.add_streak_freeze(user.id, source="reward")
    
    return result
