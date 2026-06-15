// Client-side API controller with automatic local-fallback if backend is offline.
const BACKEND_URL = "http://localhost:8000";

// --- LOCAL STORAGE DATA STRUCTURE SETUP ---
const DEFAULT_USER = {
  id: 1,
  email: "test@student.com",
  full_name: "J N KAVYA SREE",
  attendance_target: 75.0,
  budget_target: 5000.0,
  sleep_target: 8.0,
  preferred_study_time: "Evening",
  interests: "Coding, Machine Learning, Web Dev",
  placement_target_company: "Amazon"
};

const DEFAULT_SCHEDULES = [
  { id: 101, user_id: 1, title: "Computer Networks (CS301)", type: "class", date: getOffsetDate(-1), start_time: "09:00", end_time: "10:30", location: "Block C, Room 201", attendance_status: "present", is_rescheduled: false },
  { id: 102, user_id: 1, title: "Database Systems (CS302)", type: "class", date: getOffsetDate(-1), start_time: "11:00", end_time: "12:30", location: "Block C, Room 202", attendance_status: "absent", is_rescheduled: false },
  { id: 103, user_id: 1, title: "Software Engineering (CS303)", type: "class", date: getOffsetDate(-1), start_time: "14:00", end_time: "15:30", location: "Block C, Room 203", attendance_status: "absent", is_rescheduled: false },
  { id: 104, user_id: 1, title: "Computer Networks (CS301)", type: "class", date: getOffsetDate(0), start_time: "09:00", end_time: "10:30", location: "Block C, Room 201", attendance_status: "pending", is_rescheduled: false },
  { id: 105, user_id: 1, title: "Database Systems (CS302)", type: "class", date: getOffsetDate(0), start_time: "11:00", end_time: "12:30", location: "Block C, Room 202", attendance_status: "pending", is_rescheduled: false },
  { id: 106, user_id: 1, title: "Software Engineering Mini Project Outline", type: "assignment_due", date: getOffsetDate(1), start_time: "23:59", end_time: "23:59", location: "Submit on Portal", attendance_status: "not_applicable", is_rescheduled: false },
  { id: 107, user_id: 1, title: "Midterm: Database Systems (CS302)", type: "exam", date: getOffsetDate(5), start_time: "10:00", end_time: "12:00", location: "Block C, Exam Hall A", attendance_status: "pending", is_rescheduled: false }
];

const DEFAULT_EXPENSES = [
  { id: 201, user_id: 1, title: "Starbucks Coffee", amount: 380.0, category: "food", date: getOffsetDate(-1), receipt_url: null },
  { id: 202, user_id: 1, title: "Semester Textbooks", amount: 1200.0, category: "books", date: getOffsetDate(0), receipt_url: null }
];

const DEFAULT_WELLNESS = [
  { id: 301, user_id: 1, date: getOffsetDate(-1), sleep_hours: 5.5, stress_level: 8, screen_time_hours: 8.5, mood: "tired", study_hours: 6.0, burnout_risk: "high" }
];

const DEFAULT_PLACEMENT = {
  user_id: 1,
  resume_score: 68,
  resume_feedback: "Strengths: Technical knowledge.\nWeaknesses: Lacks action verbs and formatting. Needs projects.\nSummary: Structure your experience section using the STAR method and clearly label your skills.",
  dsa_challenges_completed: 3,
  mock_interview_count: 0,
  current_roadmap_step: 1,
  target_company: "Amazon"
};

const DEFAULT_NOTICES = [
  {
    id: 401,
    title: "End-Semester Examinations Circular",
    summary: "🔴 URGENT ANNOUNCEMENT: Immediate action required.\n• This notice falls under the 'EXAM' category.\n• Key Deadline(s) detected: 18/06/2026.\n• Exam schedules mentioned on: 22/06/2026, 24/06/2026, 26/06/2026.\n• Action Items: Please verify and add critical dates to your planner schedule.",
    urgency: "high",
    deadlines: "18/06/2026",
    exam_dates: "22/06/2026, 24/06/2026",
    fee_deadlines: null,
    category: "exam",
    uploaded_at: new Date().toISOString(),
    file_path: "https://s3.amazonaws.com/campusflowx-bucket/notices/exam_timetable.pdf"
  }
];

// Helper to calculate date strings relative to today
function getOffsetDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

// Initialize local database if not present
function initLocalStorage() {
  if (!localStorage.getItem("cf_user")) localStorage.setItem("cf_user", JSON.stringify(DEFAULT_USER));
  if (!localStorage.getItem("cf_schedules")) localStorage.setItem("cf_schedules", JSON.stringify(DEFAULT_SCHEDULES));
  if (!localStorage.getItem("cf_expenses")) localStorage.setItem("cf_expenses", JSON.stringify(DEFAULT_EXPENSES));
  if (!localStorage.getItem("cf_wellness")) localStorage.setItem("cf_wellness", JSON.stringify(DEFAULT_WELLNESS));
  if (!localStorage.getItem("cf_placement")) localStorage.setItem("cf_placement", JSON.stringify(DEFAULT_PLACEMENT));
  if (!localStorage.getItem("cf_notices")) localStorage.setItem("cf_notices", JSON.stringify(DEFAULT_NOTICES));
}

initLocalStorage();

// Getter/setters for local storage
const db = {
  getUser: () => JSON.parse(localStorage.getItem("cf_user") || "null"),
  setUser: (u: any) => localStorage.setItem("cf_user", JSON.stringify(u)),
  getSchedules: () => JSON.parse(localStorage.getItem("cf_schedules") || "[]"),
  setSchedules: (s: any) => localStorage.setItem("cf_schedules", JSON.stringify(s)),
  getExpenses: () => JSON.parse(localStorage.getItem("cf_expenses") || "[]"),
  setExpenses: (e: any) => localStorage.setItem("cf_expenses", JSON.stringify(e)),
  getWellness: () => JSON.parse(localStorage.getItem("cf_wellness") || "[]"),
  setWellness: (w: any) => localStorage.setItem("cf_wellness", JSON.stringify(w)),
  getPlacement: () => JSON.parse(localStorage.getItem("cf_placement") || "null"),
  setPlacement: (p: any) => localStorage.setItem("cf_placement", JSON.stringify(p)),
  getNotices: () => JSON.parse(localStorage.getItem("cf_notices") || "[]"),
  setNotices: (n: any) => localStorage.setItem("cf_notices", JSON.stringify(n))
};

// --- API CLIENT CALLS ---

async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  try {
    const res = await fetch(`${BACKEND_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      }
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Unknown API error" }));
      throw new Error(err.detail || `HTTP error ${res.status}`);
    }
    return await res.json();
  } catch (error) {
    console.warn(`CampusFlow API redirect to Local-Fallback. API Call failed: ${endpoint}`, error);
    throw error; // Let features trigger client-side fallback internally
  }
}

export const api = {
  // Authentication
  login: async (email: string, password: string) => {
    try {
      return await fetchAPI("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
    } catch {
      // Mock local validation
      const localUser = db.getUser();
      if (email === "test@student.com" && password === "password") {
        return { token: "mock-local-token", user_id: localUser.id, email: localUser.email, full_name: localUser.full_name };
      }
      throw new Error("Invalid email or password (offline mode)");
    }
  },

  getUser: async (userId: number) => {
    try {
      return await fetchAPI(`/api/auth/user/${userId}`);
    } catch {
      return db.getUser();
    }
  },

  updateSettings: async (userId: number, settings: any) => {
    try {
      return await fetchAPI(`/api/auth/user/${userId}/settings`, {
        method: "PUT",
        body: JSON.stringify(settings)
      });
    } catch {
      const user = db.getUser();
      const updated = { ...user, ...settings };
      db.setUser(updated);
      
      const p = db.getPlacement();
      db.setPlacement({ ...p, target_company: settings.placement_target_company });
      return { message: "Settings saved locally" };
    }
  },

  // Copilot Suggestions Feed
  getSuggestions: async (userId: number) => {
    try {
      return await fetchAPI(`/api/copilot/suggestions/${userId}`);
    } catch {
      // Client-side Copilot Suggestion Engine
      const suggestions: any[] = [];
      const user = db.getUser();
      const schedules = db.getSchedules();
      const expenses = db.getExpenses();
      const wellness = db.getWellness();
      const placement = db.getPlacement();
      const todayStr = getOffsetDate(0);

      // 1. Attendance warning check
      const classes = schedules.filter((s: any) => s.type === "class");
      const classesByTitle: Record<string, { present: number; total: number }> = {};
      classes.forEach((s: any) => {
        if (!classesByTitle[s.title]) classesByTitle[s.title] = { present: 0, total: 0 };
        if (s.attendance_status === "present" || s.attendance_status === "absent") {
          classesByTitle[s.title].total += 1;
        }
        if (s.attendance_status === "present") {
          classesByTitle[s.title].present += 1;
        }
      });

      Object.entries(classesByTitle).forEach(([title, stats]) => {
        if (stats.total > 0) {
          const pct = (stats.present / stats.total) * 100;
          if (pct < user.attendance_target) {
            suggestions.push({
              id: `att_${title.toLowerCase().replace(/\s/g, "_")}`,
              type: "warning",
              category: "academic",
              title: `Attendance Alert: ${title}`,
              message: `Your attendance in ${title} is ${pct.toFixed(1)}%, which is below your target of ${user.attendance_target}%. Make sure to attend the upcoming lectures.`,
              action_label: "View Planner"
            });
          }
        }
      });

      // 2. Upcoming tasks check
      const tasks = schedules.filter((s: any) => (s.type === "assignment_due" || s.type === "exam") && s.date >= todayStr);
      tasks.sort((a: any, b: any) => a.date.localeCompare(b.date));
      tasks.slice(0, 2).forEach((task: any) => {
        const diff = Math.floor((new Date(task.date).getTime() - new Date(todayStr).getTime()) / (1000 * 60 * 60 * 24));
        if (diff <= 2) {
          suggestions.push({
            id: `task_${task.id}`,
            type: diff <= 1 ? "danger" : "warning",
            category: "academic",
            title: `Upcoming Deadline: ${task.title}`,
            message: `Your ${task.type.replace("_", " ")} '${task.title}' is due in ${diff} day(s) on ${new Date(task.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}.`,
            action_label: "Open Planner"
          });
        }
      });

      // 3. Expense check
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const monthlyTotal = expenses
        .filter((e: any) => {
          const d = new Date(e.date);
          return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        })
        .reduce((sum: number, e: any) => sum + e.amount, 0);

      const pctSpent = (monthlyTotal / user.budget_target) * 100;
      if (pctSpent >= 90) {
        suggestions.push({
          id: "budget_danger",
          type: "danger",
          category: "finance",
          title: "Critical Budget Alert!",
          message: `You've spent Rs. ${monthlyTotal.toFixed(2)} (${pctSpent.toFixed(1)}%) of your monthly Rs. ${user.budget_target} limit. Budget frozen.`,
          action_label: "View Ledger"
        });
      } else if (pctSpent >= 75) {
        suggestions.push({
          id: "budget_warning",
          type: "warning",
          category: "finance",
          title: "Budget Warnings",
          message: `You've spent Rs. ${monthlyTotal.toFixed(2)} (${pctSpent.toFixed(1)}%) of your budget limit. Control discretionary spending.`,
          action_label: "View Ledger"
        });
      }

      // 4. Wellness check
      if (wellness.length > 0) {
        const latest = wellness[0];
        if (latest.burnout_risk === "high") {
          suggestions.push({
            id: "wellness_burnout",
            type: "danger",
            category: "wellness",
            title: "Burnout Risk Alert",
            message: `High stress indicators detected (${latest.stress_level}/10) with low sleep (${latest.sleep_hours}h). Consider taking a restorative break.`,
            action_label: "Get Break Recommendation"
          });
        } else if (latest.burnout_risk === "medium") {
          suggestions.push({
            id: "wellness_stress",
            type: "warning",
            category: "wellness",
            title: "Academic Stress Tip",
            message: "Academic hours are increasing. Take brief structured active breaks every 90 minutes.",
            action_label: "Wellness Center"
          });
        }
      }

      // 5. Placement check
      if (placement) {
        if (placement.dsa_challenges_completed < 5) {
          suggestions.push({
            id: "placement_dsa",
            type: "info",
            category: "placement",
            title: "Placement Challenge",
            message: `Unlock your ${placement.target_company} preparation roadmap by solving today's DSA challenge.`,
            action_label: "Solve DSA"
          });
        } else if (placement.resume_score < 75) {
          suggestions.push({
            id: "placement_resume",
            type: "warning",
            category: "placement",
            title: "Resume ATS Review Needed",
            message: `Your resume score is currently ${placement.resume_score}%. Target companies require >80%. Tap to run analysis.`,
            action_label: "Improve Resume"
          });
        }
      }

      if (suggestions.length === 0) {
        suggestions.push({
          id: "default_intro",
          type: "info",
          category: "general",
          title: "All Systems Normal",
          message: "No urgent actions. Timetable, wellness levels, and budget track targets are in balanced zones.",
          action_label: "Browse Tools"
        });
      }

      return suggestions;
    }
  },

  // Academic Planner & Schedule
  getSchedule: async (userId: number) => {
    try {
      return await fetchAPI(`/api/planner/${userId}`);
    } catch {
      return db.getSchedules();
    }
  },

  createScheduleItem: async (itemData: any) => {
    try {
      return await fetchAPI("/api/planner/", {
        method: "POST",
        body: JSON.stringify(itemData)
      });
    } catch {
      const list = db.getSchedules();
      const newItem = {
        id: Math.floor(Math.random() * 1000) + 500,
        user_id: itemData.user_id,
        title: itemData.title,
        type: itemData.type,
        date: itemData.date,
        start_time: itemData.start_time,
        end_time: itemData.end_time,
        location: itemData.location,
        attendance_status: itemData.type === "class" ? "pending" : "not_applicable",
        is_rescheduled: false
      };
      db.setSchedules([...list, newItem]);
      return newItem;
    }
  },

  updateAttendance: async (scheduleId: number, status: string) => {
    try {
      return await fetchAPI(`/api/planner/${scheduleId}/attendance`, {
        method: "PUT",
        body: JSON.stringify({ attendance_status: status })
      });
    } catch {
      const list = db.getSchedules();
      const idx = list.findIndex((s: any) => s.id === scheduleId);
      if (idx !== -1) {
        list[idx].attendance_status = status;
        db.setSchedules(list);
        return list[idx];
      }
      throw new Error("Item not found");
    }
  },

  replanSchedule: async (userId: number) => {
    try {
      return await fetchAPI(`/api/planner/${userId}/replan`, { method: "POST" });
    } catch {
      const user = db.getUser();
      const list = db.getSchedules();
      const todayStr = getOffsetDate(0);
      const studyTimes: Record<string, [string, string]> = {
        "Morning": ["08:00", "10:00"],
        "Afternoon": ["14:00", "16:00"],
        "Evening": ["18:00", "20:00"],
        "Night": ["21:00", "23:00"]
      };
      const [startT, endT] = studyTimes[user.preferred_study_time] || ["18:00", "20:00"];

      // Check missed classes in last 7 days
      const weekAgoStr = getOffsetDate(-7);
      const missed = list.filter((s: any) => s.type === "class" && s.attendance_status === "absent" && s.date >= weekAgoStr);
      
      // Check upcoming exams in next 7 days
      const weekLaterStr = getOffsetDate(7);
      const exams = list.filter((s: any) => s.type === "exam" && s.date >= todayStr && s.date <= weekLaterStr);

      const actions = [];
      let updatedList = [...list];

      // Add missed class revision
      for (const mc of missed) {
        const title = `AI Make-up Study: ${mc.title} Revision`;
        const alreadyScheduled = list.some((s: any) => s.title === title && s.date >= todayStr);
        if (!alreadyScheduled) {
          const studyDate = getOffsetDate(1);
          const newItem = {
            id: Math.floor(Math.random() * 1000) + 1000,
            user_id: userId,
            title,
            type: "study",
            date: studyDate,
            start_time: startT,
            end_time: endT,
            location: "Hostel Study Room / Library",
            attendance_status: "not_applicable",
            is_rescheduled: true
          };
          updatedList.push(newItem);
          actions.push(`Scheduled make-up study session for missed class '${mc.title}' on ${studyDate} at ${startT}.`);
        }
      }

      // Add exam prep
      for (const exam of exams) {
        for (let i = 1; i <= 3; i++) {
          const prepDate = getOffsetDate(i); // simple relative schedule
          if (prepDate < exam.date) {
            const title = `AI Exam Prep: ${exam.title} Revision`;
            const alreadyScheduled = list.some((s: any) => s.title === title && s.date === prepDate);
            if (!alreadyScheduled) {
              const newItem = {
                id: Math.floor(Math.random() * 1000) + 1500,
                user_id: userId,
                title,
                type: "study",
                date: prepDate,
                start_time: startT,
                end_time: endT,
                location: "Library Quiet Zone",
                attendance_status: "not_applicable",
                is_rescheduled: true
              };
              updatedList.push(newItem);
              actions.push(`Injected prep session for exam '${exam.title}' on ${prepDate} at ${startT}.`);
            }
          }
        }
      }

      db.setSchedules(updatedList);

      if (actions.length === 0) {
        return { status: "optimized", message: "Schedule is fully optimized. No missed classes or upcoming exams detected.", actions: [] };
      }

      return {
        status: "restructured",
        message: `Planner dynamically restructured! Added ${actions.length} extra study blocks based on missed classes or exams.`,
        actions
      };
    }
  },

  // Document & Notice Summarizer
  getNotices: async () => {
    try {
      return await fetchAPI("/api/notices/");
    } catch {
      return db.getNotices();
    }
  },

  uploadNotice: async (userId: number, file: File) => {
    try {
      const formData = new FormData();
      formData.append("user_id", userId.toString());
      formData.append("file", file);
      
      const res = await fetch(`${BACKEND_URL}/api/notices/upload`, {
        method: "POST",
        body: formData
      });
      if (!res.ok) throw new Error("Backend upload failed");
      return await res.json();
    } catch {
      // Offline fallback processing
      const filename = file.name.toLowerCase();
      let ocrText = "";
      let title = file.name.replace(/\.[^/.]+$/, "");
      let category = "general";
      let deadlines = null;
      let exam_dates = null;
      let fee_deadlines = null;
      let urgency = "medium";
      let summary = "";

      if (filename.includes("exam") || filename.includes("timetable")) {
        ocrText = "CAMPUS EXAMINATION CELL\nNOTICE: END-SEMESTER EXAMINATIONS JUNE 2026\nComputer Networks: 22/06/2026\nDatabase Systems: 24/06/2026\nLast date for fees: 18/06/2026.";
        title = "End-Semester Examinations Timetable";
        category = "exam";
        deadlines = "18/06/2026";
        exam_dates = "22/06/2026, 24/06/2026";
        urgency = "high";
        summary = "🔴 URGENT ANNOUNCEMENT: Immediate action required.\n• This notice falls under the 'EXAM' category.\n• Key Registration Deadline: 18/06/2026.\n• Exams start on: 22/06/2026.\n• Added exam events directly to your calendar.";
      } else if (filename.includes("fee") || filename.includes("payment")) {
        ocrText = "FINANCIAL DIVISION\nSEMESTER FEE PAYMENT DUE BY 30/06/2026 WITHOUT FINE.";
        title = "Semester Fee Payment Schedule";
        category = "fees";
        fee_deadlines = "30/06/2026";
        deadlines = "30/06/2026";
        urgency = "high";
        summary = "🔴 TUITION FEE NOTICE: High Urgency.\n• Category: FEES.\n• Payment Deadline: 30/06/2026.\n• Late fee charges Rs 1000 after deadline.\n• Added deadline to your schedule.";
      } else {
        ocrText = "CAMPUS CLUBS: TechFest registrations deadline 20/06/2026. Join coding contest.";
        title = "Annual Tech Fest - TechFlow Registration";
        category = "general";
        deadlines = "20/06/2026";
        summary = "• Category: CAMPUS ACTIVITIES.\n• Registration Deadline: 20/06/2026.\n• Added team signup reminder to your planner.";
      }
      console.log("Mock OCR extracted text:", ocrText);

      const notices = db.getNotices();
      const newNotice = {
        id: Math.floor(Math.random() * 1000) + 2000,
        title,
        summary,
        urgency,
        deadlines,
        exam_dates,
        fee_deadlines,
        category,
        uploaded_at: new Date().toISOString(),
        file_path: URL.createObjectURL(file)
      };
      
      db.setNotices([newNotice, ...notices]);

      // Automatically add events to planner
      const schedules = db.getSchedules();
      const parseDate = (dStr: string) => {
        const p = dStr.split("/");
        if (p.length === 3) return `${p[2]}-${p[1]}-${p[0]}`;
        return getOffsetDate(3);
      };

      const events_added = [];
      if (deadlines) {
        const evDate = parseDate(deadlines);
        const event = {
          id: Math.floor(Math.random() * 1000) + 3000,
          user_id: userId,
          title: `Submission Deadline: ${title}`,
          type: "assignment_due",
          date: evDate,
          start_time: "23:59",
          end_time: "23:59",
          location: "Online Portal",
          attendance_status: "not_applicable",
          is_rescheduled: false
        };
        schedules.push(event);
        events_added.push(event.title);
      }
      
      db.setSchedules(schedules);

      return {
        id: newNotice.id,
        title: newNotice.title,
        summary: newNotice.summary,
        urgency: newNotice.urgency,
        category: newNotice.category,
        deadlines: newNotice.deadlines,
        file_path: newNotice.file_path,
        events_added
      };
    }
  },

  deleteNotice: async (noticeId: number) => {
    try {
      return await fetchAPI(`/api/notices/${noticeId}`, { method: "DELETE" });
    } catch {
      const notices = db.getNotices();
      db.setNotices(notices.filter((n: any) => n.id !== noticeId));
      return { message: "Deleted locally" };
    }
  },

  // Campus AI Chatbot
  askChatbot: async (userId: number, message: string, history: any[]) => {
    try {
      return await fetchAPI("/api/chatbot/ask", {
        method: "POST",
        body: JSON.stringify({ user_id: userId, message, history })
      });
    } catch {
      const user = db.getUser();
      const schedules = db.getSchedules();
      const msgLower = message.toLowerCase();
      const name = user ? user.full_name : "Student";
      const targetCompany = user ? user.placement_target_company : "Amazon";

      let response = "";
      if (msgLower.includes("next exam")) {
        const exams = schedules.filter((s: any) => s.type === "exam" && s.date >= getOffsetDate(0));
        if (exams.length > 0) {
          response = `Hi ${name}! Your next exam is **${exams[0].title}** scheduled on **${exams[0].date}** at ${exams[0].start_time} in ${exams[0].location}.`;
        } else {
          response = `Hi ${name}, I don't see any upcoming exams in your planner. You can upload an exam notice to automatically extract dates.`;
        }
      } else if (msgLower.includes("tomorrow")) {
        const tomorrow = getOffsetDate(1);
        const items = schedules.filter((s: any) => s.date === tomorrow);
        if (items.length > 0) {
          const list = items.map((i: any) => `- **${i.title}** (${i.type}) at ${i.start_time} in ${i.location}`).join("\n");
          response = `Here is your schedule for tomorrow (${tomorrow}):\n\n${list}`;
        } else {
          response = `You have a free day tomorrow, ${name}! No classes or deadlines scheduled. Great time for self-study or rest!`;
        }
      } else if (msgLower.includes("block c") || msgLower.includes("cse")) {
        response = `📍 **Campus Navigation (RAG Retrieval)**:\nBlock C houses the Department of Computer Science & Engineering. \n- Ground floor: CSE labs 1-4.\n- 1st floor: HOD and staff rooms.\n- 2nd/3rd floor: Lecture halls C-201 to C-312.\n\n*Direct Route: Enter main gate, walk past library, and turn right.*`;
      } else if (msgLower.includes("hostel fee") || msgLower.includes("mess")) {
        response = `💰 **Fees Policy**:\nHostel fee is Rs. 60,000 per year (including mess charges of Rs. 25,000). Payment can be made online via UPI or NetBanking. Fine of Rs. 100/day applies for late payments.`;
      } else if (msgLower.includes("bus") || msgLower.includes("transport")) {
        response = `🚌 **Campus Transport details**:\nThe college operates 15 bus routes. Route 4 (North Side) leaves terminal at 07:30 AM. Route 12 (South Side) departs at 07:15 AM. Return shuttles leave campus at 04:45 PM and 06:00 PM. Pass fee is Rs. 18,000/yr.`;
      } else if (msgLower.includes("placement") || msgLower.includes("eligibility") || msgLower.includes("criteria")) {
        response = `🚀 **Placement Guidelines**:\nMinimum eligibility: CGPA of 6.5 with no active backlogs. However, target companies like **${targetCompany}** require minimum 8.0 CGPA, strong DSA, and coding proficiency. Check your placement page to view your preparation roadmap!`;
      } else {
        response = `Hello ${name}! I am your Campus Copilot. I can help with:\n- Answering campus FAQs (Bus timings, Block locations, fees)\n- Showing your planner schedule ("What is my schedule tomorrow?")\n- Check exam dates ("When is my next exam?")\n\nHow can I help you today?`;
      }

      return {
        message: response,
        timestamp: new Date().toISOString()
      };
    }
  },

  // Placement Mentor
  getPlacementProfile: async (userId: number) => {
    try {
      return await fetchAPI(`/api/placement/profile/${userId}`);
    } catch {
      return db.getPlacement();
    }
  },

  uploadResume: async (userId: number, file: File) => {
    try {
      const formData = new FormData();
      formData.append("user_id", userId.toString());
      formData.append("file", file);
      const res = await fetch(`${BACKEND_URL}/api/placement/resume`, {
        method: "POST",
        body: formData
      });
      if (!res.ok) throw new Error("Backend upload failed");
      return await res.json();
    } catch {
      // Offline fallback resume score evaluation
      const score = Math.floor(Math.random() * 20) + 70; // 70-90 score
      const strengths = ["Good programming skills listed", "Has clear contact information", "Projects section is present"];
      const weaknesses = ["Missing strong action verbs", "No quantifiable metrics in descriptions", "Needs more DSA experience"];
      
      const profile = db.getPlacement();
      profile.resume_score = score;
      profile.resume_feedback = `Strengths: ${strengths.join(", ")}\n\nWeaknesses: ${weaknesses.join(", ")}\n\nSummary: Score updated successfully. Focus on adding metrics.`;
      db.setPlacement(profile);

      return {
        score,
        feedback: `Your resume scored ${score}% ATS rating. Good structure, but needs work on metric highlights (e.g. 'Reduced loading time by 30%').`,
        strengths,
        weaknesses
      };
    }
  },

  getPlacementRoadmap: async (userId: number) => {
    try {
      return await fetchAPI(`/api/placement/roadmap/${userId}`);
    } catch {
      const profile = db.getPlacement();
      const company = profile.target_company || "Amazon";
      const dsa_completed = profile.dsa_challenges_completed || 0;

      // Mock roadmap generation
      const steps = [
        { step: 1, title: "Master Array & List Optimizations", description: "Practice binary search, two pointers, and list sorting algorithms. Target 15 Leetcode medium questions.", done: dsa_completed > 5 },
        { step: 2, title: "Dynamic Programming & Stack Algorithms", description: "Solve core DP questions. Practice tree traversals (BFS/DFS).", done: dsa_completed > 15 },
        { step: 3, title: "Graph Traversals & Dijkstra's Algorithm", description: fStringOrString(`Deep dive in graphs. Target graphs mock tests for ${company}.`), done: dsa_completed > 30 },
        { step: 4, title: "Mock Interview Drills & star format", description: `Rehearse 2 mock technical calls simulating LP + DSA for ${company}.`, done: dsa_completed > 45 }
      ];

      function fStringOrString(s: string) { return s; }

      return {
        company,
        roadmap: steps,
        dsa_completed,
        next_target: steps.find(s => !s.done)?.title || "Roadmap Completed! Ready to Apply!"
      };
    }
  },

  getDsaChallenges: async () => {
    try {
      return await fetchAPI("/api/placement/dsa/challenges");
    } catch {
      return [
        { id: 1, title: "Reverse a Linked List", difficulty: "Easy", topic: "Linked Lists", points: 10 },
        { id: 2, title: "Detect Cycle in a Linked List", difficulty: "Medium", topic: "Linked Lists", points: 20 },
        { id: 3, title: "Implement Queue using Stacks", difficulty: "Easy", topic: "Stacks", points: 10 },
        { id: 4, title: "Binary Tree Level Order Traversal", difficulty: "Medium", topic: "Trees", points: 20 },
        { id: 5, title: "Clone a Graph", difficulty: "Medium", topic: "Graphs", points: 30 },
        { id: 6, title: "Dijkstra's Shortest Path", difficulty: "Hard", topic: "Graphs", points: 40 }
      ];
    }
  },

  completeDsaChallenge: async (userId: number, challengeId: number) => {
    try {
      return await fetchAPI("/api/placement/dsa/complete", {
        method: "POST",
        body: JSON.stringify({ user_id: userId, challenge_id: challengeId })
      });
    } catch {
      const p = db.getPlacement();
      p.dsa_challenges_completed += 1;
      
      if (p.dsa_challenges_completed > 40) p.current_roadmap_step = 4;
      else if (p.dsa_challenges_completed > 25) p.current_roadmap_step = 3;
      else if (p.dsa_challenges_completed > 10) p.current_roadmap_step = 2;
      else p.current_roadmap_step = 1;

      db.setPlacement(p);
      return { dsa_completed: p.dsa_challenges_completed, current_roadmap_step: p.current_roadmap_step };
    }
  },

  runMockInterview: async (userId: number, company: string, role: string, questionIndex: number, answer: string) => {
    try {
      return await fetchAPI("/api/placement/interview", {
        method: "POST",
        body: JSON.stringify({ user_id: userId, company, role, question_index: questionIndex, answer })
      });
    } catch {
      const interviewQuestions = [
        "Tell me about a time you solved a complex technical challenge under a tight deadline.",
        `Why do you want to join ${company} as a ${role}?`,
        "How would you explain the difference between SQL and NoSQL databases to a non-technical project lead?",
        "Describe how you handle team conflicts in coding projects."
      ];

      if (questionIndex === 0) {
        return {
          feedback: "Ready to start the mock interview!",
          next_question: interviewQuestions[0],
          next_index: 1,
          is_complete: false
        };
      }

      const wordCount = answer.split(" ").length;
      let rating = "Good";
      let feedback = "Solid effort. Highlight your exact contribution in the project and describe the STAR outcome.";
      
      if (wordCount < 15) {
        rating = "Needs Detail";
        feedback = "Your answer was very short. Try expanding by detailing the context, your action, and the technical result.";
      } else if (answer.toLowerCase().includes("result") || answer.toLowerCase().includes("solved") || wordCount > 40) {
        rating = "Strong";
        feedback = "Excellent response! Clear situation, action steps, and quantifiable results.";
      }

      const is_complete = questionIndex >= interviewQuestions.length;
      const next_question = is_complete ? "Interview complete! Great practice." : interviewQuestions[questionIndex];

      if (is_complete) {
        const p = db.getPlacement();
        p.mock_interview_count += 1;
        db.setPlacement(p);
      }

      return {
        rating,
        feedback,
        next_question,
        next_index: questionIndex + 1,
        is_complete
      };
    }
  },

  // Expense Tracker
  getExpenses: async (userId: number) => {
    try {
      return await fetchAPI(`/api/expenses/${userId}`);
    } catch {
      const list = db.getExpenses();
      const user = db.getUser();
      const total = list.reduce((sum: number, e: any) => sum + e.amount, 0);
      const budget = user ? user.budget_target : 5000;
      
      return {
        expenses: list,
        total_spent: total,
        budget_limit: budget,
        warning_triggered: total >= budget * 0.85,
        warning_msg: total >= budget 
          ? `⚠️ Budget Limit Exceeded! You have spent Rs. ${total.toFixed(2)} which exceeds Rs. ${budget}.`
          : (total >= budget * 0.85 ? `⚠️ Warning! You have spent Rs. ${total.toFixed(2)} (85% of budget limit).` : "")
      };
    }
  },

  createExpense: async (expenseData: any) => {
    try {
      return await fetchAPI("/api/expenses/", {
        method: "POST",
        body: JSON.stringify(expenseData)
      });
    } catch {
      const list = db.getExpenses();
      const newItem = {
        id: Math.floor(Math.random() * 1000) + 100,
        user_id: expenseData.user_id,
        title: expenseData.title,
        amount: parseFloat(expenseData.amount),
        category: expenseData.category,
        date: expenseData.date,
        receipt_url: null
      };
      db.setExpenses([newItem, ...list]);
      return newItem;
    }
  },

  uploadExpenseReceipt: async (userId: number, file: File) => {
    try {
      const formData = new FormData();
      formData.append("user_id", userId.toString());
      formData.append("file", file);
      const res = await fetch(`${BACKEND_URL}/api/expenses/upload`, {
        method: "POST",
        body: formData
      });
      if (!res.ok) throw new Error("Backend upload failed");
      return await res.json();
    } catch {
      // OCR expense receipts parsing simulation
      const filename = file.name.toLowerCase();
      let title = "College Bookstore";
      let amount = 350.00;
      let category = "books";

      if (filename.includes("starbucks") || filename.includes("food") || filename.includes("cafe")) {
        title = "Starbucks Coffee #4902";
        amount = 708.00;
        category = "food";
      } else if (filename.includes("uber") || filename.includes("cab")) {
        title = "Uber India Transport";
        amount = 450.00;
        category = "transport";
      }

      const list = db.getExpenses();
      const newItem = {
        id: Math.floor(Math.random() * 1000) + 400,
        user_id: userId,
        title,
        amount,
        category,
        date: getOffsetDate(0),
        receipt_url: URL.createObjectURL(file)
      };
      
      db.setExpenses([newItem, ...list]);
      return {
        id: newItem.id,
        title: newItem.title,
        amount: newItem.amount,
        category: newItem.category,
        date: newItem.date,
        receipt_url: newItem.receipt_url,
        extracted_text_preview: `RECEIPT: ${title} Total Paid: Rs. ${amount}. CGST 9%, SGST 9%.`
      };
    }
  },

  getExpenseAnalytics: async (userId: number) => {
    try {
      return await fetchAPI(`/api/expenses/analytics/${userId}`);
    } catch {
      const list = db.getExpenses();
      const user = db.getUser();
      const budget = user ? user.budget_target : 5000;
      
      const categories = ["food", "transport", "books", "entertainment", "hostel", "other"];
      const summary: Record<string, number> = {};
      categories.forEach(c => { summary[c] = 0; });
      
      list.forEach((e: any) => {
        const cat = categories.includes(e.category) ? e.category : "other";
        summary[cat] += e.amount;
      });

      const chart_data = Object.entries(summary)
        .map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }))
        .filter(item => item.value > 0);

      const totalSpent = list.reduce((sum: number, e: any) => sum + e.amount, 0);
      const savings = Math.max(budget - totalSpent, 0);

      const insights = [];
      if (summary["food"] > totalSpent * 0.4) {
        insights.push("🍔 Food accounts for more than 40% of your expenses. Try moving from delivery to college mess plans.");
      }
      if (summary["entertainment"] > budget * 0.2) {
        insights.push("🍿 Entertainment expenses are running high. Opt for free campus social events.");
      }
      if (totalSpent > budget) {
        insights.push("🚨 Overspent alert: Cut down transport by using college buses (Route 4, Route 12).");
      }
      if (insights.length === 0) {
        insights.push("✅ Budget management is healthy. Continue saving to hit your goals!");
      }

      return {
        chart_data,
        insights,
        monthly_prediction: `At this rate, you will save Rs. ${savings.toFixed(2)} this month.`,
        cost_saving_tips: [
          "Use the campus bus route 12 for free local transport.",
          "Buy second-hand semester textbooks from the senior store.",
          "Utilize library digital subscriptions instead of buying online papers."
        ]
      };
    }
  },

  deleteExpense: async (expenseId: number) => {
    try {
      return await fetchAPI(`/api/expenses/${expenseId}`, { method: "DELETE" });
    } catch {
      const list = db.getExpenses();
      db.setExpenses(list.filter((e: any) => e.id !== expenseId));
      return { message: "Deleted locally" };
    }
  },

  // Wellness Coach
  getWellnessLogs: async (userId: number) => {
    try {
      return await fetchAPI(`/api/wellness/${userId}`);
    } catch {
      return db.getWellness();
    }
  },

  logWellnessMetrics: async (logData: any) => {
    try {
      return await fetchAPI("/api/wellness/log", {
        method: "POST",
        body: JSON.stringify(logData)
      });
    } catch {
      // Calculate risk locally
      let score = 0;
      const sleep = parseFloat(logData.sleep_hours);
      const stress = parseInt(logData.stress_level);
      const screen = parseFloat(logData.screen_time_hours);
      const study = parseFloat(logData.study_hours);
      const mood = logData.mood;

      if (sleep < 6) score += 3;
      else if (sleep < 7) score += 1;
      
      if (stress > 7) score += 4;
      else if (stress > 5) score += 2;
      
      if (screen > 8) score += 2;
      else if (screen > 6) score += 1;
      
      if (study > 9) score += 2;
      else if (study > 7) score += 1;
      
      if (mood === "stressed" || mood === "tired") score += 2;

      const burnout_risk = score >= 8 ? "high" : (score >= 4 ? "medium" : "low");

      const list = db.getWellness();
      const existingIdx = list.findIndex((w: any) => w.date === logData.date);
      
      const newLog = {
        id: Math.floor(Math.random() * 1000) + 300,
        user_id: logData.user_id,
        date: logData.date,
        sleep_hours: sleep,
        stress_level: stress,
        screen_time_hours: screen,
        mood,
        study_hours: study,
        burnout_risk
      };

      if (existingIdx !== -1) {
        list[existingIdx] = newLog;
      } else {
        list.unshift(newLog);
      }

      db.setWellness(list);

      const tips = [];
      if (sleep < 7) tips.push("🛌 Aim for at least 7.5 hours of sleep. Try turning off screens 30 minutes before bed.");
      if (stress > 6) tips.push("🧘 Take a 5-minute deep breathing break. Access our mindfulness meditation suggestions.");
      if (screen > 7) tips.push("📵 Screen time is high. Use the 20-20-20 rule.");
      if (study > 8) tips.push("☕ Study block is too long. Incorporate 10-minute active walking breaks every 90 minutes.");
      if (tips.length === 0) tips.push("🌟 Excellent balance this week! Keep doing what you're doing.");

      return {
        log: newLog,
        coaching: {
          burnout_risk,
          risk_score: Math.min(score * 10, 100),
          tips,
          wellness_status: burnout_risk === "low" ? "Balanced" : (burnout_risk === "medium" ? "Overworking" : "Burnout Risk Warning")
        }
      };
    }
  },

  getBurnoutAssessment: async (userId: number) => {
    try {
      return await fetchAPI(`/api/wellness/assessment/${userId}`);
    } catch {
      const logs = db.getWellness();
      if (logs.length === 0) {
        return {
          burnout_risk: "low",
          risk_score: 20,
          status: "Healthy",
          tips: ["Log your daily stats to get wellness coach insights."],
          latest_log: null
        };
      }

      const latest = logs[0];
      let score = 0;
      if (latest.sleep_hours < 6) score += 3;
      else if (latest.sleep_hours < 7) score += 1;
      if (latest.stress_level > 7) score += 4;
      else if (latest.stress_level > 5) score += 2;
      if (latest.screen_time_hours > 8) score += 2;
      if (latest.study_hours > 9) score += 2;
      if (latest.mood === "stressed" || latest.mood === "tired") score += 2;

      const tips = [];
      if (latest.sleep_hours < 7) tips.push("🛌 Aim for at least 7.5 hours of sleep. Turn off screens 30 minutes before sleep.");
      if (latest.stress_level > 6) tips.push("🧘 Take a 5-minute deep breathing break. Access mindfulness suggestions.");
      if (latest.screen_time_hours > 7) tips.push("📵 Screen time is high. Practice the 20-20-20 eye strain rule.");
      if (latest.study_hours > 8) tips.push("☕ Incorporate 10-minute active walking breaks every 90 minutes of study.");
      if (tips.length === 0) tips.push("🌟 Excellent balance! Maintain this schedule.");

      return {
        burnout_risk: latest.burnout_risk,
        risk_score: Math.min(score * 10, 100),
        status: latest.burnout_risk === "low" ? "Balanced" : (latest.burnout_risk === "medium" ? "Overworking" : "Burnout Risk Warning"),
        tips,
        latest_log: latest
      };
    }
  }
};
