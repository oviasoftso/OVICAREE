import React from 'react';
import { Activity, Shield, Users, Layers, Award, Terminal, TrendingUp, ChevronRight } from 'lucide-react';

interface MarketingPageProps {
  onStart: (role?: string) => void;
}

export function MarketingPage({ onStart }: MarketingPageProps) {
  return (
    <div className="bg-[#FAFDFD] min-h-screen relative overflow-hidden font-sans selection:bg-teal-100 selection:text-teal-900">
      {/* Header Bar */}
      <nav className="border-b border-slate-100 bg-white/70 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-800 flex items-center justify-center shadow-lg shadow-teal-900/10 text-emerald-400 font-bold text-xl">
            🌿
          </div>
          <div>
            <span className="font-extrabold text-slate-800 text-lg tracking-tight font-display">OviCare</span>
            <div className="text-[9px] text-teal-700 tracking-wider uppercase font-semibold">by Ovia Software</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onStart('cashier')}
            className="text-xs font-semibold text-slate-600 hover:text-teal-800 transition px-3 py-2 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Staff Login
          </button>
          <button
            onClick={() => onStart('customer')}
            className="text-xs font-bold bg-teal-800 text-white shadow-md shadow-teal-900/10 hover:bg-teal-700 hover:shadow-lg transition px-4 py-2 rounded-lg cursor-pointer flex items-center gap-1"
          >
            Customer Portal <ChevronRight size={14} />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="max-w-7xl mx-auto px-6 pt-16 pb-20 text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-100/50 text-teal-800 text-xs font-semibold uppercase tracking-wider mb-6 animate-pulse">
          <Award size={14} className="text-teal-600" /> Premium Healthcare Management Suite
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-800 max-w-4xl mx-auto leading-[1.1] mb-6 font-display">
          Intelligent Pharmacy.<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-800 to-teal-500">
            Healthier Communities.
          </span>
        </h1>
        <p className="text-slate-500 text-base md:text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
          OviCare transforms pharmaceutical operations with point-of-sale efficiency, multi-branch stock reconciliation, predictive expiry dates, and fully functional offline capability.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <button
            onClick={() => onStart('manager')}
            className="w-full sm:w-auto px-8 py-4 bg-teal-800 hover:bg-teal-700 text-white font-bold rounded-xl shadow-xl shadow-teal-900/10 hover:shadow-2xl transition-all hover:-translate-y-0.5 max-w-xs text-sm"
          >
            Launch System Demo
          </button>
          <button
            onClick={() => onStart('customer')}
            className="w-full sm:w-auto px-8 py-4 bg-white border border-slate-200 text-slate-700 hover:text-teal-800 font-bold rounded-xl shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 max-w-xs text-sm"
          >
            Access Customer Portal
          </button>
        </div>

        {/* Dynamic Static Counter Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {[
            { metric: '500+', label: 'Active Pharmacies' },
            { metric: '2M+', label: 'Prescriptions Dispensed' },
            { metric: '100%', label: 'Offline Resiliency' },
            { metric: '4.9★', label: 'Average Trust Rating' }
          ].map((stat, i) => (
            <div key={i} className="bg-white/80 border border-slate-100 p-6 rounded-2xl shadow-sm backdrop-blur-sm">
              <div className="text-3xl font-extrabold text-teal-800 font-display mb-1">{stat.metric}</div>
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>
      </header>

      {/* Feature Bento Grid */}
      <section className="bg-slate-50/60 border-y border-slate-100 py-20 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-slate-800 font-display mb-4">Core Operational Modules</h2>
            <p className="text-slate-500 text-sm">Every element designed on clean, high-contrast visual foundations to support quick workflows under busy clinical conditions.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* 1. Core Pharmacy */}
            <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mb-6">
                  <Activity size={22} />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 font-display">1. Core Pharmacy Operations & Dispensing</h3>
                <ul className="text-slate-500 text-[13px] leading-relaxed space-y-2">
                  <li><strong className="text-slate-700">E-Prescribing (e-Rx):</strong> Receives electronic scripts securely from doctors.</li>
                  <li><strong className="text-slate-700">Barcoded Verification:</strong> Scans physical bottles to prevent dispensing errors.</li>
                  <li><strong className="text-slate-700">Drug Interaction Engine:</strong> Flags dangerous drug-to-drug and drug-to-allergy conflicts.</li>
                  <li><strong className="text-slate-700">Dosage Safety Calculator:</strong> Cross-checks safe limits based on patient vitals.</li>
                  <li><strong className="text-slate-700">Automated Labeling:</strong> Prints custom usage instructions and warning labels.</li>
                  <li><strong className="text-slate-700">Compound Medication Mixer:</strong> Calculates precise ingredient ratios for custom recipes.</li>
                </ul>
              </div>
            </div>

            {/* 2. Inventory */}
            <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-6">
                  <Layers size={22} />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 font-display">2. Advanced Inventory & Supply Chain</h3>
                <ul className="text-slate-500 text-[13px] leading-relaxed space-y-2">
                  <li><strong className="text-slate-700">Real-Time Stock Audit:</strong> Logs inventory movement instantly across all shelves.</li>
                  <li><strong className="text-slate-700">Smart Auto-Reordering:</strong> Places vendor orders automatically using predictive demand patterns.</li>
                  <li><strong className="text-slate-700">Expiry Date Sentinel:</strong> Triggers early alerts to liquidate expiring stock.</li>
                  <li><strong className="text-slate-700">Batch & Lot Tracking:</strong> Isolates specific batches instantly for manufacturing recalls.</li>
                  <li><strong className="text-slate-700">Multi-Warehouse Sync:</strong> Manages inventory sharing between multiple branch locations.</li>
                  <li><strong className="text-slate-700">Supplier Hub:</strong> Tracks vendor delivery speeds, pricing, and fill rates.</li>
                </ul>
              </div>
            </div>

            {/* 3. CRM */}
            <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center mb-6">
                  <Users size={22} />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 font-display">3. Patient Care & CRM</h3>
                <ul className="text-slate-500 text-[13px] leading-relaxed space-y-2">
                  <li><strong className="text-slate-700">Unified Profiles:</strong> Centralizes medical history, allergies, and insurance files.</li>
                  <li><strong className="text-slate-700">Refill Reminders:</strong> Sends SMS or email alerts before medication runs out.</li>
                  <li><strong className="text-slate-700">Patient Portal:</strong> Allows customers to request refills via web or app.</li>
                  <li><strong className="text-slate-700">Medication Sync:</strong> Aligns multiple chronic prescriptions to one monthly pickup date.</li>
                  <li><strong className="text-slate-700">Loyalty & Rewards:</strong> Manages points, tier rewards, and targeted health promotions.</li>
                </ul>
              </div>
            </div>

            {/* 4. POS */}
            <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-6">
                  <Terminal size={22} />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 font-display">4. Point of Sale (POS) & Financial Management</h3>
                <ul className="text-slate-500 text-[13px] leading-relaxed space-y-2">
                  <li><strong className="text-slate-700">Flexible Billing:</strong> Processes cash, cards, mobile wallets, and split-payments.</li>
                  <li><strong className="text-slate-700">Insurance Adjudication:</strong> Submits claims instantly to calculate exact customer co-pays.</li>
                  <li><strong className="text-slate-700">A/R Ledger:</strong> Tracks corporate client tabs and outstanding facility invoices.</li>
                  <li><strong className="text-slate-700">Cash Drawer Tracking:</strong> Logs cash drops, shifts, and discrepancies per employee.</li>
                  <li><strong className="text-slate-700">Tax & Discount Engine:</strong> Applies local sales taxes and promotional discounts automatically.</li>
                </ul>
              </div>
            </div>

            {/* 5. Security */}
            <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6">
                  <Shield size={22} />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 font-display">5. Regulatory Compliance & Enterprise Security</h3>
                <ul className="text-slate-500 text-[13px] leading-relaxed space-y-2">
                  <li><strong className="text-slate-700">Controlled Substances:</strong> Logs narcotics strictly to satisfy federal reporting.</li>
                  <li><strong className="text-slate-700">Immutable Audit Logs:</strong> Tracks every system click, edit, and deletion.</li>
                  <li><strong className="text-slate-700">Role-Based Access:</strong> Restricts data access strictly by staff job title.</li>
                  <li><strong className="text-slate-700">Data Encryption:</strong> Protects patient records at rest and during transmission.</li>
                  <li><strong className="text-slate-700">Automated Backups:</strong> Saves system data to secure cloud servers hourly.</li>
                </ul>
              </div>
            </div>

            {/* 6. Reporting */}
            <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center mb-6">
                  <TrendingUp size={22} />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 font-display">6. Business Intelligence & Reporting</h3>
                <ul className="text-slate-500 text-[13px] leading-relaxed space-y-2">
                  <li><strong className="text-slate-700">Financial Dashboards:</strong> Generates instant profit margin, revenue, and tax reports.</li>
                  <li><strong className="text-slate-700">Sales Forecasting:</strong> Predicts future inventory needs based on historical trends.</li>
                  <li><strong className="text-slate-700">Staff Metrics:</strong> Tracks prescription processing speeds and error rates per chemist.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Statement Footer */}
      <footer className="border-t border-slate-100 bg-white py-12 text-center text-slate-400 text-xs font-sans relative z-10">
        <div className="max-w-2xl mx-auto px-6">
          <p className="font-semibold text-slate-700 mb-2">OviCare Health Haven Pharmacy Management System</p>
          <p className="mb-6 leading-relaxed max-w-sm mx-auto">
            OviCare is a product of Ovia Software Solutions — building intelligent, highly-polished offline-first software for clinics and pharmacies.
          </p>
          <div className="text-[10px] text-teal-800 uppercase tracking-widest font-extrabold mb-1">OVIA SOFTWARE SOLUTIONS</div>
          <p>© 2026 OviCare v1.0. All rights preserved.</p>
        </div>
      </footer>
    </div>
  );
}
