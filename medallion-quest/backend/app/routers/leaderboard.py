"""
Leaderboard API Router
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.services.leaderboard_service import LeaderboardService
from app.services.user_service import UserService

router = APIRouter(prefix="/api/leaderboard", tags=["leaderboard"])


@router.get("")
async def get_leaderboard(
    limit: int = Query(10, ge=1, le=100, description="Number of users to return"),
    category: Optional[str] = Query(None, description="Category: xp, quests, streak"),
    db: Session = Depends(get_db)
):
    """
    Get the leaderboard rankings.
    
    - **limit**: Number of top users to return (max 100)
    - **category**: Filter by category (xp, quests, streak)
    
    Returns ranked list of users with their stats.
    """
    service = LeaderboardService(db)
    
    if category:
        leaderboard = service.get_leaderboard_by_category(category, limit)
    else:
        leaderboard = service.get_leaderboard(limit)
    
    return {
        "success": True,
        "leaderboard": leaderboard,
        "total_entries": len(leaderboard),
    }


@router.get("/me")
async def get_my_rank(
    db: Session = Depends(get_db)
):
    """Get current user's rank on the leaderboard"""
    leaderboard_service = LeaderboardService(db)
    user_service = UserService(db)
    
    user = user_service.get_or_create_default_user()
    rank_info = leaderboard_service.get_user_rank(user.id)
    
    return {
        "success": True,
        **rank_info,
    }


@router.get("/top/{category}")
async def get_category_leaders(
    category: str,
    limit: int = Query(5, ge=1, le=20),
    db: Session = Depends(get_db)
):
    """
    Get top users for a specific category.
    
    Categories: xp, quests, streak
    """
    if category not in ['xp', 'quests', 'streak']:
        category = 'xp'
    
    service = LeaderboardService(db)
    leaderboard = service.get_leaderboard_by_category(category, limit)
    
    return {
        "success": True,
        "category": category,
        "leaders": leaderboard,
    }


@router.post("/seed-demo")
async def seed_demo_users(
    db: Session = Depends(get_db)
):
    """
    Seed the database with demo users for the leaderboard.
    
    This creates mock users with various XP levels for demonstration.
    """
    service = LeaderboardService(db)
    service.create_mock_users()
    
    return {
        "success": True,
        "message": "Demo users seeded successfully",
    }
