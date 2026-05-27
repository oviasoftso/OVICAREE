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
    <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm h-18">
      {/* Page Title with dynamic breadcrumb */}
      <div>
        <div className="text-[10px] uppercase tracking-wider font-extrabold text-teal-800">
          {currentBranch.name.split(' - ')[1] || currentBranch.name} &middot; HEALTH HAVEN
        </div>
        <h2 className="text-lg font-extrabold text-slate-800 font-display tracking-tight leading-none">
          {title}
        </h2>
      </div>

      {/* Interactive Controls Segment */}
      <div className="flex items-center gap-4">
        {/* Connection Isolation Controls */}
        <button
          onClick={toggleSimulateDisconnect}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
            simulateDisconnect
              ? 'bg-orange-50 text-orange-700 border-orange-200 animated pulse'
              : 'bg-emerald-50 text-emerald-700 border-emerald-100'
          }`}
          title={simulateDisconnect ? "Forced Offline Mode Active. Click to reconnect." : "Local caching active. Click to isolate."}
        >
          {simulateDisconnect ? (
            <>
              <WifiOff size={12} className="text-orange-600 animate-bounce" />
              <span>Offline Mode (Simulated)</span>
            </>
          ) : (
            <>
              <Wifi size={12} className="text-emerald-500" />
              <span>Connected (Offline-First)</span>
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
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-teal-700 text-xs text-slate-700 hover:text-teal-900 font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <SlidersHorizontal size={12} />
              <span>Branch: <strong className="font-extrabold text-slate-800">{currentBranch.code}</strong></span>
            </button>

            {showBranchMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl border border-slate-100 shadow-xl overflow-hidden z-50">
                <div className="p-3 bg-slate-50 border-b border-slate-100 font-bold text-[10px] text-slate-400 uppercase tracking-widest">
                  Scopes Network Area
                </div>
                <div className="flex flex-col max-h-60 overflow-y-auto">
                  {branches.map(b => (
                    <button
                      key={b.id}
                      onClick={() => {
                        switchBranch(b.id);
                        setShowBranchMenu(false);
                      }}
                      className="p-3 text-left text-xs hover:bg-teal-50 hover:text-teal-900 border-b border-slate-50 flex items-center justify-between transition cursor-pointer"
                    >
                      <div>
                        <div className="font-bold">{b.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{b.address}</div>
                      </div>
                      {currentBranch.id === b.id && <Check size={14} className="text-teal-700 flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-800" />
            <span>Branch Secure Node: <strong>{currentBranch.code}</strong></span>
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
            className="p-2 rounded-lg border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-800 transition cursor-pointer relative"
          >
            <Bell size={18} />
            {unreadNotifs.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white font-black text-[9px] flex items-center justify-center border-2 border-white animate-bounce-short">
                {unreadNotifs.length}
              </span>
            )}
          </button>

          {showNotificationMenu && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-100 shadow-xl overflow-hidden z-50">
              <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <span className="font-extrabold text-[10px] text-slate-400 uppercase tracking-widest">Notification Alerts</span>
                {unreadNotifs.length > 0 && (
                  <span className="text-[9px] font-bold text-teal-800">New alerts active</span>
                )}
              </div>
              <div className="flex flex-col max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 text-xs">No active alerts recorded</div>
                ) : (
                  notifications.map(n => {
                    const colorMap = {
                      critical: 'border-l-4 border-l-rose-500 bg-rose-50/20',
                      warning: 'border-l-4 border-l-amber-500 bg-amber-50/10',
                      success: 'border-l-4 border-l-emerald-500 bg-emerald-50/10',
                      info: 'border-l-4 border-l-teal-600 bg-teal-50/10'
                    };
                    return (
                      <div key={n.id} className={`p-3.5 border-b border-slate-50 transition ${colorMap[n.type]}`}>
                        <div className="flex items-center gap-1.5 mb-1 justify-between">
                          <span className="font-bold text-slate-800 text-xs">{n.title}</span>
                          {!n.is_read && <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />}
                        </div>
                        <p className="text-slate-500 text-[11px] leading-relaxed mb-1">{n.body}</p>
                        <span className="text-[9px] text-slate-400 font-mono">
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

        {/* Quick RBAC Role Swapper (Highly polished visual tester HOC) */}
        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotificationMenu(false);
              setShowBranchMenu(false);
            }}
            className="flex items-center gap-2 p-1.5 rounded-lg border border-slate-200 hover:border-slate-300 transition cursor-pointer bg-slate-50"
          >
            <img
              src={currentProfile.avatar_url}
              alt={currentProfile.full_name}
              className="w-7 h-7 rounded-md object-cover border border-slate-300 shadow-sm"
            />
            <div className="text-left hidden lg:block pr-1 select-none">
              <div className="font-extrabold text-[11px] text-slate-800 truncate max-w-[100px] leading-none">
                {currentProfile.full_name.split(' ')[0]}
              </div>
              <span className="text-[9px] text-teal-800 font-bold tracking-wide uppercase font-sans">
                {currentProfile.role.replace('_', ' ')}
              </span>
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl border border-slate-100 shadow-xl overflow-hidden z-50">
              <div className="p-3 bg-slate-50 border-b border-slate-100">
                <div className="font-bold text-slate-800 text-xs">Role Testing Switcher</div>
                <p className="text-[10px] text-slate-400 leading-tight">Instant switch to test role access boundaries.</p>
              </div>
              <div className="flex flex-col max-h-72 overflow-y-auto">
                {profiles.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      switchProfile(p.id);
                      setShowUserMenu(false);
                      // In case target role is customer, we reload the portal layout
                      if (p.role === 'customer') {
                        onViewChange('customer-dashboard');
                      } else {
                        onViewChange('dashboard');
                      }
                    }}
                    className="p-3 text-left text-xs hover:bg-teal-50 hover:text-teal-900 border-b border-slate-50 flex items-center justify-between transition cursor-pointer"
                  >
                    <div>
                      <div className="font-bold text-slate-800 flex items-center gap-1.5">
                        {p.full_name}
                      </div>
                      <div className="text-[10px] text-teal-800 uppercase font-semibold font-mono tracking-wider mt-0.5">
                        {roleText[p.role]}
                      </div>
                    </div>
                    {currentProfile.id === p.id && <Check size={14} className="text-teal-700 flex-shrink-0" />}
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
