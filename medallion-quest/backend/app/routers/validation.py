"""
Validation API Router
"""

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.services.validation_service import ValidationService
from app.services.quest_service import QuestService
from app.services.user_service import UserService
from app.schemas.validation import ValidationRequest, ValidationResponse, CodeError
from app.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api", tags=["validation"])


@router.post("/validate", response_model=ValidationResponse)
async def validate_code(
    request: ValidationRequest,
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Validate submitted code for a quest.
    
    - **quest_id**: The quest to validate against
    - **code**: The submitted code solution
    
    Returns:
    - **success**: Whether the code passes validation
    - **score**: Score from 0-100
    - **message**: Feedback message
    - **hints**: Hints for improvement (if not successful)
    - **xp_earned**: XP earned if successful
    - **errors**: Code issues found
    
    **Side Effects (on success)**:
    - Records quest completion in database for the authenticated user
    - Awards XP to user
    - Updates user level and title
    """
    if not request.quest_id:
        raise HTTPException(status_code=400, detail="quest_id is required")
    
    if not request.code or not request.code.strip():
        raise HTTPException(status_code=400, detail="code is required")
    
    # Validate the code
    validation_service = ValidationService()
    result = validation_service.validate_code(request.quest_id, request.code)
    
    # If validation successful, record quest completion
    if result["success"]:
        quest_service = QuestService(db)
        user_service = UserService(db)
        
        # Use authenticated user or fallback to demo user
        if current_user:
            user = current_user
        else:
            user = user_service.get_or_create_default_user()
        
        # Start quest if not already started
        quest_service.start_quest(user.id, request.quest_id)
        
        # Record quest completion
        xp_earned = result.get("xp_earned", 0)
        quest_service.complete_quest(
            user_id=user.id,
            quest_id=request.quest_id,
            score=result["score"],
            xp_earned=xp_earned
        )
        
        # Award XP to user
        if xp_earned > 0:
            user_service.add_xp(user.id, xp_earned)
            user_service.complete_quest(user.id)
    
    return ValidationResponse(
        success=result["success"],
        message=result["message"],
        score=result["score"],
        hints=result.get("hints", []),
        xp_earned=result.get("xp_earned"),
        errors=[CodeError(**e) for e in result.get("errors", [])]
    )
