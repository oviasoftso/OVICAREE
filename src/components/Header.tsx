import React, { useState } from 'react';
import { Wifi, WifiOff, Bell, Search, User, SlidersHorizontal, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';

interface HeaderProps {
  onViewChange: (view: string) => void;
  title: string;
}

export function Header({ onViewChange, title }: HeaderProps) {
  const {
    currentProfile,
    currentBranch,
    profiles,
    branches,
    switchProfile,
    switchBranch,
    isOfflineMode,
    simulateDisconnect,
    toggleSimulateDisconnect,
    notifications,
    markNotificationsAsRead
  } = useApp();

  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showBranchMenu, setShowBranchMenu] = useState(false);

  if (!currentProfile || !currentBranch) return null;

  const unreadNotifs = notifications.filter(n => !n.is_read);
  const isElevated = ['super_admin', 'director'].includes(currentProfile.role);

  const roleText: Record<UserRole, string> = {
    super_admin: 'Super Admin',
    director: 'Director / Executive',
    branch_manager: 'Branch Manager',
    pharmacist: 'Pharmacist',
    cashier: 'Cashier Terminal',
    inventory_clerk: 'Inventory Clerk',
    customer: 'Patient Client'
  };

  return (
    <header className="bg-white/80 backdrop-blur-xl border-b border-slate-100 px-4 md:px-8 py-3 md:py-4 flex flex-wrap md:flex-nowrap items-center justify-between sticky top-0 z-20 md:h-[72px] gap-3 md:gap-4">
      {/* Page Title with dynamic breadcrumb */}
      <div className="hidden md:block">
        <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 mb-1">
          {currentBranch.name.split(' - ')[1] || currentBranch.name} &middot; HEALTH HAVEN
        </div>
        <h2 className="text-xl font-bold text-slate-900 font-display tracking-tight leading-none">
          {title}
        </h2>
      </div>

      {/* Interactive Controls Segment */}
      <div className="flex items-center justify-between w-full md:w-auto gap-3 md:gap-4">
        {/* Connection Isolation Controls */}
        <button
          onClick={toggleSimulateDisconnect}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
            simulateDisconnect
              ? 'bg-rose-50 text-rose-600'
              : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
          }`}
          title={simulateDisconnect ? "Forced Offline Mode Active. Click to reconnect." : "Local caching active. Click to isolate."}
        >
          {simulateDisconnect ? (
            <>
              <WifiOff size={14} className="text-rose-600 animate-bounce" />
              <span className="hidden lg:inline">Offline Mode</span>
            </>
          ) : (
            <>
              <Wifi size={14} className="text-emerald-600" />
              <span className="hidden lg:inline">Connected</span>
            </>
          )}
        </button>

        {/* Branch Context Swapping Scoper */}
        {isElevated ? (
          <div className="relative">
            <button
              onClick={() => {
                setShowBranchMenu(!showBranchMenu);
                setShowUserMenu(false);
                setShowNotificationMenu(false);
              }}
              className="px-4 py-2 rounded-full border border-slate-200 hover:border-slate-300 bg-white text-[13px] text-slate-700 font-medium flex items-center gap-2 transition cursor-pointer shadow-sm"
            >
              <SlidersHorizontal size={14} className="text-slate-400" />
              <span>Branch: <strong className="font-semibold text-slate-900">{currentBranch.code}</strong></span>
            </button>

            {showBranchMenu && (
              <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden z-50">
                <div className="p-4 bg-slate-50 border-b border-slate-100 font-semibold text-[11px] text-slate-500 uppercase tracking-wider">
                  Network Layout Area
                </div>
                <div className="flex flex-col max-h-60 overflow-y-auto p-2">
                  {branches.map(b => (
                    <button
                      key={b.id}
                      onClick={() => {
                        switchBranch(b.id);
                        setShowBranchMenu(false);
                      }}
                      className="p-3 text-left hover:bg-slate-50 rounded-xl flex items-center justify-between transition cursor-pointer group"
                    >
                      <div>
                        <div className="font-semibold text-slate-900 text-[13px]">{b.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{b.address}</div>
                      </div>
                      {currentBranch.id === b.id && <Check size={16} className="text-slate-900 flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="hidden lg:flex items-center gap-2 text-[13px] text-slate-500 font-medium bg-slate-50 px-4 py-2 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Secure Node: <strong className="text-slate-900 ml-1">{currentBranch.code}</strong></span>
          </div>
        )}

        {/* Real-time Alerts Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotificationMenu(!showNotificationMenu);
              setShowUserMenu(false);
              setShowBranchMenu(false);
              if (!showNotificationMenu) {
                // mark as read when opened
                setTimeout(markNotificationsAsRead, 1500);
              }
            }}
            className="w-10 h-10 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-900 transition flex items-center justify-center cursor-pointer shadow-sm relative"
          >
            <Bell size={18} />
            {unreadNotifs.length > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 rounded-full bg-rose-500 text-white font-bold text-[10px] flex items-center justify-center border-2 border-white">
                {unreadNotifs.length}
              </span>
            )}
          </button>

          {showNotificationMenu && (
            <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden z-50">
              <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <span className="font-semibold text-[11px] text-slate-500 uppercase tracking-wider">Notifications</span>
              </div>
              <div className="flex flex-col max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-[13px]">No active alerts</div>
                ) : (
                  notifications.map(n => {
                    return (
                      <div key={n.id} className="p-4 border-b border-slate-50 transition hover:bg-slate-50">
                        <div className="flex items-center gap-2 mb-1 justify-between">
                          <span className="font-semibold text-slate-900 text-[13px]">{n.title}</span>
                          {!n.is_read && <span className="w-2 h-2 rounded-full bg-rose-500" />}
                        </div>
                        <p className="text-slate-500 text-[12px] leading-relaxed mb-2">{n.body}</p>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Quick RBAC Role Swapper */}
        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotificationMenu(false);
              setShowBranchMenu(false);
            }}
            className="flex items-center gap-2 p-1 rounded-full border border-slate-200 hover:border-slate-300 transition cursor-pointer bg-white shadow-sm pr-3"
          >
            <div className="w-8 h-8 rounded-[0.75rem] bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm border border-indigo-100 flex-shrink-0">
              {currentProfile.full_name.charAt(0)}
            </div>
            <div className="hidden lg:flex flex-col items-start select-none">
              <span className="font-semibold text-[13px] text-slate-900 truncate max-w-[100px] leading-none">
                {currentProfile.full_name.split(' ')[0]}
              </span>
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-3 w-[280px] bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden z-50">
              <div className="p-4 bg-slate-50 border-b border-slate-100">
                <div className="font-semibold text-slate-900 text-[13px]">Identity Switching</div>
                <p className="text-[11px] text-slate-500 mt-0.5">Test boundaries instantly.</p>
              </div>
              <div className="flex flex-col max-h-72 overflow-y-auto p-2">
                {profiles.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      switchProfile(p.id);
                      setShowUserMenu(false);
                      if (p.role === 'customer') {
                        onViewChange('customer-dashboard');
                      } else {
                        onViewChange('dashboard');
                      }
                    }}
                    className="p-3 text-left hover:bg-slate-50 rounded-xl flex items-center justify-between transition cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-slate-900 text-[13px]">
                        {p.full_name}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 font-medium">
                        {roleText[p.role]}
                      </div>
                    </div>
                    {currentProfile.id === p.id && <Check size={16} className="text-slate-900 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
