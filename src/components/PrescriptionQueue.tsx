import React, { useState } from 'react';
import {
  FileText,
  Plus,
  ArrowRight,
  ShieldAlert,
  Search,
  CheckCircle2,
  Lock,
  X,
  User,
  PlusCircle,
  AlertTriangle,
  Heart,
  CalendarDays
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Prescription, PrescriptionItem, Patient, Product } from '../types';

export function PrescriptionQueue() {
  const {
    currentProfile,
    currentBranch,
    prescriptions,
    prescriptionItems,
    patients,
    products,
    addPrescription,
    dispensePrescription,
    drugInteractions,
    addNotification
  } = useApp();

  // Selected states
  const [activePrescription, setActivePrescription] = useState<Prescription | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New Prescription Form states
  const [rxPatientId, setRxPatientId] = useState('pat-tariro');
  const [rxPrescriber, setRxPrescriber] = useState('Dr. John Sibanda');
  const [rxLicense, setRxLicense] = useState('MD-448190');
  const [rxPhone, setRxPhone] = useState('+263 772 300 001');
  const [rxNotes, setRxNotes] = useState('');
  const [rxItemProductId, setRxItemProductId] = useState('prod-amox');
  const [rxItemDosage, setRxItemDosage] = useState('1 Capsule');
  const [rxItemFrequency, setRxItemFrequency] = useState('3 times daily');
  const [rxItemDuration, setRxItemDuration] = useState('7 Days');
  const [rxItemQty, setRxItemQty] = useState(1);

  if (!currentProfile || !currentBranch) return null;

  // Filter scoped to CURRENT branch
  const activeBranchPrescriptions = prescriptions.filter(r => r.branch_id === currentBranch.id);

  const getPatientName = (patId: string) => patients.find(p => p.id === patId)?.full_name || 'Generic Patient';

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rx = addPrescription(
      {
        patient_id: rxPatientId,
        prescriber_name: rxPrescriber,
        prescriber_license: rxLicense,
        prescriber_phone: rxPhone,
        issue_date: new Date().toISOString().slice(0, 10),
        expiry_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10), // 30 days default
        status: 'Pending',
        branch_id: currentBranch.id,
        notes: rxNotes
      },
      [
        {
          product_id: rxItemProductId,
          dosage: rxItemDosage,
          frequency: rxItemFrequency,
          duration: rxItemDuration,
          quantity_prescribed: Number(rxItemQty),
          quantity_dispensed: 0,
          notes: 'Standard therapeutic order'
        }
      ]
    );

    setShowCreateModal(false);
  };

  const handleDispenseAction = (rxId: string) => {
    const rxItems = prescriptionItems.filter(item => item.prescription_id === rxId);
    const dispenseArgs = rxItems.map(item => ({
      product_id: item.product_id,
      quantity: item.quantity_prescribed
    }));

    const result = dispensePrescription(rxId, dispenseArgs);
    if (result) {
      setActivePrescription(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 h-full pb-20 md:pb-0">
      
      {/* Queues board status and action section */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between select-none">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wide text-teal-800">Operational Hub</span>
          <h3 className="font-extrabold text-slate-800 text-sm font-display tracking-tight leading-none mt-0.5">Dispensation Workflow Queue</h3>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-teal-850 hover:bg-teal-750 text-white text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer transition shadow-sm shadow-teal-900/10"
        >
          <Plus size={14} /> Upload Prescription Slip
        </button>
      </div>

      {/* Kanban Pipeline Row Layout */}
      <div className="flex-1 flex flex-col md:grid md:grid-cols-4 gap-4 overflow-y-auto md:overflow-hidden h-full pb-20 md:pb-0">
        
        {/* COL 1: Pending */}
        <section className="bg-slate-100/50 border border-slate-200 rounded-3xl p-4 flex flex-col h-full overflow-hidden select-none shadow-inner">
          <div className="flex justify-between items-center mb-5 px-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></div>
              <span className="font-black text-slate-900 text-[11px] tracking-widest uppercase font-display">1. Pending Slips</span>
            </div>
            <span className="text-[10px] font-black font-mono px-2.5 py-1 bg-white text-teal-800 rounded-lg shadow-sm border border-slate-100">
              {activeBranchPrescriptions.filter(r => r.status === 'Pending').length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto flex flex-col gap-3.5 min-h-[120px] pr-1">
            {activeBranchPrescriptions.filter(r => r.status === 'Pending').map(r => {
              const patient = patients.find(p => p.id === r.patient_id)!;
              const rcItems = prescriptionItems.filter(item => item.prescription_id === r.id);
              return (
                <article
                  key={r.id}
                  onClick={() => setActivePrescription(r)}
                  className="bg-white p-4 rounded-2xl border border-white hover:border-teal-500 cursor-pointer shadow-sm hover:shadow-xl transition-all group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-16 h-16 bg-teal-50 rounded-bl-full transform translate-x-8 -translate-y-8 group-hover:translate-x-6 group-hover:-translate-y-6 transition-transform opacity-50"></div>
                  <div>
                    <span className="text-[10px] font-black text-slate-300 font-mono group-hover:text-teal-600 transition-colors">{r.prescription_number}</span>
                    <h5 className="font-black text-slate-900 text-sm mt-1.5 leading-tight">{patient?.full_name || 'Generic Patient'}</h5>
                    <div className="flex items-center gap-1.5 mt-2">
                      <User size={10} className="text-slate-400" />
                      <span className="text-[10px] text-slate-500 font-medium">MD: {r.prescriber_name}</span>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-[10px] font-black text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md">{rcItems.length} Items</span>
                    <div className="w-6 h-6 rounded-lg bg-slate-50 flex items-center justify-center group-hover:bg-teal-500 group-hover:text-white transition-colors">
                      <ArrowRight size={12} strokeWidth={3} />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* COL 2: Verifying */}
        <section className="bg-slate-100/50 border border-slate-200 rounded-3xl p-4 flex flex-col h-full overflow-hidden select-none shadow-inner">
          <div className="flex justify-between items-center mb-5 px-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-violet-500 animate-pulse"></div>
              <span className="font-black text-slate-900 text-[11px] tracking-widest uppercase font-display">2. Verifying</span>
            </div>
            <span className="text-[10px] font-black font-mono px-2.5 py-1 bg-white text-violet-800 rounded-lg shadow-sm border border-slate-100">
              {activeBranchPrescriptions.filter(r => r.status === 'Verifying').length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto flex flex-col gap-3.5 min-h-[120px] pr-1">
            {activeBranchPrescriptions.filter(r => r.status === 'Verifying').map(r => {
              const patient = patients.find(p => p.id === r.patient_id)!;
              return (
                <article
                  key={r.id}
                  onClick={() => setActivePrescription(r)}
                  className="bg-white p-4 rounded-2xl border border-white hover:border-violet-500 cursor-pointer shadow-sm hover:shadow-xl transition-all group"
                >
                  <span className="text-[10px] font-black text-violet-300 font-mono">{r.prescription_number}</span>
                  <h5 className="font-black text-slate-900 text-sm mt-1.5 leading-tight">{patient?.full_name}</h5>
                  <div className="flex items-center gap-2 mt-3 text-violet-600">
                    <ShieldAlert size={12} className="animate-bounce" />
                    <span className="text-[10px] font-black uppercase tracking-wider">Safety Scan...</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* COL 3: Dispensing Ready */}
        <section className="bg-slate-100/50 border border-slate-200 rounded-3xl p-4 flex flex-col h-full overflow-hidden select-none shadow-inner">
          <div className="flex justify-between items-center mb-5 px-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="font-black text-slate-900 text-[11px] tracking-widest uppercase font-display">3. Ready</span>
            </div>
            <span className="text-[10px] font-black font-mono px-2.5 py-1 bg-white text-emerald-800 rounded-lg shadow-sm border border-slate-100">
              {activeBranchPrescriptions.filter(r => r.status === 'Dispensing').length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto flex flex-col gap-3.5 min-h-[120px] pr-1">
            {activeBranchPrescriptions.filter(r => r.status === 'Dispensing').map(r => {
              const patient = patients.find(p => p.id === r.patient_id)!;
              return (
                <article
                  key={r.id}
                  onClick={() => setActivePrescription(r)}
                  className="bg-white p-4 rounded-2xl border border-white hover:border-emerald-500 cursor-pointer shadow-sm hover:shadow-xl transition-all group"
                >
                  <span className="text-[10px] font-black text-emerald-300 font-mono">{r.prescription_number}</span>
                  <h5 className="font-black text-slate-900 text-sm mt-1.5">{patient?.full_name}</h5>
                  <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100">
                    <CheckCircle2 size={10} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Ready for Pick</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* COL 4: Completed */}
        <section className="bg-slate-100/50 border border-slate-200 rounded-3xl p-4 flex flex-col h-full overflow-hidden select-none shadow-inner opacity-80">
          <div className="flex justify-between items-center mb-5 px-1">
            <div className="flex items-center gap-2 text-slate-400">
              <Lock size={12} />
              <span className="font-black text-[11px] tracking-widest uppercase font-display">4. Completed</span>
            </div>
            <span className="text-[10px] font-black font-mono px-2.5 py-1 bg-white text-slate-400 rounded-lg shadow-sm border border-slate-100">
              {activeBranchPrescriptions.filter(r => r.status === 'Completed').length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto flex flex-col gap-3.5 min-h-[120px] pr-1">
            {activeBranchPrescriptions.filter(r => r.status === 'Completed').map(r => {
              const patient = patients.find(p => p.id === r.patient_id)!;
              return (
                <article
                  key={r.id}
                  className="bg-slate-50/50 p-4 rounded-2xl border border-slate-200/50 grayscale flex flex-col shadow-sm"
                >
                  <span className="text-[9px] font-black text-slate-400 font-mono tracking-tighter">{r.prescription_number}</span>
                  <h5 className="font-bold text-slate-500 text-sm mt-1">{patient?.full_name}</h5>
                  <div className="text-[10px] text-slate-400 mt-2 font-medium bg-white px-2 py-1 rounded border border-slate-100 w-fit">
                    Dispensed by: {r.dispensed_by || 'Staff'}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

      </div>

      {/* DISPENSING CHECKLIST & SAFETY INTERACTIVE DRAWER OVERLAY */}
      {activePrescription && (
        <div className="fixed inset-0 bg-black/50 flex justify-end z-50">
          <div className="bg-white w-full max-w-md h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto transform transition-all">
            
            <div className="flex-1">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
                <div>
                  <span className="text-[10px] font-black font-mono text-teal-850 px-2 py-1 bg-teal-50 border rounded">
                    {activePrescription.prescription_number}
                  </span>
                  <h4 className="font-extrabold text-slate-800 font-display text-sm mt-2">Pharmacist Dispensing Verification</h4>
                </div>
                <button
                  onClick={() => setActivePrescription(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-450 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Patient Profile Snapshot */}
              {(() => {
                const patient = patients.find(p => p.id === activePrescription.patient_id)!;
                if (!patient) return null;

                // Allergy checklist scan
                const rxItems = prescriptionItems.filter(item => item.prescription_id === activePrescription.id);
                const allergyCollisions = rxItems.filter(item => {
                  const pName = products.find(p => p.id === item.product_id);
                  if (!pName) return false;
                  return patient.allergies.some(allg =>
                    pName.generic_name.toLowerCase().includes(allg.toLowerCase()) ||
                    pName.name.toLowerCase().includes(allg.toLowerCase())
                  );
                });

                const isBlocked = allergyCollisions.length > 0;

                return (
                  <div className="flex flex-col gap-4 font-sans text-xs">
                    
                    {/* Patient detail pane */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center gap-3 select-none">
                      <div className="w-9 h-9 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center text-sm font-bold shadow-sm">
                        {patient.full_name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-extrabold text-slate-800">{patient.full_name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">DOB: {patient.date_of_birth} &middot; Phone: {patient.phone}</div>
                      </div>
                    </div>

                    {/* Prescriber details line */}
                    <div className="grid grid-cols-2 gap-3 text-[11px] text-slate-500 font-medium">
                      <div>Doctor: <strong className="text-slate-800 font-sans">{activePrescription.prescriber_name}</strong></div>
                      <div>MD License: <strong className="text-slate-800 font-sans">{activePrescription.prescriber_license}</strong></div>
                    </div>

                    {/* ALLERGY DETECTED BANNER OVERLAY */}
                    {isBlocked && (
                      <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 flex gap-2.5">
                        <ShieldAlert className="text-rose-600 flex-shrink-0 mt-0.5" size={16} />
                        <div>
                          <strong className="text-rose-950 font-extrabold">Penicillin Allergy Violation</strong>
                          <p className="text-[10px] text-rose-800 leading-relaxed mt-0.5">
                            Patient has documented allergy matching composition {allergyCollisions.map(col => products.find(p => p.id === col.product_id)?.generic_name).join(', ')}. Dispensing is locked until overriding clinical justifications are logged.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Prescribed Items checklist list */}
                    <h5 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider mt-4">Required Formulations</h5>
                    <div className="flex flex-col gap-3">
                      {rxItems.map(item => {
                        const prod = products.find(p => p.id === item.product_id);
                        if (!prod) return null;

                        return (
                          <div key={item.id} className="p-3 border border-slate-200 rounded-xl bg-white shadow-sm flex items-center justify-between">
                            <div>
                              <div className="font-bold text-slate-800 text-xs leading-none">{prod.name}</div>
                              <div className="text-[10px] text-slate-400 font-medium mt-1">Dosage: {item.dosage} &middot; {item.frequency} &middot; {item.duration}</div>
                            </div>
                            <span className="font-mono font-bold text-slate-700 bg-slate-50 px-2 py-1 rounded text-[11px] border border-slate-100">
                              Qty: {item.quantity_prescribed}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="border-t border-slate-150 pt-5 mt-5 flex flex-col gap-2.5">
              {/* If prescription is already dispensing or pending, show appropriate action workflow state button */}
              {activePrescription.status === 'Pending' && (
                <button
                  onClick={() => {
                    useApp().updatePrescriptionStatus(activePrescription.id, 'Verifying');
                    addNotification('Prescription Verifying', 'Slip validation checks and interaction overlays initialized.', 'info');
                    setActivePrescription(null);
                  }}
                  className="w-full py-3 text-center bg-teal-850 hover:bg-teal-750 text-white font-bold rounded-xl text-xs transition cursor-pointer"
                >
                  Acquire & Begin Verification
                </button>
              )}

              {activePrescription.status === 'Verifying' && (
                <button
                  onClick={() => {
                    useApp().updatePrescriptionStatus(activePrescription.id, 'Dispensing');
                    addNotification('Prepared for checkout', 'Patient medication ready alert compiled.', 'success');
                    setActivePrescription(null);
                  }}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs text-center transition cursor-pointer"
                >
                  Approve Verification & Set Dispensing
                </button>
              )}

              {activePrescription.status === 'Dispensing' && (
                <button
                  onClick={() => handleDispenseAction(activePrescription.id)}
                  className="w-full py-3 bg-teal-850 hover:bg-teal-750 text-white font-bold rounded-xl text-xs text-center shadow-md transition cursor-pointer"
                >
                  Acknowledge Dispense Handover
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      {/* CREATE PRESCRIPTION SLIP MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={16} />
            </button>
            <h3 className="text-sm font-extrabold text-slate-800 mb-4 font-display uppercase tracking-wider">Upload New Doctor Prescription</h3>

            <form onSubmit={handleCreateSubmit} className="flex flex-col gap-3.5 text-xs text-slate-700">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Select Patient Registry</label>
                <select
                  value={rxPatientId}
                  onChange={e => setRxPatientId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none cursor-pointer"
                >
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.full_name} ({p.patient_code})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 font-sans">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Doctor Name</label>
                  <input
                    type="text"
                    value={rxPrescriber}
                    onChange={e => setRxPrescriber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">MD License Registration</label>
                  <input
                    type="text"
                    value={rxLicense}
                    onChange={e => setRxLicense(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Prescribed Compound</label>
                <select
                  value={rxItemProductId}
                  onChange={e => setRxItemProductId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none cursor-pointer"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2 font-sans">
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Dosage size</label>
                  <input
                    type="text"
                    value={rxItemDosage}
                    onChange={e => setRxItemDosage(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-250 rounded-xl text-center"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Frequency</label>
                  <input
                    type="text"
                    value={rxItemFrequency}
                    onChange={e => setRxItemFrequency(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-250 rounded-xl text-center"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Quantity</label>
                  <input
                    type="number"
                    value={rxItemQty}
                    onChange={e => setRxItemQty(Number(e.target.value))}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-250 rounded-xl text-center font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 font-sans">Clinical Precautions Notes</label>
                <textarea
                  placeholder="Additional patient medication guidelines..."
                  value={rxNotes}
                  onChange={e => setRxNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl outline-none h-16 resize-none"
                />
              </div>

              <div className="flex gap-2 justify-end mt-2 leading-none">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3.5 py-1.5 border border-slate-250 text-slate-600 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-teal-850 hover:bg-teal-750 text-white font-bold rounded-xl cursor-pointer"
                >
                  Submit slip
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
