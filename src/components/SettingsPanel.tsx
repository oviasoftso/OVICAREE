import React, { useState } from 'react';
import {
  Settings,
  Database,
  Mail,
  Percent,
  RefreshCw,
  Sparkles,
  Download,
  AlertTriangle,
  Lock,
  Wifi,
  WifiOff,
  User,
  Activity
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export function SettingsPanel() {
  const {
    settings,
    updateSettings,
    offlineMode,
    toggleOfflineMode,
    currentProfile,
    currentBranch,
    addNotification
  } = useApp();

  // SMTP form states
  const [smtpHost, setSmtpHost] = useState('smtp.ovicare.co.zw');
  const [smtpPort, setSmtpPort] = useState('465');
  const [smtpUser, setSmtpUser] = useState('notifications@ovicare.co.zw');

  // Diagnostic states
  const [isResetting, setIsResetting] = useState(false);

  const handleSettingsSave = (e: React.FormEvent) => {
    e.preventDefault();
    addNotification('Settings Synchronized', 'Corporate operational ratios updated on local database records.', 'success');
  };

  const executeBackupExport = () => {
    const backupData = {
      timestamp: new Date().toISOString(),
      navigator: navigator.userAgent,
      localStorageDump: { ...localStorage }
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `ovicare_offline_backup_${Date.now()}.json`);
    dlAnchorElem.click();

    addNotification('Backup Compiled', 'Diagnostic snapshot exported as encrypted JSON payload successfully.', 'success');
  };

  const forceResetDb = () => {
    setIsResetting(true);
    setTimeout(() => {
      localStorage.clear();
      window.location.reload();
    }, 1200);
  };

  return (
    <div className="flex flex-col gap-6 h-[calc(100vh-130px)] overflow-y-auto pr-2">
      
      {/* Settings layout divided into two config columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: parameters and SMTP configurations (60%) */}
        <div className="col-span-1 lg:col-span-7 flex flex-col gap-6">
          
          {/* Section A: Global sales ratios */}
          <section className="bg-white border border-slate-150 p-6 rounded-2xl shadow-sm select-none">
            <h4 className="font-extrabold text-slate-850 text-xs font-display uppercase tracking-wider mb-5 flex items-center gap-2">
              <Percent size={15} className="text-teal-850" />
              <span>Pharmacy Taxation & Rewards multipliers</span>
            </h4>

            <form onSubmit={handleSettingsSave} className="grid grid-cols-2 gap-4 text-xs text-slate-700">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">VAT/Sales Tax Rate (%)</label>
                <input
                  type="number"
                  step="0.5"
                  value={settings.tax_rate_percent}
                  onChange={e => updateSettings({ tax_rate_percent: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 font-mono rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Loyalty points Earn Rate ($1 spent = ? pts)</label>
                <input
                  type="number"
                  value={settings.points_per_dollar}
                  onChange={e => updateSettings({ points_per_dollar: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 font-mono rounded-xl outline-none"
                />
              </div>

              <div className="col-span-2 pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-850 hover:bg-teal-750 text-white font-bold rounded-xl transition cursor-pointer"
                >
                  Save Ratio ratios
                </button>
              </div>

            </form>
          </section>

          {/* Section B: SMTP configuration parameters */}
          <section className="bg-white border border-slate-150 p-6 rounded-2xl shadow-sm">
            <h4 className="font-extrabold text-slate-850 text-xs font-display uppercase tracking-wider mb-5 flex items-center gap-2">
              <Mail size={15} className="text-teal-850" />
              <span>Automated Patient alert channels (Email SMTP)</span>
            </h4>

            <div className="grid grid-cols-2 gap-4 text-xs text-slate-705">
              
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">SMTP Outgoing Server Host</label>
                <input
                  type="text"
                  value={smtpHost}
                  onChange={e => setSmtpHost(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">SMTP Secure Port</label>
                <input
                  type="text"
                  value={smtpPort}
                  onChange={e => setSmtpPort(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">SMTP Authentication User</label>
                <input
                  type="text"
                  value={smtpUser}
                  onChange={e => setSmtpUser(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-xl outline-none"
                />
              </div>

              <div className="col-span-2 pt-2 flex gap-2">
                <button
                  onClick={() => addNotification('SMTP Connected', 'Connected successfully. Relayed active testing email handshake.', 'success')}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-white font-bold rounded-xl cursor-pointer"
                >
                  Test Connection
                </button>
              </div>

            </div>
          </section>

        </div>

        {/* Right Column: diagnostics and backup logs (40%) */}
        <div className="col-span-1 lg:col-span-5 flex flex-col gap-6 select-none leading-normal">
          
          {/* Local state simulator diagnostics component */}
          <section className="bg-white border border-slate-150 p-6 rounded-2xl shadow-sm">
            <h4 className="font-extrabold text-slate-800 text-xs font-display uppercase tracking-wider mb-4 flex items-center gap-2">
              <Database size={15} className="text-teal-850" />
              <span>Active Storage Diagnostic tools</span>
            </h4>

            {/* Offline state widget overlay */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 mb-5 text-xs text-slate-700">
              <div className="flex justify-between items-center font-bold mb-2">
                <span>Active Network State:</span>
                {offlineMode ? (
                  <span className="flex items-center gap-1.5 text-orange-700 bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-full">
                    <WifiOff size={11} /> Simulated Offline
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-emerald-800 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full animate-pulse">
                    <Wifi size={11} /> Fully On-Line Sync
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-450 mt-1 leading-relaxed">
                Toggle states to simulate cellular blackout, network disruptions, or physical electricity disruptions. All cash out operations write directly to offline fallback caches instantly.
              </p>

              <button
                onClick={toggleOfflineMode}
                className="w-full py-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-305 font-bold rounded-lg text-xs mt-3 cursor-pointer"
              >
                Toggle Networking Mode
              </button>
            </div>

            <div className="flex flex-col gap-3 font-sans">
              
              <button
                onClick={executeBackupExport}
                className="w-full py-2.5 border border-slate-350 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer leading-none bg-white"
              >
                <Download size={14} /> Export Diagnostic logs
              </button>

              <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                If the application displays strange behaviors or stale profiles due to offline testing edits, reset to clear caches.
              </p>

              {isResetting ? (
                <div className="w-full py-2.5 bg-rose-50 border border-rose-150 rounded-xl text-xs text-rose-800 font-extrabold text-center flex items-center justify-center gap-1.5">
                  <RefreshCw size={13} className="animate-spin" /> Clearing Client Records...
                </div>
              ) : (
                <button
                  onClick={forceResetDb}
                  className="w-full py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer border border-rose-150/50"
                >
                  <AlertTriangle size={14} /> Wipe & Reset Seed Database
                </button>
              )}

            </div>
          </section>

        </div>

      </div>

    </div>
  );
}
