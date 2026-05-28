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
  Menu,
  FlaskConical,
  Repeat,
  Truck,
  Smartphone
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
    { id: 'prescriptions', label: 'E-Prescribing (e-Rx)', icon: FileSpreadsheet, roles: ['super_admin', 'director', 'branch_manager', 'pharmacist', 'cashier', 'inventory_clerk'] },
    { id: 'compound', label: 'Compound Medication Mixer', icon: FlaskConical, roles: ['super_admin', 'director', 'branch_manager', 'pharmacist'] },
    { id: 'interactions', label: 'Drug Interaction Engine', icon: ShieldAlert, roles: ['super_admin', 'director', 'branch_manager', 'pharmacist'] },
    { id: 'inventory', label: 'Real-Time Stock Audit', icon: Boxes, roles: ['super_admin', 'director', 'branch_manager', 'inventory_clerk', 'pharmacist', 'cashier'] },
    { id: 'auto-reordering', label: 'Smart Auto-Reordering', icon: Repeat, roles: ['super_admin', 'director', 'branch_manager', 'inventory_clerk'] },
    { id: 'suppliers', label: 'Supplier Hub', icon: Truck, roles: ['super_admin', 'director', 'branch_manager', 'inventory_clerk'] },
    { id: 'patients', label: 'Unified Patient Profiles', icon: Users, roles: ['super_admin', 'director', 'branch_manager', 'pharmacist', 'cashier'] },
    { id: 'loyalty', label: 'Loyalty & Rewards', icon: Gift, roles: ['super_admin', 'director', 'branch_manager', 'pharmacist', 'cashier'] },
    { id: 'portal', label: 'Patient Portal', icon: Smartphone, roles: ['super_admin', 'director', 'branch_manager', 'customer'] },
    { id: 'pos', label: 'Flexible Billing Terminal', icon: ShoppingBag, roles: ['super_admin', 'director', 'branch_manager', 'cashier'] },
    { id: 'financials', label: 'Accounts Receivable Ledger', icon: Wallet, roles: ['super_admin', 'director', 'branch_manager'] },
    { id: 'audit', label: 'Immutable Audit Logs', icon: History, roles: ['super_admin', 'director'] },
    { id: 'settings', label: 'Enterprise Security Settings', icon: Settings, roles: ['super_admin', 'director'] },
    { id: 'dashboard', label: 'Financial Dashboards', icon: LayoutDashboard, roles: ['super_admin', 'director', 'branch_manager'] },
    { id: 'reports', label: 'Sales Forecasting', icon: BarChart3, roles: ['super_admin', 'director', 'branch_manager'] },
    { id: 'staff', label: 'Staff Performance Metrics', icon: UserCheck, roles: ['super_admin', 'director', 'branch_manager'] },
    { id: 'branches', label: 'Multi-Warehouse Sync', icon: Network, roles: ['super_admin', 'director', 'branch_manager', 'inventory_clerk'] }
  ];

  const visibleItems = navItems.filter(item => item.roles.includes(role) || role === 'super_admin');

  const allowedIds = visibleItems.map(item => item.id);

  const desktopGroups = [
    {
      title: '1. Operations & Dispensing',
      items: [
        { id: 'prescriptions', label: 'E-Prescribing (e-Rx)', icon: FileSpreadsheet },
        { id: 'compound', label: 'Compound Medication Mixer', icon: FlaskConical },
        { id: 'interactions', label: 'Drug Interaction Engine', icon: ShieldAlert },
      ]
    },
    {
      title: '2. Inventory & Supply Chain',
      items: [
        { id: 'inventory', label: 'Real-Time Stock Audit', icon: Boxes },
        { id: 'auto-reordering', label: 'Smart Auto-Reordering', icon: Repeat },
        { id: 'suppliers', label: 'Supplier Hub', icon: Truck },
        { id: 'branches', label: 'Multi-Warehouse Sync', icon: Network }
      ]
    },
    {
      title: '3. Patient Care & CRM',
      items: [
        { id: 'patients', label: 'Unified Patient Profiles', icon: Users },
        { id: 'loyalty', label: 'Loyalty & Rewards', icon: Gift },
        { id: 'portal', label: 'Patient Portal', icon: Smartphone }
      ]
    },
    {
      title: '4. POS & Financials',
      items: [
        { id: 'pos', label: 'Flexible Billing Terminal', icon: ShoppingBag },
        { id: 'financials', label: 'Accounts Receivable Ledger', icon: Wallet }
      ]
    },
    {
      title: '5. Compliance & Security',
      items: [
        { id: 'audit', label: 'Immutable Audit Logs', icon: History },
        { id: 'settings', label: 'Enterprise Security Settings', icon: Settings }
      ]
    },
    {
      title: '6. Intelligence & Reporting',
      items: [
        { id: 'dashboard', label: 'Financial Dashboards', icon: LayoutDashboard },
        { id: 'reports', label: 'Sales Forecasting', icon: BarChart3 },
        { id: 'staff', label: 'Staff Performance Metrics', icon: UserCheck }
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
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-slate-100 text-slate-900 w-full sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-sm leading-none pt-0.5">
            O
          </div>
          <span className="font-bold text-sm tracking-tight font-display leading-none">OviCare</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-[10px] px-2 py-0.5 rounded-full outline outline-slate-200 bg-slate-50 text-slate-600 font-semibold uppercase font-sans">
            {currentRoleBadge.txt}
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer transition"
          >
            <Menu size={20} />
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-md" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative flex flex-col w-64 max-w-xs bg-white h-full shadow-2xl p-4 justify-between z-50 transform transition-transform">
            <div>
              <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100 mt-2">
                <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-lg leading-none pt-0.5">
                  O
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 font-display leading-none">OviCare</h4>
                </div>
              </div>

              <nav className="flex flex-col gap-5 overflow-y-auto max-h-[60vh] pr-1">
                {groupedMenu.map((group, groupIdx) => (
                  <div key={groupIdx} className="flex flex-col gap-1.5">
                    <span className="px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1 block">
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
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium tracking-wide transition-all cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white shadow-sm'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                        >
                          <Icon size={16} />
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
              <div className="w-9 h-9 rounded-[0.85rem] bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm border border-indigo-100 shadow-sm">
                {currentProfile.full_name.charAt(0)}
              </div>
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
        className={`hidden md:flex flex-col border-r border-slate-100 bg-white text-slate-800 h-screen sticky top-0 transition-all duration-300 z-30 select-none flex-shrink-0 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Toggle Collapse Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute top-6 -right-3 w-6 h-6 rounded-full border border-slate-200 bg-white text-slate-500 flex items-center justify-center hover:text-slate-900 cursor-pointer hover:bg-slate-50 shadow-sm transition z-40"
        >
          {isCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>

        {/* Sidebar Brand Header */}
        <div className={`p-6 border-b border-slate-100 flex items-center transition-all ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-xl flex-shrink-0 leading-none pt-0.5">
            O
          </div>
          {!isCollapsed && (
            <div>
              <span className="font-bold text-slate-900 text-[15px] tracking-tight font-display leading-none">OviCare</span>
            </div>
          )}
        </div>

        {/* Navigation Grid */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-6 select-none">
          {groupedMenu.map((group, groupIdx) => (
            <div key={groupIdx} className="flex flex-col gap-1">
              {!isCollapsed && (
                <span className="px-4 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2 block">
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
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-[0.85rem] text-[13px] font-medium tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    } ${isCollapsed ? 'justify-center px-0 bg-transparent shadow-none' : ''}`}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <Icon size={16} className={active ? (isCollapsed ? 'text-slate-900' : 'text-white') : 'text-slate-400'} />
                    {!isCollapsed && <span>{item.label}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Profile Card & Log Out */}
        <div className="p-4 border-t border-slate-100 bg-white flex flex-col gap-3">
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
            <div className="w-10 h-10 rounded-[1rem] bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm border border-indigo-100 flex-shrink-0" title={isCollapsed ? currentProfile.full_name : undefined}>
              {currentProfile.full_name.charAt(0)}
            </div>
            {!isCollapsed && (
              <div className="overflow-hidden">
                <div className="font-semibold text-slate-900 text-[13px] truncate max-w-[130px]">{currentProfile.full_name}</div>
                <div className="text-[11px] text-slate-500 capitalize mt-0.5">
                  {currentRoleBadge.txt}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={onLogout}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-[0.85rem] text-[13px] font-medium text-slate-500 hover:bg-slate-50 hover:text-rose-600 transition-all cursor-pointer ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut size={16} className={isCollapsed ? "text-slate-400" : ""} />
            {!isCollapsed && <span>Log Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
