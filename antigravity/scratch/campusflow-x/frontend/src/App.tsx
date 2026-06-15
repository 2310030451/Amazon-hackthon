import React, { useState, useEffect } from 'react';
import { api } from './services/api';
import { GlassCard } from './components/GlassCard';
import { Dashboard } from './pages/Dashboard';
import { NoticeSummarizer } from './pages/NoticeSummarizer';
import { AcademicPlanner } from './pages/AcademicPlanner';
import { CampusChatbot } from './pages/CampusChatbot';
import { PlacementMentor } from './pages/PlacementMentor';
import { ExpenseTracker } from './pages/ExpenseTracker';
import { WellnessCoach } from './pages/WellnessCoach';
import { 
  Zap, 
  Bell, 
  Calendar, 
  MessageSquare, 
  Briefcase, 
  Coins, 
  Activity, 
  Settings as SettingsIcon, 
  LogOut, 
  User as UserIcon,
  ShieldAlert,
  Save
} from 'lucide-react';
import './App.css';

export default function App() {
  const [userId, setUserId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [replanTriggered, setReplanTriggered] = useState(false);
  
  // Auth Form States
  const [email, setEmail] = useState('test@student.com');
  const [password, setPassword] = useState('password');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Settings configuration states
  const [showSettings, setShowSettings] = useState(false);
  const [settingsAtt, setSettingsAtt] = useState(75.0);
  const [settingsBudget, setSettingsBudget] = useState(5000.0);
  const [settingsSleep, setSettingsSleep] = useState(8.0);
  const [settingsStudy, setSettingsStudy] = useState('Evening');
  const [settingsInterests, setSettingsInterests] = useState('');
  const [settingsCompany, setSettingsCompany] = useState('Amazon');
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  // Auto-login helper if session token exists
  useEffect(() => {
    const cachedId = localStorage.getItem("cf_session_id");
    if (cachedId) {
      setUserId(parseInt(cachedId));
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await api.login(email, password);
      localStorage.setItem("cf_session_id", res.user_id.toString());
      setUserId(res.user_id);
    } catch (err: any) {
      setAuthError(err.message || 'Login failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("cf_session_id");
    setUserId(null);
    setCurrentPage('dashboard');
  };

  const handleQuickReplan = () => {
    setReplanTriggered(true);
    setCurrentPage('planner');
  };

  const loadSettings = async () => {
    if (!userId) return;
    try {
      const user = await api.getUser(userId);
      setSettingsAtt(user.attendance_target);
      setSettingsBudget(user.budget_target);
      setSettingsSleep(user.sleep_target);
      setSettingsStudy(user.preferred_study_time);
      setSettingsInterests(user.interests);
      setSettingsCompany(user.placement_target_company);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (userId) loadSettings();
  }, [userId]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    try {
      await api.updateSettings(userId, {
        attendance_target: settingsAtt,
        budget_target: settingsBudget,
        sleep_target: settingsSleep,
        preferred_study_time: settingsStudy,
        interests: settingsInterests,
        placement_target_company: settingsCompany
      });
      setSettingsSuccess(true);
      setTimeout(() => setSettingsSuccess(false), 2000);
      setRefreshTrigger(prev => prev + 1); // refresh suggestions
    } catch (e) {
      console.error(e);
    }
  };

  // Nav items config
  const navItems = [
    { id: 'dashboard', label: 'Copilot Home', icon: <Zap className="w-5 h-5" /> },
    { id: 'notices', label: 'Notice Summarizer', icon: <Bell className="w-5 h-5" /> },
    { id: 'planner', label: 'Academic Planner', icon: <Calendar className="w-5 h-5" /> },
    { id: 'chatbot', label: 'Campus AI Chat', icon: <MessageSquare className="w-5 h-5" /> },
    { id: 'placement', label: 'Placement Mentor', icon: <Briefcase className="w-5 h-5" /> },
    { id: 'expenses', label: 'Budget Ledger', icon: <Coins className="w-5 h-5" /> },
    { id: 'wellness', label: 'Wellness Coach', icon: <Activity className="w-5 h-5" /> }
  ];

  if (!userId) {
    // LOGIN PANEL RENDER
    return (
      <div className="min-h-screen flex items-center justify-center relative bg-[#090a10] overflow-hidden p-6">
        {/* Glowing blur bubbles in background */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-500/10 rounded-full blur-[120px] pointer-events-none"></div>

        <GlassCard className="w-full max-w-md p-8 text-center space-y-6 relative overflow-hidden" glow="indigo">
          <div className="space-y-2">
            <div className="mx-auto w-12 h-12 bg-indigo-600/10 text-indigo-400 rounded-2xl flex items-center justify-center border border-indigo-500/20">
              <Zap className="w-6 h-6 animate-pulse" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white m-0">CampusFlow X</h1>
            <span className="text-xs text-indigo-400 font-bold uppercase tracking-wider block">AI Operating System for Universities</span>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-gray-400 font-bold uppercase">Student Email</label>
              <input 
                type="email" 
                placeholder="test@student.com" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="p-3 rounded-xl glass-input text-xs"
                required
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-gray-400 font-bold uppercase">Password</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="p-3 rounded-xl glass-input text-xs"
                required
              />
            </div>

            {authError && (
              <div className="p-3 rounded-lg border border-red-500/25 bg-red-500/10 text-red-400 text-[10px] flex items-center gap-1.5 font-semibold">
                <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button 
              type="submit"
              disabled={authLoading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition cursor-pointer shadow-lg shadow-indigo-500/20"
            >
              {authLoading ? "Decrypting credentials..." : "Login Session"}
            </button>
          </form>
          
          <div className="text-[10px] text-gray-500">
            Demo credentials: <span className="text-gray-300 font-bold">test@student.com</span> / <span className="text-gray-300 font-bold">password</span>
          </div>
        </GlassCard>
      </div>
    );
  }

  // CORE APP VIEWPORT
  return (
    <div className="min-h-screen bg-[#090a10] flex flex-col md:flex-row relative">
      {/* Background blurs */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-500/5 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-500/5 rounded-full blur-[150px] pointer-events-none"></div>

      {/* SIDEBAR NAVIGATION PANEL */}
      <div className="w-full md:w-64 glass border-r border-white/5 flex flex-col justify-between p-4 flex-shrink-0 z-10 md:min-h-screen">
        <div className="space-y-6">
          {/* Brand Logo header */}
          <div 
            onClick={() => { setCurrentPage('dashboard'); setShowSettings(false); }}
            className="flex items-center gap-2 px-2.5 py-2 cursor-pointer"
          >
            <div className="w-8 h-8 bg-indigo-600/10 text-indigo-400 rounded-xl flex items-center justify-center border border-indigo-500/20">
              <Zap className="w-4.5 h-4.5 animate-pulse" />
            </div>
            <div>
              <h2 className="font-extrabold text-sm text-white m-0 tracking-tight">CampusFlow X</h2>
              <span className="text-[8px] text-indigo-400 font-bold uppercase tracking-wider block">AI OS</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0 scrollbar-none">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => { setCurrentPage(item.id); setShowSettings(false); }}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer flex-shrink-0 ${currentPage === item.id && !showSettings ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                {item.icon}
                <span className="hidden md:inline">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sidebar Footer details */}
        <div className="border-t border-white/5 pt-4 mt-4 space-y-2">
          {/* User profile */}
          <div className="flex items-center gap-2.5 px-2.5 py-1">
            <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-300">
              <UserIcon className="w-4 h-4" />
            </div>
            <div className="hidden md:block">
              <h4 className="text-xs font-bold text-gray-200">J N KAVYA SREE</h4>
              <span className="text-[10px] text-gray-500">Student Profile</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex md:flex-col gap-1">
            <button 
              onClick={() => { setShowSettings(true); setCurrentPage(''); }}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${showSettings ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
            >
              <SettingsIcon className="w-4.5 h-4.5" />
              <span className="hidden md:inline">Configuration</span>
            </button>
            
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-500 hover:text-red-400 hover:bg-red-500/5 transition cursor-pointer"
            >
              <LogOut className="w-4.5 h-4.5" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* CORE VIEWPORT CONTENT VIEW */}
      <div className="flex-grow p-6 md:p-8 overflow-y-auto max-h-screen z-10">
        {!showSettings ? (
          <>
            {currentPage === 'dashboard' && (
              <Dashboard 
                userId={userId} 
                onNavigate={setCurrentPage} 
                triggerReplan={handleQuickReplan}
                key={refreshTrigger}
              />
            )}
            {currentPage === 'notices' && (
              <NoticeSummarizer 
                userId={userId} 
                onRefreshSuggestions={() => setRefreshTrigger(prev => prev + 1)}
              />
            )}
            {currentPage === 'planner' && (
              <AcademicPlanner 
                userId={userId} 
                onRefreshSuggestions={() => setRefreshTrigger(prev => prev + 1)}
                replanTriggered={replanTriggered}
                onReplanReset={() => setReplanTriggered(false)}
              />
            )}
            {currentPage === 'chatbot' && (
              <CampusChatbot userId={userId} />
            )}
            {currentPage === 'placement' && (
              <PlacementMentor 
                userId={userId} 
                onRefreshSuggestions={() => setRefreshTrigger(prev => prev + 1)}
              />
            )}
            {currentPage === 'expenses' && (
              <ExpenseTracker 
                userId={userId} 
                onRefreshSuggestions={() => setRefreshTrigger(prev => prev + 1)}
              />
            )}
            {currentPage === 'wellness' && (
              <WellnessCoach 
                userId={userId} 
                onRefreshSuggestions={() => setRefreshTrigger(prev => prev + 1)}
              />
            )}
          </>
        ) : (
          /* CONFIGURATION / SETTINGS VIEW */
          <div className="space-y-6 animate-fadeIn max-w-2xl">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
                <SettingsIcon className="w-7 h-7 text-indigo-400" /> Configuration Settings
              </h1>
              <p className="text-gray-400 text-sm mt-1">
                Configure your targets, preferred studying habits, and placement goals. The Campus Copilot adapts recommendations based on these benchmarks.
              </p>
            </div>

            <GlassCard>
              <form onSubmit={handleSaveSettings} className="space-y-5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-gray-400 font-bold uppercase">Attendance Target (%)</label>
                    <input 
                      type="number" 
                      min="50" 
                      max="100" 
                      value={settingsAtt}
                      onChange={e => setSettingsAtt(parseFloat(e.target.value))}
                      className="p-3 rounded-xl glass-input text-xs"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-gray-400 font-bold uppercase">Monthly Expense Budget (Rs.)</label>
                    <input 
                      type="number" 
                      value={settingsBudget}
                      onChange={e => setSettingsBudget(parseFloat(e.target.value))}
                      className="p-3 rounded-xl glass-input text-xs"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-gray-400 font-bold uppercase">Target Sleep (Hours)</label>
                    <input 
                      type="number" 
                      min="5" 
                      max="10" 
                      value={settingsSleep}
                      onChange={e => setSettingsSleep(parseFloat(e.target.value))}
                      className="p-3 rounded-xl glass-input text-xs"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-gray-400 font-bold uppercase">Preferred Study Block</label>
                    <select 
                      value={settingsStudy}
                      onChange={e => setSettingsStudy(e.target.value)}
                      className="p-3 rounded-xl glass-input text-xs"
                    >
                      <option value="Morning">Morning (8 AM - 10 AM)</option>
                      <option value="Afternoon">Afternoon (2 PM - 4 PM)</option>
                      <option value="Evening">Evening (6 PM - 8 PM)</option>
                      <option value="Night">Night (9 PM - 11 PM)</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-gray-400 font-bold uppercase">Target Placement Company</label>
                    <select 
                      value={settingsCompany}
                      onChange={e => setSettingsCompany(e.target.value)}
                      className="p-3 rounded-xl glass-input text-xs"
                    >
                      <option value="Amazon">Amazon</option>
                      <option value="Google">Google</option>
                      <option value="Microsoft">Microsoft</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-gray-400 font-bold uppercase">Interests & Fields</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Coding, AI, Sports" 
                      value={settingsInterests}
                      onChange={e => setSettingsInterests(e.target.value)}
                      className="p-3 rounded-xl glass-input text-xs"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center border-t border-white/5 pt-4">
                  {settingsSuccess ? (
                    <span className="text-emerald-400 font-bold">Preferences updated!</span>
                  ) : (
                    <span></span>
                  )}
                  <button 
                    type="submit" 
                    className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2.5 rounded-xl transition cursor-pointer"
                  >
                    <Save className="w-4 h-4" /> Save Configuration
                  </button>
                </div>
              </form>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
}
