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
    <div className="flex flex-col gap-6 h-[calc(100vh-130px)] overflow-y-auto pr-2">
      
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
          <section className="bg-white border border-slate-150 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-teal-850 text-[10px] font-bold uppercase tracking-wider">Rewards Tier Level</span>
                  <h4 className="font-extrabold text-slate-800 font-display text-base leading-tight">Your OviCare Rewards Meter</h4>
                </div>
                <Gift className="text-teal-850" size={20} />
              </div>

              {/* Progress bar to reward */}
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex flex-col gap-2.5">
                <div className="flex justify-between text-xs font-bold font-mono">
                  <span>{activePatient.loyalty_points} / 500 PTS</span>
                  <span className="text-teal-850">Earned</span>
                </div>
                
                <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-teal-800 h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min((activePatient.loyalty_points / 500) * 100, 100)}%` }}
                  />
                </div>

                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                  Earned {activePatient.loyalty_points} diagnostic points. Accumulate 500 points to unlock an automated <strong>$10 discount copay voucher</strong> on your next chronic checkup.
                </p>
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
          
          <section className="bg-white border border-slate-150 p-6 rounded-2xl shadow-sm flex-1 flex flex-col">
            <h4 className="font-extrabold text-slate-800 text-xs font-display uppercase tracking-wider mb-4 flex items-center gap-2">
              <Compass size={16} className="text-teal-850" />
              <span>Diagnostic Clinical Advice</span>
            </h4>

            <div className="flex bg-teal-500/5 border border-teal-150 p-4 rounded-xl mb-5 gap-3">
              <Sparkles className="text-teal-800 flex-shrink-0" size={18} />
              <div className="text-xs text-teal-950 font-medium">
                Clinical advices and healthy recommendations analyzed dynamic-first based on patient historical electronic profiles.
              </div>
            </div>

            <div className="flex-1 flex flex-col gap-4 overflow-y-auto">
              {generateWellnessInsights(activePatient.chronic_conditions).map((rec, idx) => (
                <article key={idx} className="border border-slate-150 p-4 rounded-xl bg-slate-50/20 shadow-sm">
                  <h5 className="font-extrabold text-slate-800 text-xs flex items-center gap-1.5 mb-1.5">
                    <ShieldCheck className="text-emerald-700" size={14} />
                    <span>{rec.title}</span>
                  </h5>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-sans">{rec.desc}</p>
                </article>
              ))}
            </div>
          </section>

        </div>

      </div>

    </div>
  );
}
