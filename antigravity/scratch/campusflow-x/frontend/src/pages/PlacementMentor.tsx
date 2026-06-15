import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { GlassCard } from '../components/GlassCard';
import { 
  FileText, 
  Upload, 
  CheckCircle, 
  Terminal, 
  TrendingUp, 
  MessageSquare, 
  Send, 
  Award
} from 'lucide-react';

interface DSAChallenge {
  id: number;
  title: string;
  difficulty: string;
  topic: string;
  points: number;
}

interface PlacementMentorProps {
  userId: number;
  onRefreshSuggestions: () => void;
}

export const PlacementMentor: React.FC<PlacementMentorProps> = ({ userId, onRefreshSuggestions }) => {
  const [profile, setProfile] = useState<any>(null);
  const [roadmap, setRoadmap] = useState<any[]>([]);
  const [nextTarget, setNextTarget] = useState('');
  const [dsaList, setDsaList] = useState<DSAChallenge[]>([]);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeResult, setResumeResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'roadmap' | 'dsa' | 'interview'>('roadmap');

  // Mock Interview States
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [interviewRole, setInterviewRole] = useState('Software Engineer');
  const [questionIdx, setQuestionIdx] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [userAnswer, setUserAnswer] = useState('');
  const [interviewHistory, setInterviewHistory] = useState<any[]>([]);
  const [interviewComplete, setInterviewComplete] = useState(false);
  const [interviewLoading, setInterviewLoading] = useState(false);

  const loadPlacementData = async () => {
    try {
      const profData = await api.getPlacementProfile(userId);
      setProfile(profData);

      const roadmapData = await api.getPlacementRoadmap(userId);
      setRoadmap(roadmapData.roadmap);
      setNextTarget(roadmapData.next_target);

      const dsaData = await api.getDsaChallenges();
      setDsaList(dsaData);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadPlacementData();
  }, [userId]);

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        setUploadingResume(true);
        setResumeResult(null);
        const res = await api.uploadResume(userId, e.target.files[0]);
        setResumeResult(res);
        await loadPlacementData();
        onRefreshSuggestions();
      } catch (err) {
        console.error(err);
      } finally {
        setUploadingResume(false);
      }
    }
  };

  const handleSolveChallenge = async (challengeId: number) => {
    try {
      await api.completeDsaChallenge(userId, challengeId);
      await loadPlacementData();
      onRefreshSuggestions();
    } catch (e) {
      console.error(e);
    }
  };

  // Interview Handlers
  const handleStartInterview = async () => {
    try {
      setInterviewLoading(true);
      setInterviewStarted(true);
      setInterviewHistory([]);
      setInterviewComplete(false);
      setQuestionIdx(0);
      
      const res = await api.runMockInterview(userId, profile?.target_company || 'Amazon', interviewRole, 0, '');
      setCurrentQuestion(res.next_question);
      setQuestionIdx(res.next_index);
    } catch (e) {
      console.error(e);
    } finally {
      setInterviewLoading(false);
    }
  };

  const handleSendAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAnswer.trim()) return;

    try {
      setInterviewLoading(true);
      // Save user answer to chat history
      const stepUser = { role: 'user', content: userAnswer };
      
      const res = await api.runMockInterview(
        userId, 
        profile?.target_company || 'Amazon', 
        interviewRole, 
        questionIdx, 
        userAnswer
      );

      const stepAssistant = { 
        role: 'assistant', 
        content: currentQuestion, 
        rating: res.rating, 
        feedback: res.feedback 
      };

      setInterviewHistory([...interviewHistory, stepUser, stepAssistant]);
      
      if (res.is_complete) {
        setInterviewComplete(true);
        setCurrentQuestion("Interview completed! Fantastic job practicing.");
      } else {
        setCurrentQuestion(res.next_question);
        setQuestionIdx(res.next_index);
      }
      
      setUserAnswer('');
      onRefreshSuggestions(); // refresh mock count
    } catch (e) {
      console.error(e);
    } finally {
      setInterviewLoading(false);
    }
  };

  const getDsaDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case 'Hard':
        return <span className="bg-red-500/20 text-red-400 border border-red-500/30 text-[9px] font-bold px-1.5 py-0.5 rounded">Hard</span>;
      case 'Medium':
        return <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[9px] font-bold px-1.5 py-0.5 rounded">Medium</span>;
      default:
        return <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-bold px-1.5 py-0.5 rounded">Easy</span>;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">AI Placement Mentor</h1>
        <p className="text-gray-400 text-sm mt-1">
          Polish your resume, solve daily coding algorithms, review personalized Big-Tech roadmaps, and practice with the mock interview simulator.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Resume Scan & Profile stats */}
        <div className="space-y-6 lg:col-span-1">
          {/* Resume ATS Card */}
          <GlassCard glow={(profile?.resume_score || 0) >= 80 ? 'emerald' : 'none'}>
            <h3 className="font-bold text-gray-200 mb-4 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-indigo-400" /> ATS Resume Scanner
            </h3>
            
            <div className="flex items-center justify-center py-6 relative">
              <div className="w-32 h-32 rounded-full border-4 border-white/5 flex flex-col items-center justify-center">
                <span className="text-4xl font-extrabold text-white">{profile?.resume_score || 0}%</span>
                <span className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">ATS Score</span>
              </div>
              {(profile?.resume_score || 0) < 80 && (
                <div className="absolute bottom-2 bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> Target &gt;80%
                </div>
              )}
            </div>

            {/* Upload form */}
            <input 
              type="file" 
              id="resume-upload-input" 
              className="hidden" 
              onChange={handleResumeUpload}
              accept=".pdf,.doc,.docx,.txt"
            />
            <label 
              htmlFor="resume-upload-input"
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-xl text-sm border border-white/10 cursor-pointer transition"
            >
              {uploadingResume ? (
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-brand-violet"></div>
              ) : (
                <>
                  <Upload className="w-4 h-4" /> Upload Resume PDF
                </>
              )}
            </label>

            {/* Resume scan feedback details */}
            {resumeResult && (
              <div className="mt-4 p-3 rounded-xl border border-white/10 bg-white/5 space-y-2 text-xs">
                <h4 className="font-bold text-gray-200">AI Feedback</h4>
                <p className="text-gray-400 leading-relaxed whitespace-pre-line">{resumeResult.feedback}</p>
                {resumeResult.strengths?.length > 0 && (
                  <div>
                    <span className="text-emerald-400 font-bold">Strengths:</span>
                    <ul className="list-disc list-inside text-gray-300">
                      {resumeResult.strengths.map((s: string, idx: number) => (
                        <li key={idx} className="truncate">{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
            
            {profile?.resume_feedback && !resumeResult && (
              <div className="mt-4 p-3 rounded-xl border border-white/10 bg-white/5 space-y-2 text-xs">
                <h4 className="font-bold text-gray-200">Latest Feedback Details</h4>
                <p className="text-gray-400 leading-relaxed whitespace-pre-line">{profile.resume_feedback}</p>
              </div>
            )}
          </GlassCard>

          {/* Placement Statistics Profile */}
          <GlassCard>
            <h3 className="font-bold text-gray-200 mb-4 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-4 h-4 text-indigo-400" /> Placement Progress
            </h3>
            <div className="space-y-4 text-xs font-semibold text-gray-300">
              <div className="flex justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                <span>Target Recruit Company</span>
                <span className="font-bold text-white uppercase">{profile?.target_company}</span>
              </div>
              <div className="flex justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                <span>DSA Problems Solved</span>
                <span className="font-bold text-indigo-400">{profile?.dsa_challenges_completed} completed</span>
              </div>
              <div className="flex justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                <span>Mock Mocks Rehearsed</span>
                <span className="font-bold text-emerald-400">{profile?.mock_interview_count} sessions</span>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Right column: Interactive tabs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tab Selector */}
          <div className="flex border-b border-white/10">
            <button 
              onClick={() => setActiveTab('roadmap')}
              className={`pb-3.5 px-6 font-bold text-sm border-b-2 transition cursor-pointer ${activeTab === 'roadmap' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-gray-400 hover:text-white'}`}
            >
              Company Roadmap
            </button>
            <button 
              onClick={() => setActiveTab('dsa')}
              className={`pb-3.5 px-6 font-bold text-sm border-b-2 transition cursor-pointer ${activeTab === 'dsa' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-gray-400 hover:text-white'}`}
            >
              Daily DSA Challenges
            </button>
            <button 
              onClick={() => setActiveTab('interview')}
              className={`pb-3.5 px-6 font-bold text-sm border-b-2 transition cursor-pointer ${activeTab === 'interview' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-gray-400 hover:text-white'}`}
            >
              Mock Interview Chat
            </button>
          </div>

          {/* TAB: Roadmap visualizer */}
          {activeTab === 'roadmap' && (
            <GlassCard className="space-y-6">
              <div className="flex justify-between items-start gap-4 flex-wrap">
                <div>
                  <h3 className="text-lg font-bold text-gray-200">
                    Preparation Roadmap: {profile?.target_company || 'Amazon'}
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Dynamic track advanced based on your DSA solutions. Next priority: <span className="font-bold text-indigo-400">{nextTarget}</span>
                  </p>
                </div>
              </div>

              {/* Steps timeline list */}
              <div className="relative border-l border-white/5 ml-3 pl-6 space-y-6">
                {roadmap.map((step) => (
                  <div key={step.step} className="relative">
                    {/* Circle tracker */}
                    <div className={`absolute left-[-32px] top-1.5 w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 ${step.done ? 'border-emerald-500 bg-emerald-950/40 text-emerald-400' : 'border-white/20 bg-dark-bg text-gray-500'}`}>
                      {step.done ? <CheckCircle className="w-3 h-3 text-emerald-400" /> : <div className="w-1.5 h-1.5 rounded-full bg-gray-500"></div>}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-gray-200">
                        Step {step.step}: {step.title}
                      </h4>
                      <p className="text-xs text-gray-400 mt-1 max-w-lg leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* TAB: Daily DSA challenges list */}
          {activeTab === 'dsa' && (
            <GlassCard className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-200">Algorithms Challenge Board</h3>
                <span className="text-xs font-semibold text-indigo-400">Solved: {profile?.dsa_challenges_completed || 0}</span>
              </div>
              <div className="space-y-3">
                {dsaList.map((ch) => {
                  const isSolved = (profile?.dsa_challenges_completed || 0) >= ch.id;
                  return (
                    <div 
                      key={ch.id}
                      className={`flex items-center justify-between gap-4 p-3 rounded-xl border transition ${isSolved ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-white/5 bg-white/5'}`}
                    >
                      <div className="flex gap-3">
                        <Terminal className={`w-5 h-5 mt-0.5 ${isSolved ? 'text-emerald-400' : 'text-gray-400'}`} />
                        <div>
                          <h4 className="font-bold text-xs text-gray-200">{ch.title}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            {getDsaDifficultyBadge(ch.difficulty)}
                            <span className="text-[10px] text-gray-500">{ch.topic}</span>
                          </div>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleSolveChallenge(ch.id)}
                        disabled={isSolved}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition cursor-pointer ${isSolved ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 pointer-events-none' : 'bg-indigo-600 border-indigo-500 hover:bg-indigo-700 text-white'}`}
                      >
                        {isSolved ? "Solved!" : "Mark as Solved"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </GlassCard>
          )}

          {/* TAB: Mock Interview Simulator */}
          {activeTab === 'interview' && (
            <GlassCard className="flex flex-col h-[480px]">
              {/* Simulator Config */}
              {!interviewStarted ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4">
                  <MessageSquare className="w-12 h-12 text-indigo-400 animate-pulse" />
                  <div>
                    <h3 className="text-lg font-bold text-white">AI Mock Interview Simulator</h3>
                    <p className="text-xs text-gray-400 mt-1 max-w-sm">
                      Rehearse STAR technical/behavioral responses tailored for your target company **{profile?.target_company}**.
                    </p>
                  </div>
                  <div className="w-full max-w-xs space-y-3">
                    <div className="flex flex-col text-left gap-1">
                      <label className="text-[10px] text-gray-500 font-bold uppercase">Target Role</label>
                      <select 
                        value={interviewRole}
                        onChange={e => setInterviewRole(e.target.value)}
                        className="p-2.5 rounded-xl glass-input text-xs"
                      >
                        <option value="Software Engineer">Software Engineer</option>
                        <option value="Full Stack Developer">Full Stack Developer</option>
                        <option value="Machine Learning Engineer">Machine Learning Engineer</option>
                      </select>
                    </div>
                    <button 
                      onClick={handleStartInterview}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition cursor-pointer"
                    >
                      Start Mock Session
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col justify-between h-full">
                  {/* Interview Chat Log */}
                  <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
                    {/* Bot prompt introduction */}
                    <div className="flex gap-2">
                      <div className="w-7 h-7 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                        AI
                      </div>
                      <div className="p-3 rounded-2xl bg-white/5 border border-white/5 text-xs text-gray-300 max-w-[85%]">
                        Welcome to your mock technical session for {profile?.target_company || 'Amazon'}! I will evaluate your responses. Let's begin.
                      </div>
                    </div>

                    {interviewHistory.map((step, idx) => (
                      <div key={idx} className="space-y-3">
                        {step.role === 'user' ? (
                          <div className="flex gap-2 justify-end">
                            <div className="p-3 rounded-2xl bg-indigo-600 text-white text-xs max-w-[85%]">
                              {step.content}
                            </div>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <div className="w-7 h-7 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                              AI
                            </div>
                            <div className="space-y-2 max-w-[85%]">
                              <div className="p-3 rounded-2xl bg-white/5 border border-white/5 text-xs text-gray-300">
                                {step.content}
                              </div>
                              {/* Rating and feedback pill */}
                              <div className="p-2.5 rounded-xl bg-indigo-950/20 border border-indigo-500/10 text-[10px] space-y-1">
                                <div className="flex items-center gap-1.5 font-bold">
                                  <span className={`w-1.5 h-1.5 rounded-full ${step.rating === 'Strong' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                                  <span className="text-indigo-300 uppercase">AI Rating: {step.rating}</span>
                                </div>
                                <p className="text-gray-400 leading-normal">{step.feedback}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                    {/* Active/Next Bot Question */}
                    {!interviewComplete && (
                      <div className="flex gap-2">
                        <div className="w-7 h-7 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                          AI
                        </div>
                        <div className="p-3 rounded-2xl bg-white/5 border border-indigo-500/10 text-xs font-semibold text-gray-200 max-w-[85%]">
                          {currentQuestion}
                        </div>
                      </div>
                    )}

                    {interviewComplete && (
                      <div className="flex flex-col items-center justify-center p-6 text-center space-y-2 border border-emerald-500/10 bg-emerald-500/5 rounded-xl">
                        <CheckCircle className="w-8 h-8 text-emerald-400" />
                        <h4 className="font-bold text-sm text-white">Interview Complete!</h4>
                        <p className="text-[10px] text-gray-400 max-w-xs">
                          Great job! Your profile mock count has been incremented. Review the AI ratings and feedback snippets to fine-tune your stories.
                        </p>
                        <button 
                          onClick={() => setInterviewStarted(false)}
                          className="mt-2 text-xs font-bold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                        >
                          Start New Session
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Input form */}
                  {!interviewComplete && (
                    <form onSubmit={handleSendAnswer} className="flex gap-2 border-t border-white/10 pt-3">
                      <input 
                        type="text" 
                        placeholder="Type your STAR response here..." 
                        value={userAnswer}
                        onChange={e => setUserAnswer(e.target.value)}
                        className="flex-grow p-3 rounded-xl glass-input text-xs"
                        disabled={interviewLoading}
                      />
                      <button 
                        type="submit"
                        disabled={interviewLoading || !userAnswer.trim()}
                        className="p-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition disabled:opacity-50 cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  )}
                </div>
              )}
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
};
