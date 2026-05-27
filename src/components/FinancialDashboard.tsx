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
    <div className="flex flex-col gap-6 h-[calc(100vh-130px)] overflow-y-auto pr-2">
      
      {/* KPI Top Row Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 select-none font-sans text-xs">
        
        <article className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Gross Pharmacy Revenue</div>
            <div className="text-2xl font-black text-teal-850 font-mono leading-none">
              ${grossRevenue.toFixed(2)}
            </div>
          </div>
          <p className="text-[10px] text-teal-600 mt-3 font-semibold flex items-center gap-1">
            <TrendingUp size={12} />
            <span>+12.4% vs last cycle</span>
          </p>
        </article>

        <article className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Total Operating Expenses</div>
            <div className="text-2xl font-black text-slate-800 font-mono leading-none">
              ${totalExpenses.toFixed(2)}
            </div>
          </div>
          <p className="text-[10px] text-rose-600 mt-3 font-semibold flex items-center gap-1">
            <TrendingDown size={12} />
            <span>Outflow logged locally</span>
          </p>
        </article>

        <article className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Profit margin ratio</div>
            <div className="text-2xl font-black text-emerald-800 font-mono leading-none">
              {profitMarginPercent.toFixed(1)}%
            </div>
          </div>
          <p className="text-[10px] text-emerald-600 mt-3 font-semibold flex items-center gap-1">
            <Sparkles size={12} />
            <span>Healthy baseline bounds</span>
          </p>
        </article>

        <article className="bg-[#FAFDFD] border border-teal-200 p-5 rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-teal-800 text-[10px] font-extrabold uppercase tracking-wider mb-1">True Net Yield Profit</div>
            <div className="text-3xl font-black text-teal-900 font-mono leading-none">
              ${netProfit.toFixed(2)}
            </div>
          </div>
          <p className="text-[10px] text-teal-700 mt-3 font-bold uppercase tracking-widest leading-none font-mono">
            Health Haven Gp
          </p>
        </article>

      </div>

      {/* Analytics Recharts Graphs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none">
        
        {/* Double Area curve Sales trends */}
        <section className="col-span-1 lg:col-span-8 bg-white border border-slate-150 p-6 rounded-2xl shadow-sm flex flex-col h-[320px]">
          <h4 className="font-extrabold text-slate-850 text-xs font-display uppercase tracking-wider mb-4">
            Network Sales Inflow vs Expense Outflow Trend (USD)
          </h4>
          <div className="flex-1 min-h-[140px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0A6E5E" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#0A6E5E" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={9} />
                <YAxis stroke="#64748b" fontSize={9} />
                <Tooltip />
                <Area type="monotone" dataKey="Sales" stroke="#0A6E5E" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
                <Area type="monotone" dataKey="Expenses" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExpenses)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Record drawer payout form */}
        <section className="col-span-1 lg:col-span-4 bg-white border border-slate-150 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="font-extrabold text-slate-850 text-xs font-display uppercase tracking-wider mb-3">Record Payout Outflow</h4>
            
            <form onSubmit={handleExpenseSubmit} className="flex flex-col gap-3 text-xs text-slate-700">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-550 uppercase tracking-wider mb-1">Expense Category</label>
                <select
                  value={expenseCategory}
                  onChange={e => setExpenseCategory(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl cursor-pointer font-medium"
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

              <div className="grid grid-cols-2 gap-3 font-sans">
                <div>
                  <label className="block text-[10px] font-bold text-slate-550 uppercase tracking-wider mb-1">Outflow Amount ($)</label>
                  <input
                    type="number"
                    required
                    value={expenseAmount}
                    onChange={e => setExpenseAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-250 font-mono rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-550 uppercase tracking-wider mb-1">Payout Date</label>
                  <input
                    type="date"
                    value={expenseDate}
                    onChange={e => setExpenseDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-550 uppercase tracking-wider mb-1 font-sans">Filing Reason</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cleared electricity utilities bill Harare"
                  value={expenseReason}
                  onChange={e => setExpenseReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-850 text-white font-bold rounded-xl text-xs cursor-pointer transition uppercase mt-2 shadow-sm"
              >
                Log Outflow expense
              </button>

            </form>
          </div>
        </section>

      </div>

      {/* profit & Loss tabular sheet */}
      <section className="bg-white border border-slate-150 rounded-2xl p-6 shadow-sm select-none">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
          <div className="flex items-center gap-2">
            <Wallet size={16} className="text-teal-850" />
            <span className="font-extrabold text-slate-850 font-display text-xs uppercase tracking-wider">Formal Profit & Loss ledger Statement</span>
          </div>
          
          <button
            onClick={() => window.print()}
            className="px-3.5 py-1.5 border border-slate-250 text-slate-600 font-semibold text-[11px] rounded-xl hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer transition shadow-sm bg-white font-sans"
          >
            <Download size={12} /> export statement PDF
          </button>
        </div>

        {/* Tabular ledger layout */}
        <div className="flex flex-col text-xs leading-normal select-text">
          <header className="flex justify-between font-extrabold text-slate-500 uppercase pb-2 border-b border-slate-200">
            <span>Accounting Line description</span>
            <span className="font-mono text-right w-32">Financial Value</span>
          </header>

          <div className="flex flex-col gap-1 shadow-inner p-3 bg-slate-50/20 rounded-xl mt-3 border border-slate-100">
            <div className="flex justify-between font-bold text-slate-850 py-1.5 border-b border-slate-100">
              <span>Gross Retail Sales (Inflow)</span>
              <span className="font-mono text-right text-emerald-800">${grossRevenue.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-500 py-1 border-b border-slate-55">
              <span>Cost of Goods Sold (COGS - stock expense purchase bases)</span>
              <span className="font-mono text-right text-rose-600">-${cogs.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-extrabold text-slate-850 py-2 border-b-2 border-slate-100">
              <span>CUMULATIVE GROSS MARGIN PROFIT</span>
              <span className="font-mono text-right text-teal-850">${grossProfit.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex flex-col gap-1 shadow-inner p-3 bg-slate-50/20 rounded-xl mt-4 border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Operating Overheads Expenditures</span>
            {expenses.map((exp) => (
              <div key={exp.id} className="flex justify-between text-slate-505 py-1 border-b border-slate-55">
                <span>{exp.category} &middot; <strong className="font-medium text-[10px]">{exp.description}</strong></span>
                <span className="font-mono text-right">-${exp.amount.toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between font-semibold text-slate-705 py-1.5 border-b border-slate-100 mt-1.5">
              <span>Total Operating Overheads Outflows</span>
              <span className="font-mono text-right text-rose-600">-${totalExpenses.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex justify-between font-black text-slate-850 text-sm py-4 border-t-2 border-dashed border-teal-800 flex-wrap items-center mt-5">
            <span className="font-display">NET OPERATING YIELD AFTER EXPENDITURES (USD)</span>
            <span className="font-mono text-right text-emerald-850 text-lg">${netProfit.toFixed(2)}</span>
          </div>
        </div>
      </section>

    </div>
  );
}
