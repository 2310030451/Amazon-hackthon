import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { GlassCard } from '../components/GlassCard';
import { 
  Calendar as CalendarIcon, 
  MapPin, 
  Check, 
  X, 
  Plus, 
  Sparkles,
  CheckCircle
} from 'lucide-react';

interface ScheduleItem {
  id: number;
  title: string;
  type: string;
  date: string;
  start_time: string;
  end_time: string;
  location: string;
  attendance_status: string;
  is_rescheduled: boolean;
}

interface AcademicPlannerProps {
  userId: number;
  onRefreshSuggestions: () => void;
  replanTriggered: boolean;
  onReplanReset: () => void;
}

export const AcademicPlanner: React.FC<AcademicPlannerProps> = ({ 
  userId, 
  onRefreshSuggestions,
  replanTriggered,
  onReplanReset
}) => {
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Re-plan stats
  const [replanStatus, setReplanStatus] = useState<any>(null);

  // Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formType, setFormType] = useState('class');
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [formStart, setFormStart] = useState('09:00');
  const [formEnd, setFormEnd] = useState('10:30');
  const [formLoc, setFormLoc] = useState('');

  const loadPlanner = async () => {
    try {
      setLoading(true);
      const data = await api.getSchedule(userId);
      setSchedule(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlanner();
  }, [userId]);

  // Handle outside re-plan triggers (like clicking "Quick Replan" on Dashboard)
  useEffect(() => {
    if (replanTriggered) {
      handleReplan();
      onReplanReset();
    }
  }, [replanTriggered]);

  const handleAttendance = async (itemId: number, status: string) => {
    try {
      await api.updateAttendance(itemId, status);
      await loadPlanner();
      onRefreshSuggestions(); // refresh suggestions
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle) return;

    try {
      await api.createScheduleItem({
        user_id: userId,
        title: formTitle,
        type: formType,
        date: formDate,
        start_time: formStart,
        end_time: formEnd,
        location: formLoc
      });
      setShowAddForm(false);
      setFormTitle('');
      setFormLoc('');
      await loadPlanner();
      onRefreshSuggestions();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReplan = async () => {
    try {
      setLoading(true);
      const res = await api.replanSchedule(userId);
      setReplanStatus(res);
      await loadPlanner();
      onRefreshSuggestions();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getAttendanceSummary = () => {
    const classes = schedule.filter(s => s.type === 'class');
    const subjects: Record<string, { present: number; total: number }> = {};
    
    classes.forEach(c => {
      if (!subjects[c.title]) {
        subjects[c.title] = { present: 0, total: 0 };
      }
      if (c.attendance_status === 'present' || c.attendance_status === 'absent') {
        subjects[c.title].total += 1;
      }
      if (c.attendance_status === 'present') {
        subjects[c.title].present += 1;
      }
    });

    return Object.entries(subjects).map(([title, stats]) => {
      const percentage = stats.total > 0 ? (stats.present / stats.total) * 100 : 100;
      return { title, ...stats, percentage };
    });
  };

  const getEventBadge = (type: string) => {
    switch (type) {
      case 'exam':
        return <span className="bg-red-500/20 text-red-400 border border-red-500/30 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">Exam</span>;
      case 'assignment_due':
        return <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">Due</span>;
      case 'study':
        return <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">Study Block</span>;
      default:
        return <span className="bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">Class</span>;
    }
  };

  const attSummary = getAttendanceSummary();

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Smart Academic Planner</h1>
          <p className="text-gray-400 text-sm mt-1">
            Manage your classes, study plans, and attendance targets. The AI re-planner restructures schedules dynamically when classes are missed.
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 text-white font-medium px-4 py-2.5 rounded-xl border border-white/10 text-sm cursor-pointer transition"
          >
            <Plus className="w-4 h-4" /> Add Event
          </button>
          <button 
            onClick={handleReplan}
            className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition cursor-pointer shadow-lg shadow-indigo-500/20"
          >
            <Sparkles className="w-4 h-4 animate-pulse" /> Re-Plan Schedule
          </button>
        </div>
      </div>

      {/* Dynamic Re-planner Feedback Banner */}
      {replanStatus && (
        <div className={`p-5 rounded-2xl border ${replanStatus.status === 'restructured' ? 'border-indigo-500/30 bg-indigo-950/20 text-indigo-300' : 'border-emerald-500/30 bg-emerald-950/20 text-emerald-300'} flex flex-col gap-3 relative overflow-hidden animate-fadeIn`}>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            <h3 className="font-bold text-sm uppercase tracking-wider">AI Restructure Details</h3>
          </div>
          <p className="text-xs text-gray-300">{replanStatus.message}</p>
          {replanStatus.actions?.length > 0 && (
            <ul className="list-disc list-inside text-xs space-y-1 font-semibold text-gray-300 border-t border-white/10 pt-2.5">
              {replanStatus.actions.map((act: string, idx: number) => (
                <li key={idx}>{act}</li>
              ))}
            </ul>
          )}
          <button 
            onClick={() => setReplanStatus(null)}
            className="absolute top-4 right-4 text-xs font-bold text-gray-400 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Add Event Modal overlay */}
      {showAddForm && (
        <div className="p-6 rounded-2xl border border-white/10 bg-dark-card/90 glass-premium animate-fadeIn space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-indigo-400" /> Create Custom Calendar Event
          </h3>
          <form onSubmit={handleAddEvent} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5 col-span-1 md:col-span-2">
              <label className="text-xs text-gray-400 font-semibold uppercase">Event Title</label>
              <input 
                type="text" 
                placeholder="e.g. Computer Science Lecture" 
                value={formTitle}
                onChange={e => setFormTitle(e.target.value)}
                className="p-2.5 rounded-xl glass-input text-sm"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold uppercase">Event Type</label>
              <select 
                value={formType}
                onChange={e => setFormType(e.target.value)}
                className="p-2.5 rounded-xl glass-input text-sm"
              >
                <option value="class">Class</option>
                <option value="study">Study session</option>
                <option value="exam">Examination</option>
                <option value="assignment_due">Assignment deadline</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold uppercase">Date</label>
              <input 
                type="date" 
                value={formDate}
                onChange={e => setFormDate(e.target.value)}
                className="p-2.5 rounded-xl glass-input text-sm"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold uppercase">Start Time</label>
              <input 
                type="text" 
                placeholder="09:00"
                value={formStart}
                onChange={e => setFormStart(e.target.value)}
                className="p-2.5 rounded-xl glass-input text-sm"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold uppercase">End Time</label>
              <input 
                type="text" 
                placeholder="10:30"
                value={formEnd}
                onChange={e => setFormEnd(e.target.value)}
                className="p-2.5 rounded-xl glass-input text-sm"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5 col-span-1 md:col-span-3">
              <label className="text-xs text-gray-400 font-semibold uppercase">Location</label>
              <input 
                type="text" 
                placeholder="e.g. Block C room 201 or Online Portal" 
                value={formLoc}
                onChange={e => setFormLoc(e.target.value)}
                className="p-2.5 rounded-xl glass-input text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 col-span-1 md:col-span-3 mt-2">
              <button 
                type="button" 
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                Create Event
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main grids */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance dial cards */}
        <div className="space-y-6 lg:col-span-1">
          <GlassCard>
            <h3 className="font-bold text-gray-200 mb-4 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-indigo-400" /> Attendance Ledger
            </h3>
            <div className="space-y-4">
              {attSummary.map((sub, idx) => (
                <div key={idx} className="p-3 bg-white/5 rounded-xl border border-white/5 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-gray-200 truncate pr-2">{sub.title}</span>
                    <span className={`font-semibold ${sub.percentage >= 75 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {sub.percentage.toFixed(0)}%
                    </span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-1.5">
                    <div 
                      className={`h-1.5 rounded-full ${sub.percentage >= 75 ? 'bg-emerald-500' : 'bg-red-500'}`} 
                      style={{ width: `${Math.min(sub.percentage, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-400">
                    <span>Present: {sub.present} / {sub.total} classes</span>
                    {sub.percentage < 75 && <span className="text-red-400/80 font-semibold flex items-center gap-0.5">⚠️ Below Target</span>}
                  </div>
                </div>
              ))}
              {attSummary.length === 0 && (
                <p className="text-gray-500 text-xs text-center py-6">No class attendance logged yet.</p>
              )}
            </div>
          </GlassCard>
        </div>

        {/* Schedule Timeline Feed */}
        <div className="lg:col-span-2">
          <GlassCard className="h-full">
            <h3 className="font-bold text-gray-200 mb-6 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <CalendarIcon className="w-4 h-4 text-indigo-400" /> Planner Schedule Timeline
            </h3>

            {loading && schedule.length === 0 ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-violet"></div>
              </div>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                {schedule.map((item) => (
                  <div 
                    key={item.id}
                    className={`flex items-start gap-4 p-4 rounded-xl border ${item.is_rescheduled ? 'border-indigo-500/30 bg-indigo-950/5' : 'border-white/5 bg-white/5'} transition-all`}
                  >
                    {/* Time indicator */}
                    <div className="w-20 flex-shrink-0 text-right mt-0.5">
                      <span className="text-xs font-bold text-gray-200 block">{item.start_time || "All Day"}</span>
                      {item.end_time && <span className="text-[10px] text-gray-400 block">{item.end_time}</span>}
                    </div>

                    {/* Timeline dot connector */}
                    <div className="flex flex-col items-center self-stretch justify-start mt-1.5">
                      <div className={`w-3 h-3 rounded-full border-2 ${item.type === 'exam' ? 'border-red-500 bg-red-950' : (item.type === 'study' ? 'border-emerald-500 bg-emerald-950' : (item.type === 'assignment_due' ? 'border-amber-500 bg-amber-950' : 'border-indigo-500 bg-indigo-950'))}`}></div>
                      <div className="w-0.5 flex-grow bg-white/5 mt-1.5"></div>
                    </div>

                    {/* Body content */}
                    <div className="flex-grow space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-sm text-gray-200">{item.title}</h4>
                        {getEventBadge(item.type)}
                        {item.is_rescheduled && <span className="bg-indigo-500/20 text-indigo-300 text-[8px] font-bold px-1.5 py-0.5 rounded border border-indigo-500/30 uppercase tracking-wide">AI Scheduled</span>}
                      </div>

                      {/* Meta details */}
                      <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap">
                        <span className="flex items-center gap-1">
                          <CalendarIcon className="w-3.5 h-3.5" /> 
                          {new Date(item.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                        </span>
                        {item.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" /> {item.location}
                          </span>
                        )}
                      </div>

                      {/* Interactive Attendance Dials */}
                      {item.type === 'class' && (
                        <div className="flex items-center gap-2 mt-2 pt-1 border-t border-white/5">
                          <span className="text-[10px] text-gray-400 uppercase font-semibold">Log Attendance:</span>
                          {item.attendance_status === 'pending' ? (
                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleAttendance(item.id, 'present')}
                                className="flex items-center gap-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2.5 py-1 rounded-md transition cursor-pointer"
                              >
                                <Check className="w-3 h-3" /> Present
                              </button>
                              <button 
                                onClick={() => handleAttendance(item.id, 'absent')}
                                className="flex items-center gap-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 text-[10px] font-bold px-2.5 py-1 rounded-md transition cursor-pointer"
                              >
                                <X className="w-3 h-3" /> Absent
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${item.attendance_status === 'present' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                                {item.attendance_status}
                              </span>
                              <button 
                                onClick={() => handleAttendance(item.id, 'pending')}
                                className="text-[10px] text-gray-500 hover:text-white underline cursor-pointer"
                              >
                                Reset
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {schedule.length === 0 && (
                  <p className="text-gray-500 text-xs text-center py-12">No schedule entries on your planner calendar.</p>
                )}
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
