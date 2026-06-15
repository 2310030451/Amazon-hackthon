from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base, SessionLocal
from routers import auth, notices, planner, chatbot, placement, expenses, wellness, copilot
import models
import datetime

# Create SQLite Database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CampusFlow X API",
    description="Backend Service for CampusFlow X Student OS",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In development, allow all
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount all feature routers
app.include_router(auth.router)
app.include_router(notices.router)
app.include_router(planner.router)
app.include_router(chatbot.router)
app.include_router(placement.router)
app.include_router(expenses.router)
app.include_router(wellness.router)
app.include_router(copilot.router)

# Seed database on startup if empty
@app.on_event("startup")
def seed_database():
    db = SessionLocal()
    try:
        # Check if users exist
        user_count = db.query(models.User).count()
        if user_count == 0:
            print("Seeding database with demo student data...")
            # Create student user
            student = models.User(
                email="test@student.com",
                hashed_password="password",
                full_name="J N KAVYA SREE",
                attendance_target=75.0,
                budget_target=5000.0,
                sleep_target=8.0,
                preferred_study_time="Evening",
                interests="Coding, Machine Learning, Web Dev",
                placement_target_company="Amazon"
            )
            db.add(student)
            db.commit()
            db.refresh(student)

            # Create placement profile
            placement = models.PlacementProfile(
                user_id=student.id,
                resume_score=68,
                resume_feedback="Strengths: Technical knowledge.\nWeaknesses: Lacks action verbs and formatting. Needs projects.",
                dsa_challenges_completed=3,
                mock_interview_count=0,
                current_roadmap_step=1,
                target_company="Amazon"
            )
            db.add(placement)

            # Create initial class timetable / schedules
            today = datetime.date.today()
            
            # Yesterday classes (for attendance demonstration)
            yesterday = today - datetime.timedelta(days=1)
            class1 = models.AcademicSchedule(
                user_id=student.id,
                title="Computer Networks (CS301)",
                type="class",
                date=yesterday,
                start_time="09:00",
                end_time="10:30",
                location="Block C, Room 201",
                attendance_status="present"
            )
            class2 = models.AcademicSchedule(
                user_id=student.id,
                title="Database Systems (CS302)",
                type="class",
                date=yesterday,
                start_time="11:00",
                end_time="12:30",
                location="Block C, Room 202",
                attendance_status="absent" # Missed class for re-planner demo
            )
            class3 = models.AcademicSchedule(
                user_id=student.id,
                title="Software Engineering (CS303)",
                type="class",
                date=yesterday,
                start_time="14:00",
                end_time="15:30",
                location="Block C, Room 203",
                attendance_status="absent" # Missed class for re-planner demo
            )
            
            # Today classes
            class4 = models.AcademicSchedule(
                user_id=student.id,
                title="Computer Networks (CS301)",
                type="class",
                date=today,
                start_time="09:00",
                end_time="10:30",
                location="Block C, Room 201",
                attendance_status="pending"
            )
            class5 = models.AcademicSchedule(
                user_id=student.id,
                title="Database Systems (CS302)",
                type="class",
                date=today,
                start_time="11:00",
                end_time="12:30",
                location="Block C, Room 202",
                attendance_status="pending"
            )
            
            # Assignment deadline tomorrow
            tomorrow = today + datetime.timedelta(days=1)
            assignment = models.AcademicSchedule(
                user_id=student.id,
                title="Software Engineering Mini Project Outline",
                type="assignment_due",
                date=tomorrow,
                start_time="23:59",
                end_time="23:59",
                location="Submit on Portal",
                attendance_status="not_applicable"
            )

            # Exam in 5 days
            exam_day = today + datetime.timedelta(days=5)
            exam = models.AcademicSchedule(
                user_id=student.id,
                title="Midterm: Database Systems (CS302)",
                type="exam",
                date=exam_day,
                start_time="10:00",
                end_time="12:00",
                location="Block C, Exam Hall A",
                attendance_status="pending"
            )

            db.add_all([class1, class2, class3, class4, class5, assignment, exam])

            # Seed some expenses
            expense1 = models.Expense(
                user_id=student.id,
                title="Starbucks Coffee",
                amount=380.0,
                category="food",
                date=yesterday
            )
            expense2 = models.Expense(
                user_id=student.id,
                title="Semester Textbooks",
                amount=1200.0,
                category="books",
                date=today
            )
            db.add_all([expense1, expense2])

            # Seed wellness log for yesterday
            wellness_log = models.WellnessLog(
                user_id=student.id,
                date=yesterday,
                sleep_hours=5.5, # Low sleep
                stress_level=8,  # High stress
                screen_time_hours=8.5,
                mood="tired",
                study_hours=6.0,
                burnout_risk="high"
            )
            db.add(wellness_log)
            
            db.commit()
            print("Database seeded successfully.")
    except Exception as e:
        print(f"Error seeding database: {e}")
    finally:
        db.close()

@app.get("/")
def read_root():
    return {"message": "CampusFlow X API is online and fully functional."}
