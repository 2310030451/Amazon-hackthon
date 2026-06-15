from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Expense, User
from services.ocr_s3 import MockS3OCRService
from pydantic import BaseModel
import datetime
import re

router = APIRouter(prefix="/api/expenses", tags=["expenses"])

class ExpenseCreateRequest(BaseModel):
    user_id: int
    title: str
    amount: float
    category: str # food, transport, books, entertainment, hostel, other
    date: str # YYYY-MM-DD

@router.get("/{user_id}")
def get_user_expenses(user_id: int, db: Session = Depends(get_db)):
    expenses = db.query(Expense).filter(Expense.user_id == user_id).order_by(Expense.date.desc()).all()
    user = db.query(User).filter(User.id == user_id).first()
    
    total_spent = sum(e.amount for e in expenses)
    budget_target = user.budget_target if user else 5000.0
    
    # Check warning conditions
    warning_triggered = total_spent >= budget_target * 0.85
    warning_msg = ""
    if total_spent >= budget_target:
        warning_msg = f"⚠️ Budget Limit Exceeded! You have spent Rs. {total_spent:.2f} which exceeds your budget of Rs. {budget_target:.2f}."
    elif total_spent >= budget_target * 0.85:
        warning_msg = f"⚠️ Budget Warning! You have spent Rs. {total_spent:.2f} ({(total_spent/budget_target)*100:.1f}% of budget). Tighten your belt!"

    return {
        "expenses": expenses,
        "total_spent": total_spent,
        "budget_limit": budget_target,
        "warning_triggered": warning_triggered,
        "warning_msg": warning_msg
    }

@router.post("/")
def create_expense(req: ExpenseCreateRequest, db: Session = Depends(get_db)):
    try:
        parsed_date = datetime.datetime.strptime(req.date, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format, use YYYY-MM-DD")
        
    expense = Expense(
        user_id=req.user_id,
        title=req.title,
        amount=req.amount,
        category=req.category,
        date=parsed_date
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense

@router.post("/upload")
async def upload_expense_receipt(
    user_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    content = await file.read()
    
    # 1. OCR scanning and text extraction
    ocr_res = MockS3OCRService.save_and_extract_text(content, file.filename)
    raw_text = ocr_res["raw_text"]
    
    # 2. Extract Merchant and Amount using AI OCR regex simulation
    # Find amount: "Total Paid: Rs. XXX.XX" or "Total: Rs. XXX" or "Subtotal: Rs. XXX"
    amount = 250.0 # Default fallback
    title = "College Cafe / Stores"
    
    # Extract amount
    amt_match = re.search(r'(?:total|paid|subtotal)(?:\s+paid)?:\s*(?:rs\.?)?\s*([\d,]+\.?\d*)', raw_text, re.IGNORECASE)
    if amt_match:
        try:
            amount = float(amt_match.group(1).replace(",", ""))
        except ValueError:
            pass
            
    # Extract merchant
    lines = [l.strip() for l in raw_text.split("\n") if l.strip()]
    if lines:
        title = lines[0] # Usually first line is store name
        
    # Categorize based on store keywords
    category = "food"
    title_lower = title.lower()
    if "book" in title_lower or "stationery" in title_lower:
        category = "books"
    elif "uber" in title_lower or "bus" in title_lower or "auto" in title_lower or "metro" in title_lower:
        category = "transport"
    elif "movie" in title_lower or "starbucks" in title_lower or "netflix" in title_lower:
        category = "entertainment"
    elif "hostel" in title_lower or "mess" in title_lower:
        category = "hostel"

    expense = Expense(
        user_id=user_id,
        title=title,
        amount=amount,
        category=category,
        date=datetime.date.today(),
        receipt_url=ocr_res["s3_url"],
        mock_extracted_text=raw_text
    )
    
    db.add(expense)
    db.commit()
    db.refresh(expense)
    
    return {
        "id": expense.id,
        "title": expense.title,
        "amount": expense.amount,
        "category": expense.category,
        "date": expense.date,
        "receipt_url": expense.receipt_url,
        "extracted_text_preview": raw_text[:150] + "..."
    }

@router.get("/analytics/{user_id}")
def get_analytics(user_id: int, db: Session = Depends(get_db)):
    expenses = db.query(Expense).filter(Expense.user_id == user_id).all()
    user = db.query(User).filter(User.id == user_id).first()
    
    categories = ["food", "transport", "books", "entertainment", "hostel", "other"]
    summary_by_cat = {c: 0.0 for c in categories}
    
    for e in expenses:
        cat = e.category if e.category in summary_by_cat else "other"
        summary_by_cat[cat] += e.amount
        
    total_spent = sum(summary_by_cat.values())
    budget = user.budget_target if user else 5000.0
    
    # Predictions and tips
    savings_prediction = max(budget - total_spent, 0.0)
    
    insights = []
    if summary_by_cat["food"] > total_spent * 0.4:
        insights.append("🍔 Food accounts for more than 40% of your expenses. Try moving from delivery to college mess plans.")
    if summary_by_cat["entertainment"] > budget * 0.2:
        insights.append("🍿 Entertainment expenses are running high. Opt for free campus social events.")
    if total_spent > budget:
        insights.append("🚨 Overspent alert: Cut down transport by using college buses (Route 4, Route 12).")
        
    if not insights:
        insights.append("✅ Budget management is healthy. Continue saving to hit your goals!")

    # Format data for charts
    chart_data = [{"name": k.capitalize(), "value": v} for k, v in summary_by_cat.items() if v > 0]
    
    return {
        "chart_data": chart_data,
        "insights": insights,
        "monthly_prediction": f"At this rate, you will save Rs. {savings_prediction:.2f} this month.",
        "cost_saving_tips": [
            "Use the campus bus route 12 for free local transport.",
            "Buy second-hand semester textbooks from the senior store.",
            "Utilize library digital subscriptions instead of buying online papers."
        ]
    }

@router.delete("/{expense_id}")
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    expense = db.query(Expense).filter(Expense.id == expense_id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    db.delete(expense)
    db.commit()
    return {"message": "Expense deleted successfully"}
