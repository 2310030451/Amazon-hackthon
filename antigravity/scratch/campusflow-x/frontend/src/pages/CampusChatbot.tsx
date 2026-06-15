import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import { GlassCard } from '../components/GlassCard';
import { 
  Send, 
  MessageSquare, 
  HelpCircle, 
  BookOpen, 
  Info, 
  Calendar, 
  Compass
} from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface CampusChatbotProps {
  userId: number;
}

const PRESET_QUERIES = [
  { text: "When is my next exam?", icon: <Calendar className="w-3.5 h-3.5" /> },
  { text: "Where is Block C?", icon: <Compass className="w-3.5 h-3.5" /> },
  { text: "What is the hostel fee?", icon: <Info className="w-3.5 h-3.5" /> },
  { text: "What are placement eligibility criteria?", icon: <BookOpen className="w-3.5 h-3.5" /> }
];

export const CampusChatbot: React.FC<CampusChatbotProps> = ({ userId }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial welcome message
  useEffect(() => {
    setMessages([
      {
        role: 'assistant',
        content: "Hello! I am your Campus AI Chatbot. I have access to your personal routine, grades, and college notices. Ask me questions about bus timetables, fee payments, class exams, or placement guides.",
        timestamp: new Date().toISOString()
      }
    ]);
  }, []);

  const handleSend = async (messageText: string) => {
    if (!messageText.trim() || loading) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content: messageText,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Map history for context preservation
      const historyLog = messages.map(m => ({ role: m.role, content: m.content }));
      
      const res = await api.askChatbot(userId, messageText, historyLog);
      
      const botMsg: ChatMessage = {
        role: 'assistant',
        content: res.message,
        timestamp: res.timestamp || new Date().toISOString()
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "⚠️ I encountered an error communicating with the RAG search database. Running local catalog fallbacks.",
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn h-[calc(100vh-140px)] flex flex-col justify-between">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
          <MessageSquare className="w-7 h-7 text-indigo-400" /> Campus AI Chatbot
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          Ask questions about class locations, transport schedules, fee payments, or exam dates. The AI remembers your preferences and performs RAG searches on college handbooks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-grow min-h-0">
        {/* Left column: Preset select queries */}
        <div className="space-y-4 lg:col-span-1 flex flex-col justify-start">
          <GlassCard>
            <h3 className="font-bold text-gray-200 mb-3 text-xs uppercase tracking-wider flex items-center gap-1">
              <HelpCircle className="w-4 h-4 text-indigo-400" /> Common Queries
            </h3>
            <div className="flex flex-col gap-2.5">
              {PRESET_QUERIES.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(q.text)}
                  className="flex items-center gap-2 text-left p-3 rounded-xl bg-white/5 border border-white/5 hover:border-indigo-500/30 text-xs font-semibold text-gray-300 transition cursor-pointer hover:scale-[1.01]"
                >
                  <div className="text-indigo-400 flex-shrink-0">{q.icon}</div>
                  <span>{q.text}</span>
                </button>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Right columns: Interactive Chat screen */}
        <GlassCard className="lg:col-span-3 flex flex-col h-full min-h-0 bg-dark-card/90" glow="indigo">
          {/* Chat scrolling log */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 scroll-smooth">
            {messages.map((m, idx) => (
              <div 
                key={idx}
                className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center font-bold text-xs flex-shrink-0">
                    AI
                  </div>
                )}
                <div 
                  className={`p-3.5 rounded-2xl text-xs max-w-[80%] whitespace-pre-line leading-relaxed ${m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white/5 border border-white/5 text-gray-300'}`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-8 h-8 rounded-full bg-indigo-600/10 text-indigo-400 flex items-center justify-center font-bold text-xs flex-shrink-0 animate-pulse">
                  AI
                </div>
                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 text-xs text-gray-500 flex items-center gap-1.5 font-semibold">
                  <div className="animate-spin rounded-full h-3 w-3 border-t border-b border-indigo-500"></div>
                  Synthesizing RAG context...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Submission Form */}
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(input); }} 
            className="flex gap-2 border-t border-white/10 pt-4 mt-4"
          >
            <input
              type="text"
              placeholder="Ask anything about campus life or your schedule..."
              value={input}
              onChange={e => setInput(e.target.value)}
              className="flex-grow p-3 rounded-xl glass-input text-xs"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4.5 h-4.5" />
            </button>
          </form>
        </GlassCard>
      </div>
    </div>
  );
};
