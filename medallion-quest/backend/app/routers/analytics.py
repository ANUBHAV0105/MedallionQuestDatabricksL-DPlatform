"""
Analytics API Router
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.analytics_service import AnalyticsService
from app.services.user_service import UserService

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("")
async def get_analytics(
    db: Session = Depends(get_db)
):
    """
    Get comprehensive analytics for current user.
    
    Includes overview stats, activity history, XP trends, and quest statistics.
    """
    analytics_service = AnalyticsService(db)
    user_service = UserService(db)
    
    user = user_service.get_or_create_default_user()
    analytics = analytics_service.get_user_analytics(user.id)
    
    return {
        "success": True,
        **analytics,
    }


@router.get("/xp-history")
async def get_xp_history(
    days: int = 30,
    db: Session = Depends(get_db)
):
    """Get XP earned per day for the past N days"""
    analytics_service = AnalyticsService(db)
    user_service = UserService(db)
    
    user = user_service.get_or_create_default_user()
    history = analytics_service._get_xp_history(user.id, days)
    
    return {
        "success": True,
        "history": history,
        "days": len(history),
    }


@router.get("/weekly")
async def get_weekly_summary(
    db: Session = Depends(get_db)
):
    """Get weekly activity summary"""
    analytics_service = AnalyticsService(db)
    user_service = UserService(db)
    
    user = user_service.get_or_create_default_user()
    summary = analytics_service.get_weekly_summary(user.id)
    
    return {
        "success": True,
        **summary,
    }


@router.get("/activity")
async def get_activity_summary(
    db: Session = Depends(get_db)
):
    """Get activity summary (active days, rates)"""
    analytics_service = AnalyticsService(db)
    user_service = UserService(db)
    
    user = user_service.get_or_create_default_user()
    activity = analytics_service._get_activity_summary(user.id)
    
    return {
        "success": True,
        **activity,
    }
