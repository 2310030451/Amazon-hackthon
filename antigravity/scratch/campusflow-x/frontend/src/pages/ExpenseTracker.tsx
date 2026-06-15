import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { GlassCard } from '../components/GlassCard';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  Coins, 
  Upload, 
  Trash2, 
  Plus, 
  TrendingDown, 
  AlertTriangle,
  Lightbulb,
  FileCheck
} from 'lucide-react';

interface Expense {
  id: number;
  title: string;
  amount: number;
  category: string;
  date: string;
  receipt_url: string | null;
}

interface ExpenseTrackerProps {
  userId: number;
  onRefreshSuggestions: () => void;
}

const COLORS = ['#6366f1', '#10b981', '#8b5cf6', '#d946ef', '#f59e0b', '#ef4444'];

export const ExpenseTracker: React.FC<ExpenseTrackerProps> = ({ userId, onRefreshSuggestions }) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [totalSpent, setTotalSpent] = useState(0);
  const [budgetLimit, setBudgetLimit] = useState(5000);
  const [warningMsg, setWarningMsg] = useState('');
  
  // Analytics
  const [chartData, setChartData] = useState<any[]>([]);
  const [insights, setInsights] = useState<string[]>([]);
  const [prediction, setPrediction] = useState('');
  const [savingTips, setSavingTips] = useState<string[]>([]);

  // Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formCategory, setFormCategory] = useState('food');
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [receiptSuccess, setReceiptSuccess] = useState<any>(null);

  const loadExpenses = async () => {
    try {
      const data = await api.getExpenses(userId);
      setExpenses(data.expenses);
      setTotalSpent(data.total_spent);
      setBudgetLimit(data.budget_limit);
      setWarningMsg(data.warning_msg);

      const analytics = await api.getExpenseAnalytics(userId);
      setChartData(analytics.chart_data);
      setInsights(analytics.insights);
      setPrediction(analytics.monthly_prediction);
      setSavingTips(analytics.cost_saving_tips);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, [userId]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || !formAmount) return;

    try {
      await api.createExpense({
        user_id: userId,
        title: formTitle,
        amount: parseFloat(formAmount),
        category: formCategory,
        date: formDate
      });
      setShowAddForm(false);
      setFormTitle('');
      setFormAmount('');
      await loadExpenses();
      onRefreshSuggestions();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        setUploadingReceipt(true);
        setReceiptSuccess(null);
        
        const res = await api.uploadExpenseReceipt(userId, e.target.files[0]);
        setReceiptSuccess(res);
        
        await loadExpenses();
        onRefreshSuggestions();
      } catch (err) {
        console.error(err);
      } finally {
        setUploadingReceipt(false);
      }
    }
  };

  const handleDeleteExpense = async (expenseId: number) => {
    if (confirm("Are you sure you want to delete this expense entry?")) {
      try {
        await api.deleteExpense(expenseId);
        await loadExpenses();
        onRefreshSuggestions();
      } catch (e) {
        console.error(e);
      }
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Expense & Budget Tracker</h1>
          <p className="text-gray-400 text-sm mt-1">
            Log manual costs, drop bills to scan with AI OCR receipt reading, monitor budgets, and study spending graphs.
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 text-white font-medium px-4 py-2.5 rounded-xl border border-white/10 text-sm cursor-pointer transition"
          >
            <Plus className="w-4 h-4" /> Add Expense
          </button>
        </div>
      </div>

      {/* Warning Alert Banner */}
      {warningMsg && (
        <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 text-xs flex items-center gap-2 animate-fadeIn font-bold">
          <AlertTriangle className="w-4 h-4" />
          <span>{warningMsg}</span>
        </div>
      )}

      {/* Add expense box */}
      {showAddForm && (
        <div className="p-6 rounded-2xl border border-white/10 bg-dark-card/90 glass-premium animate-fadeIn space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Coins className="w-5 h-5 text-indigo-400" /> Log Custom Expense
          </h3>
          <form onSubmit={handleAddExpense} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex flex-col gap-1.5 col-span-1 md:col-span-2">
              <label className="text-xs text-gray-400 font-semibold uppercase">Expense Item / Vendor</label>
              <input 
                type="text" 
                placeholder="e.g. Starbucks Cafe" 
                value={formTitle}
                onChange={e => setFormTitle(e.target.value)}
                className="p-2.5 rounded-xl glass-input text-sm"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold uppercase">Amount (Rs.)</label>
              <input 
                type="number" 
                placeholder="250" 
                value={formAmount}
                onChange={e => setFormAmount(e.target.value)}
                className="p-2.5 rounded-xl glass-input text-sm"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold uppercase">Category</label>
              <select 
                value={formCategory}
                onChange={e => setFormCategory(e.target.value)}
                className="p-2.5 rounded-xl glass-input text-sm"
              >
                <option value="food">Food & Cafe</option>
                <option value="transport">Transport</option>
                <option value="books">Books & Stationery</option>
                <option value="entertainment">Entertainment</option>
                <option value="hostel">Hostel & Room</option>
                <option value="other">Other</option>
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
            <div className="flex justify-end gap-2 col-span-1 md:col-span-4 mt-2">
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
                Save Cost
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Receipts dropzone, Charts */}
        <div className="space-y-6 lg:col-span-1">
          {/* Uploader Card */}
          <GlassCard>
            <h3 className="font-bold text-gray-200 mb-4 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-indigo-400" /> AI Receipt Scan
            </h3>
            
            <input 
              type="file" 
              id="receipt-upload-input" 
              className="hidden" 
              onChange={handleReceiptUpload}
              accept="image/*"
            />
            <label 
              htmlFor="receipt-upload-input"
              className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 hover:border-indigo-500/30 bg-white/5 rounded-xl p-6 cursor-pointer text-center space-y-2 transition"
            >
              {uploadingReceipt ? (
                <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-brand-violet"></div>
              ) : (
                <>
                  <Upload className="w-5 h-5 text-indigo-400" />
                  <span className="text-xs font-bold text-gray-200">Upload Receipt Screenshot</span>
                  <p className="text-[10px] text-gray-400">OCR auto-extracts vendor & amount</p>
                </>
              )}
            </label>

            {receiptSuccess && (
              <div className="mt-3 p-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-[10px] space-y-1">
                <div className="flex items-center gap-1 font-bold">
                  <FileCheck className="w-3.5 h-3.5" />
                  <span>Cost Extracted: {receiptSuccess.title}</span>
                </div>
                <p>Added Rs. {receiptSuccess.amount} under category '{receiptSuccess.category}'.</p>
              </div>
            )}
          </GlassCard>

          {/* Pie Chart Card */}
          <GlassCard className="flex flex-col justify-between h-[300px]">
            <h3 className="font-bold text-gray-200 mb-2 text-sm uppercase tracking-wider">Expense Split</h3>
            
            {chartData.length > 0 ? (
              <div className="flex-1 w-full h-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="45%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {chartData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ background: 'rgba(9, 10, 16, 0.95)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', fontSize: '11px', color: '#fff' }}
                      formatter={(val: any) => [`Rs. ${val}`, 'Amount']}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      iconSize={8} 
                      wrapperStyle={{ fontSize: '10px', color: '#9ca3af' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-gray-500 text-xs text-center py-20 flex-1">No spending data to map.</p>
            )}
          </GlassCard>
        </div>

        {/* Right columns: Expenses ledger and Insights */}
        <div className="lg:col-span-2 space-y-6">
          {/* AI Insights panel */}
          <GlassCard glow="indigo" className="space-y-4">
            <h3 className="font-bold text-gray-200 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-indigo-400" /> AI Budget Insights & Tips
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-[10px] text-gray-400 uppercase font-semibold block">Saving Prediction</span>
                <p className="text-xs font-semibold text-indigo-300 mt-1 flex items-center gap-1.5">
                  <TrendingDown className="w-4 h-4" /> {prediction}
                </p>
              </div>
              
              <div className="p-3 bg-white/5 rounded-xl border border-white/5 space-y-1.5">
                <span className="text-[10px] text-gray-400 uppercase font-semibold block">Active Recommendations</span>
                {insights.map((ins, idx) => (
                  <p key={idx} className="text-[10px] text-gray-300 leading-relaxed font-medium">
                    {ins}
                  </p>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 pt-4">
              <span className="text-[10px] text-gray-400 uppercase font-semibold block mb-2">Cost Saving Practices</span>
              <ul className="list-disc list-inside text-xs text-gray-300 space-y-1 leading-relaxed">
                {savingTips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          </GlassCard>

          {/* Expenses List Ledger */}
          <GlassCard>
            <h3 className="font-bold text-gray-200 mb-4 text-sm uppercase tracking-wider">Disbursement Ledger (Spent: Rs. {totalSpent.toFixed(0)} / Rs. {budgetLimit.toFixed(0)})</h3>
            
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {expenses.map((e) => (
                <div 
                  key={e.id}
                  className="flex items-center justify-between gap-4 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600/10 text-indigo-400 flex items-center justify-center font-bold text-xs uppercase flex-shrink-0">
                      {e.category.slice(0, 2)}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-gray-200">{e.title}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-gray-400">{new Date(e.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                        <span className="text-[9px] text-gray-500 uppercase font-semibold">{e.category}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-xs text-white">Rs. {e.amount.toFixed(2)}</span>
                    <button 
                      onClick={() => handleDeleteExpense(e.id)}
                      className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-red-400 cursor-pointer transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              
              {expenses.length === 0 && (
                <p className="text-gray-500 text-xs text-center py-8">No expense entries logged this month.</p>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
