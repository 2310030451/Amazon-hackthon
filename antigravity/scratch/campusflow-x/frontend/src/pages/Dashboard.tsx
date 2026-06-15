import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { GlassCard } from '../components/GlassCard';
import { 
  Bell, 
  BookOpen, 
  Briefcase, 
  TrendingDown, 
  Activity, 
  Coins, 
  ChevronRight, 
  AlertTriangle,
  Info,
  Calendar,
  Zap
} from 'lucide-react';

interface Suggestion {
  id: string;
  type: string;
  category: string;
  title: string;
  message: string;
  action_label: string;
}

interface DashboardProps {
  userId: number;
  onNavigate: (page: string) => void;
  triggerReplan: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ userId, onNavigate, triggerReplan }) => {
  const [user, setUser] = useState<any>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [attendance, setAttendance] = useState({ present: 0, total: 0, percentage: 0 });
  const [placement, setPlacement] = useState<any>(null);
  const [budget, setBudget] = useState({ total: 0, limit: 5000, percentage: 0 });
  const [wellness, setWellness] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const userData = await api.getUser(userId);
      setUser(userData);

      const suggData = await api.getSuggestions(userId);
      setSuggestions(suggData);

      // Fetch planner for attendance calculation
      const schedule = await api.getSchedule(userId);
      const classes = schedule.filter((s: any) => s.type === 'class');
      let present = 0;
      let total = 0;
      classes.forEach((s: any) => {
        if (s.attendance_status === 'present') present++;
        if (s.attendance_status === 'present' || s.attendance_status === 'absent') total++;
      });
      const attPct = total > 0 ? (present / total) * 100 : 0;
      setAttendance({ present, total, percentage: attPct });

      // Fetch placement score
      const placementData = await api.getPlacementProfile(userId);
      setPlacement(placementData);

      // Fetch expenses
      const expenseData = await api.getExpenses(userId);
      const spent = expenseData.total_spent || 0;
      const limit = expenseData.budget_limit || 5000;
      setBudget({ total: spent, limit, percentage: (spent / limit) * 100 });

      // Fetch wellness risk
      const wellnessData = await api.getBurnoutAssessment(userId);
      setWellness(wellnessData);

    } catch (e) {
      console.error("Error loading dashboard data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [userId]);

  const handleAction = (category: string) => {
    if (category === 'academic') onNavigate('planner');
    else if (category === 'placement') onNavigate('placement');
    else if (category === 'finance') onNavigate('expenses');
    else if (category === 'wellness') onNavigate('wellness');
  };

  const getAlertStyle = (type: string) => {
    switch (type) {
      case 'danger':
        return {
          bg: 'bg-red-500/10 border-red-500/20 text-red-400',
          icon: <AlertTriangle className="w-5 h-5 text-red-400" />
        };
      case 'warning':
        return {
          bg: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
          icon: <AlertTriangle className="w-5 h-5 text-amber-400" />
        };
      default:
        return {
          bg: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
          icon: <Info className="w-5 h-5 text-blue-400" />
        };
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-violet"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
            Welcome back, {user?.full_name || "Student"}!
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Here is your personalized Campus Operating System overview for today.
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => onNavigate('chatbot')}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2.5 rounded-xl transition-all shadow-lg hover:shadow-indigo-500/25 text-sm"
          >
            <Zap className="w-4 h-4" /> Ask Campus AI
          </button>
        </div>
      </div>

      {/* Flagship Copilot Suggestion Box */}
      <GlassCard className="border-indigo-500/30 overflow-hidden relative" glow="indigo">
        <div className="absolute top-0 right-0 p-3 bg-indigo-600/10 text-indigo-400 rounded-bl-2xl text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 border-l border-b border-indigo-500/20">
          <Activity className="w-3.5 h-3.5 animate-pulse" /> Active Copilot
        </div>
        <h2 className="text-xl font-bold flex items-center gap-2 mb-4 text-indigo-300">
          <Bell className="w-5 h-5" /> Copilot Recommendations
        </h2>
        <div className="space-y-4">
          {suggestions.map((s) => {
            const style = getAlertStyle(s.type);
            return (
              <div 
                key={s.id} 
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border ${style.bg} transition-all hover:scale-[1.005]`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{style.icon}</div>
                  <div>
                    <h3 className="font-bold text-sm text-gray-200">{s.title}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">{s.message}</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleAction(s.category)}
                  className="self-end sm:self-center flex items-center gap-1 bg-white/5 hover:bg-white/10 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition border border-white/10 cursor-pointer"
                >
                  {s.action_label} <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Status Matrix Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Attendance dial */}
        <GlassCard onClick={() => onNavigate('planner')} className="flex flex-col justify-between h-48 hover:border-violet-500/30 group">
          <div className="flex justify-between items-start">
            <span className="text-xs text-violet-300 font-semibold tracking-wide uppercase">Attendance Target</span>
            <BookOpen className="w-5 h-5 text-violet-400 group-hover:rotate-12 transition-transform" />
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white mt-2">
              {attendance.percentage.toFixed(0)}%
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Target: {user?.attendance_target || 75}% ({attendance.present}/{attendance.total} classes)
            </p>
          </div>
          <div className="w-full bg-white/5 rounded-full h-1.5 mt-4">
            <div 
              className={`h-1.5 rounded-full ${attendance.percentage >= (user?.attendance_target || 75) ? 'bg-emerald-500' : 'bg-red-500'}`} 
              style={{ width: `${Math.min(attendance.percentage, 100)}%` }}
            ></div>
          </div>
        </GlassCard>

        {/* ATS Resume score */}
        <GlassCard onClick={() => onNavigate('placement')} className="flex flex-col justify-between h-48 hover:border-emerald-500/30 group">
          <div className="flex justify-between items-start">
            <span className="text-xs text-emerald-300 font-semibold tracking-wide uppercase">Placement Readiness</span>
            <Briefcase className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white mt-2">
              {placement?.resume_score || 0}%
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Resume ATS score. Goal: &gt;80% for {placement?.target_company}
            </p>
          </div>
          <div className="w-full bg-white/5 rounded-full h-1.5 mt-4">
            <div 
              className={`h-1.5 rounded-full ${(placement?.resume_score || 0) >= 80 ? 'bg-emerald-500' : 'bg-amber-500'}`} 
              style={{ width: `${placement?.resume_score || 0}%` }}
            ></div>
          </div>
        </GlassCard>

        {/* Expense Progress */}
        <GlassCard onClick={() => onNavigate('expenses')} className="flex flex-col justify-between h-48 hover:border-fuchsia-500/30 group">
          <div className="flex justify-between items-start">
            <span className="text-xs text-fuchsia-300 font-semibold tracking-wide uppercase">Monthly Budget</span>
            <Coins className="w-5 h-5 text-fuchsia-400 group-hover:translate-y-[-2px] transition-transform" />
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white mt-2">
              Rs. {budget.total.toFixed(0)}
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Spent of Rs. {budget.limit} budget ({budget.percentage.toFixed(0)}%)
            </p>
          </div>
          <div className="w-full bg-white/5 rounded-full h-1.5 mt-4">
            <div 
              className={`h-1.5 rounded-full ${budget.percentage >= 90 ? 'bg-red-500' : (budget.percentage >= 75 ? 'bg-amber-500' : 'bg-indigo-500')}`} 
              style={{ width: `${Math.min(budget.percentage, 100)}%` }}
            ></div>
          </div>
        </GlassCard>

        {/* Wellness Score */}
        <GlassCard onClick={() => onNavigate('wellness')} className="flex flex-col justify-between h-48 hover:border-red-500/30 group">
          <div className="flex justify-between items-start">
            <span className="text-xs text-red-300 font-semibold tracking-wide uppercase">Burnout Risk</span>
            <Activity className="w-5 h-5 text-red-400 group-hover:pulse transition-transform" />
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white mt-2 capitalize">
              {wellness?.burnout_risk || "Low"}
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Latest Risk Score: {wellness?.risk_score || 0}/100 ({wellness?.status || "Healthy"})
            </p>
          </div>
          <div className="w-full bg-white/5 rounded-full h-1.5 mt-4">
            <div 
              className={`h-1.5 rounded-full ${wellness?.burnout_risk === 'high' ? 'bg-red-500' : (wellness?.burnout_risk === 'medium' ? 'bg-amber-500' : 'bg-emerald-500')}`} 
              style={{ width: `${wellness?.risk_score || 20}%` }}
            ></div>
          </div>
        </GlassCard>
      </div>

      {/* Quick Schedule Feed / Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="col-span-2">
          <h3 className="text-lg font-bold text-gray-200 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-400" /> Key Features Guide
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div onClick={() => onNavigate('notices')} className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-indigo-500/30 cursor-pointer transition">
              <h4 className="font-bold text-sm text-gray-200">AI Notice summarizer</h4>
              <p className="text-xs text-gray-400 mt-1">Upload screenshots, PDFs, emails, extract dates, and add directly to your planner calendar.</p>
            </div>
            <div onClick={() => onNavigate('planner')} className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-violet-500/30 cursor-pointer transition">
              <h4 className="font-bold text-sm text-gray-200">Dynamic Academic Planner</h4>
              <p className="text-xs text-gray-400 mt-1">Restructure study timetables dynamically when you miss classes or have exams approaching.</p>
            </div>
            <div onClick={() => onNavigate('placement')} className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-500/30 cursor-pointer transition">
              <h4 className="font-bold text-sm text-gray-200">Placement Mentor & DSA</h4>
              <p className="text-xs text-gray-400 mt-1">ATS resume analyzer, daily DSA challenges, and tailored roadmap to land Big-Tech roles.</p>
            </div>
            <div onClick={() => onNavigate('wellness')} className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-fuchsia-500/30 cursor-pointer transition">
              <h4 className="font-bold text-sm text-gray-200">Wellness & Burnout Coach</h4>
              <p className="text-xs text-gray-400 mt-1">Track sleep, screen time, study schedules and get proactive wellness coaching to prevent burnout.</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between bg-gradient-to-br from-indigo-950/40 to-violet-950/40 border-indigo-500/20">
          <div>
            <h3 className="text-lg font-bold text-gray-200 mb-2 flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-indigo-400" /> Quick Re-plan
            </h3>
            <p className="text-xs text-gray-400">
              Did you miss class recently or have exams next week? Trigger the AI re-planner to inject make-up study blocks.
            </p>
          </div>
          <button 
            onClick={triggerReplan}
            className="mt-6 w-full py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md cursor-pointer"
          >
            Adapt Timetable Dynamically
          </button>
        </GlassCard>
      </div>
    </div>
  );
};
