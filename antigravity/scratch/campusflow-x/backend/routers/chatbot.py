from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import User, AcademicSchedule
from services.vector_rag import VectorRAGService
from pydantic import BaseModel
import datetime

router = APIRouter(prefix="/api/chatbot", tags=["chatbot"])

class ChatRequest(BaseModel):
    user_id: int
    message: str
    history: list[dict] = [] # List of {"role": "user"|"assistant", "content": "text"}

@router.post("/ask")
def ask_chatbot(req: ChatRequest, db: Session = Depends(get_db)):
    user_msg = req.message
    user_msg_lower = user_msg.lower()
    user_id = req.user_id
    
    # 1. Fetch user context & preferences
    user = db.query(User).filter(User.id == user_id).first()
    user_name = user.full_name if user else "Student"
    target_comp = user.placement_target_company if user else "Amazon"
    
    # 2. RAG Document Retrieval
    rag_context = VectorRAGService.query(user_msg)
    
    # 3. DB Queries for personalized schedule answers
    schedules_str = ""
    if "exam" in user_msg_lower or "schedule" in user_msg_lower or "class" in user_msg_lower or "tomorrow" in user_msg_lower:
        today = datetime.date.today()
        upcoming = db.query(AcademicSchedule).filter(
            AcademicSchedule.user_id == user_id,
            AcademicSchedule.date >= today
        ).order_by(AcademicSchedule.date).all()
        
        if upcoming:
            schedules_str = "Your upcoming schedule items:\n" + "\n".join(
                f"- {item.type.upper()}: {item.title} on {item.date.strftime('%Y-%m-%d')} at {item.start_time}"
                for item in upcoming[:3]
            )
        else:
            schedules_str = "You have no upcoming schedule items recorded in your planner."

    # 4. Generate Personalized response simulating Bedrock Claude model
    response_content = ""
    
    # Check for direct database questions
    if "next exam" in user_msg_lower or "when is my exam" in user_msg_lower:
        exams = db.query(AcademicSchedule).filter(
            AcademicSchedule.user_id == user_id,
            AcademicSchedule.type == "exam",
            AcademicSchedule.date >= datetime.date.today()
        ).order_by(AcademicSchedule.date).all()
        if exams:
            response_content = f"Hi {user_name}! Your next exam is **{exams[0].title}** scheduled on **{exams[0].date.strftime('%A, %d %B %Y')}** at {exams[0].start_time} in {exams[0].location}."
        else:
            response_content = f"Hi {user_name}, I don't see any upcoming exams in your planner. You can upload an exam notice to automatically extract dates, or add them manually."
            
    elif "tomorrow" in user_msg_lower or "schedule for tomorrow" in user_msg_lower or "my class tomorrow" in user_msg_lower:
        tomorrow = datetime.date.today() + datetime.timedelta(days=1)
        items = db.query(AcademicSchedule).filter(
            AcademicSchedule.user_id == user_id,
            AcademicSchedule.date == tomorrow
        ).all()
        if items:
            event_list = "\n".join(f"- **{i.title}** ({i.type}) at {i.start_time or 'All Day'} - Location: {i.location}" for i in items)
            response_content = f"Here is your planner schedule for tomorrow ({tomorrow.strftime('%d %B')}):\n\n{event_list}"
        else:
            response_content = f"You have a free day tomorrow, {user_name}! No classes or deadlines scheduled. Great time to catch up on some self-study or relax."
            
    elif "bus" in user_msg_lower or "transport" in user_msg_lower or "route" in user_msg_lower:
        response_content = f"🚌 **Campus Transport Info** (Personalized for {user_name}):\n\n{rag_context}\n\n*Pro-tip: Route 12 directly serves Block C, matching your CSE classes!*"
        
    elif "block c" in user_msg_lower or "where is c" in user_msg_lower or "cse department" in user_msg_lower:
        response_content = f"📍 **Campus Navigation**:\n\n{rag_context}\n\nNeed directions from the main gate? Block C is on the east side, right behind the central library."
        
    elif "hostel fee" in user_msg_lower or "fee" in user_msg_lower or "tuition" in user_msg_lower:
        response_content = f"💰 **Fee Details & Policies**:\n\n{rag_context}\n\nIf you have uploaded a fee notice, its deadline will be added to your planner timeline."
        
    elif "placement" in user_msg_lower or "eligible" in user_msg_lower or "amazon" in user_msg_lower or "recruit" in user_msg_lower:
        response_content = f"🚀 **Placement cell guidelines**:\n\n{rag_context}\n\nFor your target company **{target_comp}**, make sure you maintain a CGPA > 8.0 and complete the recommended roadmap in the placement section."

    else:
        # Fallback RAG response simulating Claude's conversational intelligence
        response_content = f"Hello {user_name}! Based on your campus handbook and preferences (Interests: {user.interests if user else 'N/A'}, Target Company: {target_comp}):\n\n"
        if rag_context and "No specific document" not in rag_context:
            response_content += f"{rag_context}\n\nIs there anything specific you would like to know about this?"
        else:
            response_content += f"I couldn't find a direct document matching your query in the campus records. However, as your campus copilot, I can help you manage your timetable, summarize notices, or analyze your resume. What can I do for you today?"

    return {
        "message": response_content,
        "timestamp": datetime.datetime.now().isoformat()
    }
