import os
import shutil

class MockS3OCRService:
    @staticmethod
    def save_and_extract_text(file_content: bytes, filename: str) -> dict:
        """
        Simulates S3 file upload and AWS Textract OCR extraction.
        Returns extracted text based on typical college notification topics.
        """
        filename_lower = filename.lower()
        
        # Determine mock OCR output based on filename keywords
        if "exam" in filename_lower or "timetable" in filename_lower:
            ocr_text = """CAMPUS EXAMINATION CELL
NOTICE: END-SEMESTER EXAMINATIONS JUNE 2026
Dates of exams for all 3rd Year B.Tech students:
- Computer Networks (CS301): 22/06/2026, 10:00 AM to 01:00 PM
- Database Systems (CS302): 24/06/2026, 10:00 AM to 01:00 PM
- Software Engineering (CS303): 26/06/2026, 10:00 AM to 01:00 PM
- Artificial Intelligence (CS304): 29/06/2026, 10:00 AM to 01:00 PM
All students must carry their ID cards. Hall tickets can be downloaded from the portal before 20/06/2026.
Last date for exam registration fee: 18/06/2026.
Contact Exam Cell for queries. Urgent updates will be posted on the website.
"""
        elif "fee" in filename_lower or "payment" in filename_lower or "invoice" in filename_lower:
            ocr_text = """FINANCIAL AFFAIRS DIVISION
CIRCULAR: SEMESTER FEE PAYMENT SCHEDULE - FALL 2026
This is to notify all registered students that the tuition fee and hostel fee for the upcoming Fall 2026 semester must be cleared.
- Fee payment starts: 15/06/2026
- Last date to pay fee without fine: 30/06/2026
- Payment with a late fee of Rs. 1000: Up to 07/07/2026
Hostel fee receipt must be submitted to the Warden by 10/07/2026.
Failing to pay by 07/07/2026 will result in registration cancellation.
Payments can be made via NetBanking, UPI or Credit/Debit card.
"""
        elif "bus" in filename_lower or "transport" in filename_lower or "route" in filename_lower:
            ocr_text = """CAMPUS TRANSPORT DEPARTMENT
NOTIFICATION: BUS ROUTE AND TIMING REVISION
Effective from 16-06-2026:
- Bus Route 4 (North Side to Campus): Departure from North Terminal at 07:30 AM.
- Bus Route 12 (South Side to Campus): Departure at 07:15 AM.
- Evening Return Buses: Scheduled to leave campus at 04:45 PM and 06:00 PM.
Fee payment deadline for transport passes: 25-06-2026.
Buses will run on all working days except general public holidays.
"""
        elif "receipt" in filename_lower or "bill" in filename_lower or "expense" in filename_lower:
            # Expense OCR mock
            ocr_text = """STARBUCKS COFFEE #4902
Date: 15/06/2026 14:15
Invoice No: STB-893021
1x Iced Caramel Macchiato: Rs. 380.00
1x Blueberry Muffin: Rs. 220.00
Subtotal: Rs. 600.00
CGST 9%: Rs. 54.00
SGST 9%: Rs. 54.00
Total Paid: Rs. 708.00
Payment Method: UPI Pay
Thank you for your visit!
"""
        else:
            # Default OCR
            ocr_text = f"""CAMPUS CIRCULAR - GENERAL NOTICE
Date of release: 15-06-2026
All students are informed that the Annual Tech Fest 'TechFlow 2026' registration is now open.
The event is scheduled from 25/06/2026 to 27/06/2026.
- Projects registration deadline: 20-06-2026.
- Coding competition entry fee: Rs. 200.
Interested students must submit their project outlines to the club coordinators.
For details, visit block C room 201.
"""
            
        # Simulating file upload URL
        mock_s3_url = f"https://s3.amazonaws.com/campusflowx-bucket/notices/{filename}"
        
        return {
            "s3_url": mock_s3_url,
            "raw_text": ocr_text,
            "filename": filename
        }
