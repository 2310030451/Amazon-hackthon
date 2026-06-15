import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { GlassCard } from '../components/GlassCard';
import { 
  Upload, 
  FileText, 
  Clock, 
  Calendar, 
  AlertCircle, 
  Trash2, 
  CheckCircle,
  FileCheck
} from 'lucide-react';

interface Notice {
  id: number;
  title: string;
  summary: string;
  urgency: string;
  deadlines: string | null;
  exam_dates: string | null;
  fee_deadlines: string | null;
  category: string;
  uploaded_at: string;
  file_path: string | null;
}

interface NoticeSummarizerProps {
  userId: number;
  onRefreshSuggestions: () => void;
}

export const NoticeSummarizer: React.FC<NoticeSummarizerProps> = ({ userId, onRefreshSuggestions }) => {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);

  const loadNotices = async () => {
    try {
      const data = await api.getNotices();
      setNotices(data);
      if (data.length > 0 && !selectedNotice) {
        setSelectedNotice(data[0]);
      }
    } catch (e) {
      console.error("Error loading notices", e);
    }
  };

  useEffect(() => {
    loadNotices();
  }, []);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await uploadFile(e.target.files[0]);
    }
  };

  const uploadFile = async (file: File) => {
    try {
      setUploading(true);
      setUploadResult(null);
      
      const res = await api.uploadNotice(userId, file);
      
      setUploadResult(res);
      await loadNotices();
      onRefreshSuggestions(); // refresh copilot feeds
      
      // Select the newly uploaded notice
      const updatedNotices = await api.getNotices();
      const match = updatedNotices.find((n: any) => n.id === res.id);
      if (match) setSelectedNotice(match);
      
    } catch (e) {
      console.error("Error uploading notice", e);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (noticeId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this notice?")) {
      try {
        await api.deleteNotice(noticeId);
        if (selectedNotice?.id === noticeId) {
          setSelectedNotice(null);
        }
        await loadNotices();
        onRefreshSuggestions();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case 'high':
        return <span className="bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">High Urgency</span>;
      case 'medium':
        return <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">Medium</span>;
      default:
        return <span className="bg-blue-500/20 text-blue-400 border border-blue-500/30 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">Low</span>;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          AI Notice & Document Summarizer
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          Upload PDF circulars, Whatsapp images of schedules, or emails. The AI extracts text with OCR, flags key deadlines, and schedules them onto your planner.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Notice List and Upload */}
        <div className="space-y-6 lg:col-span-1">
          {/* Uploader Box */}
          <GlassCard className="relative overflow-hidden">
            <input 
              type="file" 
              id="notice-upload-input" 
              className="hidden" 
              onChange={handleFileChange}
              accept=".pdf,.png,.jpg,.jpeg,.txt"
            />
            <label 
              htmlFor="notice-upload-input"
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 cursor-pointer transition ${dragActive ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/10 hover:border-indigo-500/30 bg-white/5'}`}
            >
              {uploading ? (
                <div className="flex flex-col items-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-violet mb-2"></div>
                  <span className="text-sm font-semibold text-gray-300">Extracting Text & Summarizing...</span>
                </div>
              ) : (
                <div className="text-center space-y-2">
                  <div className="mx-auto w-12 h-12 bg-white/5 rounded-full flex items-center justify-center border border-white/10 text-indigo-400">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-gray-200">Drag & Drop Notice file</span>
                    <p className="text-xs text-gray-400 mt-1">PDF, JPG, PNG or screenshots up to 10MB</p>
                  </div>
                  <span className="inline-block bg-indigo-600 text-white font-semibold text-xs px-3 py-1.5 rounded-lg">Browse File</span>
                </div>
              )}
            </label>
            </GlassCard>

          {/* Upload Success Alert */}
          {uploadResult && (
            <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-xs flex flex-col gap-2">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle className="w-4 h-4" />
                <span>Notice Processed Successfully!</span>
              </div>
              <p>The AI extracted the data and identified deadlines. Added to planner:</p>
              <ul className="list-disc list-inside font-semibold text-gray-300 mt-1">
                {uploadResult.events_added?.map((ev: string, idx: number) => (
                  <li key={idx}>{ev}</li>
                ))}
                {uploadResult.events_added?.length === 0 && <li>General notice summary archived</li>}
              </ul>
            </div>
          )}

          {/* Notices List */}
          <GlassCard>
            <h3 className="font-bold text-gray-200 mb-4 text-sm uppercase tracking-wider">Notice Archive</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {notices.map((n) => (
                <div 
                  key={n.id}
                  onClick={() => { setSelectedNotice(n); setUploadResult(null); }}
                  className={`p-3 rounded-xl border transition cursor-pointer flex justify-between items-start gap-2 ${selectedNotice?.id === n.id ? 'bg-indigo-600/10 border-indigo-500/40' : 'bg-white/5 border-white/5 hover:border-white/10'}`}
                >
                  <div className="flex gap-2">
                    <FileText className={`w-4 h-4 mt-0.5 ${selectedNotice?.id === n.id ? 'text-indigo-400' : 'text-gray-400'}`} />
                    <div>
                      <h4 className="font-bold text-xs text-gray-200 line-clamp-1">{n.title}</h4>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className={`w-1.5 h-1.5 rounded-full ${n.urgency === 'high' ? 'bg-red-500' : (n.urgency === 'medium' ? 'bg-amber-500' : 'bg-blue-500')}`}></span>
                        <span className="text-[10px] text-gray-400 uppercase font-semibold">{n.category}</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => handleDelete(n.id, e)}
                    className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {notices.length === 0 && (
                <p className="text-gray-500 text-xs text-center py-6">No notices uploaded yet.</p>
              )}
            </div>
          </GlassCard>
        </div>

        {/* Right column: Notice Detailed Summary */}
        <div className="lg:col-span-2">
          {selectedNotice ? (
            <GlassCard className="h-full flex flex-col justify-between" glow={selectedNotice.urgency === 'high' ? 'violet' : 'none'}>
              <div className="space-y-6">
                {/* Header info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-white">{selectedNotice.title}</h2>
                    <span className="text-xs text-gray-400 mt-1 block">
                      Uploaded on {new Date(selectedNotice.uploaded_at).toLocaleString('en-GB')}
                    </span>
                  </div>
                  <div>
                    {getUrgencyBadge(selectedNotice.urgency)}
                  </div>
                </div>

                {/* AI Summary Block */}
                <div>
                  <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wide mb-2 flex items-center gap-2">
                    <FileCheck className="w-4 h-4" /> AI Generated Summary & Insights
                  </h3>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-gray-300 text-sm whitespace-pre-line leading-relaxed">
                    {selectedNotice.summary}
                  </div>
                </div>

                {/* Extracted Dates timeline */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-xs text-gray-400 font-semibold block uppercase">Last Date / Deadline</span>
                    <div className="flex items-center gap-2 mt-2">
                      <Clock className="w-4 h-4 text-amber-400" />
                      <span className="text-sm font-bold text-gray-200">
                        {selectedNotice.deadlines || "None detected"}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-xs text-gray-400 font-semibold block uppercase">Exam Schedule</span>
                    <div className="flex items-center gap-2 mt-2">
                      <Calendar className="w-4 h-4 text-red-400" />
                      <span className="text-sm font-bold text-gray-200">
                        {selectedNotice.exam_dates || "None detected"}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-xs text-gray-400 font-semibold block uppercase">Fee Due Dates</span>
                    <div className="flex items-center gap-2 mt-2">
                      <AlertCircle className="w-4 h-4 text-emerald-400" />
                      <span className="text-sm font-bold text-gray-200">
                        {selectedNotice.fee_deadlines || "None detected"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* View original document */}
              {selectedNotice.file_path && (
                <div className="border-t border-white/10 pt-4 mt-6 flex justify-between items-center text-xs">
                  <span className="text-gray-500">File link: {selectedNotice.file_path.split('/').pop()}</span>
                  <a 
                    href={selectedNotice.file_path} 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-indigo-400 hover:text-indigo-300 font-semibold uppercase tracking-wider"
                  >
                    Open Document File
                  </a>
                </div>
              )}
            </GlassCard>
          ) : (
            <GlassCard className="h-full flex flex-col items-center justify-center py-24 text-center">
              <FileText className="w-16 h-16 text-gray-600 mb-4 animate-pulse" />
              <h3 className="text-lg font-bold text-gray-300">Select a Notice or Upload</h3>
              <p className="text-xs text-gray-500 mt-1 max-w-sm">
                Choose a document from the archive on the left to see the OCR summary, or drag and drop a new screenshot of a bulletin.
              </p>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
};
