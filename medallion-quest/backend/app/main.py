"""
Medallion Quest - FastAPI Backend
Main Application Entry Point
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.database import init_db
from app.routers import quests_router, users_router, validation_router, daily_challenges_router, leaderboard_router, achievements_router, streak_router, auth_router, analytics_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events"""
    # Startup
    print("🚀 Starting Medallion Quest API...")
    init_db()
    print("✅ Database initialized")
    yield
    # Shutdown
    print("👋 Shutting down Medallion Quest API...")


# Create FastAPI app
app = FastAPI(
    title=settings.app_name,
    description="""
    🏆 **Medallion Quest API**
    
    Backend API for the gamified Databricks learning platform.
    
    ## Features
    
    - 🎮 **Quests**: Fetch and manage learning quests
    - 👤 **Users**: Track user progress, XP, and achievements
    - ✅ **Validation**: Validate code submissions
    - 🏅 **Medallions**: Manage tier progression
    - 🎯 **Daily Challenges**: Fresh challenges every day with bonus XP
    - 🏆 **Leaderboard**: Compete with other learners
    - 🏅 **Achievements**: Unlock badges and earn rewards
    - 🔥 **Streak System**: Calendar, freezes, and milestones
    - 🔐 **Authentication**: JWT login, register, and protected routes
    
    ## Authentication
    
    Currently uses a demo user. Authentication coming soon!
    """,
    version=settings.app_version,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_url,
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(quests_router)
app.include_router(users_router)
app.include_router(validation_router)
app.include_router(daily_challenges_router)
app.include_router(leaderboard_router)
app.include_router(achievements_router)
app.include_router(streak_router)
app.include_router(auth_router)
app.include_router(analytics_router)


# Health check endpoint
@app.get("/health", tags=["health"])
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "app": settings.app_name,
        "version": settings.app_version,
    }


# Root endpoint
@app.get("/", tags=["root"])
async def root():
    """Root endpoint with API info"""
    return {
        "message": "🏆 Welcome to Medallion Quest API",
        "version": settings.app_version,
        "docs": "/docs",
        "health": "/health",
        "endpoints": {
            "quests": "/api/quests",
            "user_profile": "/api/user/profile",
            "user_progress": "/api/user/progress",
            "validate": "/api/validate",
            "medallions": "/api/quests/medallions/all",
            "daily_challenge": "/api/daily/today",
        }
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
