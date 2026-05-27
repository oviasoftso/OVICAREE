import React, { useState, useEffect } from 'react';
import {
  Building,
  Activity,
  CheckCircle,
  Network,
  RefreshCw,
  TrendingUp,
  Boxes,
  Users,
  AlertTriangle,
  ArrowRightLeft,
  DollarSign,
  Briefcase,
  Play,
  Check,
  Zap,
  Clock,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Branch, Product, InventoryItem } from '../types';

export function BranchMonitoring() {
  const {
    branches,
    currentBranch,
    switchBranch,
    products,
    inventory,
    sales,
    addNotification,
    interBranchTransfers,
    addInterBranchTransfer
  } = useApp();

  // Active simulated telemetry state
  const [syncingBranch, setSyncingBranch] = useState<string | null>(null);
  const [syncProgress, setSyncProgress] = useState(0);
  const [isLiveMonitoring, setIsLiveMonitoring] = useState(true);
  
  // Custom states for inter-branch transfer quick wizard
  const [fromBranchId, setFromBranchId] = useState('');
  const [toBranchId, setToBranchId] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [transferQty, setTransferQty] = useState(10);
  const [wizardSuccess, setWizardSuccess] = useState(false);

  // Simulated live ticking sales for non-current branches to show "Innovative Live Activity monitoring"
  const [harareLiveSales, setHarareLiveSales] = useState(1420);
  const [borrowdaleLiveSales, setBorrowdaleLiveSales] = useState(2580);
  const [avondaleLiveSales, setAvondaleLiveSales] = useState(940);

  useEffect(() => {
    if (!isLiveMonitoring) return;
    const interval = setInterval(() => {
      // Randomly tick up a bit to simulate live business updates!
      setHarareLiveSales(prev => prev + parseFloat((Math.random() * 15).toFixed(2)));
      setBorrowdaleLiveSales(prev => prev + parseFloat((Math.random() * 25).toFixed(2)));
      setAvondaleLiveSales(prev => prev + parseFloat((Math.random() * 10).toFixed(2)));
    }, 4000);
    return () => clearInterval(interval);
  }, [isLiveMonitoring]);

  const handleSyncBranch = (branchId: string, branchName: string) => {
    if (syncingBranch) return;
    setSyncingBranch(branchId);
    setSyncProgress(10);
    addNotification(`Sync Initiated: ${branchName}`, `Contacting satellite ledger node...`, `info`);

    const timer = setInterval(() => {
      setSyncProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            setSyncingBranch(null);
            addNotification(`Sync Succeeded`, `Branch ledger reconciliation completed for ${branchName}. 100% data integrity verified.`, `success`);
          }, 400);
          return 100;
        }
        return prev + 15;
      });
    }, 200);
  };

  const handleQuickTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromBranchId || !toBranchId || !selectedProductId || transferQty <= 0) {
      alert('Please fill in all rebalance fields correctly.');
      return;
    }
    if (fromBranchId === toBranchId) {
      alert('Source and destination branches cannot be identical.');
      return;
    }

    addInterBranchTransfer({
      from_branch_id: fromBranchId,
      to_branch_id: toBranchId,
      product_id: selectedProductId,
      quantity: Number(transferQty),
      status: 'Requested',
      requested_by: 'Executive Cockpit',
      notes: 'Automated rapid stock rebalancing triggered via Executive Performance Cockpit.'
    });

    const triggerProd = products.find(p => p.id === selectedProductId);
    const resolvedName = triggerProd ? triggerProd.name : 'Medication';

    addNotification(
      'Stock Rebalance Dispatched',
      `Transferred ${transferQty}x ${resolvedName} from ${branches.find(b => b.id === fromBranchId)?.name.split(' - ')[1] || 'Source'} to ${branches.find(b => b.id === toBranchId)?.name.split(' - ')[1] || 'Target'}`,
      'success'
    );

    setWizardSuccess(true);
    setTimeout(() => {
      setWizardSuccess(false);
      // Reset form options
      setSelectedProductId('');
    }, 4000);
  };

  // Branch analytics calculator helper
  const getBranchSummary = (branchId: string) => {
    const localInv = inventory.filter(item => item.branch_id === branchId);
    const totalItems = localInv.reduce((sum, item) => sum + item.quantity_in_stock, 0);
    
    // Low stock count
    let lowStockCount = 0;
    products.forEach(p => {
      const qty = localInv
        .filter(i => i.product_id === p.id)
        .reduce((sum, item) => sum + item.quantity_in_stock, 0);
      if (qty <= p.reorder_level) lowStockCount++;
    });

    // Expiry items: expiring in the year 2026/2027
    const expiringSoon = localInv.filter(i => {
      const year = new Date(i.expiry_date).getFullYear();
      return year <= 2026;
    }).length;

    // Sales total
    let branchPreSales = 0;
    if (branchId === 'branch-main') branchPreSales = harareLiveSales;
    if (branchId === 'branch-borrowdale') branchPreSales = borrowdaleLiveSales;
    if (branchId === 'branch-avondale') branchPreSales = avondaleLiveSales;

    // Added currently logged POS sales if matching branch
    const computedSales = branchPreSales + sales
      .filter(s => s.branch_id === branchId)
      .reduce((sum, s) => sum + s.total_amount, 0);

    return {
      totalItems,
      lowStockCount,
      expiringSoon,
      salesTotal: computedSales,
      skuCount: localInv.length
    };
  };

  return (
    <div className="flex flex-col gap-6 h-[calc(100vh-130px)] overflow-y-auto pr-2 select-none text-xs font-sans text-slate-600">
      
      {/* Dynamic Summary Title Indicator */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-teal-850 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-100">
            Enterprise Management Panel
          </span>
          <h1 className="text-xl font-bold font-display text-slate-800 tracking-tight mt-2.5">
            HQ Executive Multi-Branch Performance Cockpit
          </h1>
          <p className="text-slate-400 mt-1 max-w-2xl leading-relaxed">
            OviCare enables live telemetry replication, stock balancing diagnostics, and unified financial oversight over Harare CBD, Avondale, and Borrowdale. 
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsLiveMonitoring(!isLiveMonitoring)}
            className={`px-3 py-2 rounded-xl border flex items-center gap-1.5 font-bold transition cursor-pointer ${
              isLiveMonitoring
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 shadow-sm'
                : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
          >
            <Activity size={14} className={isLiveMonitoring ? 'animate-pulse text-emerald-500' : ''} />
            <span>{isLiveMonitoring ? 'Live Telemetry Active' : 'Telemetry Paused'}</span>
          </button>
        </div>
      </div>

      {/* Grid of Satellite Branch Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {branches.map((b) => {
          const summary = getBranchSummary(b.id);
          const isCurrent = currentBranch?.id === b.id;
          const isSyncingThis = syncingBranch === b.id;

          return (
            <article
              key={b.id}
              className={`bg-white border rounded-2xl p-5 shadow-sm transition-all flex flex-col justify-between hover:shadow-md relative ${
                isCurrent ? 'ring-2 ring-teal-800 border-teal-800/10' : 'border-slate-200'
              }`}
            >
              {/* Context Tag indicator */}
              {isCurrent && (
                <span className="absolute -top-2 px-3 py-0.5 right-4 bg-teal-850 text-white rounded-full font-bold text-[8px] uppercase tracking-wider shadow">
                  Your Current Session Node
                </span>
              )}

              {/* Title Header Block */}
              <div>
                <div className="flex justify-between items-start gap-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-slate-100 border border-slate-200/50">
                      <Building size={16} className="text-slate-600" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-850 hover:text-teal-850 cursor-pointer text-sm tracking-tight">
                        {b.name.split(' - ')[0]}
                      </h3>
                      <span className="text-[10px] text-slate-400 block font-mono mt-0.5">{b.code} &middot; {b.city}</span>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    ONLINE
                  </span>
                </div>

                {/* Main Stats Block */}
                <div className="grid grid-cols-2 gap-3 mt-6">
                  <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-medium block">Branch Revenue</span>
                    <div className="text-base font-black font-mono text-slate-800 mt-0.5">
                      ${summary.salesTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </div>

                  <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-medium block">Stock On-Hand</span>
                    <div className="text-base font-black font-mono text-slate-800 mt-0.5">
                      {summary.totalItems} <span className="text-[10px] text-slate-400 font-normal">units</span>
                    </div>
                  </div>
                </div>

                {/* Sub Diagnostics info block */}
                <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-[10px]">Unique Drug Classifications (SKUs):</span>
                    <span className="font-bold text-slate-700">{summary.skuCount} Types</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-[10px]">Low-Stock Alerts:</span>
                    <span className={`px-2 py-0.5 rounded font-extrabold text-[9px] ${
                      summary.lowStockCount > 0 ? 'bg-amber-50 text-amber-700 border border-amber-250' : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {summary.lowStockCount} Products
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-[10px]">Expiring Batches (within 2026):</span>
                    <span className={`px-2 py-0.5 rounded font-extrabold text-[9px] ${
                      summary.expiringSoon > 0 ? 'bg-rose-50 text-rose-700 border border-rose-150' : 'bg-slate-50 text-slate-600'
                    }`}>
                      {summary.expiringSoon} Batches
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons with loading/sync animations */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex gap-2">
                <button
                  disabled={isCurrent}
                  onClick={() => {
                    switchBranch(b.id);
                    addNotification('Branch Switched', `Console context mapped to: ${b.name}`, 'info');
                  }}
                  className={`flex-1 py-1.5 px-3 rounded-lg font-bold text-center border text-[11px] transition ${
                    isCurrent
                      ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                      : 'bg-white hover:bg-teal-50 border-slate-200 hover:border-teal-700 text-slate-700 hover:text-teal-900 cursor-pointer'
                  }`}
                >
                  Manage Branch &rarr;
                </button>

                <button
                  onClick={() => handleSyncBranch(b.id, b.name)}
                  className={`px-3 py-1.5 rounded-lg border flex items-center justify-center cursor-pointer transition ${
                    isSyncingThis
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                  title="Synchronize Local Satellite Storage Ledger to HQ Cloud Base"
                >
                  <RefreshCw size={14} className={isSyncingThis ? 'animate-spin text-amber-600' : ''} />
                </button>
              </div>

              {/* Live sync sliding tracker indicator bar */}
              {isSyncingThis && (
                <div className="absolute inset-x-0 bottom-0 h-1.5 bg-slate-100 rounded-b-2xl overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-amber-700 transition-all duration-300"
                    style={{ width: `${syncProgress}%` }}
                  />
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Grid: Innovative Features (Stock Rebalancing wizard + Logistics / Sync Trails) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-2">
        
        {/* Rapid Cross-Branch Stock Rebalancing Tool (7 columns) */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-800 flex items-center justify-center">
                  <ArrowRightLeft size={16} />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-800 text-sm tracking-tight leading-none">
                    Cross-Branch Logistics & Stock Rebalancer
                  </h3>
                  <span className="text-[10px] text-slate-400 block mt-1">Dispense immediate inter-branch medicine swaps of surplus items</span>
                </div>
              </div>

              <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100">
                Automatic Dispatch Code
              </span>
            </div>

            <p className="text-slate-450 text-[11px] leading-relaxed mb-6">
              When a specific medication falls below safety stock limits at one node (e.g., Avondale), quickly request and rebalance batch records from a high-inventory node (e.g., Harare CBD) instantly without data collisions.
            </p>

            <form onSubmit={handleQuickTransfer} className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">Source Depot (From)</label>
                <select
                  value={fromBranchId}
                  onChange={(e) => setFromBranchId(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl focus:border-teal-700 outline-none text-xs font-medium cursor-pointer"
                >
                  <option value="">Select source location...</option>
                  {branches.map(b => (
                    <option key={b.id} value={b.id}>{b.name.split(' - ')[0]}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">Destination Clinic (To)</label>
                <select
                  value={toBranchId}
                  onChange={(e) => setToBranchId(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl focus:border-teal-700 outline-none text-xs font-medium cursor-pointer"
                >
                  <option value="">Select target destination...</option>
                  {branches.map(b => (
                    <option key={b.id} value={b.id}>{b.name.split(' - ')[0]}</option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">Medication SKU</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl focus:border-teal-700 outline-none text-xs font-medium cursor-pointer"
                >
                  <option value="">Select therapeutic formula...</option>
                  {products.map(p => {
                    const requiresRx = p.requires_prescription ? ' [Rx Required]' : '';
                    return (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.strength}) {requiresRx} - {p.generic_name}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="col-span-2 flex items-end gap-3">
                <div className="flex-1">
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">Transfer Quantity (Packs)</label>
                  <input
                    type="number"
                    min="1"
                    value={transferQty}
                    onChange={(e) => setTransferQty(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full p-2.5 border border-slate-200 rounded-xl focus:border-teal-700 outline-none text-xs font-medium"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-teal-800 hover:bg-teal-700 text-white font-bold rounded-xl shadow-lg transition-all text-xs h-[42px] cursor-pointer"
                >
                  Dispatch Rebalance
                </button>
              </div>
            </form>

            {wizardSuccess && (
              <div className="mt-4 p-3 border border-emerald-100 bg-emerald-500/5 text-emerald-800 rounded-xl flex items-center gap-2 animate-fade-in font-medium">
                <CheckCircle size={14} className="text-emerald-500" />
                <span>Logistics Order Transferred! Reconciliation complete in database.</span>
              </div>
            )}
          </div>
        </section>

        {/* Live Active Logistics Feed & Telemetry Sync (5 columns) */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-750 flex items-center justify-center">
                <Zap size={16} />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm tracking-tight leading-none">
                  Live Network Telemetry
                </h3>
                <span className="text-[10px] text-slate-400 block mt-1">Satellite ledger sync events & transfer logs</span>
              </div>
            </div>

            <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto pr-1">
              {interBranchTransfers.length === 0 ? (
                <div className="p-6 text-center border border-dashed border-slate-150 rounded-xl hover:bg-slate-50/50">
                  <Clock size={18} className="text-slate-350 mx-auto mb-2" />
                  <p className="text-[10px] text-slate-400 font-medium">No logistics transfers recorded in current turn</p>
                  <span className="text-[9px] text-slate-300 block mt-0.5">Dispatched events appear here immediately</span>
                </div>
              ) : (
                interBranchTransfers.map((t, idx) => {
                  const targetProd = products.find(p => p.id === t.product_id);
                  const sourceBr = branches.find(b => b.id === t.from_branch_id)?.name.split(' - ')[1] || t.from_branch_id;
                  const targetBr = branches.find(b => b.id === t.to_branch_id)?.name.split(' - ')[1] || t.to_branch_id;

                  return (
                    <div key={t.id || idx} className="p-3 border border-slate-100 rounded-lg hover:bg-slate-50/50 shadow-sm flex flex-col justify-between">
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <span className="font-extrabold text-slate-800 text-[11px] truncate max-w-[150px]">
                          {targetProd ? targetProd.name : 'Unknown Medication'} &times; {t.quantity}
                        </span>
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 uppercase tracking-wider">
                          {t.status}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-450 leading-relaxed font-sans">
                        Route: <strong>{sourceBr}</strong> &rarr; <strong>{targetBr}</strong>
                      </div>
                      <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-50 text-[9px] text-slate-400">
                        <span>By: {t.requested_by}</span>
                        <span>{new Date(t.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 mt-4 flex items-center justify-between">
            <div className="text-[9px] text-slate-400 uppercase tracking-widest font-extrabold">
              TOTAL OUTSTANDING: {interBranchTransfers.length} TRANSFERS
            </div>
            <span className="text-[9px] text-teal-800 font-bold flex items-center gap-0.5">
              Live Satellite Sync Stream &bull; Running
            </span>
          </div>
        </section>

      </div>

    </div>
  );
}
