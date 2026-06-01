import React from 'react';
import { Activity, Shield, Users, Layers, Award, Terminal, TrendingUp, ChevronRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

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
      <header className="max-w-7xl mx-auto px-6 pt-24 pb-32 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-50 border border-teal-100 text-teal-800 text-xs font-black uppercase tracking-[0.2em] mb-8 shadow-sm"
        >
          <Sparkles size={14} className="text-teal-600 fill-teal-600" /> Next-Gen Healthcare Ecosystem
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-8xl font-black tracking-tighter text-slate-900 max-w-5xl mx-auto leading-[0.9] mb-8 font-display"
        >
          Pharmacy OS for <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-br from-teal-900 via-teal-600 to-emerald-500">
            Modern Clinics.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed font-medium"
        >
          OviCare bridges the gap between pharmaceutical logistics and clinical excellence with AI-driven dispensing, multi-node sync, and offline resilience.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-24"
        >
          <button
            onClick={() => onStart('manager')}
            className="w-full sm:w-auto px-10 py-5 bg-teal-900 hover:bg-teal-950 text-white font-black rounded-2xl shadow-2xl shadow-teal-900/30 hover:shadow-teal-900/40 transition-all hover:-translate-y-1 max-w-xs text-sm uppercase tracking-widest flex items-center gap-2 group cursor-pointer"
          >
            Launch System Demo
            <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            onClick={() => onStart('customer')}
            className="w-full sm:w-auto px-10 py-5 bg-white border-2 border-slate-100 text-slate-900 hover:border-teal-500 font-black rounded-2xl shadow-sm hover:shadow-xl transition-all hover:-translate-y-1 max-w-xs text-sm uppercase tracking-widest cursor-pointer"
          >
            Patient Portal
          </button>
        </motion.div>

        {/* Dynamic Static Counter Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {[
            { metric: '500+', label: 'Clinical Nodes', icon: <Activity size={20} /> },
            { metric: '2M+', label: 'RX Dispensed', icon: <TrendingUp size={20} /> },
            { metric: '100%', label: 'Offline Uptime', icon: <Shield size={20} /> },
            { metric: '4.9★', label: 'Trust Rating', icon: <Award size={20} /> }
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 + (i * 0.1) }}
              className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all group"
            >
              <div className="text-teal-600 mb-4 flex justify-center group-hover:scale-110 transition-transform">{stat.icon}</div>
              <div className="text-4xl font-black text-slate-900 font-display mb-1 tracking-tighter">{stat.metric}</div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{stat.label}</div>
            </motion.div>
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <Activity size={22} />,
                color: "bg-violet-50 text-violet-600",
                title: "1. Core Pharmacy Operations",
                items: ["E-Prescribing (e-Rx)", "Barcoded Verification", "Drug Interaction Engine", "Dosage Safety Calculator", "Automated Labeling", "Compound Mixer"]
              },
              {
                icon: <Layers size={22} />,
                color: "bg-orange-50 text-orange-600",
                title: "2. Inventory & Supply Chain",
                items: ["Real-Time Stock Audit", "Smart Auto-Reordering", "Expiry Date Sentinel", "Batch & Lot Tracking", "Multi-Warehouse Sync", "Supplier Hub"]
              },
              {
                icon: <Users size={22} />,
                color: "bg-pink-50 text-pink-600",
                title: "3. Patient Care & CRM",
                items: ["Unified Profiles", "Refill Reminders", "Patient Portal", "Medication Sync", "Loyalty & Rewards", "Health Promotions"]
              },
              {
                icon: <Terminal size={22} />,
                color: "bg-emerald-50 text-emerald-700",
                title: "4. POS & Financials",
                items: ["Flexible Billing", "Insurance Adjudication", "A/R Ledger", "Cash Drawer Tracking", "Tax & Discount Engine", "Split Payments"]
              },
              {
                icon: <Shield size={22} />,
                color: "bg-blue-50 text-blue-600",
                title: "5. Compliance & Security",
                items: ["Controlled Substances", "Immutable Audit Logs", "Role-Based Access", "Data Encryption", "Automated Backups", "Federal Reporting"]
              },
              {
                icon: <TrendingUp size={22} />,
                color: "bg-teal-50 text-teal-800",
                title: "6. Intelligence & Reporting",
                items: ["Financial Dashboards", "Sales Forecasting", "Staff Metrics", "Profit Margin Analysis", "Inventory Turnover", "Tax Reports"]
              }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all flex flex-col group"
              >
                <div className={`w-14 h-14 rounded-2xl ${feature.color} flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 transition-transform`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-black text-slate-900 mb-6 font-display">{feature.title}</h3>
                <ul className="text-slate-500 text-[13px] leading-relaxed space-y-3 font-medium">
                  {feature.items.map((item, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-200"></div>
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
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
