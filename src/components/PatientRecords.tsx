import React, { useState } from 'react';
import {
  Users,
  Search,
  Plus,
  ShieldAlert,
  CalendarDays,
  FileCheck2,
  Receipt,
  Gift,
  Heart,
  Activity,
  X,
  User,
  Check
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Patient, Prescription, Sale } from '../types';

export function PatientRecords() {
  const {
    patients,
    prescriptions,
    sales,
    addPatient,
    addNotification
  } = useApp();

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  // Profile TAB scoper
  const [profileTab, setProfileTab] = useState<'overview' | 'medical' | 'prescriptions' | 'sales' | 'loyalty'>('overview');

  // Add Patient Model toggler and state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPatName, setNewPatName] = useState('');
  const [newPatDob, setNewPatDob] = useState('1990-01-01');
  const [newPatGender, setNewPatGender] = useState('Female');
  const [newPatPhone, setNewPatPhone] = useState('');
  const [newPatEmail, setNewPatEmail] = useState('');
  const [newPatAddress, setNewPatAddress] = useState('');
  const [newPatBlood, setNewPatBlood] = useState('O+');
  const [newPatAllergies, setNewPatAllergies] = useState<string[]>([]);
  const [newPatChronic, setNewPatChronic] = useState<string[]>([]);
  const [newPatInsuranceProvider, setNewPatInsuranceProvider] = useState('None');
  const [newPatInsuranceNumber, setNewPatInsuranceNumber] = useState('');

  const filteredPatients = patients.filter(p =>
    p.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.patient_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.phone.includes(searchQuery)
  );

  const selectedPatient = patients.find(p => p.id === selectedPatientId) || null;

  // Add Patient handler submit
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatName || !newPatPhone) return;

    const addedPat = addPatient({
      full_name: newPatName,
      date_of_birth: newPatDob,
      gender: newPatGender,
      phone: newPatPhone,
      email: newPatEmail,
      address: newPatAddress,
      blood_type: newPatBlood,
      allergies: newPatAllergies,
      chronic_conditions: newPatChronic,
      insurance_provider: newPatInsuranceProvider,
      insurance_number: newPatInsuranceNumber,
      registered_branch_id: 'branch-main'
    });

    setNewPatName('');
    setNewPatPhone('');
    setNewPatEmail('');
    setShowAddModal(false);
    setSelectedPatientId(addedPat.id);
    addNotification('Patient Created', `Registered profile PAT-${addedPat.patient_code} for ${addedPat.full_name} successfully.`, 'success');
  };

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 h-full pb-20 md:pb-0 overflow-y-auto md:overflow-hidden">
      
      {/* LEFT PANEL: Patients list and search scoper (40%) */}
      <section className="col-span-1 lg:col-span-4 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col h-full overflow-hidden select-none">
        
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users size={14} className="text-teal-850" />
            <h4 className="font-extrabold text-slate-800 text-xs font-display uppercase tracking-wider">Patient Registries</h4>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="p-1 px-2.5 bg-teal-850 hover:bg-teal-750 text-white font-bold text-[10px] rounded-lg cursor-pointer flex items-center gap-1 transition"
          >
            <Plus size={11} /> Register Patient
          </button>
        </div>

        <div className="p-3 border-b border-slate-100">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Query PAT-XXXX, phone, or tags..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 focus:bg-white rounded-xl text-xs outline-none transition"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {filteredPatients.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-xs">No matching patient files located.</div>
          ) : (
            filteredPatients.map(p => (
              <article
                key={p.id}
                onClick={() => setSelectedPatientId(p.id)}
                className={`p-3 cursor-pointer transition flex items-center justify-between border-l-4 ${
                  selectedPatientId === p.id
                    ? 'bg-teal-50/40 border-l-teal-800'
                    : 'hover:bg-slate-50 border-l-transparent'
                }`}
              >
                <div>
                  <div className="font-extrabold text-slate-800 text-xs leading-none">{p.full_name}</div>
                  <div className="text-[10px] text-slate-400 mt-1 leading-none font-mono">
                    {p.patient_code} &middot; {p.phone}
                  </div>
                </div>

                {p.allergies.length > 0 && (
                  <span className="text-[8px] font-bold text-rose-700 bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded uppercase tracking-wide">
                    Allergies
                  </span>
                )}
              </article>
            ))
          )}
        </div>

      </section>

      {/* RIGHT PANEL: Detailed Patient Profile views (60%) */}
      <section className="col-span-1 lg:col-span-8 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full">
        {!selectedPatient ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center p-8 select-none">
            <span className="text-4xl mb-2">👤</span>
            <h5 className="font-extrabold text-slate-700 font-display text-sm">No Active Profile Selected</h5>
            <p className="text-xs max-w-xs mt-1 leading-normal">
              Click on a registered user on the left to review allergy profiles, medical timelines, and historical receipts.
            </p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            
            {/* Profile Header Cards */}
            <header className="p-6 border-b border-slate-100 bg-slate-50/40 select-none">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-teal-800 text-emerald-400 font-bold text-lg flex items-center justify-center shadow-md">
                  {selectedPatient.full_name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-slate-800 text-base font-display leading-tight">{selectedPatient.full_name}</h3>
                    <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[9px] font-mono font-bold leading-none">
                      {selectedPatient.patient_code}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    DOB: <strong>{selectedPatient.date_of_birth}</strong> &middot; Gender: <strong>{selectedPatient.gender}</strong> &middot; Blood Group: <strong className="text-teal-850">{selectedPatient.blood_type}</strong>
                  </p>
                </div>
              </div>

              {/* CRITICAL WARNING TAG FOR PENICILLIN ALLERGIES */}
              {selectedPatient.allergies.length > 0 && (
                <div className="mt-4 bg-rose-50 border border-rose-150 rounded-xl p-3 flex gap-2">
                  <ShieldAlert size={14} className="text-rose-600 flex-shrink-0 mt-0.5" />
                  <p className="text-[10px] text-rose-800 leading-normal">
                    <strong>Critical Allergy Trigger alert:</strong> Allergic to matching compounds <strong>{selectedPatient.allergies.join(', ')}</strong>. Verify all beta-lactam prescribing items at point-of-sale.
                  </p>
                </div>
              )}
            </header>

            {/* Profile Navigation Tabs */}
            <nav className="border-b border-slate-200 bg-white px-6 select-none flex scrollbar-none gap-2">
              {[
                { id: 'overview', label: 'Summary Overview', icon: Activity },
                { id: 'medical', label: 'Chronic & Medical', icon: Heart },
                { id: 'prescriptions', label: 'Bound Prescriptions', icon: FileCheck2 },
                { id: 'sales', label: 'Filing Receipts', icon: Receipt },
                { id: 'loyalty', label: 'Loyalty points logs', icon: Gift }
              ].map(tab => {
                const Icon = tab.icon;
                const active = profileTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setProfileTab(tab.id as any)}
                    className={`flex items-center gap-1.5 px-3 py-3 text-xs font-semibold whitespace-nowrap cursor-pointer border-b-2 transition-all ${
                      active
                        ? 'border-b-teal-850 text-teal-850 font-bold'
                        : 'border-b-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Icon size={12} />
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            {/* Tab content areas */}
            <div className="flex-1 overflow-y-auto p-6">
              
              {/* TAB 1: Overview Dashboard summary */}
              {profileTab === 'overview' && (
                <div className="flex flex-col gap-6 select-none font-sans text-xs">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <article className="border border-slate-150 p-4 rounded-xl bg-slate-50/30">
                      <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Loyalty Points Ballance</div>
                      <div className="text-2xl font-black text-teal-850 font-mono leading-none">
                        {selectedPatient.loyalty_points} <span className="text-xs text-slate-500 font-bold font-sans">PTS</span>
                      </div>
                    </article>
                    <article className="border border-slate-150 p-4 rounded-xl bg-slate-50/30">
                      <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1 font-sans">Insurance Provider</div>
                      <div className="font-bold text-slate-850">{selectedPatient.insurance_provider}</div>
                      <span className="text-[10px] text-slate-405 font-mono leading-none mt-1.5 inline-block">{selectedPatient.insurance_number}</span>
                    </article>
                    <article className="border border-slate-150 p-4 rounded-xl bg-slate-50/30">
                      <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Filing Address</div>
                      <p className="text-[10px] text-slate-600 truncate leading-snug">{selectedPatient.address}</p>
                    </article>
                  </div>

                  <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">Clinical Notes</h4>
                  <p className="text-slate-500 text-[11px] leading-relaxed border border-slate-100 p-3.5 rounded-xl">
                    Patient registered at <strong>{selectedPatient.registered_branch_id}</strong>. Ensure double verification is checked when dispensing cardiovascular or asthma inhalers. Keep loyalty tiers updated on POS transactions.
                  </p>
                </div>
              )}

              {/* TAB 2: Medical records */}
              {profileTab === 'medical' && (
                <div className="flex flex-col gap-5 select-none text-xs text-slate-700">
                  <div>
                    <h5 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider mb-2 font-display">Allergies Listing</h5>
                    {selectedPatient.allergies.length === 0 ? (
                      <div className="p-3 border rounded-xl border-dashed text-slate-400 text-[11px]">No known drug allergies reported.</div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {selectedPatient.allergies.map((allg, idx) => (
                          <span key={idx} className="px-3 py-1 bg-rose-50 text-rose-800 font-bold text-[10px] border border-rose-100 rounded-lg uppercase tracking-wide">
                            {allg}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h5 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider mb-2 font-display">Chronic Diseases & Conditions</h5>
                    {selectedPatient.chronic_conditions.length === 0 ? (
                      <span className="text-slate-400 text-[11px]">No chronic treatments reported.</span>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {selectedPatient.chronic_conditions.map((chr, idx) => (
                          <span key={idx} className="px-3 py-1 bg-indigo-50 text-indigo-805 font-bold text-[10px] border border-indigo-150 rounded-lg">
                            {chr}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: Bound prescriptions */}
              {profileTab === 'prescriptions' && (
                <div className="flex flex-col gap-3 select-none">
                  {prescriptions.filter(r => r.patient_id === selectedPatient.id).length === 0 ? (
                    <div className="text-center p-6 text-slate-400 text-xs">No doctor prescription slips assigned.</div>
                  ) : (
                    prescriptions
                      .filter(r => r.patient_id === selectedPatient.id)
                      .map(r => (
                        <div key={r.id} className="border border-slate-150 p-4 rounded-xl flex items-center justify-between text-xs bg-white">
                          <div>
                            <span className="font-mono font-bold text-slate-500">{r.prescription_number}</span>
                            <div className="font-bold text-slate-800 mt-0.5">Issue Date: {r.issue_date} &middot; Exp: {r.expiry_date}</div>
                            <span className="text-[10px] text-slate-400 font-medium">Doctor: {r.prescriber_name}</span>
                          </div>
                          <span className={`text-[10px] px-2 py-0.5 rounded font-extrabold uppercase border ${
                            r.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}>
                            {r.status}
                          </span>
                        </div>
                      ))
                  )}
                </div>
              )}

              {/* TAB 4: Sales historical filling */}
              {profileTab === 'sales' && (
                <div className="flex flex-col gap-3 select-none">
                  {sales.filter(s => s.patient_id === selectedPatient.id).length === 0 ? (
                    <div className="text-center p-6 text-slate-405 text-xs">No purchase transactions ledger found.</div>
                  ) : (
                    sales
                      .filter(s => s.patient_id === selectedPatient.id)
                      .map(s => (
                        <div key={s.id} className="border border-slate-150 p-4 rounded-xl flex items-center justify-between text-xs bg-white">
                          <div>
                            <span className="font-mono font-extrabold text-slate-600">{s.receipt_number}</span>
                            <div className="text-slate-500 mt-1">Sale Date: {new Date(s.sale_date).toLocaleDateString()} &middot; Method: <strong className="uppercase">{s.payment_method}</strong></div>
                          </div>
                          <span className="font-mono font-black text-slate-800 text-sm">
                            ${s.total_amount.toFixed(2)}
                          </span>
                        </div>
                      ))
                  )}
                </div>
              )}

              {/* TAB 5: Loyalty timeline points */}
              {profileTab === 'loyalty' && (
                <div className="flex flex-col gap-3 select-none">
                  <div className="p-4 bg-emerald-500/5 rounded-xl border border-emerald-55/40 mb-3 flex items-center justify-between font-sans">
                    <div>
                      <h5 className="font-extrabold text-teal-950 text-xs leading-none">🌿 Tier Level: Bronze Member</h5>
                      <span className="text-[10px] text-teal-800 mt-1 inline-block">Earn 10 points per $1 corporate spend</span>
                    </div>
                    <span className="text-2xl">🥉</span>
                  </div>
                  
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2 font-mono">Points ledger history</span>
                  <div className="border border-slate-150 rounded-xl p-3 bg-slate-50/20 text-xs text-slate-500">
                    * Automated local transaction records sync to client localStorage profile registries. Spend on POS to accumulate.
                  </div>
                </div>
              )}

            </div>
          </div>
        )}
      </section>

      {/* MODAL: REGISTER PATIENT */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={16} />
            </button>
            <h3 className="text-sm font-extrabold text-slate-800 mb-4 font-display uppercase tracking-wider">Register Patient profile</h3>

            <form onSubmit={handleAddSubmit} className="flex flex-col gap-3.5 text-xs text-slate-700">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Full Legal Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tendai Chazunza"
                  value={newPatName}
                  onChange={e => setNewPatName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 focus:bg-white text-xs rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5 font-sans">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Date of Birth</label>
                  <input
                    type="date"
                    required
                    value={newPatDob}
                    onChange={e => setNewPatDob(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Gender Class</label>
                  <select
                    value={newPatGender}
                    onChange={e => setNewPatGender(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none cursor-pointer"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Phone Contact</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. +263 773 100 220"
                  value={newPatPhone}
                  onChange={e => setNewPatPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Email (Optional)</label>
                <input
                  type="email"
                  placeholder="e.g. tendai@gmail.com"
                  value={newPatEmail}
                  onChange={e => setNewPatEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 font-sans">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Blood Type</label>
                  <select
                    value={newPatBlood}
                    onChange={e => setNewPatBlood(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none cursor-pointer text-center"
                  >
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Allergies (Comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Penicillin, Sulfa"
                    onChange={e => {
                      const split = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                      setNewPatAllergies(split);
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5 font-sans">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Insurance Company</label>
                  <input
                    type="text"
                    placeholder="e.g. CIMAS, PSMAS, None"
                    value={newPatInsuranceProvider}
                    onChange={e => setNewPatInsuranceProvider(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 font-mono">Insurance Ref Policy</label>
                  <input
                    type="text"
                    placeholder="e.g. CIMAS-90928A"
                    value={newPatInsuranceNumber}
                    onChange={e => setNewPatInsuranceNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end mt-2 leading-none">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-1.5 border border-slate-250 text-slate-600 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-teal-850 hover:bg-teal-750 text-white font-bold rounded-xl cursor-pointer"
                >
                  Create Registry
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
