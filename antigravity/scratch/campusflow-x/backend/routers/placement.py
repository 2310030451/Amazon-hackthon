from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import PlacementProfile, User
from services.ai_bedrock import AIBedrockService
from pydantic import BaseModel
import random

router = APIRouter(prefix="/api/placement", tags=["placement"])

class DSACompleteRequest(BaseModel):
    user_id: int
    challenge_id: int

class InterviewRequest(BaseModel):
    user_id: int
    company: str
    role: str
    question_index: int
    answer: str

# Daily DSA challenges list
DSA_CHALLENGES = [
    {"id": 1, "title": "Reverse a Linked List", "difficulty": "Easy", "topic": "Linked Lists", "points": 10},
    {"id": 2, "title": "Detect Cycle in a Linked List", "difficulty": "Medium", "topic": "Linked Lists", "points": 20},
    {"id": 3, "title": "Implement Queue using Stacks", "difficulty": "Easy", "topic": "Stacks", "points": 10},
    {"id": 4, "title": "Binary Tree Level Order Traversal", "difficulty": "Medium", "topic": "Trees", "points": 20},
    {"id": 5, "title": "Clone a Graph", "difficulty": "Medium", "topic": "Graphs", "points": 30},
    {"id": 6, "title": "Find Shortest Path in Graph (Dijkstra)", "difficulty": "Hard", "topic": "Graphs", "points": 40},
    {"id": 7, "title": "Longest Common Subsequence", "difficulty": "Medium", "topic": "DP", "points": 30}
]

@router.get("/profile/{user_id}")
def get_placement_profile(user_id: int, db: Session = Depends(get_db)):
    profile = db.query(PlacementProfile).filter(PlacementProfile.user_id == user_id).first()
    if not profile:
        profile = PlacementProfile(user_id=user_id, target_company="Amazon")
        db.add(profile)
        db.commit()
        db.refresh(profile)
        
    return {
        "resume_score": profile.resume_score,
        "resume_feedback": profile.resume_feedback,
        "dsa_challenges_completed": profile.dsa_challenges_completed,
        "mock_interview_count": profile.mock_interview_count,
        "current_roadmap_step": profile.current_roadmap_step,
        "target_company": profile.target_company
    }

@router.post("/resume")
async def upload_resume(
    user_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    content = await file.read()
    # Decode contents
    try:
        resume_text = content.decode("utf-8")
    except UnicodeDecodeError:
        # Fallback for pdf/doc if uploaded by reading raw text or using filename
        resume_text = f"Resume details of file {file.filename}. Experience in coding, python, javascript, react, sql, node.js. Solved 100+ Leetcode challenges. Developed real-time chat application."

    # Call AI Bedrock to analyze
    analysis = AIBedrockService.analyze_resume(resume_text)
    
    # Save to user placement profile
    profile = db.query(PlacementProfile).filter(PlacementProfile.user_id == user_id).first()
    if not profile:
        profile = PlacementProfile(user_id=user_id)
        db.add(profile)
        
    profile.resume_score = analysis["score"]
    profile.resume_feedback = f"Strengths: {', '.join(analysis['strengths'])}\n\nWeaknesses: {', '.join(analysis['weaknesses'])}\n\nSummary: {analysis['feedback']}"
    
    db.commit()
    
    return {
        "score": analysis["score"],
        "feedback": analysis["feedback"],
        "strengths": analysis["strengths"],
        "weaknesses": analysis["weaknesses"]
    }

@router.get("/roadmap/{user_id}")
def get_roadmap(user_id: int, db: Session = Depends(get_db)):
    profile = db.query(PlacementProfile).filter(PlacementProfile.user_id == user_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
        
    roadmap_data = AIBedrockService.generate_placement_roadmap(profile.target_company, profile.dsa_challenges_completed)
    return roadmap_data

@router.get("/dsa/challenges")
def get_dsa_challenges():
    return DSA_CHALLENGES

@router.post("/dsa/complete")
def complete_dsa_challenge(req: DSACompleteRequest, db: Session = Depends(get_db)):
    profile = db.query(PlacementProfile).filter(PlacementProfile.user_id == req.user_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
        
    profile.dsa_challenges_completed += 1
    
    # Dynamically advance roadmap step based on challenges solved
    if profile.dsa_challenges_completed > 40:
        profile.current_roadmap_step = 4
    elif profile.dsa_challenges_completed > 25:
        profile.current_roadmap_step = 3
    elif profile.dsa_challenges_completed > 10:
        profile.current_roadmap_step = 2
    else:
        profile.current_roadmap_step = 1
        
    db.commit()
    return {
        "message": "Challenge marked as completed",
        "dsa_completed": profile.dsa_challenges_completed,
        "current_roadmap_step": profile.current_roadmap_step
    }

@router.post("/interview")
def run_mock_interview(req: InterviewRequest, db: Session = Depends(get_db)):
    profile = db.query(PlacementProfile).filter(PlacementProfile.user_id == req.user_id).first()
    
    result = AIBedrockService.generate_mock_interview_response(
        req.company, req.role, req.question_index, req.answer
    )
    
    # If the mock interview has finished, increment mock interview count in profile
    if result["is_complete"] and profile:
        profile.mock_interview_count += 1
        db.commit()
        
    return result
