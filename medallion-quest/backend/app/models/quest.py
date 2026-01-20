"""
Quest and Medallion SQLAlchemy Models
"""

from sqlalchemy import Column, Integer, String, Text, JSON, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class Medallion(Base):
    """Medallion tier model"""
    
    __tablename__ = "medallions"
    
    id = Column(Integer, primary_key=True, index=True)
    tier = Column(String(20), unique=True, index=True, nullable=False)  # bronze, silver, gold, platinum
    name = Column(String(100), nullable=False)  # "The Ingestor"
    title = Column(String(100), nullable=False)  # "Bronze Medallion"
    description = Column(Text)
    required_xp = Column(Integer, default=0)
    icon = Column(String(10))  # Emoji
    color = Column(String(20))  # Hex color
    
    # Relationships
    quests = relationship("Quest", back_populates="medallion")
    
    def __repr__(self):
        return f"<Medallion {self.tier}: {self.name}>"


class Quest(Base):
    """Quest model"""
    
    __tablename__ = "quests"
    
    id = Column(Integer, primary_key=True, index=True)
    quest_id = Column(String(50), unique=True, index=True, nullable=False)  # e.g., "quest_bronze_001"
    name = Column(String(200), nullable=False)
    description = Column(Text)
    
    # Tier relationship
    tier = Column(String(20), ForeignKey("medallions.tier"), nullable=False)
    medallion = relationship("Medallion", back_populates="quests")
    
    # Quest details
    category = Column(String(100))  # "The Ingestor", "The Alchemist", etc.
    difficulty = Column(String(20), default="initiate")  # initiate, apprentice, master, legend
    xp_reward = Column(Integer, default=100)
    spark_cost = Column(Integer, default=15)
    estimated_time = Column(String(20))  # "45 min"
    
    # Technical content
    technical_skill = Column(String(200))
    boss_description = Column(Text)
    code_template = Column(Text)
    
    # JSON fields
    prerequisites = Column(JSON, default=[])
    objectives = Column(JSON, default=[])
    validation_hints = Column(JSON, default=[])
    validation_patterns = Column(JSON, default=[])  # Regex patterns for validation
    
    def __repr__(self):
        return f"<Quest {self.quest_id}: {self.name}>"
