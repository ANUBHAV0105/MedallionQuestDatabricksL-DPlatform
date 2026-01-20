"""
Users API Router
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.services.user_service import UserService
from app.schemas.user import (
    UserResponse, 
    ProgressUpdate, 
    ProgressUpdateResponse,
    ProgressUpdateResult
)
from app.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api/user", tags=["users"])


def get_user_for_request(
    current_user: Optional[User],
    user_service: UserService
) -> User:
    """Get user for request - authenticated user or demo user"""
    if current_user:
        return current_user
    return user_service.get_or_create_default_user()


@router.get("/profile", response_model=UserResponse)
async def get_user_profile(
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get current user profile with all stats.
    
    Returns user XP, level, spark energy, streak, and achievements.
    Uses authenticated user if logged in, otherwise returns demo user.
    """
    service = UserService(db)
    
    # Get authenticated user or fallback to demo user
    user = get_user_for_request(current_user, service)
    user_data = service.get_user_with_extras(user.id)
    
    if not user_data:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponse(**user_data)


@router.post("/progress", response_model=ProgressUpdateResponse)
async def update_progress(
    update: ProgressUpdate,
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Update user progress.
    
    Actions:
    - **add_xp**: Add XP points (with streak multiplier)
    - **complete_quest**: Increment quest completion count
    - **use_spark**: Consume spark energy
    - **restore_spark**: Restore spark energy
    - **update_streak**: Increment streak
    - **reset_streak**: Reset streak to 0
    """
    service = UserService(db)
    
    # Get authenticated user or demo user
    user = get_user_for_request(current_user, service)
    
    result = ProgressUpdateResult()
    
    if update.action == "add_xp":
        if update.xp_amount is None:
            raise HTTPException(status_code=400, detail="xp_amount required for add_xp action")
        
        xp_result = service.add_xp(user.id, update.xp_amount)
        if "error" in xp_result:
            raise HTTPException(status_code=400, detail=xp_result["error"])
        
        result = ProgressUpdateResult(
            xp_gained=xp_result["xp_gained"],
            new_total_xp=xp_result["new_total_xp"],
            level_up=xp_result["level_up"],
            new_level=xp_result.get("new_level"),
            new_title=xp_result.get("new_title"),
            medallion_unlocked=xp_result.get("medallion_unlocked"),
        )
    
    elif update.action == "complete_quest":
        quest_result = service.complete_quest(user.id)
        if "error" in quest_result:
            raise HTTPException(status_code=400, detail=quest_result["error"])
    
    elif update.action == "use_spark":
        if update.spark_cost is None:
            raise HTTPException(status_code=400, detail="spark_cost required for use_spark action")
        
        spark_result = service.use_spark_energy(user.id, update.spark_cost)
        if "error" in spark_result:
            raise HTTPException(status_code=400, detail=spark_result["error"])
    
    elif update.action == "restore_spark":
        service.restore_spark_energy(user.id)
    
    elif update.action == "update_streak":
        service.update_streak(user.id, increment=True)
    
    elif update.action == "reset_streak":
        service.update_streak(user.id, increment=False)
    
    else:
        raise HTTPException(status_code=400, detail=f"Unknown action: {update.action}")
    
    # Get updated user data
    updated_user = service.get_user_with_extras(user.id)
    
    return ProgressUpdateResponse(
        success=True,
        user=UserResponse(**updated_user),
        progress_update=result
    )


@router.post("/spark/use")
async def use_spark_energy(
    spark_cost: int,
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Quick endpoint to use spark energy"""
    service = UserService(db)
    user = get_user_for_request(current_user, service)
    
    result = service.use_spark_energy(user.id, spark_cost)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    
    return result


@router.post("/spark/restore")
async def restore_spark_energy(
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Restore spark energy (called periodically)"""
    service = UserService(db)
    user = get_user_for_request(current_user, service)
    
    result = service.restore_spark_energy(user.id)
    return result
