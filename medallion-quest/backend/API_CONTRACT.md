"""
API Client for connecting to FastAPI backend from Next.js
This file documents the API contract for frontend integration
"""

# ============================================
# API ENDPOINTS REFERENCE
# ============================================

"""
Base URL: http://localhost:8000

# QUESTS
GET  /api/quests                    - Get all quests (with optional ?tier=bronze&status=available)
GET  /api/quests/{quest_id}         - Get specific quest
GET  /api/quests/medallions/all     - Get all medallions

# USER  
GET  /api/user/profile              - Get user profile with stats
POST /api/user/progress             - Update progress
     Body: { "action": "add_xp", "xp_amount": 350 }
     Body: { "action": "use_spark", "spark_cost": 15 }
     Body: { "action": "complete_quest" }

# VALIDATION
POST /api/validate                  - Validate code submission
     Body: { "quest_id": "quest_bronze_001", "code": "..." }

# HEALTH
GET  /health                        - Health check
GET  /                              - API info
"""
