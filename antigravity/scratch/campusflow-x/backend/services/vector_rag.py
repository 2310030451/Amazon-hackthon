import re

class VectorRAGService:
    # A mock knowledge base of college documents, notices, FAQs, and regulations
    CAMPUS_KNOWLEDGE_BASE = [
        {
            "id": 1,
            "category": "academics",
            "keywords": ["exam", "midterm", "endsem", "grades", "evaluation", "pass mark"],
            "content": "Academics & Exams: Mid-semester exams represent 30% of total score, end-semester exams represent 50%, and continuous evaluation (quizzes, assignments, attendance) represents 20%. The minimum pass mark is 40% overall and 75% attendance is required to sit for examinations."
        },
        {
            "id": 2,
            "category": "location",
            "keywords": ["block c", "c block", "cse department", "computer science", "lab", "classroom"],
            "content": "Campus Map - Block C: Block C houses the Department of Computer Science & Engineering. The ground floor contains CSE Labs 1 to 4. The first floor contains the HOD Office and staff rooms. The second and third floors contain Lecture Halls C-201 to C-312."
        },
        {
            "id": 3,
            "category": "fees",
            "keywords": ["hostel fee", "mess fee", "tuition fee", "refund", "installment", "penalty"],
            "content": "Financial Guide: The annual tuition fee for B.Tech is Rs. 1,20,000. Hostel accommodation fee is Rs. 60,000 per year, which includes a mess charge of Rs. 25,000. Late payments incur a fine of Rs. 100 per day after the standard deadline."
        },
        {
            "id": 4,
            "category": "transport",
            "keywords": ["bus", "shuttle", "transport", "route", "timing", "pickup"],
            "content": "College Transport: The college operates 15 buses covering all major points in the city. Buses start from city centers at 07:15 AM and return from campus at 04:45 PM and 06:00 PM. The annual transport fee is Rs. 18,000. Routes 4, 7, and 12 serve Block C directly."
        },
        {
            "id": 5,
            "category": "placements",
            "keywords": ["placement", "eligibility", "amazon", "google", "cgpa", "criteria", "backlog"],
            "content": "Placement Cell Guidelines: Students are eligible for campus placements from the 7th semester. Eligibility criteria: minimum CGPA of 6.5, no active backlogs. Major recruiters like Amazon, Microsoft, and Google require a minimum CGPA of 8.0, strong DSA, and good communication skills."
        },
        {
            "id": 6,
            "category": "clubs",
            "keywords": ["club", "society", "coding club", "music", "dance", "tech fest", "activities"],
            "content": "Campus Life & Clubs: Active student clubs include: 1. CodeFlow (Coding & Open Source), 2. Beats (Music & Drama), 3. Footloose (Dance Society), 4. EcoClub (Sustainability). Clubs meet every Wednesday and Friday afternoon from 3:00 PM to 5:00 PM."
        },
        {
            "id": 7,
            "category": "hostel",
            "keywords": ["hostel", "warden", "curfew", "gate time", "room", "wifi"],
            "content": "Hostel Rules: Curfew for hostels is 09:00 PM for girls and 09:30 PM for boys. High-speed Wi-Fi is available 24/7. Rooms are cleaned daily. For maintenance complaints, students should register them in the warden's office ledger."
        }
    ]

    @classmethod
    def query(cls, user_query: str) -> str:
        """
        Simulates vector database RAG retrieval.
        Finds the most relevant knowledge snippet based on keyword matching.
        """
        query_words = set(re.findall(r'\w+', user_query.lower()))
        if not query_words:
            return ""

        best_match = None
        highest_score = 0

        for document in cls.CAMPUS_KNOWLEDGE_BASE:
            match_score = 0
            for keyword in document["keywords"]:
                if keyword in query_words or any(keyword in w for w in query_words):
                    match_score += 1

            if match_score > highest_score:
                highest_score = match_score
                best_match = document

        if best_match and highest_score > 0:
            return best_match["content"]
            
        # Fallback snippet if nothing matched well
        return "No specific document found matching this query in the vector database. Searching campus notice archives... Found: Standard Student Handbook 2026."
