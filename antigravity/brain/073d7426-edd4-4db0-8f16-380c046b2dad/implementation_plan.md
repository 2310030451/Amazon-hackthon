# CampusFlow X - Implementation Plan

CampusFlow X is an AI Operating System for Student Life, unifying academic, personal, and campus activities into one intelligent assistant. This document details the technical implementation plan for building a highly aesthetic React (Vite) + TypeScript + Tailwind CSS frontend and a FastAPI backend.

To ensure immediate, out-of-the-box local execution, the backend will feature standard-compliant simulated services for AWS Cognito, DynamoDB, Amazon S3, and Amazon Bedrock (Claude / Titan Embeddings). This allows the application to run seamlessly without requiring AWS API keys, while remaining architecturally ready for deployment.

---

## User Review Required

> [!IMPORTANT]
> **Aesthetic and Functional Focus**
> The application will be styled with a premium, sleek **dark-mode-first glassmorphism** design (Harmonious colors: deep indigo, violet, emerald accents, and glass card overlays) utilizing Inter/Outfit fonts.
> All AI features (summarization, chatbot, placement roadmap, wellness coach, and copilot) will be interactive, dynamic, and fully simulated/functional locally.

> [!NOTE]
> **Data Persistence**
> The backend will use SQLite (via SQLAlchemy) as the local database to simulate DynamoDB/MongoDB, ensuring persistence for schedules, expenses, wellness logs, and student data across page reloads.

---

## Proposed Changes

We will create the workspace directory `C:\Users\J N KAVYA SREE\.gemini\antigravity\scratch\campusflow-x`. All code will be developed there.

### 1. Backend Service (FastAPI)
The backend will run on `http://localhost:8000`.

#### [NEW] [main.py](file:///C:/Users/J%20N%20KAVYA%20SREE/.gemini/antigravity/scratch/campusflow-x/backend/main.py)
* Entry point of the FastAPI application. Sets up CORS, exception handlers, and mounts routers.

#### [NEW] [models.py](file:///C:/Users/J%20N%20KAVYA%20SREE/.gemini/antigravity/scratch/campusflow-x/backend/models.py)
* SQLite / SQLAlchemy database models simulating DynamoDB:
  * `User` (Simulated Cognito details, preferences)
  * `AcademicSchedule` (Timetable, classes, attendance tracker)
  * `NoticeDocument` (Uploaded notice summaries, deadlines)
  * `Expense` (Receipt entries, budget goals)
  * `WellnessLog` (Stress, sleep, mood, study hours)
  * `PlacementProfile` (Resume score, daily DSA progress, mock interview history)

#### [NEW] [database.py](file:///C:/Users/J%20N%20KAVYA%20SREE/.gemini/antigravity/scratch/campusflow-x/backend/database.py)
* SQLAlchemy engine, session maker, and DB initialization.

#### [NEW] [services/](file:///C:/Users/J%20N%20KAVYA%20SREE/.gemini/antigravity/scratch/campusflow-x/backend/services/)
* `ai_bedrock.py`: Mock Bedrock client utilizing heuristic-based NLP or pre-compiled Claude-like responses (using lightweight transformers or custom prompt-based templating) to simulate document summary, chatbot answers (using a local FAQ vector mock), resume analysis, interview coaching, and wellness guidance.
* `ocr_s3.py`: Mock S3 bucket & OCR text extraction. Simulates extracting text from notices/images (e.g. detecting dates, fees, schedules from uploaded text files or images).
* `vector_rag.py`: Mock vector search that parses mock college documents/rules and matches queries using cosine similarity on simple tf-idf or keyword embeddings.
* `copilot.py`: Proactive suggestion generator. Analyzes user database records to emit notification cards (e.g. "Attendance at 72%!", "Urgent notice deadline tomorrow!", "You seem stressed, take a 15-min break").

#### [NEW] [routers/](file:///C:/Users/J%20N%20KAVYA%20SREE/.gemini/antigravity/scratch/campusflow-x/backend/routers/)
* `auth.py`: Handles mock signup/login.
* `notices.py`: OCR + summary uploading.
* `planner.py`: Daily/weekly schedules, dynamic re-planning algorithm, and attendance trackers.
* `chatbot.py`: Context-aware Q&A.
* `placement.py`: Resume ATS scanner, DSA tasks, and roadmap.
* `expenses.py`: Receipts processing and budget warning checks.
* `wellness.py`: Mood, sleep logging, and burnout assessment.
* `copilot.py`: Live feed of proactive recommendations.

---

### 2. Frontend (React + Vite + Tailwind CSS + TypeScript)
The frontend will run on `http://localhost:5173`.

#### [NEW] [package.json](file:///C:/Users/J%20N%20KAVYA%20SREE/.gemini/antigravity/scratch/campusflow-x/frontend/package.json)
* React, Tailwind, Lucide React (for premium iconography), Recharts (for wellness graphs and expense charts).

#### [NEW] [tailwind.config.js](file:///C:/Users/J%20N%20KAVYA%20SREE/.gemini/antigravity/scratch/campusflow-x/frontend/tailwind.config.js)
* Custom theme settings incorporating rich dark-mode HSL coordinates and glassmorphic variables.

#### [NEW] [src/App.tsx](file:///C:/Users/J%20N%20KAVYA%20SREE/.gemini/antigravity/scratch/campusflow-x/frontend/src/App.tsx)
* Main application layout, sidebar navigation, and user context.

#### [NEW] [src/components/](file:///C:/Users/J%20N%20KAVYA%20SREE/.gemini/antigravity/scratch/campusflow-x/frontend/src/components/)
* `GlassCard.tsx`: Standard component for layouts.
* `CopilotFeed.tsx`: Real-time proactive alerts stream.
* `ChatWindow.tsx`: Universal AI Chat component with preset queries.

#### [NEW] [src/pages/](file:///C:/Users/J%20N%20KAVYA%20SREE/.gemini/antigravity/scratch/campusflow-x/frontend/src/pages/)
* `Dashboard.tsx`: High-level overview of schedules, active notifications, and a summary of academic, financial, and physical wellness.
* `NoticeSummarizer.tsx`: Drag & drop file upload with timeline/calendar visualizer for extracted deadlines.
* `AcademicPlanner.tsx`: Schedule grid with attendance dials and the dynamic "Adapt Timetable" action.
* `PlacementMentor.tsx`: Interactive ATS scoring, mock coding challenges, and dynamic roadmap visualizer (step-by-step to reach target company).
* `ExpenseTracker.tsx`: Finance ledger, receipt parsing mock, and budget warning simulator.
* `WellnessCoach.tsx`: Log entries with sliders for mood/sleep/screen time, and burnout risk metrics.

---

## Verification Plan

### Automated Verification
* Run unit tests on backend endpoints (`pytest`) checking planners, expense limit alerts, and vector search matching.
* Run TypeScript build compilation checks in frontend (`npm run build`).

### Manual Verification
1. Open dashboard, verify that mock notifications generate when attendance is low or stress is high.
2. Upload a mock notice (e.g., exam timetable, fee circular), confirm that the system extracts the event, dates, and adds it to the calendar.
3. Chat with the Campus AI, verifying context conservation.
4. Interact with the Placement Mentor: submit a resume, verify ATS rating changes, and trace the personalized company roadmap.
5. Add an expense that exceeds the budget threshold, confirm the Copilot alerts the user immediately.
6. Record wellness metrics indicating low sleep/high screen time, verify that the Burnout Risk updates to "High" and offers customized advice.
