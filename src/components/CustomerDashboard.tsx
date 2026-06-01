import React, { useState } from 'react';
import {
  Heart,
  Gift,
  Plus,
  Compass,
  FileCheck,
  Calendar,
  Sparkles,
  Info,
  Check,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Patient, Prescription, PrescriptionItem } from '../types';

export function CustomerDashboard() {
  const {
    patients,
    prescriptions,
    prescriptionItems,
    products,
    addNotification
  } = useApp();

  // Active customer toggle (Simulate patient login)
  const [activePatientId, setActivePatientId] = useState('pat-tariro');

  const [refillStatus, setRefillStatus] = useState<Record<string, 'Idle' | 'Refilling' | 'Ready'>>({});

  const activePatient = patients.find(p => p.id === activePatientId) || patients[0];
  if (!activePatient) return null;

  // Search corresponding prescriptions
  const patientPrescriptions = prescriptions.filter(r => r.patient_id === activePatient.id);

  // Dynamic wellness prompts based on patient chronic conditions
  const generateWellnessInsights = (conditions: string[]) => {
    const list: { title: string; desc: string }[] = [];
    if (conditions.includes('Hypertension')) {
      list.push({
        title: 'Sodium & Salt Intake Reduction',
        desc: 'Reduce generic table salt intake. Target daily sodium consumption below 1500mg, taking Amlodipine regularly.'
      });
      list.push({
        title: 'Home Blood Pressure Audits',
        desc: 'Measure BP resting mornings and evenings. Record values in your clinical logs before your next checkup.'
      });
    }
    if (conditions.includes('Diabetes mellitus')) {
      list.push({
        title: 'Metformin Post-Meal scheduling',
        desc: 'Always consume Metformin immediately after rich fiber meals to avoid stomach sensitivity spikes.'
      });
      list.push({
        title: 'Foot Micro-Circulation Scanning',
        desc: 'Routinely audit extremities for minor lesions or abrasions, especially if neuropathy manifests.'
      });
    }
    if (conditions.length === 0) {
      list.push({
        title: 'Empathetic Preventative Checkup',
        desc: 'Routinely schedule annual diagnostic lipid panels and cardiovascular checkups to capture long-term wellness metrics.'
      });
    }
    return list;
  };

  const executeRefillRequest = (rxId: string) => {
    setRefillStatus(prev => ({ ...prev, [rxId]: 'Refilling' }));
    
    setTimeout(() => {
      setRefillStatus(prev => ({ ...prev, [rxId]: 'Ready' }));
      addNotification(
        'Refill Request Logged',
        `Prescription refilling queue initialized for ${activePatient.full_name}. Prepared in verification queue.`,
        'info'
      );
    }, 1500);
  };

  return (
    <div className="flex flex-col gap-6 h-full pb-20 md:pb-0 overflow-y-auto pr-2">
      
      {/* Patient Simulator selector banner (offline interactive) */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between select-none">
        <div className="flex items-center gap-3">
          <span className="text-2xl">👤</span>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Patient Portal Simulator</span>
            <h4 className="font-extrabold text-slate-800 text-xs">Reviewing customer-facing refill requests and rewards</h4>
          </div>
        </div>

        <select
          value={activePatientId}
          onChange={e => {
            setActivePatientId(e.target.value);
            setRefillStatus({}); // Reset refills states
          }}
          className="px-3.5 py-1.5 bg-white border border-slate-250 select shadow-sm text-xs rounded-xl outline-none cursor-pointer font-bold select-none text-slate-700"
        >
          {patients.map(p => (
            <option key={p.id} value={p.id}>{p.full_name} ({p.patient_code})</option>
          ))}
        </select>
      </div>

      {/* Grid of Loyalty rewards and Wellness indicators */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none leading-normal">
        
        {/* Left: reward bars and prescriptions queue (7 cols) */}
        <div className="col-span-1 lg:col-span-7 flex flex-col gap-6">
          
          {/* Section A: Points trackers */}
          <section className="bg-white border border-slate-150 p-8 rounded-[2.5rem] shadow-sm flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-teal-50 rounded-bl-[5rem] -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="text-teal-600 text-[10px] font-black uppercase tracking-[0.2em] mb-1 block">Loyalty Program</span>
                  <h4 className="font-black text-slate-900 font-display text-2xl tracking-tight leading-tight">Rewards Meter</h4>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-teal-900 text-white flex items-center justify-center shadow-lg shadow-teal-900/20">
                  <Gift size={24} strokeWidth={2.5} />
                </div>
              </div>

              {/* Progress visual */}
              <div className="bg-slate-50 border border-slate-100 p-6 rounded-3xl flex flex-col gap-4">
                <div className="flex justify-between items-end">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Balance</span>
                    <span className="text-4xl font-black text-teal-900 font-mono tracking-tighter">{activePatient.loyalty_points} <span className="text-sm text-teal-600">PTS</span></span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Next Goal</span>
                    <span className="text-sm font-black text-slate-900 block">500 PTS</span>
                  </div>
                </div>
                
                <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden shadow-inner">
                  <div
                    className="bg-gradient-to-r from-teal-600 to-emerald-400 h-full rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${Math.min((activePatient.loyalty_points / 500) * 100, 100)}%` }}
                  />
                </div>

                <div className="flex items-center gap-3 p-3 bg-white border border-slate-100 rounded-2xl shadow-sm">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                    <Sparkles size={16} />
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                    You're only <strong className="text-teal-900 font-black">{Math.max(0, 500 - activePatient.loyalty_points)} points</strong> away from a <strong>$10 clinic credit</strong>. Keep maintaining your wellness goals!
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section B: Refills pipeline lists */}
          <section className="bg-white border border-slate-150 p-6 rounded-2xl shadow-sm flex flex-col">
            <h4 className="font-extrabold text-slate-850 text-xs font-display uppercase tracking-wider mb-4 flex items-center gap-2">
              <FileCheck size={16} className="text-teal-850" />
              <span>Available Refills queue</span>
            </h4>

            <div className="flex flex-col gap-3">
              {patientPrescriptions.length === 0 ? (
                <div className="text-center p-6 text-slate-400 text-xs">No active prescriptions available for refill requests.</div>
              ) : (
                patientPrescriptions.map(rx => {
                  const items = prescriptionItems.filter(it => it.prescription_id === rx.id);
                  const isRefilling = refillStatus[rx.id] === 'Refilling';
                  const isReady = refillStatus[rx.id] === 'Ready';

                  return (
                    <article key={rx.id} className="border border-slate-150 p-4 rounded-xl shadow-sm flex items-center justify-between">
                      <div className="flex-1 text-xs">
                        <span className="font-mono text-[10px] text-slate-400">{rx.prescription_number}</span>
                        <div className="font-extrabold text-slate-800 mt-0.5">Doctor: {rx.prescriber_name}</div>
                        
                        <div className="border border-slate-50 rounded bg-slate-50/50 p-1.5 mt-2 flex flex-col gap-1 text-[10px] text-slate-500">
                          {items.map(it => {
                            const pName = products.find(p => p.id === it.product_id)?.name || 'Medication';
                            return (
                              <div key={it.id}>🏷️ {pName} &middot; {it.dosage} &middot; {it.frequency}</div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Request triggers */}
                      <div className="ml-4 flex-shrink-0 select-none">
                        {isReady ? (
                          <span className="px-3 py-1.5 bg-emerald-50 text-emerald-800 font-bold border border-emerald-100 rounded-xl flex items-center gap-1">
                            Refill Ready
                          </span>
                        ) : isRefilling ? (
                          <div className="px-3 py-1.5 bg-slate-50 text-slate-400 border border-slate-200 rounded-xl flex items-center gap-1.5 font-bold animate-pulse">
                            Submitting...
                          </div>
                        ) : (
                          <button
                            onClick={() => executeRefillRequest(rx.id)}
                            className="px-3.5 py-1.5 bg-teal-850 hover:bg-teal-750 text-white font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5"
                          >
                            <span>Request Refill</span>
                            <ArrowRight size={12} className="text-teal-300" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>

        </div>

        {/* Right: Dynamic Medical wellness advice (5 cols) */}
        <div className="col-span-1 lg:col-span-5 flex flex-col gap-6">
          
          <section className="bg-white border border-slate-150 p-8 rounded-[2.5rem] shadow-sm flex-1 flex flex-col relative overflow-hidden">
            <h4 className="font-black text-slate-900 text-xs font-display uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
              <Compass size={16} className="text-teal-600" />
              <span>Diagnostic Wellness Feed</span>
            </h4>

            <div className="p-5 bg-teal-900 text-white rounded-3xl mb-8 relative overflow-hidden shadow-lg shadow-teal-900/20">
              <Sparkles className="absolute top-2 right-2 text-teal-400 opacity-30" size={48} />
              <div className="relative z-10">
                <p className="text-xs font-bold leading-relaxed">
                  Your personalized health insights, curated from your clinical electronic profile.
                </p>
              </div>
            </div>

            <div className="flex-1 flex flex-col gap-4 overflow-y-auto scrollbar-none pr-1">
              {generateWellnessInsights(activePatient.chronic_conditions).map((rec, idx) => (
                <article key={idx} className="p-5 rounded-3xl bg-slate-50 border border-slate-100 hover:border-teal-500 transition-all hover:bg-white hover:shadow-md group">
                  <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center mb-3 shadow-sm border border-slate-100 group-hover:bg-teal-50 group-hover:border-teal-100 transition-colors">
                    <ShieldCheck className="text-teal-600" size={16} />
                  </div>
                  <h5 className="font-black text-slate-900 text-sm mb-2 leading-tight">
                    {rec.title}
                  </h5>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                    {rec.desc}
                  </p>
                </article>
              ))}
            </div>
          </section>

        </div>

      </div>

    </div>
  );
}
