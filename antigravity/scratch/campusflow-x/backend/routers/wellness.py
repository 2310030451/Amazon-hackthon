from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import WellnessLog
from services.ai_bedrock import AIBedrockService
from pydantic import BaseModel
import datetime

router = APIRouter(prefix="/api/wellness", tags=["wellness"])

class WellnessLogRequest(BaseModel):
    user_id: int
    sleep_hours: float
    stress_level: int # 1 - 10
    screen_time_hours: float
    mood: str # happy, stressed, tired, neutral, energetic
    study_hours: float
    date: str # YYYY-MM-DD

@router.get("/{user_id}")
def get_wellness_logs(user_id: int, db: Session = Depends(get_db)):
    logs = db.query(WellnessLog).filter(
        WellnessLog.user_id == user_id
    ).order_by(WellnessLog.date.desc()).all()
    return logs

@router.post("/log")
def log_wellness_metrics(req: WellnessLogRequest, db: Session = Depends(get_db)):
    try:
        parsed_date = datetime.datetime.strptime(req.date, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format, use YYYY-MM-DD")
        
    # Analyze risk via Bedrock logic
    coaching = AIBedrockService.get_wellness_coaching(
        req.sleep_hours, req.stress_level, req.screen_time_hours, req.study_hours, req.mood
    )
    
    # Check if a log already exists for this date, if so overwrite it
    existing = db.query(WellnessLog).filter(
        WellnessLog.user_id == req.user_id,
        WellnessLog.date == parsed_date
    ).first()
    
    if existing:
        existing.sleep_hours = req.sleep_hours
        existing.stress_level = req.stress_level
        existing.screen_time_hours = req.screen_time_hours
        existing.mood = req.mood
        existing.study_hours = req.study_hours
        existing.burnout_risk = coaching["burnout_risk"]
        log = existing
    else:
        log = WellnessLog(
            user_id=req.user_id,
            date=parsed_date,
            sleep_hours=req.sleep_hours,
            stress_level=req.stress_level,
            screen_time_hours=req.screen_time_hours,
            mood=req.mood,
            study_hours=req.study_hours,
            burnout_risk=coaching["burnout_risk"]
        )
        db.add(log)
        
    db.commit()
    db.refresh(log)
    
    return {
        "log": log,
        "coaching": coaching
    }

@router.get("/assessment/{user_id}")
def get_burnout_assessment(user_id: int, db: Session = Depends(get_db)):
    latest_log = db.query(WellnessLog).filter(
        WellnessLog.user_id == user_id
    ).order_by(WellnessLog.date.desc()).first()
    
    if not latest_log:
        # Return a baseline default if no logs exist
        return {
            "burnout_risk": "low",
            "risk_score": 20,
            "status": "Healthy",
            "tips": ["Log your daily stats to get wellness coach insights."],
            "latest_log": None
        }
        
    coaching = AIBedrockService.get_wellness_coaching(
        latest_log.sleep_hours,
        latest_log.stress_level,
        latest_log.screen_time_hours,
        latest_log.study_hours,
        latest_log.mood
    )
    
    return {
        "burnout_risk": latest_log.burnout_risk,
        "risk_score": coaching["risk_score"],
        "status": coaching["wellness_status"],
        "tips": coaching["tips"],
        "latest_log": {
            "sleep_hours": latest_log.sleep_hours,
            "stress_level": latest_log.stress_level,
            "screen_time_hours": latest_log.screen_time_hours,
            "mood": latest_log.mood,
            "study_hours": latest_log.study_hours,
            "date": latest_log.date.strftime('%Y-%m-%d')
        }
    }
