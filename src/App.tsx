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

                {/* Grid 2 Column Shortcuts and information */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none mt-2">
                  
                  {/* Left side checklist shortcuts (7 columns) */}
                  <section className="col-span-1 lg:col-span-7 bg-white border border-slate-100 rounded-[1.5rem] p-8 shadow-sm">
                    <h4 className="font-semibold text-slate-900 text-sm font-display mb-6">
                      Quick Actions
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
                          className="p-4 rounded-xl hover:bg-slate-50 cursor-pointer flex justify-between items-center transition group border border-transparent hover:border-slate-100"
                        >
                          <div>
                            <h5 className="font-semibold text-slate-900 text-[13px]">{action.title}</h5>
                            <p className="text-[11px] text-slate-500 mt-1 font-medium">{action.desc}</p>
                          </div>
                          <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white border border-transparent group-hover:border-slate-200 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0">
                            <ArrowRight size={14} className="text-slate-900" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Right side educational summary references (5 columns) */}
                  <section className="col-span-1 lg:col-span-5 bg-white border border-slate-100 rounded-[1.5rem] p-8 shadow-sm flex flex-col">
                    <div className="flex flex-col gap-5 h-full justify-between">
                      <div>
                        <h4 className="font-semibold text-slate-900 text-sm font-display flex items-center gap-2 mb-4">
                          <Sparkles size={16} className="text-slate-400" />
                          Role Policies handbook
                        </h4>
                        <p className="text-[13px] text-slate-500 leading-relaxed font-medium">
                          OviCare runs built-in role containment boundaries protecting critical medications database records depending on login attributes.
                        </p>
                      </div>

                      <div className="bg-slate-50 rounded-2xl p-5 flex flex-col gap-4">
                        <div className="text-[12px] text-slate-700 font-medium leading-relaxed">
                          <span className="font-semibold text-slate-900 block mb-1">Administrators / Directors</span>
                          Complete ledger charts financial stats, custom tax config, staff reassignments.
                        </div>
                        <div className="text-[12px] text-slate-700 font-medium leading-relaxed">
                          <span className="font-semibold text-slate-900 block mb-1">Pharmacist Dispenser</span>
                          Validate allergy collisions drug interactions on active prescription doctor slips.
                        </div>
                        <div className="text-[12px] text-slate-700 font-medium leading-relaxed">
                          <span className="font-semibold text-slate-900 block mb-1">Cashier Operators</span>
                          Point of sale check out queue registers only lock controlled items checks.
                        </div>
                      </div>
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
