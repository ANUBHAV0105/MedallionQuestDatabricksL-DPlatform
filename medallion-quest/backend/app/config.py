"""
Configuration settings for Medallion Quest Backend
"""

from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings"""
    
    # App Info
    app_name: str = "Medallion Quest API"
    app_version: str = "1.0.0"
    debug: bool = True
    
    # Database
    database_url: str = "sqlite:///./medallion_quest.db"
    
    # CORS - Frontend URL
    frontend_url: str = "http://localhost:3000"
    
    # JWT Settings (for future auth)
    secret_key: str = "medallion-quest-secret-key-change-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    
    # Game Settings
    spark_regen_seconds: int = 30  # Regenerate 1 spark every 30 seconds
    max_spark_energy: int = 100
    
    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    """Cached settings instance"""
    return Settings()


settings = get_settings()
