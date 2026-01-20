# Routers package
from app.routers.quests import router as quests_router
from app.routers.users import router as users_router
from app.routers.validation import router as validation_router
from app.routers.daily_challenges import router as daily_challenges_router
from app.routers.leaderboard import router as leaderboard_router
from app.routers.achievements import router as achievements_router
from app.routers.streak import router as streak_router
from app.routers.auth import router as auth_router
from app.routers.analytics import router as analytics_router

__all__ = [
    "quests_router", 
    "users_router", 
    "validation_router", 
    "daily_challenges_router",
    "leaderboard_router",
    "achievements_router",
    "streak_router",
    "auth_router",
    "analytics_router",
]






