import React, { useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  FileSpreadsheet,
  Boxes,
  Users,
  Wallet,
  Settings as SettingsIcon,
  Wifi,
  WifiOff,
  Bell,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  ClipboardList,
  Sparkles,
  Award,
  BarChart3
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { useApp } from './context/AppContext';
import { MarketingPage } from './components/MarketingPage';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { PosTerminal } from './components/PosTerminal';
import { PrescriptionQueue } from './components/PrescriptionQueue';
import { InventoryManager } from './components/InventoryManager';
import { PatientRecords } from './components/PatientRecords';
import { FinancialDashboard } from './components/FinancialDashboard';
import { BranchStaffManager } from './components/BranchStaffManager';
import { SettingsPanel } from './components/SettingsPanel';
import { CustomerDashboard } from './components/CustomerDashboard';
import { BranchMonitoring } from './components/BranchMonitoring';
import { AIAssistantOverlay } from './components/AIAssistantOverlay';

export default function App() {
  const {
    currentProfile,
    currentBranch,
    switchProfile,
    profiles,
    sales,
    prescriptions,
    inventory,
    products,
    addNotification
  } = useApp();

  // Navigation states
  const [inApp, setInApp] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');

  // Triggered when launching the OviCare portal
  const handleStartDemo = (role?: string) => {
    if (role) {
      const match = profiles.find(p => p.role === role);
      if (match) switchProfile(match.id);
    }
    setInApp(true);
    addNotification('Demo Mode Loaded', 'Switched context cleanly. You may swap any role instantly in the header!', 'success');
  };

  const handleLogout = () => {
    setInApp(false);
    setActiveView('dashboard');
  };

  // Render Landing Page if not in active state
  if (!inApp) {
    return <MarketingPage onStart={handleStartDemo} />;
  }

  // Calculate Title representation
  const viewTitles: Record<string, string> = {
    dashboard: 'Pharmacy Operations Executive Dashboard',
    pos: 'Flexible Billing Point of Sale (POS)',
    prescriptions: 'E-Prescribing & Pharmacist Dispensing',
    compound: 'Compound Medication Mixer Engine',
    interactions: 'Drug-to-Drug & Allergy Interaction Engine',
    inventory: 'Real-Time Inventory & Stock Audit',
    'auto-reordering': 'Smart Predictive Auto-Reordering',
    suppliers: 'Supplier Operations Performance Hub',
    patients: 'Unified Patient Clinical EHR Profiles',
    portal: 'Omnichannel Patient Portal',
    financials: 'Corporate Revenue Accounts & Payables',
    branches: 'Multi-Warehouse Network Sync Cockpit',
    staff: 'Executive Staff Performance Metrics',
    loyalty: 'Patient Health & Loyalty Rewards portal',
    reports: 'Sales Forecasting & Analytics Portal',
    settings: 'Enterprise Security & Global Configurations',
    audit: 'Immutable Security Audit Logs Sandbox'
  };

  const headerTitle = viewTitles[activeView] || 'OviCare Smart Medical Workspace';

  return (
    <div className="flex flex-col md:flex-row bg-[#FAFAFA] h-[100dvh] relative overflow-hidden font-sans select-none text-slate-800">
      
      {/* Corporate Left Sidebar navigation segment */}
      <Sidebar
        activeView={activeView === 'customer-dashboard' ? 'loyalty' : activeView}
        onViewChange={(view) => {
          if (view === 'loyalty') {
            setActiveView('customer-dashboard');
          } else {
            setActiveView(view);
          }
        }}
        onLogout={handleLogout}
      />

      {/* Operational right side columns spacer */}
      <div className="flex-1 flex flex-col min-w-0 h-[100dvh] relative z-10">
        
        <Header onViewChange={setActiveView} title={headerTitle} />

        {/* Dynamic Inner Body Scroll Controller Canvas */}
        <main className="flex-1 p-4 md:p-8 overflow-hidden flex flex-col items-center">
          <div className="w-full max-w-[1400px] flex-1 flex flex-col overflow-hidden">
            {/* VIEW: EXECUTIVE INTRO DASHBOARD */}
            {activeView === 'dashboard' && (
              <div className="flex flex-col gap-6 flex-1 overflow-y-auto pr-1 md:pr-4 pb-20 md:pb-8">
                
                {/* Top Banner Alert Segment */}
                <div className="bg-slate-900 p-8 rounded-[1.5rem] shadow-sm border border-slate-800 text-white flex flex-col md:flex-row justify-between items-center gap-6 animate-fade-in relative overflow-hidden select-none">
                  <div className="relative z-10">
                    <span className="text-[11px] font-semibold tracking-wide text-slate-300 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700/50">
                      Active: {currentBranch?.name}
                    </span>
                    <h3 className="text-3xl font-bold font-display tracking-tight leading-tight mt-4">
                      Welcome to OviCare, <span className="text-white">{currentProfile?.full_name?.split(' ')[0]}</span>
                    </h3>
                    <p className="text-[13px] text-slate-400 mt-2 leading-relaxed max-w-xl font-medium">
                      You are connected to our multi-branch offline-first core network. All sales, inventory checks, and prescription verifications are cached locally in real-time.
                    </p>
                  </div>

                  <div className="flex gap-2 relative z-10 flex-wrap justify-end">
                    <button
                      onClick={() => setActiveView('pos')}
                      className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm rounded-full transition shadow-sm flex items-center gap-2 cursor-pointer leading-none"
                    >
                      Launch POS Terminal
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>

                {/* Bento Grid Stats Card segment */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 select-none font-sans mt-2">
                  
                  <article className="bg-white border border-slate-100 p-6 rounded-[1.25rem] shadow-sm flex flex-col justify-between">
                    <span className="text-slate-500 text-[11px] font-semibold uppercase tracking-wider mb-2">Today's Sales</span>
                    <div className="text-3xl font-display font-bold text-slate-900 tracking-tight mt-1">
                      ${sales.reduce((sum, s) => sum + s.total_amount, 0).toFixed(2)}
                    </div>
                  </article>

                  <article className="bg-white border border-slate-100 p-6 rounded-[1.25rem] shadow-sm flex flex-col justify-between">
                    <span className="text-slate-500 text-[11px] font-semibold uppercase tracking-wider mb-2">Active Prescriptions</span>
                    <div className="text-3xl font-display font-bold text-slate-900 tracking-tight mt-1">
                      {prescriptions.filter(p => p.branch_id === currentBranch?.id).length}
                    </div>
                  </article>

                  <article className="bg-white border border-slate-100 p-6 rounded-[1.25rem] shadow-sm flex flex-col justify-between">
                    <span className="text-slate-500 text-[11px] font-semibold uppercase tracking-wider mb-2">Low-Stock Alerts</span>
                    <div className="text-3xl font-display font-bold text-slate-900 tracking-tight mt-1">
                      {(() => {
                        let lowCounter = 0;
                        products.forEach(p => {
                          const localQty = inventory
                            .filter(inv => inv.product_id === p.id && inv.branch_id === currentBranch?.id)
                            .reduce((sum, item) => sum + item.quantity_in_stock, 0);
                          if (localQty <= p.reorder_level) lowCounter++;
                        });
                        return lowCounter;
                      })()}
                    </div>
                  </article>

                  <article className="bg-white border border-slate-100 p-6 rounded-[1.25rem] shadow-sm flex flex-col justify-between">
                    <span className="text-slate-500 text-[11px] font-semibold uppercase tracking-wider mb-2">Drug Catalogue</span>
                    <div className="text-3xl font-display font-bold text-slate-900 tracking-tight mt-1">
                      {products.length}
                    </div>
                  </article>

                </div>

                {/* Grid 2 Column Charts and Shortcuts */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none mt-2">
                  
                  {/* Left side Sales Chart (7 columns) */}
                  <section className="col-span-1 lg:col-span-7 bg-white border border-slate-100 rounded-[1.5rem] p-6 shadow-sm flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                      <h4 className="font-semibold text-slate-900 text-sm font-display flex items-center gap-2">
                        <BarChart3 size={16} className="text-teal-600" />
                        7-Day Sales Performance
                      </h4>
                      <div className="flex items-center gap-4 text-[11px] font-bold text-slate-400">
                        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-teal-500"></span> Revenue</span>
                      </div>
                    </div>

                    <div className="flex-1 min-h-[240px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={(() => {
                          const last7Days = [...Array(7)].map((_, i) => {
                            const d = new Date();
                            d.setDate(d.getDate() - (6 - i));
                            return d.toISOString().split('T')[0];
                          });

                          return last7Days.map(date => {
                            const daySales = sales.filter(s => s.sale_date.startsWith(date));
                            return {
                              date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
                              amount: daySales.reduce((sum, s) => sum + s.total_amount, 0)
                            };
                          });
                        })()}>
                          <defs>
                            <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.1}/>
                              <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis
                            dataKey="date"
                            axisLine={false}
                            tickLine={false}
                            tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 600}}
                            dy={10}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 600}}
                            tickFormatter={(value) => `$${value}`}
                          />
                          <Tooltip
                            contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px'}}
                            itemStyle={{fontWeight: 700, color: '#0f172a'}}
                          />
                          <Area
                            type="monotone"
                            dataKey="amount"
                            stroke="#14b8a6"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorAmount)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </section>

                  {/* Right side Shortcuts (5 columns) */}
                  <section className="col-span-1 lg:col-span-5 bg-white border border-slate-100 rounded-[1.5rem] p-6 shadow-sm flex flex-col">
                    <h4 className="font-semibold text-slate-900 text-sm font-display mb-6">
                      Quick Operations
                    </h4>
                    
                    <div className="flex flex-col gap-2">
                      {[
                        { title: 'Launch POS Terminal', desc: 'Acquire cash/card, calculate tax code, print receipt.', view: 'pos', color: 'bg-teal-50 text-teal-700' },
                        { title: 'Dispense Prescriptions', desc: 'Scan clinical slips, check allergies & interactions.', view: 'prescriptions', color: 'bg-indigo-50 text-indigo-700' },
                        { title: 'Inventory Audit', desc: 'Determine batch critical alerts & stock reconciliation.', view: 'inventory', color: 'bg-amber-50 text-amber-700' },
                        { title: 'Patient Records', desc: 'Unified clinical EHR profiles & medical history.', view: 'patients', color: 'bg-rose-50 text-rose-700' }
                      ].map((action, idx) => (
                        <div
                          key={idx}
                          onClick={() => setActiveView(action.view)}
                          className="p-3.5 rounded-2xl hover:bg-slate-50 cursor-pointer flex items-center gap-4 transition group border border-transparent hover:border-slate-100 shadow-sm hover:shadow-md"
                        >
                          <div className={`w-10 h-10 rounded-xl ${action.color} flex items-center justify-center transition-transform group-hover:scale-110`}>
                            {idx === 0 && <ShoppingBag size={18} />}
                            {idx === 1 && <FileSpreadsheet size={18} />}
                            {idx === 2 && <Boxes size={18} />}
                            {idx === 3 && <Users size={18} />}
                          </div>
                          <div className="flex-1">
                            <h5 className="font-bold text-slate-900 text-[13px]">{action.title}</h5>
                            <p className="text-[11px] text-slate-500 font-medium leading-tight">{action.desc}</p>
                          </div>
                          <ArrowRight size={14} className="text-slate-300 group-hover:text-slate-900 transition-transform group-hover:translate-x-1" />
                        </div>
                      ))}
                    </div>
                  </section>

                </div>

              </div>
            )}

            {activeView === 'pos' && <PosTerminal />}
            {activeView === 'prescriptions' && <PrescriptionQueue />}
            {activeView === 'compound' && <PrescriptionQueue />}
            {activeView === 'interactions' && <PrescriptionQueue />}
            {activeView === 'inventory' && <InventoryManager />}
            {activeView === 'auto-reordering' && <InventoryManager />}
            {activeView === 'suppliers' && <InventoryManager />}
            {activeView === 'patients' && <PatientRecords />}
            {activeView === 'financials' && <FinancialDashboard />}
            {activeView === 'reports' && <FinancialDashboard />}
            {activeView === 'branches' && <BranchMonitoring />}
            {activeView === 'staff' && <BranchStaffManager />}
            {activeView === 'loyalty' && <CustomerDashboard />}
            {activeView === 'customer-dashboard' && <CustomerDashboard />}
            {activeView === 'portal' && <CustomerDashboard />}
            {activeView === 'settings' && <SettingsPanel />}
            {activeView === 'audit' && <BranchStaffManager />}
          </div>
        </main>

      </div>

      <AIAssistantOverlay />

    </div>
  );
}
