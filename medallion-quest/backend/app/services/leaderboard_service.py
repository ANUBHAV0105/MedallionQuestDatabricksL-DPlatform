"""
Leaderboard Service - Business logic for user rankings
"""

from typing import List, Dict, Optional
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.models.user import User
from app.models.progress import QuestCompletion


class LeaderboardService:
    """Service for leaderboard operations"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_leaderboard(
        self, 
        limit: int = 10,
        time_period: Optional[str] = None  # 'daily', 'weekly', 'monthly', 'all_time'
    ) -> List[Dict]:
        """Get the top users by XP"""
        query = self.db.query(User).order_by(desc(User.total_xp))
        
        if limit:
            query = query.limit(limit)
        
        users = query.all()
        
        leaderboard = []
        for rank, user in enumerate(users, 1):
            leaderboard.append({
                "rank": rank,
                "user_id": user.id,
                "username": user.username,
                "avatar_url": user.avatar_url,
                "title": user.title,
                "level": user.level,
                "xp": user.xp,
                "total_xp": user.total_xp,
                "quests_completed": user.quests_completed,
                "streak": user.streak,
                "tier": self._get_tier_from_xp(user.total_xp),
            })
        
        return leaderboard
    
    def get_user_rank(self, user_id: int) -> Dict:
        """Get a specific user's rank on the leaderboard"""
        # Count users with more XP
        higher_ranked = self.db.query(User).filter(
            User.total_xp > self.db.query(User.total_xp).filter(User.id == user_id).scalar()
        ).count()
        
        rank = higher_ranked + 1
        total_users = self.db.query(User).count()
        
        user = self.db.query(User).filter(User.id == user_id).first()
        
        if not user:
            return {"rank": 0, "total_users": total_users}
        
        return {
            "rank": rank,
            "total_users": total_users,
            "percentile": round((1 - (rank / total_users)) * 100, 1) if total_users > 0 else 100,
            "user": {
                "username": user.username,
                "level": user.level,
                "xp": user.xp,
                "total_xp": user.total_xp,
            }
        }
    
    def get_leaderboard_by_category(
        self, 
        category: str,  # 'xp', 'quests', 'streak', 'accuracy'
        limit: int = 10
    ) -> List[Dict]:
        """Get leaderboard for a specific category"""
        if category == 'xp':
            query = self.db.query(User).order_by(desc(User.total_xp))
        elif category == 'quests':
            query = self.db.query(User).order_by(desc(User.quests_completed))
        elif category == 'streak':
            query = self.db.query(User).order_by(desc(User.streak))
        else:
            query = self.db.query(User).order_by(desc(User.total_xp))
        
        users = query.limit(limit).all()
        
        leaderboard = []
        for rank, user in enumerate(users, 1):
            value = getattr(user, {
                'xp': 'total_xp',
                'quests': 'quests_completed',
                'streak': 'streak',
            }.get(category, 'total_xp'))
            
            leaderboard.append({
                "rank": rank,
                "user_id": user.id,
                "username": user.username,
                "avatar_url": user.avatar_url,
                "level": user.level,
                "value": value,
                "category": category,
            })
        
        return leaderboard
    
    def _get_tier_from_xp(self, total_xp: int) -> str:
        """Get tier based on total XP"""
        if total_xp >= 50000:
            return "platinum"
        elif total_xp >= 20000:
            return "gold"
        elif total_xp >= 5000:
            return "silver"
        return "bronze"
    
    def create_mock_users(self) -> None:
        """Create mock users for leaderboard (demo purposes)"""
        mock_users = [
            {"username": "LakehouseLegend", "total_xp": 85000, "level": 15, "quests_completed": 45, "streak": 30},
            {"username": "DeltaMaster", "total_xp": 62000, "level": 12, "quests_completed": 38, "streak": 21},
            {"username": "SparkNinja", "total_xp": 48000, "level": 10, "quests_completed": 32, "streak": 14},
            {"username": "CloudArchitect", "total_xp": 35000, "level": 8, "quests_completed": 25, "streak": 7},
            {"username": "DataAlchemist", "total_xp": 28000, "level": 7, "quests_completed": 20, "streak": 10},
            {"username": "PipelineWizard", "total_xp": 22000, "level": 6, "quests_completed": 18, "streak": 5},
            {"username": "StreamSeeker", "total_xp": 15000, "level": 5, "quests_completed": 14, "streak": 3},
            {"username": "BronzeBuilder", "total_xp": 8000, "level": 4, "quests_completed": 10, "streak": 2},
        ]
        
        for i, mock_data in enumerate(mock_users):
            # Check if user exists
            existing = self.db.query(User).filter(User.username == mock_data["username"]).first()
            if not existing:
                user = User(
                    username=mock_data["username"],
                    email=f"{mock_data['username'].lower()}@example.com",
                    title=self._get_title_from_level(mock_data["level"]),
                    xp=mock_data["total_xp"] % 10000,
                    total_xp=mock_data["total_xp"],
                    level=mock_data["level"],
                    quests_completed=mock_data["quests_completed"],
                    streak=mock_data["streak"],
                )
                self.db.add(user)
        
        self.db.commit()
    
    def _get_title_from_level(self, level: int) -> str:
        """Get title from level"""
        titles = {
            1: "Data Novice",
            2: "Spark Initiate", 
            3: "Cloud Fetcher",
            4: "Stream Apprentice",
            5: "Pipeline Builder",
            6: "Delta Specialist",
            7: "Lake Architect",
            8: "Data Alchemist",
            9: "Platinum Sage",
            10: "Lakehouse Master",
            15: "Lakehouse Legend",
        }
        return titles.get(level, f"Level {level} Expert")
