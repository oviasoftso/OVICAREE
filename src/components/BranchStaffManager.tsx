import React, { useState } from 'react';
import {
  Shield,
  Building,
  UserCheck,
  ClipboardList,
  Plus,
  Lock,
  Mail,
  Phone,
  Settings,
  X,
  UserCheck2,
  ChevronRight,
  Database,
  Trash2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Profile, Branch } from '../types';

export function BranchStaffManager() {
  const {
    branches,
    currentBranch,
    profiles,
    currentProfile,
    auditLogs,
    addNotification,
    setProfiles
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'staff' | 'branches' | 'audit'>('staff');

  // Add staff state
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState<'Administrator' | 'Pharmacist' | 'Cashier'>('Pharmacist');
  const [staffBranch, setStaffBranch] = useState('branch-main');

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName || !staffEmail) return;

    // Create profile
    const newId = `profile-${Math.floor(100 + Math.random() * 900)}`;
    const newProfile: Profile = {
      id: newId,
      full_name: staffName,
      email: staffEmail,
      phone: '+263 772 100 000',
      role: staffRole,
      branch_id: staffBranch,
      is_active: true,
      avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150',
      created_at: new Date().toISOString(),
      last_login: new Date().toISOString()
    };

    setProfiles([...profiles, newProfile]);
    setShowAddStaffModal(false);
    setStaffName('');
    setStaffEmail('');
    addNotification('Staff Registered', `Registered ${newProfile.full_name} as ${newProfile.role}.`, 'success');
  };

  return (
    <div className="flex flex-col gap-6 h-[calc(100vh-130px)]">
      
      {/* Horizontal Nav Tabs */}
      <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between select-none">
        <ul className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
          {[
            { id: 'staff', label: 'Clinical Staff Directory', icon: UserCheck },
            { id: 'branches', label: 'Pharmacy Branch Networks', icon: Building },
            { id: 'audit', label: 'Super-Admin Operations Audit Logs', icon: ClipboardList }
          ].map(sub => {
            const Icon = sub.icon;
            const active = activeSubTab === sub.id;
            return (
              <li key={sub.id}>
                <button
                  onClick={() => setActiveSubTab(sub.id as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon size={14} />
                  <span>{sub.label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {activeSubTab === 'staff' && (
          <button
            onClick={() => setShowAddStaffModal(true)}
            className="px-3 py-1.5 bg-slate-950 hover:bg-slate-850 text-white font-bold text-xs rounded-lg flex items-center gap-1 cursor-pointer transition shadow-sm"
          >
            <Plus size={13} /> Add Colleague
          </button>
        )}
      </div>

      {/* Dynamic Tab Panel */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        
        {/* SUBTAB 1: STAFF LIST */}
        {activeSubTab === 'staff' && (
          <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {profiles.map(p => {
                const isPharmacist = p.role === 'Pharmacist';
                const assignedBranchName = branches.find(b => b.id === p.branch_id)?.name || p.branch_id;

                return (
                  <article key={p.id} className="bg-white border border-slate-150 rounded-2xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition">
                    <div>
                      <div className="flex justify-between items-start mb-3 select-none">
                        <span className={`text-[9px] uppercase tracking-wider font-extrabold px-2.5 py-1.5 rounded-lg border ${
                          p.role === 'Administrator'
                            ? 'bg-rose-50 border-rose-100 text-rose-700'
                            : p.role === 'Pharmacist'
                            ? 'bg-teal-50 border-teal-100 text-teal-850'
                            : 'bg-indigo-50 border-indigo-100 text-indigo-805'
                        }`}>
                          {p.role}
                        </span>
                        
                        <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100/50">
                          ● Active
                        </span>
                      </div>

                      <h4 className="font-extrabold text-slate-800 text-sm font-display mb-1">{p.full_name}</h4>
                      <p className="text-[11px] text-slate-400 font-medium mb-3">Assigned to: <strong className="text-slate-600 font-semibold">{assignedBranchName}</strong></p>

                      <div className="flex flex-col gap-1.5 text-[10px] text-slate-400 font-semibold font-mono border-t border-slate-100 pt-3 mt-3">
                        <div className="flex items-center gap-1.5">
                          <Mail size={12} className="text-slate-400" />
                          <span>{p.email}</span>
                        </div>
                        {isPharmacist && p.license_number && (
                          <div className="flex items-center gap-1.5 text-teal-850 mt-1">
                            <Shield size={12} />
                            <span>License No: {p.license_number}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-50 flex justify-end gap-1.5 select-none">
                      <button className="px-2 py-1 text-[10px] font-bold text-slate-500 hover:text-slate-850 cursor-pointer">
                        Reassign Branch
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* SUBTAB 2: BRANCH NETWORKS */}
        {activeSubTab === 'branches' && (
          <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {branches.map(b => (
                <article key={b.id} className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex gap-4 hover:shadow-md transition">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-lg flex-shrink-0">
                    🏬
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-extrabold text-slate-800 text-sm font-display">{b.name}</h4>
                      <span className="text-[9px] font-bold font-mono px-2 py-0.5 bg-slate-100 text-slate-500 rounded border">
                        {b.code}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 leading-normal">{b.address}</p>

                    <div className="grid grid-cols-2 gap-3 text-[10px] text-slate-400 font-semibold uppercase mt-4 border-t border-slate-50 pt-3 font-mono">
                      <div>Contact: <strong className="text-slate-650 font-sans normal-case block">{b.phone}</strong></div>
                      <div>System Scope: <strong className="text-teal-850 font-mono block">CONNECTED</strong></div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* SUBTAB 3: AUDIT LOGS */}
        {activeSubTab === 'audit' && (
          <div className="flex-1 flex flex-col overflow-hidden h-full">
            <div className="p-4 bg-slate-50 border-b border-slate-200 text-slate-550 flex justify-between items-center text-xs font-semibold uppercase tracking-wider">
              <span>System Activity Logs</span>
              <span className="text-[10px] font-mono text-slate-400">Total: {auditLogs.length} Events</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2 font-mono text-[11px] text-slate-605">
              {auditLogs.map(log => (
                <div key={log.id} className="p-2 border-b border-slate-100 flex justify-between items-center gap-4 hover:bg-slate-50">
                  <div className="flex items-center gap-2.5">
                    <span className="text-slate-400">[{log.timestamp}]</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-bold uppercase text-[9px]">
                      {log.action_type}
                    </span>
                    <span className="text-slate-800 font-bold">{log.description}</span>
                  </div>
                  <div className="text-right text-[10px] text-slate-400">
                    by <strong>{log.performed_by}</strong> &middot; IP: {log.ip_address}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* ADD STAFF MODAL */}
      {showAddStaffModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAddStaffModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={16} />
            </button>
            <h3 className="text-sm font-extrabold text-slate-800 mb-4 font-display uppercase tracking-wider">Add Clinical Colleague</h3>

            <form onSubmit={handleAddStaff} className="flex flex-col gap-3.5 text-xs text-slate-700">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Full Legal Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sandra Ndlovu"
                  value={staffName}
                  onChange={e => setStaffName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Corporate Email</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. sandra@ovicare.co.zw"
                  value={staffEmail}
                  onChange={e => setStaffEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Role Type</label>
                <select
                  value={staffRole}
                  onChange={e => setStaffRole(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none cursor-pointer"
                >
                  <option value="Pharmacist">Pharmacist</option>
                  <option value="Cashier">Cashier</option>
                  <option value="Administrator">Administrator</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Target Base Location Base</label>
                <select
                  value={staffBranch}
                  onChange={e => setStaffBranch(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none cursor-pointer"
                >
                  {branches.map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 justify-end mt-2 leading-none">
                <button
                  type="button"
                  onClick={() => setShowAddStaffModal(false)}
                  className="px-3.5 py-1.5 border border-slate-250 text-slate-600 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-slate-950 hover:bg-slate-850 text-white font-bold rounded-xl cursor-pointer"
                >
                  Confirm Staff
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
