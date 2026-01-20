"""
Daily Challenges API Router
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from pydantic import BaseModel

from app.database import get_db
from app.services.daily_challenge_service import DailyChallengeService
from app.services.user_service import UserService
from app.services.validation_service import ValidationService

router = APIRouter(prefix="/api/daily", tags=["daily-challenges"])


class DailyChallengeValidationRequest(BaseModel):
    """Request to validate daily challenge code"""
    code: str
    time_taken_seconds: Optional[int] = 0


@router.get("/today")
async def get_today_challenge(
    db: Session = Depends(get_db)
):
    """
    Get today's daily challenge.
    
    Returns the current daily challenge with quest details.
    A new challenge is auto-generated each day.
    """
    service = DailyChallengeService(db)
    user_service = UserService(db)
    
    challenge = service.get_today_challenge()
    
    if not challenge:
        raise HTTPException(status_code=404, detail="No daily challenge available")
    
    # Get user's status for this challenge
    user = user_service.get_or_create_default_user()
    user_status = service.get_user_daily_status(user.id)
    
    return {
        "success": True,
        "challenge": challenge,
        "user_status": user_status,
    }


@router.post("/start")
async def start_daily_challenge(
    db: Session = Depends(get_db)
):
    """Start today's daily challenge"""
    service = DailyChallengeService(db)
    user_service = UserService(db)
    
    challenge = service.get_today_challenge()
    if not challenge:
        raise HTTPException(status_code=404, detail="No daily challenge available")
    
    user = user_service.get_or_create_default_user()
    result = service.start_daily_challenge(user.id, challenge["id"])
    
    return {
        "success": True,
        **result,
    }


@router.post("/validate")
async def validate_daily_challenge(
    request: DailyChallengeValidationRequest,
    db: Session = Depends(get_db)
):
    """
    Validate code submission for today's daily challenge.
    
    Awards bonus XP based on the challenge multiplier.
    """
    daily_service = DailyChallengeService(db)
    user_service = UserService(db)
    validation_service = ValidationService()
    
    # Get today's challenge
    challenge = daily_service.get_today_challenge()
    if not challenge:
        raise HTTPException(status_code=404, detail="No daily challenge available")
    
    if not challenge.get("quest"):
        raise HTTPException(status_code=400, detail="Challenge has no linked quest")
    
    # Validate the code against the linked quest
    quest_id = challenge["quest"]["id"]
    validation_result = validation_service.validate_code(quest_id, request.code)
    
    user = user_service.get_or_create_default_user()
    
    if validation_result["success"]:
        # Complete the daily challenge
        completion_result = daily_service.complete_daily_challenge(
            user_id=user.id,
            challenge_id=challenge["id"],
            score=validation_result["score"],
            time_taken_seconds=request.time_taken_seconds or 0,
        )
        
        # Award XP to user
        if completion_result.get("total_xp", 0) > 0:
            user_service.add_xp(user.id, completion_result["total_xp"])
        
        return {
            "success": True,
            "validation": validation_result,
            "daily_bonus": {
                "base_xp": completion_result.get("base_xp", 0),
                "bonus_xp": completion_result.get("bonus_xp", 0),
                "total_xp": completion_result.get("total_xp", 0),
                "multiplier": completion_result.get("bonus_multiplier", 1),
            },
            "message": f"🎉 Daily Challenge Complete! +{completion_result.get('total_xp', 0)} XP",
        }
    
    return {
        "success": False,
        "validation": validation_result,
        "message": validation_result.get("message", "Keep trying!"),
    }


@router.get("/history")
async def get_challenge_history(
    limit: int = 7,
    db: Session = Depends(get_db)
):
    """Get user's daily challenge completion history"""
    service = DailyChallengeService(db)
    user_service = UserService(db)
    
    user = user_service.get_or_create_default_user()
    history = service.get_challenge_history(user.id, limit)
    
    return {
        "success": True,
        "history": history,
        "total_completed": len(history),
    }


@router.get("/stats")
async def get_daily_stats(
    db: Session = Depends(get_db)
):
    """Get user's daily challenge statistics"""
    service = DailyChallengeService(db)
    user_service = UserService(db)
    
    user = user_service.get_or_create_default_user()
    history = service.get_challenge_history(user.id, limit=30)
    
    total_xp = sum(h.get("xp_earned", 0) for h in history)
    avg_score = sum(h.get("score", 0) for h in history) / len(history) if history else 0
    
    return {
        "success": True,
        "stats": {
            "challenges_completed": len(history),
            "total_xp_earned": total_xp,
            "average_score": round(avg_score, 1),
            "current_streak": len([h for h in history]),  # Simplified
        }
    }
