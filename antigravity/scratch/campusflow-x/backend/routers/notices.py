from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import NoticeDocument, AcademicSchedule, User
from services.ocr_s3 import MockS3OCRService
from services.ai_bedrock import AIBedrockService
import datetime
import re

router = APIRouter(prefix="/api/notices", tags=["notices"])

@router.post("/upload")
async def upload_notice(
    user_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    # Read file content
    content = await file.read()
    
    # 1. Run OCR (extract text) & S3 upload mock
    ocr_result = MockS3OCRService.save_and_extract_text(content, file.filename)
    
    # 2. Call AI summarizer
    summary_data = AIBedrockService.summarize_document(ocr_result["raw_text"])
    
    # 3. Create Notice DB entry
    notice = NoticeDocument(
        title=summary_data["title"],
        raw_text=ocr_result["raw_text"],
        summary=summary_data["summary"],
        urgency=summary_data["urgency"],
        deadlines=summary_data["deadlines"],
        exam_dates=summary_data["exam_dates"],
        fee_deadlines=summary_data["fee_deadlines"],
        category=summary_data["category"],
        file_path=ocr_result["s3_url"]
    )
    db.add(notice)
    db.commit()
    db.refresh(notice)
    
    # 4. Automatically insert calendar events for deadlines / exam dates
    # We parse the dates from deadlines/exam_dates/fee_deadlines and map to upcoming calendar entries.
    # Helper to convert "DD/MM/YYYY" or similar to a date object, or fallback to +3 days if parsing fails.
    def parse_extracted_date(date_str):
        if not date_str:
            return None
        # Try to find a date pattern DD/MM/YYYY or DD-MM-YYYY
        match = re.search(r'(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})', date_str)
        if match:
            day, month, year = match.groups()
            day, month = int(day), int(month)
            year = int(year)
            if year < 100:
                year += 2000
            try:
                return datetime.date(year, month, day)
            except ValueError:
                pass
        return datetime.date.today() + datetime.timedelta(days=4) # Fallback

    events_added = []
    
    # Check if there are deadlines
    if summary_data["deadlines"]:
        d_date = parse_extracted_date(summary_data["deadlines"])
        if d_date:
            event = AcademicSchedule(
                user_id=user_id,
                title=f"Submission Deadline: {summary_data['title']}",
                type="assignment_due",
                date=d_date,
                start_time="23:59",
                end_time="23:59",
                location="Online Portal",
                attendance_status="not_applicable"
            )
            db.add(event)
            events_added.append(event.title)

    # Check if there are exam dates
    if summary_data["exam_dates"]:
        # Might contain multiple dates, split by comma
        for e_str in summary_data["exam_dates"].split(","):
            e_date = parse_extracted_date(e_str.strip())
            if e_date:
                event = AcademicSchedule(
                    user_id=user_id,
                    title=f"Exam: {summary_data['title']}",
                    type="exam",
                    date=e_date,
                    start_time="10:00",
                    end_time="13:00",
                    location="Exam Hall",
                    attendance_status="pending"
                )
                db.add(event)
                events_added.append(event.title)
                
    # Check if there are fee deadlines
    if summary_data["fee_deadlines"]:
        f_date = parse_extracted_date(summary_data["fee_deadlines"])
        if f_date:
            event = AcademicSchedule(
                user_id=user_id,
                title=f"Fee Deadline: {summary_data['title']}",
                type="assignment_due",
                date=f_date,
                start_time="17:00",
                end_time="17:00",
                location="Accounts Block",
                attendance_status="not_applicable"
            )
            db.add(event)
            events_added.append(event.title)
            
    db.commit()
    
    return {
        "id": notice.id,
        "title": notice.title,
        "summary": notice.summary,
        "urgency": notice.urgency,
        "category": notice.category,
        "deadlines": notice.deadlines,
        "file_path": notice.file_path,
        "events_added": events_added
    }

@router.get("/")
def get_all_notices(db: Session = Depends(get_db)):
    notices = db.query(NoticeDocument).order_by(NoticeDocument.uploaded_at.desc()).all()
    return notices

@router.delete("/{notice_id}")
def delete_notice(notice_id: int, db: Session = Depends(get_db)):
    notice = db.query(NoticeDocument).filter(NoticeDocument.id == notice_id).first()
    if not notice:
        raise HTTPException(status_code=404, detail="Notice not found")
    db.delete(notice)
    db.commit()
    return {"message": "Notice deleted successfully"}
