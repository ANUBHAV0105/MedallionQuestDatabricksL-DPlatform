"""
Quests API Router
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional, List

from app.database import get_db
from app.services.quest_service import QuestService
from app.services.user_service import UserService
from app.schemas.quest import QuestResponse, QuestListResponse, MedallionResponse
from app.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api/quests", tags=["quests"])


def get_user_for_request(
    current_user: Optional[User],
    user_service: UserService
) -> User:
    """Get user for request - authenticated user or demo user"""
    if current_user:
        return current_user
    return user_service.get_or_create_default_user()


@router.get("", response_model=QuestListResponse)
async def get_quests(
    tier: Optional[str] = Query(None, description="Filter by medallion tier"),
    status: Optional[str] = Query(None, description="Filter by quest status"),
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get all quests with user progress included.
    
    - **tier**: Filter by medallion tier (bronze, silver, gold, platinum)
    - **status**: Filter by status (locked, available, in_progress, completed)
    
    Quest status is determined by the current user's completion history.
    Uses authenticated user if logged in, otherwise demo user.
    """
    service = QuestService(db)
    user_service = UserService(db)
    
    # Get authenticated user or fallback to demo user
    user = get_user_for_request(current_user, user_service)
    
    quests = service.get_all_quests(tier=tier, status=status, user_id=user.id)
    medallions = service.get_all_medallions(user_id=user.id)
    stats = service.get_quest_stats(user_id=user.id)
    
    return QuestListResponse(
        success=True,
        quests=[QuestResponse(
            id=q["quest_id"],
            name=q["name"],
            description=q["description"],
            tier=q["tier"],
            category=q["category"],
            difficulty=q["difficulty"],
            xp_reward=q["xp_reward"],
            spark_cost=q["spark_cost"],
            estimated_time=q["estimated_time"],
            status=q.get("status", "locked"),
            prerequisites=q.get("prerequisites", []),
            objectives=[{
                "id": obj["id"],
                "description": obj["description"],
                "completed": obj.get("completed", False),
                "type": obj.get("type", "code")
            } for obj in q.get("objectives", [])],
            boss_description=q.get("boss_description"),
            technical_skill=q["technical_skill"],
            code_template=q.get("code_template"),
            validation_hints=q.get("validation_hints", []),
        ) for q in quests],
        medallions=[MedallionResponse(
            tier=m["tier"],
            name=m["name"],
            title=m["title"],
            description=m["description"],
            required_xp=m["required_xp"],
            icon=m["icon"],
            color=m["color"],
            unlocked=m.get("unlocked", False),
            progress=m.get("progress", 0),
            quest_count=m.get("quest_count", 0),
        ) for m in medallions],
        stats=stats
    )


@router.get("/completions")
async def get_user_completions(
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get all quest completions for the current user.
    
    Returns a list of completed quests with scores and XP earned.
    """
    service = QuestService(db)
    user_service = UserService(db)
    
    user = get_user_for_request(current_user, user_service)
    completions = service.get_user_completions(user.id)
    
    return {
        "success": True,
        "user_id": user.id,
        "username": user.username,
        "completions": completions,
        "total_completed": len([c for c in completions if c["status"] == "completed"]),
    }


@router.post("/start/{quest_id}")
async def start_quest(
    quest_id: str,
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Start a quest for the current user.
    
    Records that the user has begun this quest.
    """
    service = QuestService(db)
    user_service = UserService(db)
    
    user = get_user_for_request(current_user, user_service)
    
    # Verify quest exists
    quest = service.get_quest_by_id(quest_id, user_id=user.id)
    if not quest:
        raise HTTPException(status_code=404, detail="Quest not found")
    
    # Start the quest
    completion = service.start_quest(user.id, quest_id)
    
    return {
        "success": True,
        "quest_id": quest_id,
        "user_id": user.id,
        "status": completion.status if completion else "in_progress",
        "attempts": completion.attempts if completion else 1,
    }


@router.get("/{quest_id}", response_model=QuestResponse)
async def get_quest(
    quest_id: str,
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get a specific quest by ID with user progress.
    """
    service = QuestService(db)
    user_service = UserService(db)
    
    user = get_user_for_request(current_user, user_service)
    quest = service.get_quest_by_id(quest_id, user_id=user.id)
    
    if not quest:
        raise HTTPException(status_code=404, detail="Quest not found")
    
    return QuestResponse(
        id=quest["quest_id"],
        name=quest["name"],
        description=quest["description"],
        tier=quest["tier"],
        category=quest["category"],
        difficulty=quest["difficulty"],
        xp_reward=quest["xp_reward"],
        spark_cost=quest["spark_cost"],
        estimated_time=quest["estimated_time"],
        status=quest.get("status", "locked"),
        prerequisites=quest.get("prerequisites", []),
        objectives=[{
            "id": obj["id"],
            "description": obj["description"],
            "completed": obj.get("completed", False),
            "type": obj.get("type", "code")
        } for obj in quest.get("objectives", [])],
        boss_description=quest.get("boss_description"),
        technical_skill=quest["technical_skill"],
        code_template=quest.get("code_template"),
        validation_hints=quest.get("validation_hints", []),
    )


@router.post("/{quest_id}/complete")
async def complete_quest(
    quest_id: str,
    score: int = 100,
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Mark a quest as completed for the current user.
    """
    service = QuestService(db)
    user_service = UserService(db)
    
    user = get_user_for_request(current_user, user_service)
    
    quest = service.get_quest_by_id(quest_id, user_id=user.id)
    if not quest:
        raise HTTPException(status_code=404, detail="Quest not found")
    
    completion = service.complete_quest(user.id, quest_id, score)
    
    return {
        "success": True,
        "quest_id": quest_id,
        "user_id": user.id,
        "status": "completed",
        "score": score,
        "xp_earned": quest["xp_reward"],
    }
