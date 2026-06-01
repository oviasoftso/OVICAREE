import React, { useState } from 'react';
import {
  Boxes,
  Plus,
  AlertTriangle,
  Calendar,
  FileText,
  Truck,
  ArrowLeftRight,
  TrendingDown,
  TrendingUp,
  Search,
  Check,
  Star,
  Sparkles,
  ChevronRight,
  UserCheck2,
  Lock,
  X,
  BarChart3
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { useApp } from '../context/AppContext';
import { Product, InventoryItem, Supplier, PurchaseOrder, InterBranchTransfer } from '../types';

export function InventoryManager() {
  const {
    currentProfile,
    currentBranch,
    inventory,
    products,
    categories,
    suppliers,
    purchaseOrders,
    purchaseOrderItems,
    interBranchTransfers,
    branches,
    addProduct,
    addInventoryItem,
    addStockAdjustment,
    addPurchaseOrder,
    receivePurchaseOrder,
    addInterBranchTransfer,
    updateInterBranchTransfer,
    addNotification
  } = useApp();

  const [activeTab, setActiveTab] = useState<'catalog' | 'expiry' | 'po' | 'transfers' | 'suppliers'>('catalog');

  // Search controllers
  const [catalogSearch, setCatalogSearch] = useState('');
  const [supplierSearch, setSupplierSearch] = useState('');

  // Forms / Modals openers
  const [showProductModal, setShowProductModal] = useState(false);
  const [showPOModal, setShowPOModal] = useState(false);
  const [showAdjustmentModal, setShowAdjustmentModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);

  // New product form states
  const [newProdName, setNewProdName] = useState('');
  const [newProdGeneric, setNewProdGeneric] = useState('');
  const [newProdBrand, setNewProdBrand] = useState('Standard');
  const [newProdCategory, setNewProdCategory] = useState('cat-antibiotics');
  const [newProdDescription, setNewProdDescription] = useState('');
  const [newProdUnit, setNewProdUnit] = useState('Box of 10 Tablets');
  const [newProdForm, setNewProdForm] = useState('Tablet');
  const [newProdStrength, setNewProdStrength] = useState('500mg');
  const [newProdRx, setNewProdRx] = useState(false);
  const [newProdControlled, setNewProdControlled] = useState(false);
  const [newProdReorderLevel, setNewProdReorderLevel] = useState(15);
  const [newProdReorderQty, setNewProdReorderQty] = useState(50);
  const [newProdTemp, setNewProdTemp] = useState('Below 25°C');
  const [newProdSupplier, setNewProdSupplier] = useState('supp-caps');
  const [newProdCost, setNewProdCost] = useState(5.00);
  const [newProdSell, setNewProdSell] = useState(10.00);

  // New PO states
  const [poSupplier, setPoSupplier] = useState('supp-caps');
  const [poOrderItems, setPoOrderItems] = useState<{ product_id: string; quantity: number; cost: number }[]>([
    { product_id: 'prod-amox', quantity: 50, cost: 6.20 }
  ]);
  const [poNotes, setPoNotes] = useState('');

  // Stock Adjustment states
  const [adjProductId, setAdjProductId] = useState('prod-para');
  const [adjType, setAdjType] = useState<'Addition' | 'Deduction'>('Deduction');
  const [adjQty, setAdjQty] = useState(10);
  const [adjReason, setAdjReason] = useState<'Theft' | 'Damage' | 'Counting Error' | 'Return' | 'Disposal' | 'Other'>('Damage');
  const [adjNotes, setAdjNotes] = useState('');

  // Inter branch transfers states
  const [transProductId, setTransProductId] = useState('prod-amox');
  const [transTargetBranch, setTransTargetBranch] = useState('branch-borrowdale');
  const [transQty, setTransQty] = useState(10);
  const [transNotes, setTransNotes] = useState('');

  // Active PO receipt checker
  const [receivingPoId, setReceivingPoId] = useState<string | null>(null);
  const [receivedPoQtyInputs, setReceivedPoQtyInputs] = useState<Record<string, number>>({});

  if (!currentProfile || !currentBranch) return null;

  // Render Category tag
  const getCategoryName = (catId: string) => categories.find(c => c.id === catId)?.name || 'Unassigned';

  // Catalog tab items
  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
    p.generic_name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
    p.sku.toLowerCase().includes(catalogSearch.toLowerCase())
  );

  // Expiry date categorization items
  const expiryAnalyticList = inventory
    .filter(inv => inv.branch_id === currentBranch.id)
    .map(inv => {
      const prod = products.find(p => p.id === inv.product_id);
      const daysLeft = Math.ceil((new Date(inv.expiry_date).getTime() - new Date('2026-05-26').getTime()) / (1000 * 3600 * 24));
      return { inv, prod, daysLeft };
    })
    .sort((a, b) => a.daysLeft - b.daysLeft); // Earliest expiry first

  // Submit product loader
  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName) return;

    // 1. Create product row
    const resultProd = addProduct({
      name: newProdName,
      generic_name: newProdGeneric,
      brand: newProdBrand,
      category_id: newProdCategory,
      description: newProdDescription,
      unit: newProdUnit,
      dosage_form: newProdForm,
      strength: newProdStrength,
      requires_prescription: newProdRx,
      is_controlled: newProdControlled,
      reorder_level: Number(newProdReorderLevel),
      reorder_quantity: Number(newProdReorderQty),
      storage_temp: newProdTemp,
      supplier_id: newProdSupplier,
      is_active: true,
      image_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=200',
      cost_price: Number(newProdCost),
      selling_price: Number(newProdSell)
    });

    // 2. Automatically seed an inventory batch on this active branch!
    addInventoryItem({
      product_id: resultProd.id,
      branch_id: currentBranch.id,
      batch_number: `B-NEW-${Math.floor(100 + Math.random() * 900)}`,
      expiry_date: '2027-12-31', // Default 2027
      quantity_in_stock: Number(newProdReorderQty),
      cost_price: Number(newProdCost),
      selling_price: Number(newProdSell),
      location_in_store: 'Aisle B1'
    });

    // Clean states
    setNewProdName('');
    setNewProdGeneric('');
    setShowProductModal(false);
    addNotification('System Catalog Recalculated', `${resultProd.name} added and reordered first standard batch to stock.`, 'success');
  };

  // Submit PO
  const handlePOSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const itemsGroup = poOrderItems.map(it => ({
      product_id: it.product_id,
      quantity_ordered: it.quantity,
      quantity_received: 0,
      unit_cost: it.cost,
      total_cost: it.quantity * it.cost
    }));

    const total = itemsGroup.reduce((sum, item) => sum + item.total_cost, 0);

    addPurchaseOrder({
      supplier_id: poSupplier,
      branch_id: currentBranch.id,
      status: 'Sent',
      ordered_by: currentProfile.full_name,
      total_amount: total,
      notes: poNotes,
      order_date: new Date().toISOString().slice(0, 10),
      expected_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10) // 1 week delivery bounds
    }, itemsGroup);

    setShowPOModal(false);
    setPoNotes('');
  };

  // Submit Adjustment
  const handleAdjustmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addStockAdjustment({
      product_id: adjProductId,
      branch_id: currentBranch.id,
      adjustment_type: adjType,
      quantity: adjQty,
      reason: adjReason,
      approved_by: currentProfile.full_name,
      notes: adjNotes
    });
    setShowAdjustmentModal(false);
    setAdjNotes('');
  };

  // Submit transfer
  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addInterBranchTransfer({
      from_branch_id: currentBranch.id,
      to_branch_id: transTargetBranch,
      product_id: transProductId,
      quantity: transQty,
      status: 'Requested',
      requested_by: currentProfile.full_name,
      notes: transNotes
    });
    setShowTransferModal(false);
    setTransNotes('');
  };

  const executePOReceipt = (poId: string) => {
    const listToSend = Object.keys(receivedPoQtyInputs).map(prodId => ({
      product_id: prodId,
      receivedQty: Number(receivedPoQtyInputs[prodId]) || 0
    }));
    receivePurchaseOrder(poId, listToSend);
    setReceivingPoId(null);
    setReceivedPoQtyInputs({});
  };

  return (
    <div className="flex flex-col gap-6 h-full pb-20 md:pb-0">
      
      {/* Horizontal Nav Tabs */}
      <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between select-none">
        <ul className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
          {[
            { id: 'catalog', label: 'Products Catalogue', icon: Boxes },
            { id: 'expiry', label: 'Batch Expiry Dates Tracker', icon: Calendar },
            { id: 'po', label: 'Purchase Orders Logistics', icon: FileText },
            { id: 'transfers', label: 'Inter-Branch Stock Transfers', icon: ArrowLeftRight },
            { id: 'suppliers', label: 'Suppliers Directory', icon: Truck }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <li key={tab.id}>
                <button
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition ${
                    active
                      ? 'bg-teal-800 text-white shadow-sm shadow-teal-900/10'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Global actions row based on Tab */}
        <div className="flex items-center gap-2">
          {activeTab === 'catalog' && (
            <>
              <button
                onClick={() => setShowAdjustmentModal(true)}
                className="px-3 py-2 border border-slate-300 hover:border-slate-400 text-slate-700 hover:text-slate-900 font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer transition bg-white"
              >
                Log Manual Stock Adj
              </button>
              <button
                onClick={() => setShowProductModal(true)}
                className="px-4 py-2 bg-teal-850 hover:bg-teal-750 text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer transition shadow-sm"
              >
                <Plus size={14} /> Add Drug Product
              </button>
            </>
          )}
          {activeTab === 'po' && (
            <button
              onClick={() => setShowPOModal(true)}
              className="px-4 py-2 bg-teal-850 hover:bg-teal-750 text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer transition shadow-sm"
            >
              <Plus size={14} /> Raise Restock PO
            </button>
          )}
          {activeTab === 'transfers' && (
            <button
              onClick={() => setShowTransferModal(true)}
              className="px-4 py-2 bg-teal-850 hover:bg-teal-750 text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer transition shadow-sm"
            >
              <Plus size={14} /> Transfer Request
            </button>
          )}
        </div>
      </div>

      {/* Dynamic Tab Body Container */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        
        {/* TAB 1: Unified TAB catalog */}
        {activeTab === 'catalog' && (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
              <div className="relative max-w-sm w-full">
                <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Quick lookup by active generic composition, brand SKU..."
                  value={catalogSearch}
                  onChange={e => setCatalogSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white border border-slate-250 focus:border-teal-700 focus:bg-white rounded-xl text-xs outline-none transition"
                />
              </div>
              <span className="text-xs font-semibold text-slate-500 font-mono">
                {filteredProducts.length} Items Listed
              </span>
            </div>

            <div className="flex-1 overflow-y-auto w-full">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-250 text-slate-600 font-bold uppercase tracking-wider">
                    <th className="p-4">SKU / Code</th>
                    <th className="p-4">Product Formulation</th>
                    <th className="p-4">Therapeutic Class</th>
                    <th className="p-4">UOM Unit</th>
                    <th className="p-4">Current Branch Quantity</th>
                    <th className="p-4 text-right">Unit Sell Price</th>
                    <th className="p-4 text-center">Controlled Rx</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map(p => {
                    const localBranchQty = inventory
                      .filter(inv => inv.product_id === p.id && inv.branch_id === currentBranch.id)
                      .reduce((sum, item) => sum + item.quantity_in_stock, 0);

                    const isLowStock = localBranchQty <= p.reorder_level;

                    return (
                      <tr key={p.id} className="hover:bg-teal-50/10 cursor-default transition">
                        <td className="p-4 font-mono font-bold text-slate-700">{p.sku}</td>
                        <td className="p-4">
                          <div className="font-bold text-slate-800 text-sm leading-tight">{p.name}</div>
                          <span className="text-[10px] text-slate-400 italic font-medium">{p.generic_name} ({p.dosage_form} &middot; {p.strength})</span>
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-600">
                            {getCategoryName(p.category_id)}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500">{p.unit}</td>
                        <td className="p-4">
                          {localBranchQty === 0 ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 font-bold font-mono">
                              ● OUT OF STOCK
                            </span>
                          ) : isLowStock ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 font-bold font-mono">
                              ● Only {localBranchQty} (Low)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-semibold font-mono">
                              ● {localBranchQty} Units
                            </span>
                          )}
                        </td>
                        <td className="p-4 font-mono font-bold text-slate-800 text-right text-sm">
                          ${p.selling_price.toFixed(2)}
                        </td>
                        <td className="p-4 text-center">
                          {p.requires_prescription ? (
                            <span className="inline-block text-[9px] font-extrabold text-violet-750 bg-violet-50 px-2 py-0.5 rounded border border-violet-100 uppercase tracking-wide">
                              Rx Required
                            </span>
                          ) : (
                            <span className="text-slate-400 text-[10px] font-medium uppercase font-sans">OTC / Public</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: Expiry Date heat calendar summary */}
        {activeTab === 'expiry' && (
          <div className="flex-1 flex flex-col overflow-hidden h-full">
            <div className="p-4 border-b border-slate-200 bg-orange-50/20 flex gap-2.5 items-center">
              <AlertTriangle className="text-orange-500" size={18} />
              <p className="text-xs text-slate-600 leading-normal">
                This report tracks exact batches on the active branch <strong className="font-extrabold">{currentBranch.name}</strong>, sorting critical medical write-off metrics first.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto w-full p-6 space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Visual Analytics */}
                <section className="lg:col-span-8 bg-slate-50/50 rounded-3xl p-6 border border-slate-100">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="font-black text-slate-900 text-[11px] tracking-widest uppercase flex items-center gap-2">
                      <BarChart3 size={14} className="text-teal-600" />
                      Expiry Risk Profile
                    </h4>
                  </div>
                  <div className="h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'Expired', count: expiryAnalyticList.filter(i => i.daysLeft <= 0).length, color: '#f43f5e' },
                        { name: '< 30d', count: expiryAnalyticList.filter(i => i.daysLeft > 0 && i.daysLeft <= 30).length, color: '#fb923c' },
                        { name: '< 90d', count: expiryAnalyticList.filter(i => i.daysLeft > 30 && i.daysLeft <= 90).length, color: '#facc15' },
                        { name: 'Healthy', count: expiryAnalyticList.filter(i => i.daysLeft > 90).length, color: '#10b981' },
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#64748b', fontWeight: 600}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#64748b', fontWeight: 600}} />
                        <Tooltip
                          cursor={{fill: '#f1f5f9'}}
                          contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 700}}
                        />
                        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                          {
                            [1,2,3,4].map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={['#f43f5e', '#fb923c', '#facc15', '#10b981'][index]} />
                            ))
                          }
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </section>

                <div className="lg:col-span-4 flex flex-col gap-4">
                  <article className="border border-rose-100 bg-white p-5 rounded-2xl shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600 font-black">!</div>
                      <h4 className="font-bold text-slate-800 text-xs uppercase tracking-tight">Critical Waste</h4>
                    </div>
                    <div className="text-3xl font-black text-rose-600 font-mono">
                      {expiryAnalyticList.filter(item => item.daysLeft <= 0).length}
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium leading-relaxed mt-1">
                      Batches that have reached or passed their chemical stability limit.
                    </p>
                  </article>

                  <article className="border border-amber-100 bg-white p-5 rounded-2xl shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 font-black">?</div>
                      <h4 className="font-bold text-slate-800 text-xs uppercase tracking-tight">Near Expiry</h4>
                    </div>
                    <div className="text-3xl font-black text-amber-600 font-mono">
                      {expiryAnalyticList.filter(item => item.daysLeft > 0 && item.daysLeft <= 90).length}
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium leading-relaxed mt-1">
                      Items expiring within the next 90 days. Prioritize dispensing.
                    </p>
                  </article>
                </div>
              </div>

              <h4 className="font-black text-slate-900 text-[11px] tracking-widest uppercase px-1">Detailed Batch Audit</h4>
              
              <table className="w-full text-left border-collapse text-xs border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-150 text-slate-600 font-bold uppercase tracking-wider">
                    <th className="p-3">Product Name</th>
                    <th className="p-3">Batch Number</th>
                    <th className="p-3">Expiry Date</th>
                    <th className="p-3 text-center">Remaining Quantity</th>
                    <th className="p-3">Status Gauge</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {expiryAnalyticList.map((row, idx) => {
                    if (!row.prod) return null;
                    const isExpired = row.daysLeft <= 0;
                    const isSoon = row.daysLeft > 0 && row.daysLeft <= 90;

                    return (
                      <tr key={idx} className="hover:bg-slate-50 transition">
                        <td className="p-3 font-semibold text-slate-800">{row.prod.name}</td>
                        <td className="p-3 font-mono font-bold text-slate-500">{row.inv.batch_number}</td>
                        <td className="p-3 font-mono font-bold text-slate-800">{row.inv.expiry_date}</td>
                        <td className="p-3 font-mono text-center font-bold text-slate-800">{row.inv.quantity_in_stock}</td>
                        <td className="p-3">
                          {isExpired ? (
                            <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-800 font-bold text-[10px] tracking-wide uppercase">
                              EXPIRED ({Math.abs(row.daysLeft)} days ago)
                            </span>
                          ) : isSoon ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 font-bold text-[10px] tracking-wide uppercase">
                              Expiring soon ({row.daysLeft} days left)
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold text-[10px] tracking-wide uppercase">
                              Healthy ({row.daysLeft} days left)
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: PO Restocking Flow */}
        {activeTab === 'po' && (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Purchase logistics Orders tracker</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-50 rounded border border-amber-100 text-amber-700 font-bold">Requires Verification</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
              {purchaseOrders.length === 0 ? (
                <div className="text-center p-8 text-slate-400 text-xs">No active PO tracks registered.</div>
              ) : (
                purchaseOrders.map(po => {
                  const supplierName = suppliers.find(s => s.id === po.supplier_id)?.name || 'Generic Supplier';
                  const poItems = purchaseOrderItems.filter(item => item.po_id === po.id);
                  const isDraft = po.status === 'Draft' || po.status === 'Sent';

                  return (
                    <article key={po.id} className="border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition bg-white flex flex-col md:flex-row justify-between gap-4">
                      <div className="flex-1 flex flex-col gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="text-[10px] font-black text-slate-500 font-mono px-2 py-1 bg-slate-50 border rounded-lg">
                            {po.po_number}
                          </span>
                          <span className="text-xs font-bold text-slate-800 font-display">
                            Restock: <strong className="text-teal-850">{supplierName}</strong>
                          </span>
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wide border ${
                            po.status === 'Fully Received'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
                              : po.status === 'Partially Received'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-indigo-50 text-indigo-805 border-indigo-200'
                          }`}>
                            {po.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[11px] text-slate-500 font-medium">
                          <div>Purchasing Branch: <strong className="text-slate-850 font-sans">{po.branch_id}</strong></div>
                          <div>Raised By: <strong className="text-slate-850 font-sans">{po.ordered_by}</strong></div>
                          <div>Total Val: <strong className="text-slate-850 font-sans">${po.total_amount.toFixed(2)}</strong></div>
                          <div>Delivery Due: <strong className="text-slate-850 font-sans">{po.expected_date}</strong></div>
                        </div>

                        {/* PO Item lines detail list */}
                        <div className="border border-slate-100 border-dashed rounded-lg p-2.5 bg-slate-50/20 mt-2">
                          <div className="flex justify-between font-bold text-[10px] text-slate-400 uppercase border-b border-slate-100 pb-1 mb-1.5 leading-none">
                            <span>Item Form</span>
                            <span>Ordered vs Recv</span>
                          </div>
                          {poItems.map(item => {
                            const pName = products.find(p => p.id === item.product_id)?.name || 'Unknown item';
                            return (
                              <div key={item.id} className="flex justify-between py-1 text-[11px]">
                                <span>{pName}</span>
                                <span className="font-mono font-bold text-slate-700">{item.quantity_ordered} ordered / {item.quantity_received} received</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Receive Good controls */}
                      {po.status !== 'Fully Received' && (
                        <div className="flex flex-col justify-center gap-2 items-end">
                          {receivingPoId === po.id ? (
                            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 w-full max-w-xs flex flex-col gap-2 shadow-inner">
                              <h5 className="font-bold text-[10px] text-slate-400 uppercase tracking-widest mb-1">Acknowledge Receipts</h5>
                              {poItems.map(item => {
                                const pName = products.find(p => p.id === item.product_id)?.name || 'Unknown';
                                return (
                                  <div key={item.id} className="flex items-center justify-between gap-3">
                                    <span className="text-[10px] truncate max-w-[120px]">{pName}</span>
                                    <input
                                      type="number"
                                      min="0"
                                      placeholder="Qty"
                                      value={receivedPoQtyInputs[item.product_id] ?? ''}
                                      onChange={e => setReceivedPoQtyInputs({
                                        ...receivedPoQtyInputs,
                                        [item.product_id]: Number(e.target.value)
                                      })}
                                      className="w-16 px-1.5 py-1 bg-white border border-slate-200 text-xs text-center font-mono rounded"
                                    />
                                  </div>
                                );
                              })}
                              <div className="flex gap-2 justify-end mt-2 leading-none">
                                <button
                                  onClick={() => setReceivingPoId(null)}
                                  className="px-2 py-1 text-[10px] hover:bg-slate-200 bg-slate-200/50 rounded cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => executePOReceipt(po.id)}
                                  className="px-3.5 py-1 bg-teal-850 text-white font-bold text-[10px] rounded hover:bg-teal-750 cursor-pointer"
                                >
                                  Save Loads
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setReceivingPoId(po.id);
                                // Prefill inputs with ordered quantities
                                const prefill: typeof receivedPoQtyInputs = {};
                                poItems.forEach(it => {
                                  prefill[it.product_id] = it.quantity_ordered - it.quantity_received;
                                });
                                setReceivedPoQtyInputs(prefill);
                              }}
                              className="px-4 py-2 bg-emerald-700 text-xs font-bold text-white rounded-xl hover:bg-emerald-600 transition flex items-center gap-1 cursor-pointer"
                            >
                              Receive Shipments
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 4: Inter Branch transfers */}
        {activeTab === 'transfers' && (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center text-xs text-slate-500 font-semibold uppercase tracking-wider">
              <span>Security Inter-Branch stock transfer requests tracker</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {interBranchTransfers.length === 0 ? (
                <div className="text-center p-8 text-slate-400 text-xs">No active transfer requests recorded.</div>
              ) : (
                interBranchTransfers.map(t => {
                  const pName = products.find(p => p.id === t.product_id)?.name || 'Unknown item';
                  const originName = branches.find(b => b.id === t.from_branch_id)?.code || t.from_branch_id;
                  const targetName = branches.find(b => b.id === t.to_branch_id)?.code || t.to_branch_id;

                  const isOriginManager = currentBranch.id === t.from_branch_id;
                  const canAcknowledge = currentBranch.id === t.to_branch_id && t.status === 'Approved';

                  return (
                    <article key={t.id} className="border border-slate-150 p-4 rounded-xl shadow-sm bg-white flex items-center justify-between">
                      <div className="flex-1 flex flex-col gap-1 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-slate-800 leading-none">{pName}</span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-mono font-bold text-slate-600">Qty: {t.quantity}</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            t.status === 'Received'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
                              : t.status === 'Requested'
                              ? 'bg-blue-50 text-blue-800 border-blue-200 animate-pulse'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}>
                            {t.status}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1 leading-normal">
                          Origin: <strong className="text-slate-800 font-sans">{originName}</strong> &rarr; Target: <strong className="text-slate-800 font-sans">{targetName}</strong>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">Raised by: {t.requested_by} &middot; Notes: {t.notes}</div>
                      </div>

                      {/* Pending Operations Approval Workflow Button */}
                      <div className="flex items-center gap-1.5">
                        {t.status === 'Requested' && isOriginManager && (
                          <div className="flex gap-1">
                            <button
                              onClick={() => {
                                updateInterBranchTransfer(t.id, 'Cancelled');
                                addNotification('Reallocation Denied', 'Transfer request cancelled by origin manager.', 'warning');
                              }}
                              className="px-2.5 py-1.5 text-xs text-rose-600 border border-slate-200 hover:bg-rose-50 rounded-xl cursor-pointer"
                            >
                              Deny
                            </button>
                            <button
                              onClick={() => {
                                updateInterBranchTransfer(t.id, 'Approved', currentProfile.full_name);
                                addNotification('Reallocation Approved', 'Transfer approved! Stock is now "In Transit".', 'success');
                              }}
                              className="px-3.5 py-1.5 text-xs bg-teal-850 hover:bg-teal-750 text-white font-bold rounded-xl cursor-pointer"
                            >
                              Approve Launch
                            </button>
                          </div>
                        )}

                        {t.status === 'Approved' && canAcknowledge && (
                          <button
                            onClick={() => {
                              updateInterBranchTransfer(t.id, 'Received');
                              addNotification('Reallocation Completed', 'Acknowledged transfer receipts. Local stock adjusted.', 'success');
                            }}
                            className="px-3.5 py-1.5 text-xs bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-xl cursor-pointer"
                          >
                            Confirm Receipts
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 5: Supplier details card directory */}
        {activeTab === 'suppliers' && (
          <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {suppliers.map(s => {
                const totalOrdersCount = purchaseOrders.filter(p => p.supplier_id === s.id).length;
                return (
                  <article key={s.id} className="bg-white border border-slate-150 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition">
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-[9px] uppercase tracking-wider font-extrabold text-teal-800 bg-teal-50 px-2.5 py-1.5 rounded-lg border border-teal-100/30">
                          {s.payment_terms} Terms
                        </span>
                        
                        {/* Interactive ratings scale display */}
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star
                              key={idx}
                              size={11}
                              className={idx < s.rating ? "text-amber-500 fill-amber-500" : "text-slate-250"}
                            />
                          ))}
                        </div>
                      </div>

                      <h4 className="font-bold text-slate-800 text-sm font-display mb-1">{s.name}</h4>
                      <p className="text-[11px] text-slate-500 leading-normal mb-3">{s.notes}</p>

                      <div className="flex flex-col gap-1.5 text-[10px] text-slate-400 font-medium">
                        <div>Contact Representative: <strong className="text-slate-700 font-sans">{s.contact_person}</strong></div>
                        <div>Email Support: <strong className="text-slate-700 font-sans">{s.email}</strong></div>
                        <div>Mobile Support phone: <strong className="text-slate-700 font-sans font-mono">{s.phone}</strong></div>
                      </div>
                    </div>

                    <div className="border-t border-slate-50 pt-3 mt-4 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Logistics Orders Raised: <strong className="text-slate-800 font-mono font-bold">{totalOrdersCount} POs</strong></span>
                      <ChevronRight size={14} className="text-slate-400" />
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* MODAL 1: ADD PRODUCT & SEED FIRST BATCH */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto select-none">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative my-8">
            <button
              onClick={() => setShowProductModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={16} />
            </button>
            
            <h3 className="text-sm font-extrabold text-slate-800 mb-4 font-display uppercase tracking-wider">
              Create New Drug / Medical Entry Product
            </h3>

            <form onSubmit={handleProductSubmit} className="grid grid-cols-2 gap-4 text-xs font-sans">
              
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Product Brand/Commercial Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ventolin Asthma Inhaler"
                  value={newProdName}
                  onChange={e => setNewProdName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 focus:bg-white rounded-xl outline-none text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Generic Chemical Compound</label>
                <input
                  type="text"
                  placeholder="e.g. Salbutamol Sulfate"
                  value={newProdGeneric}
                  onChange={e => setNewProdGeneric(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 focus:bg-white rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Therapeutic Category</label>
                <select
                  value={newProdCategory}
                  onChange={e => setNewProdCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 focus:bg-white rounded-xl outline-none cursor-pointer"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Dosage Form</label>
                <input
                  type="text"
                  placeholder="e.g. Aerosol, Capsule, Suspension"
                  value={newProdForm}
                  onChange={e => setNewProdForm(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 focus:bg-white rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Strength Formulation</label>
                <input
                  type="text"
                  placeholder="e.g. 500mg, 100mcg"
                  value={newProdStrength}
                  onChange={e => setNewProdStrength(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 focus:bg-white rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Reorder Threshold Warn Level</label>
                <input
                  type="number"
                  value={newProdReorderLevel}
                  onChange={e => setNewProdReorderLevel(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 focus:bg-white rounded-xl outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Initial restocking Batch quantity</label>
                <input
                  type="number"
                  value={newProdReorderQty}
                  onChange={e => setNewProdReorderQty(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 focus:bg-white rounded-xl outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Unit Cost Price ($)</label>
                <input
                  type="number"
                  step="0.1"
                  value={newProdCost}
                  onChange={e => setNewProdCost(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 focus:bg-white rounded-xl outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Corporate Selling Price ($)</label>
                <input
                  type="number"
                  step="0.1"
                  value={newProdSell}
                  onChange={e => setNewProdSell(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 focus:bg-white rounded-xl outline-none font-mono"
                />
              </div>

              <div className="flex gap-4 col-span-2 pt-2 border-t border-slate-100 mb-3 select-none justify-start">
                <label className="flex items-center gap-1.5 font-bold text-[10px] text-slate-500 uppercase tracking-wider cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={newProdRx}
                    onChange={e => setNewProdRx(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-350 accent-teal-800"
                  />
                  Requires prescription?
                </label>
                <label className="flex items-center gap-1.5 font-bold text-[10px] text-slate-500 uppercase tracking-wider cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={newProdControlled}
                    onChange={e => setNewProdControlled(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-350 accent-teal-800"
                  />
                  Controlled Drug Substance?
                </label>
              </div>

              <div className="col-span-2 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-3.5 py-1.5 border border-slate-250 text-slate-605 rounded-xl text-xs hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-teal-850 hover:bg-teal-750 text-white font-bold rounded-xl text-xs cursor-pointer flex items-center gap-1 shadow-sm"
                >
                  <Sparkles size={13} /> Complete Entry
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: WRITE RESTOCK PURCHASE ORDER */}
      {showPOModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowPOModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={16} />
            </button>
            <h3 className="text-sm font-extrabold text-slate-800 mb-4 font-display uppercase tracking-wider">Raise Restock Logistics Form</h3>
            <form onSubmit={handlePOSubmit} className="flex flex-col gap-3.5 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Target Supplier Partner</label>
                <select
                  value={poSupplier}
                  onChange={e => setPoSupplier(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl outline-none cursor-pointer"
                >
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Drug Item Restocked</label>
                <select
                  onChange={e => {
                    const matchedId = e.target.value;
                    const prodInfo = products.find(p => p.id === matchedId)!;
                    setPoOrderItems([{
                      product_id: matchedId,
                      quantity: 100,
                      cost: prodInfo.cost_price
                    }]);
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl outline-none cursor-pointer"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 font-sans">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Order Quantity</label>
                  <input
                    type="number"
                    value={poOrderItems[0]?.quantity || 100}
                    onChange={e => {
                      const list = [...poOrderItems];
                      list[0].quantity = Number(e.target.value);
                      setPoOrderItems(list);
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Cost Per Unit Box ($)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={poOrderItems[0]?.cost || 5.0}
                    onChange={e => {
                      const list = [...poOrderItems];
                      list[0].cost = Number(e.target.value);
                      setPoOrderItems(list);
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl font-mono outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Logistics / Dispensation Notes</label>
                <textarea
                  placeholder="Need critical penicillin or cardiovascular stocks as soon as possible..."
                  value={poNotes}
                  onChange={e => setPoNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl outline-none h-16 resize-none"
                />
              </div>

              <div className="flex gap-2 justify-end mt-2 leading-none">
                <button
                  type="button"
                  onClick={() => setShowPOModal(false)}
                  className="px-3.5 py-1.5 border border-slate-250 text-slate-600 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-teal-850 hover:bg-teal-750 text-white font-bold rounded-xl cursor-pointer shadow-sm"
                >
                  Raise Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: MANUAL ADJUSTMENT */}
      {showAdjustmentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAdjustmentModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={16} />
            </button>
            <h3 className="text-sm font-extrabold text-slate-800 mb-4 font-display uppercase tracking-wider">Log Manual Quantity Adjust</h3>

            <form onSubmit={handleAdjustmentSubmit} className="flex flex-col gap-3.5 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Target Product Item</label>
                <select
                  value={adjProductId}
                  onChange={e => setAdjProductId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl cursor-pointer"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3.5 font-sans">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Direction</label>
                  <select
                    value={adjType}
                    onChange={e => setAdjType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl cursor-pointer"
                  >
                    <option value="Addition">Addition (+)</option>
                    <option value="Deduction">Deduction (-)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Dose Units Count</label>
                  <input
                    type="number"
                    value={adjQty}
                    onChange={e => setAdjQty(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Reason code</label>
                <select
                  value={adjReason}
                  onChange={e => setAdjReason(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl cursor-pointer"
                >
                  <option value="Damage">Damage</option>
                  <option value="Theft">Theft</option>
                  <option value="Counting Error">Counting Error</option>
                  <option value="Disposal">Chemical Disposal / Expiry</option>
                  <option value="Return">Supplier Return</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Filing Notes</label>
                <textarea
                  placeholder="Explain why manual adjustments are requested..."
                  value={adjNotes}
                  onChange={e => setAdjNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl outline-none h-16 resize-none"
                />
              </div>

              <div className="flex gap-2 justify-end mt-2 leading-none">
                <button
                  type="button"
                  onClick={() => setShowAdjustmentModal(false)}
                  className="px-3.5 py-1.5 border border-slate-250 text-slate-605 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-teal-850 hover:bg-teal-750 text-white font-bold rounded-xl cursor-pointer"
                >
                  Commit Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: INTER BRANCH TRANSFER */}
      {showTransferModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowTransferModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={16} />
            </button>
            <h3 className="text-sm font-extrabold text-slate-800 mb-4 font-display uppercase tracking-wider flex items-center gap-1.5">
              <span>Raise Transfer Request</span>
            </h3>

            <form onSubmit={handleTransferSubmit} className="flex flex-col gap-3.5 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Target Product</label>
                <select
                  value={transProductId}
                  onChange={e => setTransProductId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl cursor-pointer animate-highlight"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Source / Origin Target Branch</label>
                <select
                  value={transTargetBranch}
                  onChange={e => setTransTargetBranch(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl cursor-pointer"
                >
                  {branches.filter(b => b.id !== currentBranch.id).map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Transfer Units (Quantity)</label>
                <input
                  type="number"
                  value={transQty}
                  onChange={e => setTransQty(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Transfer Reason Notes</label>
                <textarea
                  placeholder="e.g. Out of stock amoxicillin at Harare CBD, Borrowdale has excess. Reallocating..."
                  value={transNotes}
                  onChange={e => setTransNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 text-xs rounded-xl outline-none h-16 resize-none"
                />
              </div>

              <div className="flex gap-2 justify-end mt-2 leading-none">
                <button
                  type="button"
                  onClick={() => setShowTransferModal(false)}
                  className="px-3.5 py-1.5 border border-slate-250 text-slate-600 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-teal-850 hover:bg-teal-750 text-white font-bold rounded-xl cursor-pointer shadow-sm"
                >
                  Raise Proposal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
