# Medallion Quest - FastAPI Backend

A Python FastAPI backend for The Medallion Quest gamified learning platform.

## 🚀 Quick Start

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn app.main:app --reload --port 8000
```

API available at: **http://localhost:8000**

API Docs: **http://localhost:8000/docs** (Swagger UI)

## 📁 Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app entry point
│   ├── config.py            # Settings & configuration
│   ├── database.py          # SQLAlchemy setup
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py          # User SQLAlchemy model
│   │   ├── quest.py         # Quest SQLAlchemy model
│   │   └── progress.py      # Progress tracking model
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── user.py          # User Pydantic schemas
│   │   ├── quest.py         # Quest Pydantic schemas
│   │   └── validation.py    # Validation schemas
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── quests.py        # /api/quests endpoints
│   │   ├── users.py         # /api/user endpoints
│   │   └── validation.py    # /api/validate endpoint
│   ├── services/
│   │   ├── __init__.py
│   │   ├── quest_service.py
│   │   ├── user_service.py
│   │   └── validation_service.py
│   └── data/
│       └── seed_data.py     # Initial quest/medallion data
├── requirements.txt
└── README.md
```

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/quests` | Get all quests with optional filters |
| GET | `/api/quests/{quest_id}` | Get specific quest details |
| GET | `/api/user/profile` | Get current user profile |
| POST | `/api/user/progress` | Update user XP/progress |
| POST | `/api/validate` | Validate code submission |
| GET | `/api/medallions` | Get all medallion tiers |
| GET | `/health` | Health check endpoint |

## 🛠️ Tech Stack

- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - ORM for database
- **Pydantic** - Data validation
- **SQLite** - Database (easily swap for PostgreSQL)
- **Uvicorn** - ASGI server
