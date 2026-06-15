from sqlalchemy.orm import Session
import datetime
from models import AcademicSchedule, Expense, WellnessLog, PlacementProfile, User

class CopilotEngineService:
    @staticmethod
    def generate_suggestions(db: Session, user_id: int) -> list:
        """
        Analyzes the user's database records (schedules, attendance, expenses,
        wellness, placement) and creates proactive assistant advice.
        """
        suggestions = []
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return suggestions

        today = datetime.date.today()

        # 1. Check Attendance
        schedules = db.query(AcademicSchedule).filter(
            AcademicSchedule.user_id == user_id, 
            AcademicSchedule.type == "class"
        ).all()
        
        if schedules:
            classes_by_title = {}
            for s in schedules:
                if s.title not in classes_by_title:
                    classes_by_title[s.title] = {"present": 0, "total": 0}
                if s.attendance_status in ["present", "absent"]:
                    classes_by_title[s.title]["total"] += 1
                if s.attendance_status == "present":
                    classes_by_title[s.title]["present"] += 1

            for title, stats in classes_by_title.items():
                if stats["total"] > 0:
                    att_pct = (stats["present"] / stats["total"]) * 100
                    if att_pct < user.attendance_target:
                        suggestions.append({
                            "id": f"att_{title.lower().replace(' ', '_')}",
                            "type": "warning",
                            "category": "academic",
                            "title": f"Attendance Alert: {title}",
                            "message": f"Your attendance in {title} is {att_pct:.1f}%, which is below your target of {user.attendance_target}%. Try not to miss the upcoming classes.",
                            "action_label": "View Schedule"
                        })

        # 2. Check Upcoming Assignments / Exams
        upcoming_tasks = db.query(AcademicSchedule).filter(
            AcademicSchedule.user_id == user_id,
            AcademicSchedule.type.in_(["assignment_due", "exam"]),
            AcademicSchedule.date >= today
        ).order_by(AcademicSchedule.date).all()

        for task in upcoming_tasks[:2]:
            days_left = (task.date - today).days
            if days_left <= 2:
                urgency = "danger" if days_left <= 1 else "warning"
                suggestions.append({
                    "id": f"task_{task.id}",
                    "type": urgency,
                    "category": "academic",
                    "title": f"Upcoming Deadline: {task.title}",
                    "message": f"Your {task.type.replace('_', ' ')} '{task.title}' is due in {days_left} day(s) on {task.date.strftime('%d %b')}. Start preparing now!",
                    "action_label": "Go to Planner"
                })

        # 3. Check Expenses vs Budget
        expenses = db.query(Expense).filter(
            Expense.user_id == user_id
        ).all()
        # Sum expenses in the current month
        current_month = today.month
        current_year = today.year
        monthly_total = sum(e.amount for e in expenses if e.date.month == current_month and e.date.year == current_year)

        if monthly_total > 0:
            pct_spent = (monthly_total / user.budget_target) * 100
            if pct_spent >= 90:
                suggestions.append({
                    "id": "budget_danger",
                    "type": "danger",
                    "category": "finance",
                    "title": "Critical Budget Alert!",
                    "message": f"You have spent Rs. {monthly_total:.2f} ({pct_spent:.1f}%) of your Rs. {user.budget_target:.2f} monthly budget. Avoid non-essential expenses.",
                    "action_label": "View Expenses"
                })
            elif pct_spent >= 75:
                suggestions.append({
                    "id": "budget_warning",
                    "type": "warning",
                    "category": "finance",
                    "title": "Budget Warning",
                    "message": f"You have spent Rs. {monthly_total:.2f} ({pct_spent:.1f}%) of your monthly budget. Watch your spending.",
                    "action_label": "View Expenses"
                })

        # 4. Check Wellness / Burnout Risk
        latest_log = db.query(WellnessLog).filter(
            WellnessLog.user_id == user_id
        ).order_by(WellnessLog.date.desc()).first()

        if latest_log:
            if latest_log.burnout_risk == "high":
                suggestions.append({
                    "id": "wellness_burnout",
                    "type": "danger",
                    "category": "wellness",
                    "title": "High Burnout Risk Detected",
                    "message": f"Your stress score is {latest_log.stress_level}/10 and sleep was only {latest_log.sleep_hours} hours. Please take a break and try our guided meditation.",
                    "action_label": "Wellness Center"
                })
            elif latest_log.burnout_risk == "medium":
                suggestions.append({
                    "id": "wellness_stress",
                    "type": "warning",
                    "category": "wellness",
                    "title": "Rest Alert",
                    "message": "You've been studying long hours. Take a 15-minute stretch or walk outside to refresh your mind.",
                    "action_label": "Mindfulness Break"
                })

        # 5. Check Placement Profile
        placement = db.query(PlacementProfile).filter(
            PlacementProfile.user_id == user_id
        ).first()
        if placement:
            if placement.dsa_challenges_completed < 5:
                suggestions.append({
                    "id": "placement_dsa",
                    "type": "info",
                    "category": "placement",
                    "title": "DSA Practice Recommendation",
                    "message": f"Kickstart your placement prep for {placement.target_company or 'Amazon'}. Complete today's DSA challenge on Linked Lists!",
                    "action_label": "Start Challenge"
                })
            elif placement.resume_score < 75:
                suggestions.append({
                    "id": "placement_resume",
                    "type": "warning",
                    "category": "placement",
                    "title": "Resume ATS Improvement Needed",
                    "message": f"Your current resume ATS score is {placement.resume_score}%. Target companies like {placement.target_company} need at least 80%. Let's review the improvement points.",
                    "action_label": "Review Resume"
                })

        # Add a default copilot intro suggestion if empty
        if not suggestions:
            suggestions.append({
                "id": "default_intro",
                "type": "info",
                "category": "general",
                "title": "Welcome to CampusFlow X",
                "message": "All parameters (Attendance, Budget, Stress, DSA) are in optimal zones. Your personal AI copilot will notify you when action is needed.",
                "action_label": "View Guide"
            })

        return suggestions
