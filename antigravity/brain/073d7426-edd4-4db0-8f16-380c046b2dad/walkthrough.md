# CampusFlow X - Walkthrough & Developer Guide

CampusFlow X is an AI Operating System for Student Life, built using React + TypeScript + Tailwind CSS (v4) for the frontend, and Python FastAPI for the backend. 

To ensure the application runs out-of-the-box locally, the frontend has been equipped with a **client-side local fallback DB** (persisted via `localStorage`). If the FastAPI backend is not running, the application switches to local sandbox mode, enabling all AI capabilities (Notice summary, Chatbot, Resume analyzer, DSA challenges, Mock interviews, Wellness coach) inside the browser.

---

## 📁 Project Structure

```
campusflow-x/
├── backend/
│   ├── main.py                     # FastAPI server entry & seeding
│   ├── database.py                 # SQLite configuration
│   ├── models.py                   # SQLAlchemy schema
│   ├── requirements.txt            # Python dependencies
│   ├── services/
│   │   ├── ai_bedrock.py           # Mock Claude Bedrock logic
│   │   ├── ocr_s3.py               # Mock S3 OCR parser
│   │   ├── vector_rag.py           # Mock Vector DB search
│   │   └── copilot.py              # Copilot recommendation engine
│   └── routers/
│       ├── auth.py                 # Cognito auth router
│       ├── notices.py              # Notices OCR router
│       ├── planner.py              # Schedule & Re-planner
│       ├── chatbot.py              # RAG Chat Q&A
│       ├── placement.py            # Resume scanner & DSA
│       ├── expenses.py             # Budgets & receipt scanning
│       └── wellness.py             # Stress logging & coaching
└── frontend/
    ├── src/
    │   ├── main.tsx                # App entrypoint
    │   ├── App.tsx                 # Main layout & router
    │   ├── index.css               # Styling and glassmorphic classes
    │   ├── components/
    │   │   └── GlassCard.tsx       # Glassmorphism container
    │   ├── services/
    │   │   └── api.ts              # API layer with fallback engine
    │   └── pages/
    │       ├── Dashboard.tsx       # Flagship Copilot feed
    │       ├── NoticeSummarizer.tsx# Drag & drop OCR summary
    │       ├── AcademicPlanner.tsx # Timetable & re-planning
    │       ├── CampusChatbot.tsx   # Presets and RAG chat
    │       ├── PlacementMentor.tsx # ATS scan, DSA, mock chat
    │       ├── ExpenseTracker.tsx  # Budget ledger & receipt OCR
    │       └── WellnessCoach.tsx   # Wellness sliders & gauge
    ├── index.html                  # Outfit & Inter fonts loading
    └── vite.config.ts              # Tailwind CSS v4 compiler config
```

---

## 🚀 How to Run the Project

### Recommendation
> [!IMPORTANT]
> Since this project was created as a subdirectory of the default scratch folder, we recommend that you **set this directory as your active workspace**:
> `C:\Users\J N KAVYA SREE\.gemini\antigravity\scratch\campusflow-x`

### 1. Launching the React Frontend (Compiled & Validated)
To boot up the frontend dev server:
1. Open a terminal in `campusflow-x/frontend`.
2. Install package dependencies (already initialized):
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to the address shown (usually `http://localhost:5173`).

### 2. Launching the FastAPI Backend (Optional)
If Python is installed on your environment, you can run the backend server alongside the frontend:
1. Open a terminal in `campusflow-x/backend`.
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   .\venv\Scripts\activate
   ```
3. Install the packages listed in `requirements.txt`:
   ```bash
   pip install -r requirements.txt
   ```
4. Boot up the Uvicorn ASGI server:
   ```bash
   uvicorn main:app --reload
   ```
*The database is configured to automatically seed test logs, timetable class items, and initial budgets on first boot!*

---

## 🎯 Verification and Feature Walkthrough

Use the following sequence to test the application:

1. **Access Login & Demo Account**
   - Navigate to `http://localhost:5173`.
   - Enter `test@student.com` as the email, and `password` as the password. Press **Login Session**.

2. **Copilot Dashboard**
   - You will land on the flagship **Copilot Recommendations** page.
   - You should see active alerts, including:
     - *Attendance Alert in Database Systems (50.0%)* (Since we seeded 2 absent classes).
     - *Wellness Burnout Alert* (Stress score 8/10).
     - *Upcoming assignment due tomorrow*.

3. **Notice & Circular Summary (OCR)**
   - Navigate to the **Notice Summarizer** tab.
   - Click **Browse File** and select any text/image notice, or drag and drop. 
   - *Test Tip:* If the file name contains `"exam"` (e.g. `exam_schedule.jpg`), the OCR extracts exam dates and automatically adds 2 exam items and registration deadlines to your calendar.

4. **Smart Academic Planner & Attendance**
   - Open **Academic Planner**. You'll see your schedule timeline and an attendance board.
   - Click **Present** or **Absent** under classes. Notice your attendance metrics update in real-time.
   - Click **Re-Plan Schedule** (or "Quick Re-plan" on dashboard). The AI identifies the missed lectures/upcoming exams, and schedules make-up study sessions in your free periods.

5. **Campus RAG Chatbot**
   - Open **Campus AI Chat**.
   - Tap one of the common presets like `"Where is Block C?"` or `"Which buses go to campus?"`.
   - The chatbot uses keyword matching to query the standard student manual, and answers in natural language.

6. **Placement Mentor & ATS Simulator**
   - Go to **Placement Mentor**.
   - Upload a test resume. The ATS scanner grades it (e.g., 68%) and highlights strengths and weaknesses.
   - Look at the **Company Roadmap** for Amazon. The steps (e.g., Master Graphs) will mark as "completed" as you click "Mark as Solved" on DSA challenges.
   - Go to **Mock Interview Chat**. Select your role and click **Start Mock Session**. The AI will present interview questions. Type a short answer (e.g. "I fixed it") vs a longer detailed STAR response to see the AI change its rating between "Needs Detail" and "Strong".

7. **Finance ledger & Receipt Scan**
   - Go to **Budget Ledger**.
   - Upload a receipt image. If the filename has `"starbucks"`, the OCR parses the invoice and adds a `Rs. 708.00` Food expense.
   - Once total spending crosses `Rs. 4250` (85% of budget), a warning banner is triggered.

8. **Wellness coach & Meditation**
   - Go to **Wellness Coach**. 
   - Adjust sleep, stress, and study hour sliders. 
   - Click **Log Day parameters**. The coach updates your Burnout risk (Low/Medium/High) and generates tips.
   - Start the **Deep Breathing Audio Break** to see a countdown relax timer.
