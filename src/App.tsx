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
  Award
} from 'lucide-react';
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
    pos: 'Point of Sale (POS) Cashier Terminal',
    prescriptions: 'Pharmacist Dispensing & Prescription slips Queue',
    inventory: 'Active Inventory, Batch tracking & Supplier orders',
    patients: 'Patient Electronic Health Records Registry',
    financials: 'Corporate Revenue Margin Accounts center',
    branches: 'HQ Multi-Branch Real-Time Performance Cockpit',
    staff: 'Executive Staff Directory',
    loyalty: 'Patient Health & Loyalty Rewards portal',
    reports: 'Analytics & Performance Reports Centre',
    settings: 'Global parameters & Diagnostics control',
    audit: 'Administrative Activity Audit logs'
  };

  const headerTitle = viewTitles[activeView] || 'OviCare Smart Medical Workspace';

  return (
    <div className="flex bg-[#FAFDFD] min-h-screen relative overflow-hidden font-sans select-none">
      
      {/* Decorative styling shapes */}
      <div className="absolute top-[-20%] left-[-15%] w-[40vw] h-[40vw] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-teal-500/5 blur-[150px] pointer-events-none" />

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
      <div className="flex-1 flex flex-col min-w-0 min-h-screen relative z-10">
        
        <Header onViewChange={setActiveView} title={headerTitle} />

        {/* Dynamic Inner Body Scroll Controller Canvas */}
        <main className="flex-1 p-6 overflow-hidden">
          
          {/* VIEW: EXECUTIVE INTRO DASHBOARD */}
          {activeView === 'dashboard' && (
            <div className="flex flex-col gap-6 h-[calc(100vh-130px)] overflow-y-auto pr-2">
              
              {/* Top Banner Alert Segment */}
              <div className="bg-gradient-to-r from-teal-900 via-teal-850 to-teal-800 p-6 rounded-2xl shadow-xl border border-teal-900/10 text-white flex flex-col md:flex-row justify-between items-center gap-4 animate-fade-in relative overflow-hidden select-none">
                <div className="absolute right-0 bottom-0 w-[20vw] h-[20vw] bg-emerald-500/10 rounded-full blur-[40px] pointer-events-none" />
                <div className="relative z-10">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 bg-teal-950/40 px-3 py-1.5 rounded-lg border border-teal-850/50">
                    Active Session: Health Haven Zimbabwe
                  </span>
                  <h3 className="text-xl font-bold font-display tracking-tight leading-none mt-3">
                    Welcome to OviCare, <strong className="text-emerald-300 font-extrabold">{currentProfile?.full_name}</strong>
                  </h3>
                  <p className="text-xs text-teal-150 mt-1.5 leading-relaxed max-w-xl">
                    You are connected to our multi-branch offline-first core network. All sales, inventory checks, and prescription verifications are cached locally in real-time.
                  </p>
                </div>

                <div className="flex gap-2 relative z-10 flex-wrap justify-end">
                  <button
                    onClick={() => setActiveView('pos')}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition shadow-lg shadow-emerald-900/15 flex items-center gap-1 cursor-pointer leading-none"
                  >
                    Launch POS Terminal &rarr;
                  </button>
                </div>
              </div>

              {/* Bento Grid Stats Card segment */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 select-none text-xs font-sans">
                
                <article className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm hover:shadow transition">
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Today's Total Sales</span>
                  <div className="text-2xl font-black text-slate-800 font-mono mt-1">
                    ${sales.reduce((sum, s) => sum + s.total_amount, 0).toFixed(2)}
                  </div>
                  <p className="text-[10px] text-teal-700 font-semibold mt-2">Cached on local storage</p>
                </article>

                <article className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm hover:shadow transition">
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Total Active Prescriptions</span>
                  <div className="text-2xl font-black text-slate-800 font-mono mt-1">
                    {prescriptions.filter(p => p.branch_id === currentBranch?.id).length} Slips
                  </div>
                  <p className="text-[10px] text-amber-700 font-semibold mt-2">Pending check verification</p>
                </article>

                <article className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm hover:shadow transition">
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Low-Stock Alert items</span>
                  <div className="text-2xl font-black text-rose-700 font-mono mt-1">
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
                  <p className="text-[10px] text-rose-600 font-semibold mt-2">Requires logistics purchase orders</p>
                </article>

                <article className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm hover:shadow transition">
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Drug Catalogue register</span>
                  <div className="text-2xl font-black text-teal-850 font-mono mt-1">
                    {products.length} Classifications
                  </div>
                  <p className="text-[10px] text-teal-800 font-semibold mt-2">Active OTC & prescription drugs</p>
                </article>

              </div>

              {/* Grid 2 Column Shortcuts and information */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none leading-normal text-xs text-slate-600">
                
                {/* Left side checklist shortcuts (7 columns) */}
                <section className="col-span-1 lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                  <div>
                    <h4 className="font-extrabold text-slate-800 text-xs font-display uppercase tracking-wider mb-4">
                      Critical Diagnostic Quick Actions
                    </h4>
                    
                    <div className="flex flex-col gap-3">
                      {[
                        { title: 'Open Point-of-Sale Checkout', desc: 'Acquire cash/card, calculate tax code, print thermal receipt.', view: 'pos' },
                        { title: 'Prescription Slips Dispensing Slips', desc: 'Scan clinical penicillin check allergies interactions diagnostics.', view: 'prescriptions' },
                        { title: 'Active Expiry Dates Calendar', desc: 'Determine batch critical alert chemical dates within 90 days.', view: 'inventory' },
                        { title: 'Synchronize Settings & diagnostics', desc: 'Download local database backups offline configuration codes.', view: 'settings' }
                      ].map((action, idx) => (
                        <div
                          key={idx}
                          onClick={() => setActiveView(action.view)}
                          className="p-3 border border-slate-100 rounded-xl hover:bg-teal-50/10 cursor-pointer shadow-sm hover:border-teal-700 flex justify-between items-center transition"
                        >
                          <div>
                            <h5 className="font-extrabold text-slate-850 text-xs">{action.title}</h5>
                            <p className="text-[10px] text-slate-450 mt-0.5">{action.desc}</p>
                          </div>
                          <ArrowRight size={14} className="text-slate-400" />
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Right side educational summary references (5 columns) */}
                <section className="col-span-1 lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                  <div className="flex flex-col gap-4">
                    <h4 className="font-extrabold text-slate-800 text-xs font-display uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles size={14} className="text-teal-850" />
                      <span>Role access policies handbook</span>
                    </h4>

                    <p className="text-[11px] text-slate-450 leading-relaxed font-sans">
                      OviCare runs built-in role containment boundaries protecting critical medications database records depending on login attributes.
                    </p>

                    <div className="border border-teal-50 bg-teal-500/5 rounded-xl p-3 flex flex-col gap-2 shadow-inner text-teal-900 font-medium">
                      <div>● <strong>Administrators / Directors</strong>: Complete ledger charts financial stats, custom tax config, staff reassignments.</div>
                      <div>● <strong>Pharmacist Dispenser</strong>: Validate allergy collisions drug interactions on active prescription doctor slips.</div>
                      <div>● <strong>Cashier Operators</strong>: Point of sale check out queue registers only lock controlled items checks.</div>
                    </div>
                  </div>
                </section>

              </div>

            </div>
          )}

          {activeView === 'pos' && <PosTerminal />}
          {activeView === 'prescriptions' && <PrescriptionQueue />}
          {activeView === 'inventory' && <InventoryManager />}
          {activeView === 'patients' && <PatientRecords />}
          {activeView === 'financials' && <FinancialDashboard />}
          {activeView === 'reports' && <FinancialDashboard />}
          {activeView === 'branches' && <BranchMonitoring />}
          {activeView === 'staff' && <BranchStaffManager />}
          {activeView === 'loyalty' && <CustomerDashboard />}
          {activeView === 'customer-dashboard' && <CustomerDashboard />}
          {activeView === 'settings' && <SettingsPanel />}
          {activeView === 'audit' && <BranchStaffManager />}

        </main>

      </div>

      <AIAssistantOverlay />

    </div>
  );
}
