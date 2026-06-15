from sqlalchemy import Column, Integer, String, Float, Boolean, Date, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
import datetime
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    role = Column(String, default="student")
    
    # Preferences / Configuration
    attendance_target = Column(Float, default=75.0)
    budget_target = Column(Float, default=5000.0)  # Monthly budget
    sleep_target = Column(Float, default=8.0)       # Target sleep hours
    preferred_study_time = Column(String, default="Evening") # Morning, Afternoon, Evening, Night
    interests = Column(String, default="Coding, AI, Sports") # Comma separated
    placement_target_company = Column(String, default="Amazon")

    # Relationships
    schedules = relationship("AcademicSchedule", back_populates="user", cascade="all, delete-orphan")
    expenses = relationship("Expense", back_populates="user", cascade="all, delete-orphan")
    wellness_logs = relationship("WellnessLog", back_populates="user", cascade="all, delete-orphan")
    placement_profile = relationship("PlacementProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")


class NoticeDocument(Base):
    __tablename__ = "notices"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True, nullable=False)
    raw_text = Column(Text, nullable=True)
    summary = Column(Text, nullable=True)
    urgency = Column(String, default="medium") # high, medium, low
    deadlines = Column(String, nullable=True)  # Comma separated or JSON string
    exam_dates = Column(String, nullable=True) # Comma separated or JSON string
    fee_deadlines = Column(String, nullable=True)
    category = Column(String, default="general") # exam, fees, transport, placement, holiday, general
    uploaded_at = Column(DateTime, default=datetime.datetime.utcnow)
    file_path = Column(String, nullable=True)


class AcademicSchedule(Base):
    __tablename__ = "schedules"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String, nullable=False)
    type = Column(String, nullable=False) # class, study, exam, assignment_due
    date = Column(Date, nullable=False)
    start_time = Column(String, nullable=True) # HH:MM
    end_time = Column(String, nullable=True)   # HH:MM
    location = Column(String, nullable=True)
    attendance_status = Column(String, default="pending") # present, absent, pending, not_applicable
    syllabus_covered = Column(String, nullable=True)
    is_rescheduled = Column(Boolean, default=False)

    user = relationship("User", back_populates="schedules")


class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    category = Column(String, default="food") # food, transport, books, entertainment, hostel, other
    date = Column(Date, nullable=False)
    receipt_url = Column(String, nullable=True)
    mock_extracted_text = Column(Text, nullable=True)

    user = relationship("User", back_populates="expenses")


class WellnessLog(Base):
    __tablename__ = "wellness_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    date = Column(Date, nullable=False)
    sleep_hours = Column(Float, default=8.0)
    stress_level = Column(Integer, default=5) # 1 - 10
    screen_time_hours = Column(Float, default=4.0)
    mood = Column(String, default="neutral") # happy, stressed, tired, neutral, energetic
    study_hours = Column(Float, default=4.0)
    burnout_risk = Column(String, default="low") # low, medium, high

    user = relationship("User", back_populates="wellness_logs")


class PlacementProfile(Base):
    __tablename__ = "placement_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    resume_score = Column(Integer, default=70) # 0-100
    resume_feedback = Column(Text, nullable=True)
    dsa_challenges_completed = Column(Integer, default=0)
    mock_interview_count = Column(Integer, default=0)
    current_roadmap_step = Column(Integer, default=1)
    target_company = Column(String, default="Amazon")

    user = relationship("User", back_populates="placement_profile")
