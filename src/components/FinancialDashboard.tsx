import React, { useState } from 'react';
import {
  TrendingUp,
  Wallet,
  ArrowUpRight,
  TrendingDown,
  Calendar,
  Layers,
  Sparkles,
  Download,
  AlertCircle
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { useApp } from '../context/AppContext';
import { Expense, Sale } from '../types';

export function FinancialDashboard() {
  const { sales, expenses, currentBranch, addExpense, products, saleItems, settings } = useApp();

  const [expenseDate, setExpenseDate] = useState('2026-05-26');
  const [expenseCategory, setExpenseCategory] = useState<Expense['category']>('Utilities');
  const [expenseAmount, setExpenseAmount] = useState('50');
  const [expenseReason, setExpenseReason] = useState('');

  // Calculations
  const grossRevenue = sales.reduce((sum, s) => sum + s.total_amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  
  // COGS calculation (Unit cost * qty sold for all sales items)
  const cogs = saleItems.reduce((sum, item) => {
    const parentProd = products.find(p => p.id === item.product_id);
    const cost = parentProd ? parentProd.cost_price : 0;
    return sum + (cost * item.quantity);
  }, 0);

  const grossProfit = grossRevenue - cogs;
  const netProfit = grossProfit - totalExpenses;
  const profitMarginPercent = grossRevenue > 0 ? ((netProfit / grossRevenue) * 100) : 0;

  // Chart dataset generation (Mocking past 5 months based on actual seed data and scaling factors)
  const chartData = [
    { name: 'Jan 2026', Sales: 800, Expenses: 450, Profit: 350 },
    { name: 'Feb 2026', Sales: 1200, Expenses: 600, Profit: 600 },
    { name: 'Mar 2026', Sales: 2300, Expenses: 800, Profit: 1500 },
    { name: 'Apr 2026', Sales: 1800, Expenses: 950, Profit: 850 },
    { name: 'May 2026', Sales: grossRevenue, Expenses: totalExpenses, Profit: netProfit }
  ];

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseAmount || !expenseReason) return;

    addExpense({
      branch_id: currentBranch?.id || 'branch-main',
      category: expenseCategory,
      description: expenseReason,
      amount: Number(expenseAmount),
      payment_method: 'Cash Out Of Drawer',
      recorded_by: 'Albert Mutasa',
      expense_date: expenseDate
    });

    setExpenseAmount('');
    setExpenseReason('');
  };

  return (
    <div className="flex flex-col gap-6 h-full pb-20 md:pb-0 overflow-y-auto pr-2">
      
      {/* KPI Top Row Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 select-none font-sans text-xs">
        
        <article className="bg-white border border-slate-100 p-6 rounded-[1.25rem] shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-slate-500 text-[11px] font-semibold uppercase tracking-wider mb-2">Gross Revenue</div>
            <div className="text-3xl font-bold font-display text-slate-900 leading-none tracking-tight">
              ${grossRevenue.toFixed(2)}
            </div>
          </div>
          <p className="text-[11px] text-emerald-600 mt-4 font-semibold flex items-center gap-1.5 bg-emerald-50 w-max px-2 py-1 rounded-md">
            <TrendingUp size={12} />
            <span>+12.4% vs last cycle</span>
          </p>
        </article>

        <article className="bg-white border border-slate-100 p-6 rounded-[1.25rem] shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-slate-500 text-[11px] font-semibold uppercase tracking-wider mb-2">Total Expenses</div>
            <div className="text-3xl font-bold font-display text-slate-900 leading-none tracking-tight">
              ${totalExpenses.toFixed(2)}
            </div>
          </div>
          <p className="text-[11px] text-rose-600 mt-4 font-semibold flex items-center gap-1.5 bg-rose-50 w-max px-2 py-1 rounded-md">
            <TrendingDown size={12} />
            <span>System Outflow Logged</span>
          </p>
        </article>

        <article className="bg-white border border-slate-100 p-6 rounded-[1.25rem] shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-slate-500 text-[11px] font-semibold uppercase tracking-wider mb-2">Profit Margin</div>
            <div className="text-3xl font-bold font-display text-slate-900 leading-none tracking-tight">
              {profitMarginPercent.toFixed(1)}%
            </div>
          </div>
          <p className="text-[11px] text-slate-600 mt-4 font-semibold flex items-center gap-1.5 bg-slate-50 w-max px-2 py-1 rounded-md">
            <Sparkles size={12} />
            <span>Healthy baseline bounds</span>
          </p>
        </article>

        <article className="bg-slate-900 text-white border border-slate-800 p-6 rounded-[1.25rem] shadow-md flex flex-col justify-between">
          <div>
            <div className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-2">Net True Yield</div>
            <div className="text-3xl font-bold font-display text-white leading-none tracking-tight">
              ${netProfit.toFixed(2)}
            </div>
          </div>
          <p className="text-[11px] text-slate-300 mt-4 font-medium flex items-center gap-1.5 bg-slate-800/50 w-max px-2 py-1 rounded-md">
            <span>OviCare Health Haven</span>
          </p>
        </article>

      </div>

      {/* Analytics Recharts Graphs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none">
        
        {/* Double Area curve Sales trends */}
        <section className="col-span-1 lg:col-span-8 bg-white border border-slate-100 rounded-[1.5rem] p-6 shadow-sm flex flex-col h-[380px]">
          <h4 className="font-semibold text-slate-900 text-sm font-display mb-6">
            Inflow vs Outflow Trend
          </h4>
          <div className="flex-1 min-h-[140px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f172a" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#0f172a" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#64748b" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#64748b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontWeight: 600 }}
                />
                <Area type="monotone" dataKey="Sales" stroke="#0f172a" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSales)" />
                <Area type="monotone" dataKey="Expenses" stroke="#64748b" strokeWidth={2} fillOpacity={1} fill="url(#colorExpenses)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Record drawer payout form */}
        <section className="col-span-1 lg:col-span-4 bg-white border border-slate-100 rounded-[1.5rem] p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="font-semibold text-slate-900 text-sm font-display mb-6">Record Expense</h4>
            
            <form onSubmit={handleExpenseSubmit} className="flex flex-col gap-4 text-sm text-slate-700">
              
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Category</label>
                <select
                  value={expenseCategory}
                  onChange={e => setExpenseCategory(e.target.value as any)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer font-medium focus:outline-none focus:border-slate-300 transition"
                >
                  <option value="Rent">Shop Rent</option>
                  <option value="Utilities">Utilities Charges (power)</option>
                  <option value="Salaries">Staff Salaries</option>
                  <option value="Equipment">Medical Equipment</option>
                  <option value="Supplier Payments">Supplier Payments</option>
                  <option value="Marketing">Marketing / Agency</option>
                  <option value="Miscellaneous">Miscellaneous</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Amount ($)</label>
                  <input
                    type="number"
                    required
                    value={expenseAmount}
                    onChange={e => setExpenseAmount(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 font-mono rounded-xl focus:outline-none focus:border-slate-300 transition"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Date</label>
                  <input
                    type="date"
                    value={expenseDate}
                    onChange={e => setExpenseDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-slate-300 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Reason</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cleared utilities bill"
                  value={expenseReason}
                  onChange={e => setExpenseReason(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-slate-300 transition"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-sm transition mt-3 shadow-sm"
              >
                Log Expense
              </button>

            </form>
          </div>
        </section>

      </div>

      {/* profit & Loss tabular sheet */}
      <section className="bg-white border border-slate-100 rounded-[1.5rem] p-8 shadow-sm select-none">
        <div className="flex items-center justify-between pb-6 border-b border-slate-100 mb-6">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-900 text-sm font-display tracking-wide">Ledger Statement</span>
          </div>
          
          <button
            onClick={() => window.print()}
            className="px-4 py-2 border border-slate-200 text-slate-700 font-medium text-xs rounded-xl hover:bg-slate-50 flex items-center gap-2 cursor-pointer transition shadow-sm bg-white"
          >
            <Download size={14} /> Export PDF
          </button>
        </div>

        {/* Tabular ledger layout */}
        <div className="flex flex-col text-[13px] leading-relaxed select-text">
          <header className="flex justify-between font-semibold text-slate-400 uppercase tracking-wider pb-3 border-b border-slate-100 text-[11px]">
            <span>Account Description</span>
            <span className="text-right w-32">Financial Value</span>
          </header>

          <div className="flex flex-col gap-2 p-4 bg-slate-50 rounded-[1rem] mt-4 border border-slate-100">
            <div className="flex justify-between font-semibold text-slate-900 py-1 border-b border-slate-200/50 pb-2">
              <span>Gross Retail Sales (Inflow)</span>
              <span className="font-mono text-right text-emerald-700">${grossRevenue.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600 py-1 border-b border-slate-200/50 pb-2">
              <span>Cost of Goods Sold (COGS)</span>
              <span className="font-mono text-right text-rose-600">-${cogs.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 pt-2">
              <span>GROSS MARGIN PROFIT</span>
              <span className="font-mono text-right text-slate-900">${grossProfit.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2 p-4 bg-slate-50 rounded-[1rem] mt-4 border border-slate-100">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Operating Expenses</span>
            {expenses.map((exp) => (
              <div key={exp.id} className="flex justify-between text-slate-600 border-b border-slate-200/50 pb-2 mb-2 last:mb-0 last:border-0 last:pb-0">
                <span>{exp.category} <span className="text-slate-400 mx-1">&middot;</span> <span className="font-medium text-[12px]">{exp.description}</span></span>
                <span className="font-mono text-right text-rose-600">-${exp.amount.toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between font-semibold text-slate-900 pt-2 border-t border-slate-200 mt-2">
              <span>Total Outflows</span>
              <span className="font-mono text-right text-rose-600">-${totalExpenses.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex justify-between font-bold text-slate-900 text-[15px] py-6 border-t-[3px] border-double border-slate-200 mt-6 flex-wrap items-center">
            <span className="font-display">NET OPERATING YIELD</span>
            <span className="font-mono text-right text-lg">${netProfit.toFixed(2)}</span>
          </div>
        </div>
      </section>

    </div>
  );
}
