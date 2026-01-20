"""
Authentication API Router
"""

from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.auth import UserRegister, UserLogin, Token, UserResponse, AuthResponse
from app.auth import (
    verify_password, 
    get_password_hash, 
    create_access_token, 
    get_current_user_required,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

router = APIRouter(prefix="/api/auth", tags=["authentication"])


@router.post("/register", response_model=AuthResponse)
async def register(
    user_data: UserRegister,
    db: Session = Depends(get_db)
):
    """
    Register a new user account.
    
    - **username**: Unique username (3-50 characters)
    - **email**: Valid email address
    - **password**: Password (min 6 characters)
    """
    # Check if email already exists
    existing_email = db.query(User).filter(User.email == user_data.email).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Check if username already exists
    existing_username = db.query(User).filter(User.username == user_data.username).first()
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken"
        )
    
    # Create new user
    hashed_password = get_password_hash(user_data.password)
    
    new_user = User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=hashed_password,
        title="Data Novice",
        xp=0,
        total_xp=0,
        level=1,
        spark_energy=100,
        max_spark_energy=100,
        streak=0,
        quests_completed=0,
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Generate token
    access_token = create_access_token(data={"sub": str(new_user.id)})
    
    return AuthResponse(
        success=True,
        message="Account created successfully!",
        user=UserResponse(
            id=new_user.id,
            username=new_user.username,
            email=new_user.email,
            title=new_user.title,
            level=new_user.level,
            xp=new_user.xp,
            total_xp=new_user.total_xp,
            streak=new_user.streak,
            quests_completed=new_user.quests_completed,
            spark_energy=new_user.spark_energy,
            max_spark_energy=new_user.max_spark_energy,
            created_at=new_user.created_at,
        ),
        token=Token(
            access_token=access_token,
            token_type="bearer",
            expires_in=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        )
    )


@router.post("/login", response_model=AuthResponse)
async def login(
    user_data: UserLogin,
    db: Session = Depends(get_db)
):
    """
    Login with email and password.
    
    Returns JWT token for authenticated requests.
    """
    # Find user by email
    user = db.query(User).filter(User.email == user_data.email).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Check password (handle users without hashed_password - legacy demo users)
    if not user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Please register a new account"
        )
    
    if not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Generate token
    access_token = create_access_token(data={"sub": str(user.id)})
    
    return AuthResponse(
        success=True,
        message="Login successful!",
        user=UserResponse(
            id=user.id,
            username=user.username,
            email=user.email,
            title=user.title,
            level=user.level,
            xp=user.xp,
            total_xp=user.total_xp,
            streak=user.streak,
            quests_completed=user.quests_completed,
            spark_energy=user.spark_energy,
            max_spark_energy=user.max_spark_energy,
            created_at=user.created_at,
        ),
        token=Token(
            access_token=access_token,
            token_type="bearer",
            expires_in=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        )
    )


@router.post("/token")
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """OAuth2 compatible token login (for Swagger UI)"""
    user = db.query(User).filter(User.email == form_data.username).first()
    
    if not user or not user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(data={"sub": str(user.id)})
    
    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/me", response_model=UserResponse)
async def get_current_user_profile(
    current_user: User = Depends(get_current_user_required)
):
    """Get current authenticated user's profile"""
    return UserResponse(
        id=current_user.id,
        username=current_user.username,
        email=current_user.email,
        title=current_user.title,
        level=current_user.level,
        xp=current_user.xp,
        total_xp=current_user.total_xp,
        streak=current_user.streak,
        quests_completed=current_user.quests_completed,
        spark_energy=current_user.spark_energy,
        max_spark_energy=current_user.max_spark_energy,
        created_at=current_user.created_at,
    )


@router.post("/logout")
async def logout():
    """Logout (client-side token removal)"""
    return {
        "success": True,
        "message": "Logged out successfully. Please remove the token from client storage."
    }
