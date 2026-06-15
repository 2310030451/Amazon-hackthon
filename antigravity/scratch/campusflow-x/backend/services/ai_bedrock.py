import re
import random

class AIBedrockService:
    @staticmethod
    def summarize_document(text: str) -> dict:
        """
        Simulates Amazon Bedrock + Claude analyzing a document.
        Detects urgency, deadlines, exams, fees, and creates events.
        """
        # Clean text
        text_lower = text.lower()
        
        # Heuristics for title
        title = "Notice Summary"
        lines = [l.strip() for l in text.split("\n") if l.strip()]
        if lines:
            title = lines[0][:100]  # First line as title limit
            
        # Detect category
        category = "general"
        if "exam" in text_lower or "test" in text_lower or "midterm" in text_lower or "practical" in text_lower:
            category = "exam"
        elif "fee" in text_lower or "payment" in text_lower or "fine" in text_lower or "dues" in text_lower:
            category = "fees"
        elif "bus" in text_lower or "transport" in text_lower or "route" in text_lower:
            category = "transport"
        elif "placement" in text_lower or "interview" in text_lower or "recruit" in text_lower or "job" in text_lower or "internship" in text_lower:
            category = "placement"
        elif "holiday" in text_lower or "vacation" in text_lower or "closed" in text_lower:
            category = "holiday"

        # Detect deadlines & dates
        # Search for date formats like YYYY-MM-DD or DD/MM/YYYY or Month DD, YYYY or DD Month
        dates = re.findall(r'(\b\d{1,2}[-/]\d{1,2}[-/]\d{2,4}\b|\b\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s*\d{0,4}\b)', text)
        deadlines = []
        exam_dates = []
        fee_deadlines = []
        
        for date_str in dates:
            if "submit" in text_lower or "last date" in text_lower or "deadline" in text_lower or "by" in text_lower:
                deadlines.append(date_str)
            if category == "exam" or "exam" in text_lower or "schedule" in text_lower:
                exam_dates.append(date_str)
            if category == "fees" or "fee" in text_lower:
                fee_deadlines.append(date_str)
                
        # Urgency detection
        urgency = "low"
        if "urgent" in text_lower or "immediate" in text_lower or "mandatory" in text_lower or "warning" in text_lower:
            urgency = "high"
        elif "last date" in text_lower or "deadline" in text_lower or "important" in text_lower or len(deadlines) > 0:
            urgency = "medium"

        # Generate summary
        if len(text.strip()) < 10:
            summary = "No legible text found to summarize."
        else:
            summary_points = []
            if urgency == "high":
                summary_points.append("🔴 URGENT ANNOUNCEMENT: Immediate action required.")
            summary_points.append(f"• This notice falls under the '{category.upper()}' category.")
            
            if deadlines:
                summary_points.append(f"• Key Deadline(s) detected: {', '.join(deadlines)}.")
            if exam_dates:
                summary_points.append(f"• Exam schedules mentioned on: {', '.join(exam_dates)}.")
            if fee_deadlines:
                summary_points.append(f"• Fee payment schedule details: {', '.join(fee_deadlines)}.")
                
            summary_points.append("• Action Items: Please verify and add critical dates to your planner schedule.")
            summary = "\n".join(summary_points)
            
        return {
            "title": title,
            "category": category,
            "urgency": urgency,
            "deadlines": ", ".join(deadlines) if deadlines else None,
            "exam_dates": ", ".join(exam_dates) if exam_dates else None,
            "fee_deadlines": ", ".join(fee_deadlines) if fee_deadlines else None,
            "summary": summary
        }

    @staticmethod
    def generate_placement_roadmap(company: str, dsa_completed: int) -> dict:
        """
        Simulates AI placement mentor roadmaps.
        """
        company = company.strip().capitalize()
        if not company:
            company = "Amazon"
            
        roadmaps = {
            "Amazon": [
                {"step": 1, "title": "Master Tree and Graph Algorithms", "description": "Complete Graphs this week. Focus on BFS, DFS, and Dijkstra. Practice 15 Medium Leetcode problems.", "done": dsa_completed > 10},
                {"step": 2, "title": "System Design & Leadership Principles", "description": "Amazon heavily weights their 16 Leadership Principles. Study STAR format questions and basic scalability concepts.", "done": dsa_completed > 20},
                {"step": 3, "title": "Amazon Mock Interviews", "description": "Practice 2 mock interviews simulating LP + DSA questions in under 45 minutes.", "done": dsa_completed > 30},
                {"step": 4, "title": "Apply and Networking Referral", "description": "Tailor resume using Amazon ATS keywords. Reach out to campus alumni for a referral.", "done": dsa_completed > 40}
            ],
            "Google": [
                {"step": 1, "title": "Deep Dive in Advanced DSA & Time Complexity", "description": "Solve hard problems in Dynamic Programming, Segment Trees, and Recursion. Analyze exact Big-O complexities.", "done": dsa_completed > 15},
                {"step": 2, "title": "Google Kickstart & CodeJam Practice", "description": "Solve historical Google interview problems. Focus on clean, highly optimized, bug-free implementation.", "done": dsa_completed > 25},
                {"step": 3, "title": "Mock Technical Sessions", "description": "Do 3 peer mocks simulating a whiteboard environment where you explain your thoughts continuously.", "done": dsa_completed > 35},
                {"step": 4, "title": "Referrals and Google Careers Portal", "description": "Submit optimized engineering-first resume and align with recruiters through networking.", "done": dsa_completed > 45}
            ],
            "Microsoft": [
                {"step": 1, "title": "String, Array and Linked List Optimizations", "description": "Microsoft frequently asks system/fundamental coding questions. Practice binary trees, stacks, queues.", "done": dsa_completed > 10},
                {"step": 2, "title": "Operating Systems & DBMS Core Fundamentals", "description": "Review threading, memory management, virtual memory, and SQL normalization.", "done": dsa_completed > 20},
                {"step": 3, "title": "Microsoft Mock Interview", "description": "Practice coding and debugging on paper or plain text editor without auto-completion.", "done": dsa_completed > 30},
                {"step": 4, "title": "Submit Application", "description": "Submit on Microsoft Career site and reach out to engineering managers on LinkedIn.", "done": dsa_completed > 40}
            ]
        }
        
        # Fallback default roadmap if company not found
        if company not in roadmaps:
            roadmaps[company] = [
                {"step": 1, "title": "DSA Basics (Arrays, Strings & Linked Lists)", "description": f"Solve 20 Leetcode easy/medium challenges. Target core logic implementation.", "done": dsa_completed > 10},
                {"step": 2, "title": "Core CS Concepts & DBMS", "description": "Prepare basic Object-Oriented Programming (OOP) rules, SQL databases, and computer networks.", "done": dsa_completed > 20},
                {"step": 3, "title": "Company-Specific Mock Drills", "description": f"Study previous interview archives for {company} and do 2 technical chats.", "done": dsa_completed > 30},
                {"step": 4, "title": "Resume Polish and Cold Outreach", "description": f"Format resume specifically highlighting {company} core values and submit application.", "done": dsa_completed > 40}
            ]
            
        return {
            "company": company,
            "roadmap": roadmaps[company],
            "dsa_completed": dsa_completed,
            "next_target": next((s["title"] for s in roadmaps[company] if not s["done"]), "Roadmap Complete! Ready to apply!")
        }

    @staticmethod
    def analyze_resume(text: str) -> dict:
        """
        Simulates Bedrock ATS analysis of resume.
        """
        word_count = len(text.split())
        if word_count < 20:
            return {
                "score": 30,
                "feedback": "⚠️ Resume content is too brief. Please upload a comprehensive resume containing skills, projects, and education.",
                "strengths": [],
                "weaknesses": ["Lack of content", "No clear skills section"]
            }
            
        # Mock scoring logic based on presence of keywords
        score = 65
        strengths = []
        weaknesses = []
        
        text_lower = text.lower()
        if "react" in text_lower or "javascript" in text_lower or "python" in text_lower or "java" in text_lower:
            score += 10
            strengths.append("Contains modern technical programming skills.")
        else:
            weaknesses.append("Missing core coding languages/technologies.")
            
        if "project" in text_lower or "github" in text_lower or "developed" in text_lower:
            score += 10
            strengths.append("Has a project section highlighting practical execution.")
        else:
            weaknesses.append("Projects section is weak or lacks active github links.")
            
        if "education" in text_lower or "university" in text_lower or "gpa" in text_lower or "cgpa" in text_lower:
            score += 5
            strengths.append("Education history is clearly structured.")
        else:
            weaknesses.append("Missing academic details or CGPA.")
            
        if "achieved" in text_lower or "increased" in text_lower or "%" in text_lower or "won" in text_lower:
            score += 5
            strengths.append("Uses action verbs and quantifiable impact statements.")
        else:
            weaknesses.append("Lacks quantifiable metrics. Try adding numeric impacts (e.g., 'speed improved by 30%').")

        score = min(score, 98) # cap at 98
        
        feedback = f"Your resume has an ATS rating of {score}%. "
        if score >= 85:
            feedback += "Excellent! Your resume is well-structured and uses strong action verbs. Ready to apply to top-tier roles."
        elif score >= 70:
            feedback += "Good job, but there's room for improvement. Add more quantifiable metrics and ensure your skills list matches job descriptions."
        else:
            feedback += "Needs significant improvement. Structure your experience section using the STAR method (Situation, Task, Action, Result) and clearly label your skills."
            
        return {
            "score": score,
            "feedback": feedback,
            "strengths": strengths,
            "weaknesses": weaknesses
        }

    @staticmethod
    def generate_mock_interview_response(company: str, role: str, question_index: int, answer: str) -> dict:
        """
        Interactive mock interviewer.
        """
        questions = [
            f"Tell me about a time you solved a complex technical challenge under a tight deadline.",
            f"Why do you want to join {company} as a {role}?",
            f"How would you explain the difference between a SQL and NoSQL database to a non-technical manager?",
            f"Describe how you handle conflict within a student team project."
        ]
        
        if question_index == 0:
            return {
                "feedback": "Let's start the interview! Ready whenever you are.",
                "next_question": questions[0],
                "next_index": 1,
                "is_complete": False
            }
            
        # Give feedback on current answer
        word_count = len(answer.split())
        rating = "Good"
        feedback = ""
        
        if word_count < 15:
            rating = "Needs Detail"
            feedback = "Your answer was very brief. In real interviews, expand on your answers by telling a structured story. Try using the STAR method."
        elif "star" in answer.lower() or "result" in answer.lower() or "challenge" in answer.lower() or word_count > 50:
            rating = "Strong"
            feedback = "Excellent response! You structured your answer well, highlighted your role, and mentioned the positive outcome."
        else:
            feedback = "Solid effort. To improve, focus on demonstrating your direct impact in the scenario and quantifying the results of your actions."
            
        is_complete = question_index >= len(questions)
        next_question = "We have completed the mock interview. Great job! Keep practicing." if is_complete else questions[question_index]
        
        return {
            "rating": rating,
            "feedback": feedback,
            "next_question": next_question,
            "next_index": question_index + 1,
            "is_complete": is_complete
        }

    @staticmethod
    def get_wellness_coaching(sleep: float, stress: int, screen: float, study: float, mood: str) -> dict:
        """
        Predicts burnout risk and gives personalized coach warnings.
        """
        # Calculate burnout risk score
        # Risk factors: sleep < 6 (+2), stress > 7 (+3), screen > 7 (+2), study > 8 (+2)
        risk_score = 0
        if sleep < 6: risk_score += 3
        elif sleep < 7: risk_score += 1
        
        if stress > 7: risk_score += 4
        elif stress > 5: risk_score += 2
        
        if screen > 8: risk_score += 2
        elif screen > 6: risk_score += 1
        
        if study > 9: risk_score += 2
        elif study > 7: risk_score += 1
        
        if mood in ["stressed", "tired"]: risk_score += 2
        
        burnout_risk = "low"
        if risk_score >= 8:
            burnout_risk = "high"
        elif risk_score >= 4:
            burnout_risk = "medium"
            
        tips = []
        if sleep < 7:
            tips.append("🛌 Aim for at least 7.5 hours of sleep. Try turning off screens 30 minutes before bed.")
        if stress > 6:
            tips.append("🧘 Take a 5-minute deep breathing break. Access our mindfulness meditation suggestions.")
        if screen > 7:
            tips.append("📵 Screen time is high. Use the 20-20-20 rule: every 20 minutes look at something 20 feet away for 20 seconds.")
        if study > 8:
            tips.append("☕ Study block is too long. Incorporate 10-minute active walking breaks every 90 minutes to boost focus.")
            
        if not tips:
            tips.append("🌟 Excellent balance this week! Keep doing what you're doing.")
            
        return {
            "burnout_risk": burnout_risk,
            "risk_score": min(risk_score * 10, 100),
            "tips": tips,
            "wellness_status": "Balanced" if burnout_risk == "low" else ("Overworking" if burnout_risk == "medium" else "Burnout Risk Warning")
        }
