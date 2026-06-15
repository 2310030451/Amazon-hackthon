from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from services.copilot import CopilotEngineService

router = APIRouter(prefix="/api/copilot", tags=["copilot"])

@router.get("/suggestions/{user_id}")
def get_copilot_suggestions(user_id: int, db: Session = Depends(get_db)):
    suggestions = CopilotEngineService.generate_suggestions(db, user_id)
    return suggestions
