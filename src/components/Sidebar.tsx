import React, { useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  Boxes,
  FileSpreadsheet,
  Users,
  Wallet,
  Network,
  UserCheck,
  BarChart3,
  Gift,
  Settings,
  History,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Menu
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  roles: UserRole[];
}

export function Sidebar({ activeView, onViewChange, onLogout }: SidebarProps) {
  const { currentProfile } = useApp();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!currentProfile) return null;

  const role: UserRole = currentProfile.role;

  // Nav definitions with precise role constraints
  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Operations Dashboard', icon: LayoutDashboard, roles: ['super_admin', 'director', 'branch_manager', 'pharmacist', 'cashier', 'inventory_clerk'] },
    { id: 'pos', label: 'POS cashier Terminal', icon: ShoppingBag, roles: ['super_admin', 'branch_manager', 'cashier'] },
    { id: 'prescriptions', label: 'Dispense Prescriptions', icon: FileSpreadsheet, roles: ['super_admin', 'branch_manager', 'pharmacist'] },
    { id: 'inventory', label: 'Active Inventory', icon: Boxes, roles: ['super_admin', 'director', 'branch_manager', 'inventory_clerk', 'pharmacist'] },
    { id: 'patients', label: 'Patient Clinical EHR', icon: Users, roles: ['super_admin', 'branch_manager', 'pharmacist', 'cashier'] },
    { id: 'financials', label: 'Corporate Accounts', icon: Wallet, roles: ['super_admin', 'director'] },
    { id: 'branches', label: 'Multi-Branch Cockpit', icon: Network, roles: ['super_admin', 'director'] },
    { id: 'staff', label: 'Staff Directory', icon: UserCheck, roles: ['super_admin', 'director', 'branch_manager'] },
    { id: 'loyalty', label: 'Patient Loyalty Rewards', icon: Gift, roles: ['super_admin', 'branch_manager', 'cashier'] },
    { id: 'reports', label: 'Analytics Centre', icon: BarChart3, roles: ['super_admin', 'director', 'branch_manager'] },
    { id: 'settings', label: 'HQ Configurations', icon: Settings, roles: ['super_admin', 'director', 'branch_manager'] },
    { id: 'audit', label: 'Security Audit logs', icon: History, roles: ['super_admin'] }
  ];

  const visibleItems = navItems.filter(item => item.roles.includes(role));

  const allowedIds = visibleItems.map(item => item.id);

  const desktopGroups = [
    {
      title: 'Director Command Centre',
      items: [
        { id: 'dashboard', label: 'Operations Dashboard', icon: LayoutDashboard },
        { id: 'branches', label: 'Multi-Branch Cockpit', icon: Network },
        { id: 'financials', label: 'Corporate Accounts', icon: Wallet },
        { id: 'reports', label: 'Analytics Centre', icon: BarChart3 },
        { id: 'staff', label: 'Staff Directory', icon: UserCheck },
        { id: 'audit', label: 'Security Audit logs', icon: History }
      ]
    },
    {
      title: 'Pharmacist Dispensing Desk',
      items: [
        { id: 'prescriptions', label: 'Dispense Prescriptions', icon: FileSpreadsheet },
        { id: 'inventory', label: 'Active Inventory', icon: Boxes },
        { id: 'patients', label: 'Patient Clinical EHR', icon: Users }
      ]
    },
    {
      title: 'Point of Sale & Loyalty',
      items: [
        { id: 'pos', label: 'POS cashier Terminal', icon: ShoppingBag },
        { id: 'loyalty', label: 'Patient Loyalty Rewards', icon: Gift },
        { id: 'settings', label: 'HQ Configurations', icon: Settings }
      ]
    }
  ];

  const groupedMenu = desktopGroups.map(grp => ({
    ...grp,
    items: grp.items.filter(item => allowedIds.includes(item.id))
  })).filter(grp => grp.items.length > 0);

  const roleLabels: Record<UserRole, { txt: string; color: string }> = {
    super_admin: { txt: 'Executive Director', color: 'bg-rose-50 text-rose-750 border-rose-200' },
    director: { txt: 'Director / Executive', color: 'bg-purple-50 text-purple-750 border-purple-200' },
    branch_manager: { txt: 'Branch Manager', color: 'bg-teal-50 text-teal-850 border-teal-200' },
    pharmacist: { txt: 'Pharmacist', color: 'bg-emerald-50 text-emerald-850 border-emerald-200' },
    cashier: { txt: 'Cashier Terminal', color: 'bg-blue-50 text-blue-800 border-blue-200' },
    inventory_clerk: { txt: 'Inventory Clerk', color: 'bg-amber-50 text-amber-800 border-amber-200' },
    customer: { txt: 'Patient client', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' }
  };

  const currentRoleBadge = roleLabels[role] || { txt: role, color: 'bg-slate-50 text-slate-800' };

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-teal-900 text-white w-full sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-2">
          <span className="text-xl">🌿</span>
          <span className="font-extrabold text-sm tracking-tight font-display">OviCare</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-[10px] px-2 py-0.5 rounded-full outline outline-teal-100 bg-teal-850 text-teal-200 font-bold tracking-wider uppercase font-sans">
            {currentRoleBadge.txt}
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1 rounded-lg hover:bg-teal-850 text-white cursor-pointer"
          >
            <Menu size={20} />
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative flex flex-col w-64 max-w-xs bg-white h-full shadow-xl p-4 justify-between z-50">
            <div>
              <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
                <span className="text-2xl">🌿</span>
                <div>
                  <h4 className="font-bold text-slate-800 font-display">OviCare</h4>
                  <p className="text-[8px] text-teal-700 tracking-wide uppercase font-semibold">Ovia Software Solutions</p>
                </div>
              </div>

              <nav className="flex flex-col gap-4 overflow-y-auto max-h-[60vh] pr-1">
                {groupedMenu.map((group, groupIdx) => (
                  <div key={groupIdx} className="flex flex-col gap-1">
                    <span className="px-3 text-[8px] font-black uppercase tracking-widest text-slate-400 mb-0.5 block">
                      {group.title}
                    </span>
                    {group.items.map(item => {
                      const Icon = item.icon;
                      const active = activeView === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            onViewChange(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                            active
                              ? 'bg-teal-800 text-white shadow-sm'
                              : 'text-slate-650 hover:bg-slate-50 hover:text-teal-850'
                          }`}
                        >
                          <Icon size={15} />
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </nav>
            </div>

            <div className="border-t border-slate-100 pt-4 flex flex-col gap-3">
              <div className="flex items-center gap-2.5 px-1">
                <img
                  src={currentProfile.avatar_url}
                  alt={currentProfile.full_name}
                  className="w-9 h-9 rounded-full object-cover border border-slate-200 shadow-sm"
                />
                <div>
                  <div className="font-bold text-slate-800 text-xs truncate max-w-[140px]">{currentProfile.full_name}</div>
                  <div className="text-[9px] text-slate-400 capitalize">{currentProfile.role.replace('_', ' ')}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold border border-rose-200 text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
              >
                <LogOut size={14} /> Log Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col border-r border-slate-200 bg-slate-900 text-slate-200 h-screen sticky top-0 transition-all duration-300 z-30 select-none flex-shrink-0 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Toggle Collapse Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute top-6 -right-3 w-6 h-6 rounded-full border border-slate-700 bg-slate-800 text-slate-300 flex items-center justify-center hover:text-white cursor-pointer hover:bg-slate-700 shadow-md transition z-40"
        >
          {isCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>

        {/* Sidebar Brand Header */}
        <div className={`p-6 border-b border-slate-800 flex items-center transition-all ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="w-10 h-10 rounded-xl bg-teal-850 flex items-center justify-center text-emerald-400 font-bold text-xl flex-shrink-0 shadow-inner">
            🌿
          </div>
          {!isCollapsed && (
            <div>
              <span className="font-black text-white text-base tracking-tight font-display">OviCare</span>
              <div className="text-[8px] text-teal-450 font-medium tracking-wider uppercase">by Ovia Software</div>
            </div>
          )}
        </div>

        {/* Navigation Grid */}
        <nav className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4 select-none">
          {groupedMenu.map((group, groupIdx) => (
            <div key={groupIdx} className="flex flex-col gap-1">
              {!isCollapsed && (
                <span className="px-4 text-[9px] font-extrabold uppercase tracking-widest text-[#567a9c] mb-1.5 block">
                  {group.title}
                </span>
              )}
              {group.items.map(item => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onViewChange(item.id)}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-teal-850 text-emerald-400 font-bold border-l-4 border-emerald-400'
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                    } ${isCollapsed ? 'justify-center px-0' : ''}`}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <Icon size={16} className={active ? 'text-emerald-400' : 'text-slate-400'} />
                    {!isCollapsed && <span>{item.label}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Profile Card & Log Out */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/20 flex flex-col gap-3">
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
            <img
              src={currentProfile.avatar_url}
              alt={currentProfile.full_name}
              className="w-10 h-10 rounded-full object-cover border-2 border-slate-700 shadow-md flex-shrink-0"
              title={isCollapsed ? currentProfile.full_name : undefined}
            />
            {!isCollapsed && (
              <div className="overflow-hidden">
                <div className="font-bold text-white text-xs truncate max-w-[130px]">{currentProfile.full_name}</div>
                <div className="inline-block text-[8px] px-1.5 py-0.5 rounded border border-slate-700 bg-slate-800/40 text-slate-400 leading-none tracking-wide text-[8px] mt-1 uppercase font-normal font-mono select-none">
                  {currentRoleBadge.txt}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={onLogout}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold text-rose-400 hover:bg-rose-950/20 hover:text-rose-300 transition-all cursor-pointer ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut size={14} className="text-rose-400" />
            {!isCollapsed && <span>Log Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
