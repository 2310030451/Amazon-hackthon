from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import AcademicSchedule, User
from pydantic import BaseModel
import datetime

router = APIRouter(prefix="/api/planner", tags=["planner"])

class ScheduleCreateRequest(BaseModel):
    user_id: int
    title: str
    type: str # class, study, exam, assignment_due
    date: str # YYYY-MM-DD
    start_time: str
    end_time: str
    location: str

class AttendanceUpdateRequest(BaseModel):
    attendance_status: str # present, absent, pending, not_applicable

@router.get("/{user_id}")
def get_user_schedule(user_id: int, db: Session = Depends(get_db)):
    schedules = db.query(AcademicSchedule).filter(
        AcademicSchedule.user_id == user_id
    ).order_by(AcademicSchedule.date, AcademicSchedule.start_time).all()
    return schedules

@router.post("/")
def create_schedule_item(req: ScheduleCreateRequest, db: Session = Depends(get_db)):
    try:
        parsed_date = datetime.datetime.strptime(req.date, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format, use YYYY-MM-DD")
        
    item = AcademicSchedule(
        user_id=req.user_id,
        title=req.title,
        type=req.type,
        date=parsed_date,
        start_time=req.start_time,
        end_time=req.end_time,
        location=req.location,
        attendance_status="pending" if req.type == "class" else "not_applicable"
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.put("/{schedule_id}/attendance")
def update_attendance(schedule_id: int, req: AttendanceUpdateRequest, db: Session = Depends(get_db)):
    item = db.query(AcademicSchedule).filter(AcademicSchedule.id == schedule_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Schedule item not found")
        
    item.attendance_status = req.attendance_status
    db.commit()
    db.refresh(item)
    return item

@router.post("/{user_id}/replan")
def trigger_dynamic_replan(user_id: int, db: Session = Depends(get_db)):
    """
    Adapts the student's planner.
    Finds missed classes or upcoming exams and injects dynamic study blocks.
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    today = datetime.date.today()
    week_later = today + datetime.timedelta(days=7)
    
    # 1. Identify missed classes in the last 7 days
    week_ago = today - datetime.timedelta(days=7)
    missed_classes = db.query(AcademicSchedule).filter(
        AcademicSchedule.user_id == user_id,
        AcademicSchedule.type == "class",
        AcademicSchedule.attendance_status == "absent",
        AcademicSchedule.date >= week_ago
    ).all()
    
    # 2. Identify exams in the next 7 days
    upcoming_exams = db.query(AcademicSchedule).filter(
        AcademicSchedule.user_id == user_id,
        AcademicSchedule.type == "exam",
        AcademicSchedule.date >= today,
        AcademicSchedule.date <= week_later
    ).all()
    
    actions_taken = []
    
    # Injected study times based on user preferences
    study_time_map = {
        "Morning": ("08:00", "10:00"),
        "Afternoon": ("14:00", "16:00"),
        "Evening": ("18:00", "20:00"),
        "Night": ("21:00", "23:00")
    }
    start_t, end_t = study_time_map.get(user.preferred_study_time, ("18:00", "20:00"))
    
    # Restructure: Add make-up sessions for missed classes
    for mc in missed_classes:
        # Check if we already scheduled a make-up study session for this missed class title
        study_title = f"AI Make-up Study: {mc.title} Revision"
        existing = db.query(AcademicSchedule).filter(
            AcademicSchedule.user_id == user_id,
            AcademicSchedule.title == study_title,
            AcademicSchedule.date >= today
        ).first()
        
        if not existing:
            # Plan it for tomorrow or next day
            study_date = today + datetime.timedelta(days=1)
            new_study = AcademicSchedule(
                user_id=user_id,
                title=study_title,
                type="study",
                date=study_date,
                start_time=start_t,
                end_time=end_t,
                location="Hostel Study Room / Library",
                attendance_status="not_applicable",
                syllabus_covered="Review materials missed in class.",
                is_rescheduled=True
            )
            db.add(new_study)
            actions_taken.append(f"Scheduled make-up study session for missed class '{mc.title}' on {study_date.strftime('%Y-%m-%d')} at {start_t}.")
            
    # Restructure: Add intensive exam prep blocks for upcoming exams
    for exam in upcoming_exams:
        # Add a 2-hour daily study block leading up to the exam
        for i in range(1, 4): # 3 days before exam
            prep_date = exam.date - datetime.timedelta(days=i)
            if prep_date >= today:
                prep_title = f"AI Exam Prep: {exam.title} Revision"
                existing = db.query(AcademicSchedule).filter(
                    AcademicSchedule.user_id == user_id,
                    AcademicSchedule.title == prep_title,
                    AcademicSchedule.date == prep_date
                ).first()
                
                if not existing:
                    new_prep = AcademicSchedule(
                        user_id=user_id,
                        title=prep_title,
                        type="study",
                        date=prep_date,
                        start_time=start_t,
                        end_time=end_t,
                        location="Library Quiet Zone",
                        attendance_status="not_applicable",
                        is_rescheduled=True
                    )
                    db.add(new_prep)
                    actions_taken.append(f"Injected intensive prep session for exam '{exam.title}' on {prep_date.strftime('%Y-%m-%d')} at {start_t}.")

    db.commit()
    
    if not actions_taken:
        return {"status": "optimized", "message": "Your current schedule is fully optimized. No missed classes or upcoming urgent exams found.", "actions": []}
        
    return {
        "status": "restructured",
        "message": f"Planner dynamically updated! Added {len(actions_taken)} extra study blocks based on missed classes or exams.",
        "actions": actions_taken
    }

@router.delete("/{schedule_id}")
def delete_schedule_item(schedule_id: int, db: Session = Depends(get_db)):
    item = db.query(AcademicSchedule).filter(AcademicSchedule.id == schedule_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Schedule item not found")
    db.delete(item)
    db.commit()
    return {"message": "Event deleted"}
