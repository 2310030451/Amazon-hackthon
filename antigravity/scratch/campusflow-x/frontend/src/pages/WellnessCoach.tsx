import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { GlassCard } from '../components/GlassCard';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  Legend as ChartLegend, 
  ResponsiveContainer 
} from 'recharts';
import { 
  Sparkles, 
  Plus,
  Play,
  Volume2
} from 'lucide-react';

interface WellnessLog {
  id: number;
  date: string;
  sleep_hours: number;
  stress_level: number;
  screen_time_hours: number;
  mood: string;
  study_hours: number;
  burnout_risk: string;
}

interface WellnessCoachProps {
  userId: number;
  onRefreshSuggestions: () => void;
}

export const WellnessCoach: React.FC<WellnessCoachProps> = ({ userId, onRefreshSuggestions }) => {
  const [logs, setLogs] = useState<WellnessLog[]>([]);
  const [assessment, setAssessment] = useState<any>(null);
  
  // Audio meditation simulator
  const [meditationPlaying, setMeditationPlaying] = useState(false);
  const [meditationTime, setMeditationTime] = useState(300); // 5 mins in seconds

  // Form states
  const [sleep, setSleep] = useState(8.0);
  const [stress, setStress] = useState(5);
  const [screen, setScreen] = useState(4.0);
  const [study, setStudy] = useState(4.0);
  const [mood, setMood] = useState('neutral');
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  // Success alert
  const [saveSuccess, setSaveSuccess] = useState(false);

  const loadWellnessData = async () => {
    try {
      const logsData = await api.getWellnessLogs(userId);
      setLogs(logsData);
      
      const assessmentData = await api.getBurnoutAssessment(userId);
      setAssessment(assessmentData);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadWellnessData();
  }, [userId]);

  // Meditation timer countdown simulator
  useEffect(() => {
    let interval: any = null;
    if (meditationPlaying && meditationTime > 0) {
      interval = setInterval(() => {
        setMeditationTime(prev => prev - 1);
      }, 1000);
    } else if (meditationTime === 0) {
      setMeditationPlaying(false);
      setMeditationTime(300);
      alert("Meditation session complete! Feel refreshed.");
    }
    return () => clearInterval(interval);
  }, [meditationPlaying, meditationTime]);

  const handleSaveLogs = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.logWellnessMetrics({
        user_id: userId,
        sleep_hours: sleep,
        stress_level: stress,
        screen_time_hours: screen,
        mood,
        study_hours: study,
        date
      });
      
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      
      await loadWellnessData();
      onRefreshSuggestions();
    } catch (err) {
      console.error(err);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };


  // Setup historic charts data (mapping Recharts coordinates)
  const chartData = [...logs]
    .reverse()
    .slice(-7) // last 7 records
    .map(l => ({
      name: new Date(l.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      'Study Hours': l.study_hours,
      'Sleep Hours': l.sleep_hours,
      'Screen Time': l.screen_time_hours,
      'Stress Level': l.stress_level
    }));

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Wellness & Burnout Coach</h1>
        <p className="text-gray-400 text-sm mt-1">
          Monitor your study-life balance. Our AI wellness coach monitors sleep, screen activity, and stress indicators to flag and preempt student burnout.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Logging parameters form */}
        <div className="space-y-6 lg:col-span-1">
          <GlassCard>
            <h3 className="font-bold text-gray-200 mb-4 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-indigo-400" /> Log Daily Metrics
            </h3>

            <form onSubmit={handleSaveLogs} className="space-y-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="text-gray-400 font-bold uppercase">Log Date</label>
                <input 
                  type="date" 
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="p-2.5 rounded-xl glass-input text-xs"
                  required
                />
              </div>

              {/* Sleep slider */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between font-bold text-gray-300">
                  <span className="uppercase text-gray-400">Sleep Hours</span>
                  <span>{sleep} hrs</span>
                </div>
                <input 
                  type="range" 
                  min="3" 
                  max="12" 
                  step="0.5"
                  value={sleep}
                  onChange={e => setSleep(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              {/* Stress Slider */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between font-bold text-gray-300">
                  <span className="uppercase text-gray-400">Stress Level (1-10)</span>
                  <span className={stress > 7 ? 'text-red-400' : (stress > 5 ? 'text-amber-400' : 'text-emerald-400')}>
                    {stress}/10
                  </span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="10" 
                  step="1"
                  value={stress}
                  onChange={e => setStress(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              {/* Screen time slider */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between font-bold text-gray-300">
                  <span className="uppercase text-gray-400">Screen Time</span>
                  <span>{screen} hrs</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="16" 
                  step="0.5"
                  value={screen}
                  onChange={e => setScreen(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              {/* Study slider */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between font-bold text-gray-300">
                  <span className="uppercase text-gray-400">Study Block Hours</span>
                  <span>{study} hrs</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="14" 
                  step="0.5"
                  value={study}
                  onChange={e => setStudy(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              {/* Mood picker */}
              <div className="flex flex-col gap-1.5">
                <label className="text-gray-400 font-bold uppercase">Current Mood State</label>
                <select 
                  value={mood}
                  onChange={e => setMood(e.target.value)}
                  className="p-2.5 rounded-xl glass-input text-xs"
                >
                  <option value="neutral">😐 Neutral</option>
                  <option value="happy">😊 Happy & Motivated</option>
                  <option value="energetic">⚡ Energetic & Sharp</option>
                  <option value="stressed">😰 Stressed / Overwhelmed</option>
                  <option value="tired">😴 Tired / Fatigued</option>
                </select>
              </div>

              <button 
                type="submit" 
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition cursor-pointer shadow-md"
              >
                Log Day parameters
              </button>

              {saveSuccess && (
                <div className="p-2 rounded border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-center text-[10px] font-semibold">
                  Wellness metrics saved successfully!
                </div>
              )}
            </form>
          </GlassCard>
        </div>

        {/* Right column: Burnout score gauge and coach tips */}
        <div className="lg:col-span-2 space-y-6">
          {/* Burnout Risk Assessment Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Risk Gauge */}
            <GlassCard className="md:col-span-1 flex flex-col justify-between" glow={assessment?.burnout_risk === 'high' ? 'violet' : 'none'}>
              <span className="text-[10px] text-indigo-300 font-semibold uppercase tracking-wider block">Burnout Assessment</span>
              
              <div className="flex flex-col items-center justify-center py-4">
                <div className="text-3xl font-extrabold text-white capitalize">
                  {assessment?.burnout_risk || "Low"}
                </div>
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border mt-1.5 ${assessment?.burnout_risk === 'high' ? 'bg-red-500/10 border-red-500/20 text-red-400' : (assessment?.burnout_risk === 'medium' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400')}`}>
                  Score: {assessment?.risk_score || 0}/100
                </span>
              </div>
              <p className="text-[10px] text-gray-400 text-center leading-relaxed">
                Latest risk index evaluated on wellness logs.
              </p>
            </GlassCard>

            {/* Coach tips */}
            <GlassCard className="md:col-span-2 space-y-3">
              <h3 className="font-bold text-gray-200 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-400" /> AI Coach Guidance
              </h3>
              
              <div className="space-y-2.5 max-h-40 overflow-y-auto pr-1">
                {assessment?.tips?.map((tip: string, idx: number) => (
                  <div key={idx} className="flex gap-2 text-xs text-gray-300 bg-white/5 p-2.5 rounded-lg border border-white/5">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0"></div>
                    <p className="leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Historical Trends chart */}
          <GlassCard className="h-[280px]">
            <h3 className="font-bold text-gray-200 mb-2 text-sm uppercase tracking-wider">Weekly Balanced Trend</h3>
            
            {chartData.length > 0 ? (
              <div className="w-full h-full min-h-0">
                <ResponsiveContainer width="100%" height="80%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
                    <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '10px' }} />
                    <YAxis stroke="#6b7280" style={{ fontSize: '10px' }} />
                    <ChartTooltip 
                      contentStyle={{ background: 'rgba(9, 10, 16, 0.95)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', fontSize: '11px', color: '#fff' }}
                    />
                    <ChartLegend wrapperStyle={{ fontSize: '10px', color: '#9ca3af' }} />
                    <Bar dataKey="Study Hours" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Sleep Hours" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Screen Time" fill="#d946ef" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-gray-500 text-xs text-center py-20">No history logged yet.</p>
            )}
          </GlassCard>

          {/* Audio Meditation Simulator card */}
          <GlassCard className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-indigo-950/20 to-fuchsia-950/20 border-indigo-500/15">
            <div className="flex gap-3 text-center sm:text-left flex-col sm:flex-row items-center">
              <div className="w-10 h-10 rounded-full bg-indigo-600/10 text-indigo-400 flex items-center justify-center">
                <Volume2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-gray-200">Deep Breathing Audio Break</h4>
                <p className="text-[10px] text-gray-400 mt-0.5">Calm down stress metrics. Tap play to start a 5-minute deep meditation track.</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm text-gray-300">{formatTime(meditationTime)}</span>
              <button 
                onClick={() => setMeditationPlaying(!meditationPlaying)}
                className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" /> {meditationPlaying ? "Pause" : "Play"}
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
