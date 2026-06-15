from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import User, PlacementProfile
from pydantic import BaseModel

router = APIRouter(prefix="/api/auth", tags=["auth"])

class LoginRequest(BaseModel):
    email: str
    password: str

class SignupRequest(BaseModel):
    email: str
    password: str
    full_name: str

class SettingsUpdateRequest(BaseModel):
    attendance_target: float
    budget_target: float
    sleep_target: float
    preferred_study_time: str
    interests: str
    placement_target_company: str

@router.post("/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if not user or user.hashed_password != req.password:
        # For mock convenience, let's create a default user if they log in with test/test or if it's the first time
        if req.email == "test@student.com" and req.password == "password":
            user = User(
                email="test@student.com",
                hashed_password="password",
                full_name="J N KAVYA SREE",
                attendance_target=75.0,
                budget_target=5000.0,
                sleep_target=8.0
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            
            # Seed placement profile
            profile = PlacementProfile(user_id=user.id, target_company="Amazon")
            db.add(profile)
            db.commit()
        else:
            raise HTTPException(status_code=400, detail="Invalid email or password")
            
    return {"token": "mock-cognito-jwt-token", "user_id": user.id, "email": user.email, "full_name": user.full_name}

@router.post("/signup")
def signup(req: SignupRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == req.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="User already exists")
        
    user = User(
        email=req.email,
        hashed_password=req.password,
        full_name=req.full_name
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Create matching placement profile
    profile = PlacementProfile(user_id=user.id, target_company="Amazon")
    db.add(profile)
    db.commit()
    
    return {"message": "User registered successfully", "user_id": user.id}

@router.get("/user/{user_id}")
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "attendance_target": user.attendance_target,
        "budget_target": user.budget_target,
        "sleep_target": user.sleep_target,
        "preferred_study_time": user.preferred_study_time,
        "interests": user.interests,
        "placement_target_company": user.placement_target_company
    }

@router.put("/user/{user_id}/settings")
def update_settings(user_id: int, req: SettingsUpdateRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user.attendance_target = req.attendance_target
    user.budget_target = req.budget_target
    user.sleep_target = req.sleep_target
    user.preferred_study_time = req.preferred_study_time
    user.interests = req.interests
    user.placement_target_company = req.placement_target_company
    
    # Sync with placement profile target company
    profile = db.query(PlacementProfile).filter(PlacementProfile.user_id == user_id).first()
    if profile:
        profile.target_company = req.placement_target_company
        
    db.commit()
    return {"message": "Settings updated successfully"}
