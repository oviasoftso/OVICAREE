import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Users,
  Printer,
  X,
  Bookmark,
  AlertTriangle,
  History,
  Phone,
  FileCheck2,
  QrCode
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Product, Patient, Prescription } from '../types';
import { CartItem } from './pos/CartItem';
import { ProductCard } from './pos/ProductCard';
import { CheckoutSummary } from './pos/CheckoutSummary';

export function PosTerminal() {
  const {
    currentProfile,
    currentBranch,
    inventory,
    products,
    patients,
    prescriptions,
    cart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    checkoutPOS,
    heldCarts,
    holdCurrentCart,
    resumeHeldCart,
    deleteHeldCart,
    addNotification,
    drugInteractions,
    settings
  } = useApp();

  // Search filter states
  const [productQuery, setProductQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [patientSearchQuery, setPatientSearchQuery] = useState('');

  // Selected entities bindings
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);

  // POS transaction calculations
  const [discountValue, setDiscountValue] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card' | 'Mobile Money' | 'Insurance' | 'Split'>('Cash');
  const [cashReceived, setCashReceived] = useState<number | string>('');
  const [transactionNotes, setTransactionNotes] = useState('');

  // Held Cart UI toggler
  const [showHoldDialog, setShowHoldDialog] = useState(false);
  const [holdCartName, setHoldCartName] = useState('');
  const [showSuspendedMenu, setShowSuspendedMenu] = useState(false);

  // Receipt Modal toggler
  const [printedReceipt, setPrintedReceipt] = useState<any>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  // Allergy / Interaction Warning Modal overlay
  const [alertMatches, setAlertMatches] = useState<{ type: 'allergy' | 'interaction'; title: string; body: string }[]>([]);

  // Simulation input for rapid scanning
  const [barcodeScanInput, setBarcodeScanInput] = useState('');

  // Focus simulation
  const barcodeRef = useRef<HTMLInputElement>(null);

  // Compute subtotal, tax and total
  const subtotal = cart.reduce((accum, item) => accum + item.product.selling_price * item.quantity, 0);
  const taxRate = parseFloat(settings.find(s => s.key === 'tax_rate_percentage')?.value || '15') / 100;
  const taxAmount = parseFloat(((subtotal - discountValue) * taxRate).toFixed(2));
  const finalTotal = parseFloat((subtotal - discountValue + taxAmount).toFixed(2));
  const roundedTotal = parseFloat(finalTotal.toFixed(2));
  const balanceDue = typeof cashReceived === 'number' ? Math.max(0, cashReceived - roundedTotal) : 0;

  // Filter products scoped to CURRENT branch inventory
  const filteredInventory = inventory.filter(item => {
    // filter branch inventory only
    if (item.branch_id !== currentBranch?.id) return false;
    // stock count must be greater than or equal to 0
    if (item.quantity_in_stock <= 0) return false;

    // Join with products catalog
    const productInfo = products.find(p => p.id === item.product_id);
    if (!productInfo) return false;

    // category check
    if (selectedCategoryId !== 'all' && productInfo.category_id !== selectedCategoryId) return false;

    // text query match
    if (productQuery) {
      const query = productQuery.toLowerCase();
      const skuMatch = productInfo.sku.toLowerCase().includes(query);
      const nameMatch = productInfo.name.toLowerCase().includes(query);
      const genericMatch = productInfo.generic_name.toLowerCase().includes(query);
      return skuMatch || nameMatch || genericMatch;
    }

    return true;
  });

  // Group filtered inventory items by product ID (picking highest stock or earliest expiry to optimize)
  const productCards = filteredInventory.reduce((acc: { product: Product; inventoryRow: any }[], invRow) => {
    const parentProd = products.find(p => p.id === invRow.product_id);
    if (parentProd) {
      // Avoid duplicate product listing on main grid, consolidate batch quantities
      const existing = acc.find(item => item.product.id === parentProd.id);
      if (!existing) {
        acc.push({ product: parentProd, inventoryRow: invRow });
      }
    }
    return acc;
  }, []);

  // Monitor cart additions for ALLERGIES and drug interactions
  useEffect(() => {
    if (cart.length === 0) {
      setAlertMatches([]);
      return;
    }

    const currentAlerts: typeof alertMatches = [];

    // Allergy check
    if (selectedPatient && selectedPatient.allergies && selectedPatient.allergies.length > 0) {
      cart.forEach(item => {
        // match brand name, generic name or generic keywords e.g. Penicillin vs Amoxicillin
        const isAllergicGeneric = selectedPatient.allergies.some(allg =>
          item.product.generic_name.toLowerCase().includes(allg.toLowerCase()) ||
          item.product.name.toLowerCase().includes(allg.toLowerCase())
        );
        if (isAllergicGeneric) {
          currentAlerts.push({
            type: 'allergy',
            title: `Critical Patient Allergy Match`,
            body: `Patient ${selectedPatient.full_name} is allergic to drug compound "${item.product.generic_name}". Highly advise against dispensing this item!`
          });
        }
      });
    }

    // Drug Interaction check inside cart (comparing all pairs in cart)
    for (let i = 0; i < cart.length; i++) {
      for (let j = i + 1; j < cart.length; j++) {
        const prodA = cart[i].product.id;
        const prodB = cart[j].product.id;

        const matchingInteraction = drugInteractions.find(it =>
          (it.drug_a_id === prodA && it.drug_b_id === prodB) ||
          (it.drug_a_id === prodB && it.drug_b_id === prodA)
        );

        if (matchingInteraction) {
          currentAlerts.push({
            type: 'interaction',
            title: `Severe Drug Interaction [${matchingInteraction.severity}]`,
            body: `${cart[i].product.name} interacts directly with ${cart[j].product.name}. ${matchingInteraction.description}`
          });
        }
      }
    }

    setAlertMatches(currentAlerts);
  }, [cart, selectedPatient, drugInteractions]);

  // Barcode rapid scan simulation trigger
  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeScanInput) return;

    // Search product inside current branch inventory by exact SKU
    const matchedInvRow = inventory.find(inv => {
      if (inv.branch_id !== currentBranch?.id) return false;
      const prodInfo = products.find(p => p.id === inv.product_id);
      return prodInfo && prodInfo.sku.toLowerCase() === barcodeScanInput.toLowerCase();
    });

    if (matchedInvRow) {
      const prodInfo = products.find(p => p.id === matchedInvRow.product_id)!;
      addToCart(prodInfo, matchedInvRow);
      setBarcodeScanInput('');
      addNotification('Barcode Scanned', `Scanned and added item ${prodInfo.name}`, 'success');
    } else {
      addNotification('Barcode Non-Match', `No drug item with SKU/Barcode "${barcodeScanInput}" located on branch inventory.`, 'warning');
      setBarcodeScanInput('');
    }
  };

  const handleCheckoutSubmit = () => {
    const saleObj = checkoutPOS(
      paymentMethod,
      selectedPatient?.id,
      selectedPrescription?.id,
      Number(cashReceived) || 0,
      discountValue,
      transactionNotes
    );

    if (saleObj) {
      setPrintedReceipt({
        sale: saleObj,
        cartSnapshot: [...cart],
        patient: selectedPatient,
        prescription: selectedPrescription
      });
      setCashReceived('');
      setDiscountValue(0);
      setTransactionNotes('');
      setSelectedPatient(null);
      setSelectedPrescription(null);
      setShowReceiptModal(true);
    }
  };

  // Quick Bind Prescription
  const bindPrescription = (rx: Prescription) => {
    setSelectedPrescription(rx);
    // Auto bind patient
    const pat = patients.find(p => p.id === rx.patient_id);
    if (pat) setSelectedPatient(pat);

    // Auto pull prescription products into shopping cart if stock is present on branch!
    // Get Rx items
    const rxItems = useApp().prescriptionItems.filter(item => item.prescription_id === rx.id);
    let addedItemsCount = 0;

    rxItems.forEach(rxItem => {
      // Find matching product with inventory stock for current branch
      const matchedInv = inventory.find(inv => inv.product_id === rxItem.product_id && inv.branch_id === currentBranch?.id && inv.quantity_in_stock > 0);
      const parentProd = products.find(p => p.id === rxItem.product_id);

      if (matchedInv && parentProd) {
        // Auto-add matching quantities up to prescription size
        for (let q = 0; q < rxItem.quantity_prescribed; q++) {
          addToCart(parentProd, matchedInv);
        }
        addedItemsCount++;
      }
    });

    if (addedItemsCount > 0) {
      addNotification('Prescription Bound', `Pulled ${addedItemsCount} verified drug items into checkout cart.`, 'success');
    } else {
      addNotification('Stock Deficit Alert', `No local inventory batches located matching prescription drugs. Reallocate from other branch or raise PO.`, 'warning');
    }
  };

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-4 lg:gap-6 h-full lg:overflow-hidden overflow-y-auto pb-20 md:pb-0">
      
      {/* LEFT PANEL: POS Cartesian Terminal (60%) */}
      <section className="col-span-1 lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col min-h-[500px] lg:h-full lg:overflow-hidden">
        
        {/* Cart Header Panel */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-teal-800 text-emerald-400 font-bold text-xs font-mono">
              POS-LINE
            </span>
            <span className="text-xs font-bold text-slate-700 font-display">Active Sales Receipt</span>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Suspended Sales Manager */}
            {heldCarts.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setShowSuspendedMenu(!showSuspendedMenu)}
                  className="px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                >
                  <History size={12} />
                  <span>Held ({heldCarts.length})</span>
                </button>

                {showSuspendedMenu && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden z-20">
                    <div className="p-2 border-b border-slate-100 bg-slate-50 text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">
                      Suspended Sales Queue
                    </div>
                    <div className="flex flex-col max-h-48 overflow-y-auto">
                      {heldCarts.map(hc => (
                        <div key={hc.id} className="p-2.5 border-b border-slate-50 flex items-center justify-between text-xs hover:bg-slate-50">
                          <div>
                            <div className="font-extrabold text-slate-800">{hc.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">{new Date(hc.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                resumeHeldCart(hc.id);
                                setShowSuspendedMenu(false);
                              }}
                              className="px-2 py-1 rounded bg-teal-800 text-white font-bold text-[10px] cursor-pointer"
                            >
                              Retrieve
                            </button>
                            <button
                              onClick={() => deleteHeldCart(hc.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => {
                if (cart.length > 0) {
                  setShowHoldDialog(true);
                } else {
                  addNotification('Empty Cart Action', 'Must have drug products in cart to suspend.', 'warning');
                }
              }}
              className="px-2.5 py-1 text-[11px] font-semibold border border-slate-300 hover:border-slate-400 rounded-lg hover:bg-white text-slate-600 cursor-pointer flex items-center gap-1 transition"
            >
              <Bookmark size={11} /> Hold Sale
            </button>
            <button
              onClick={clearCart}
              className="px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer transition"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Bind Patient or Prescription Overlay Drawer */}
        <div className="p-3 border-b border-slate-100 flex flex-wrap items-center gap-3 bg-white justify-between">
          <div className="flex items-center gap-4 flex-1">
            {/* Patient Picker Selection */}
            {selectedPatient ? (
              <div className="flex items-center gap-2 bg-teal-50 border border-teal-200/50 px-3 py-1.5 rounded-xl text-teal-950 font-sans text-xs">
                <Users size={12} className="text-teal-700" />
                <span>Patient: <strong className="font-extrabold">{selectedPatient.full_name}</strong></span>
                {selectedPatient.loyalty_points > 0 && (
                  <span className="text-[10px] text-teal-600 bg-teal-100 px-1.5 rounded font-bold font-mono">
                    {selectedPatient.loyalty_points} pts
                  </span>
                )}
                <button
                  onClick={() => {
                    setSelectedPatient(null);
                    setSelectedPrescription(null);
                  }}
                  className="p-0.5 text-teal-800 hover:text-rose-600 hover:bg-teal-100 rounded cursor-pointer ml-1"
                >
                  <X size={10} />
                </button>
              </div>
            ) : (
              <div className="relative flex-1 max-w-xs">
                <Users size={14} className="absolute left-3 top-2.5 text-slate-450" />
                <input
                  type="text"
                  placeholder="Bind Customer (PAT-XXXX, phone, name)"
                  value={patientSearchQuery}
                  onChange={e => setPatientSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 focus:border-teal-700 focus:bg-white rounded-xl text-xs outline-none transition"
                />
                
                {patientSearchQuery && (
                  <div className="absolute left-0 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-20 max-h-40 overflow-y-auto">
                    {patients
                      .filter(p =>
                        p.full_name.toLowerCase().includes(patientSearchQuery.toLowerCase()) ||
                        p.patient_code.toLowerCase().includes(patientSearchQuery.toLowerCase()) ||
                        p.phone.includes(patientSearchQuery)
                      )
                      .map(p => (
                        <button
                          key={p.id}
                          onClick={() => {
                            setSelectedPatient(p);
                            setPatientSearchQuery('');
                          }}
                          className="w-full text-left p-2.5 hover:bg-slate-50 border-b border-slate-50 text-xs flex justify-between items-center cursor-pointer"
                        >
                          <div>
                            <div className="font-bold text-slate-800">{p.full_name}</div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">{p.patient_code} &middot; {p.phone}</div>
                          </div>
                          {p.allergies.length > 0 && (
                            <span className="text-[9px] font-semibold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded font-sans uppercase">
                              Allergies
                            </span>
                          )}
                        </button>
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* Bound Prescription Tag */}
            {selectedPrescription && (
              <div className="flex items-center gap-1.5 bg-violet-50 border border-violet-100 px-3 py-1.5 rounded-xl text-violet-950 font-sans text-xs">
                <FileCheck2 size={12} className="text-violet-700 focus-emerald" />
                <span>Rx Code: <strong className="font-extrabold">{selectedPrescription.prescription_number}</strong></span>
                <button
                  onClick={() => setSelectedPrescription(null)}
                  className="p-0.5 text-violet-700 hover:text-rose-600 hover:bg-violet-100 rounded cursor-pointer ml-1"
                >
                  <X size={10} />
                </button>
              </div>
            )}
          </div>

          {/* Quick Bind Prescriptions Dropdown when unassigned */}
          {!selectedPrescription && (
            <div className="relative">
              <select
                onChange={e => {
                  const val = e.target.value;
                  const rx = prescriptions.find(r => r.id === val);
                  if (rx) bindPrescription(rx);
                }}
                className="px-2.5 py-1.5 rounded-xl border border-slate-250 bg-slate-50 text-xs text-slate-600 outline-none hover:border-slate-350 cursor-pointer"
                defaultValue=""
              >
                <option value="" disabled>Bind Pending prescription</option>
                {prescriptions
                  .filter(r => r.status === 'Pending' && r.branch_id === currentBranch?.id)
                  .map(r => {
                    const patientName = patients.find(p => p.id === r.patient_id)?.full_name || 'Generic Patient';
                    return (
                      <option key={r.id} value={r.id}>
                        {r.prescription_number} ({patientName})
                      </option>
                    );
                  })}
              </select>
            </div>
          )}
        </div>

        {/* Allergy and drug interaction banner alert tracker if populated */}
        {alertMatches.length > 0 && (
          <div className="bg-rose-50 border-b border-rose-100 px-4 py-3 flex flex-col gap-2">
            {alertMatches.map((alert, idx) => (
              <div key={idx} className="flex gap-2.5 text-xs text-rose-950">
                <AlertTriangle size={15} className="text-rose-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="font-extrabold font-display leading-tight">{alert.title}</strong>
                  <p className="text-[11px] text-rose-800 leading-relaxed mt-0.5">{alert.body}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Shopping Cart List Operations Area */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 min-h-[140px] bg-slate-50/30">
          {cart.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400 p-8">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4 text-2xl">📥</div>
              <h5 className="font-extrabold text-slate-700 font-display text-sm uppercase tracking-wider">Cart is Empty</h5>
              <p className="text-xs max-w-[200px] mt-2 leading-relaxed font-medium">
                Select products from the catalog to build a medical dispensing receipt.
              </p>
            </div>
          ) : (
            cart.map(item => (
              <CartItem
                key={item.id}
                item={item}
                updateQuantity={updateCartQuantity}
                remove={removeFromCart}
              />
            ))
          )}
        </div>

        {/* Pricing Totals & Checkout Actions panel */}
        <div className="p-6 border-t border-slate-200 bg-white">
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            {/* Discount input setter */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Discount Amount</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-400 font-mono text-xs">$</span>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  placeholder="0.00"
                  value={discountValue || ''}
                  onChange={e => setDiscountValue(Math.max(0, Number(e.target.value)))}
                  className="w-full pl-7 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-teal-700 font-mono transition-colors"
                />
              </div>
            </div>

            {/* Payment Method Option */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-teal-700 font-bold cursor-pointer transition-colors"
              >
                <option value="Cash">Cash (USD)</option>
                <option value="Card">Debit/Credit Card</option>
                <option value="Mobile Money">Mobile Money</option>
                <option value="Insurance">Insurance Provider</option>
                <option value="Split">Split Payment</option>
              </select>
            </div>

            {/* If cash selected, show cash received helper */}
            {paymentMethod === 'Cash' && (
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Cash Tendered</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 font-mono text-xs">$</span>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={cashReceived}
                    onChange={e => setCashReceived(Number(e.target.value))}
                    className="w-full pl-7 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-teal-700 font-mono transition-colors"
                  />
                </div>
              </div>
            )}
          </div>

          <CheckoutSummary
            subtotal={subtotal}
            discount={discountValue}
            tax={taxAmount}
            total={roundedTotal}
            paymentMethod={paymentMethod}
            cashReceived={cashReceived}
            balanceDue={balanceDue}
            onCheckout={handleCheckoutSubmit}
            disabled={cart.length === 0}
          />
        </div>

      </section>

      {/* RIGHT PANEL: Dynamic Products Catalog Selector (40%) */}
      <section className="col-span-1 lg:col-span-5 flex flex-col h-full overflow-hidden bg-white border border-slate-200 rounded-2xl shadow-sm">
        
        {/* Products Search & Barcode Sim Header */}
        <div className="p-4 border-b border-slate-200 flex flex-col gap-3">
          
          {/* Barcode Simulator Row */}
          <form onSubmit={handleBarcodeSubmit} className="flex gap-2 items-center">
            <div className="relative flex-1">
              <QrCode size={13} className="absolute left-3 top-2.5 text-teal-700" />
              <input
                ref={barcodeRef}
                type="text"
                placeholder="Simulate USB Barcode Scan (Press Enter)"
                value={barcodeScanInput}
                onChange={e => setBarcodeScanInput(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-teal-50/50 border border-teal-105 rounded-xl text-xs outline-none focus:border-teal-700 focus:bg-white font-mono placeholder:font-sans"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-2 bg-teal-900 text-white text-xs font-bold rounded-xl hover:bg-teal-800 transition cursor-pointer"
            >
              Scan
            </button>
          </form>

          {/* Regular Search Filters */}
          <div className="relative flex gap-2 w-full">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Query SKU code or active drug name..."
                value={productQuery}
                onChange={e => setProductQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 focus:bg-white rounded-xl text-xs outline-none transition"
              />
            </div>
            
            <button
              onClick={() => {
                const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
                if (!SpeechRecognition) {
                  alert('Voice search is not supported in this browser. Please use Chrome or Edge.');
                  return;
                }
                const recognition = new SpeechRecognition();
                recognition.continuous = false;
                recognition.interimResults = false;
                recognition.lang = 'en-US';
                
                recognition.onresult = (event: any) => {
                  const transcript = event.results[0][0].transcript;
                  setProductQuery(transcript.replace(/\.$/, ''));
                };
                
                recognition.onerror = () => {
                  alert("Speech recognition failed or was blocked.");
                };
                
                recognition.start();
              }}
              className="p-2 border border-slate-200 bg-white hover:bg-teal-50 rounded-xl text-slate-500 hover:text-teal-700 transition cursor-pointer shadow-sm flex items-center justify-center shrink-0"
              title="Voice Search"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
            </button>
          </div>

          {/* Categories Horizontal Tabs */}
          <div className="flex gap-1 overflow-x-auto pb-1 select-none scrollbar-none">
            <button
              onClick={() => setSelectedCategoryId('all')}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap cursor-pointer transition ${
                selectedCategoryId === 'all'
                  ? 'bg-teal-800 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              All Items
            </button>
            <button
              onClick={() => setSelectedCategoryId('cat-antibiotics')}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap cursor-pointer transition ${
                selectedCategoryId === 'cat-antibiotics'
                  ? 'bg-teal-800 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Antibiotics
            </button>
            <button
              onClick={() => setSelectedCategoryId('cat-analgesics')}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap cursor-pointer transition ${
                selectedCategoryId === 'cat-analgesics'
                  ? 'bg-teal-800 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Analgesics
            </button>
            <button
              onClick={() => setSelectedCategoryId('cat-diabetic')}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap cursor-pointer transition ${
                selectedCategoryId === 'cat-diabetic'
                  ? 'bg-teal-800 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Diabetic
            </button>
            <button
              onClick={() => setSelectedCategoryId('cat-cardio')}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap cursor-pointer transition ${
                selectedCategoryId === 'cat-cardio'
                  ? 'bg-teal-800 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Cardiovascular
            </button>
            <button
              onClick={() => setSelectedCategoryId('cat-breathing')}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap cursor-pointer transition ${
                selectedCategoryId === 'cat-breathing'
                  ? 'bg-teal-800 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Respiratory
            </button>
            <button
              onClick={() => setSelectedCategoryId('cat-vits')}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap cursor-pointer transition ${
                selectedCategoryId === 'cat-vits'
                  ? 'bg-teal-800 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Vitamins
            </button>
          </div>
        </div>

        {/* Dynamic Products Grid Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          {productCards.length === 0 ? (
            <div className="text-center p-12 text-slate-400 text-xs">
              <Search size={24} className="mx-auto mb-3 opacity-20" />
              No clinical products match your current search criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 select-none">
              {productCards.map(({ product }) => {
                const totalBranchQty = inventory
                  .filter(inv => inv.product_id === product.id && inv.branch_id === currentBranch?.id)
                  .reduce((sum, item) => sum + item.quantity_in_stock, 0);

                return (
                  <ProductCard
                    key={product.id}
                    product={product}
                    totalQty={totalBranchQty}
                    onClick={() => {
                      if (totalBranchQty > 0) {
                        const availableBatch = inventory.find(inv => inv.product_id === product.id && inv.branch_id === currentBranch?.id && inv.quantity_in_stock > 0);
                        if (availableBatch) addToCart(product, availableBatch);
                      } else {
                        addNotification('Out of Stock', `${product.name} has zero available stock units.`, 'warning');
                      }
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>

      </section>

      {/* SUSPEND RECIPIENT HOLD DIALOG */}
      {showHoldDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowHoldDialog(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={16} />
            </button>
            <h3 className="text-sm font-extrabold text-slate-800 mb-2 font-display">Hold Current Checkout Cart</h3>
            <p className="text-xs text-slate-500 mb-4 h-auto">
              Store this layout temporary to serve another patient. Provide a binder reference tag like a phone number or ticket code.
            </p>
            <input
              type="text"
              placeholder="e.g. Tariro Ncube - 0773"
              value={holdCartName}
              onChange={e => setHoldCartName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-teal-700 focus:bg-white text-xs outline-none rounded-xl mb-4 font-medium"
            />
            <div className="flex gap-2.5 justify-end">
              <button
                onClick={() => setShowHoldDialog(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  holdCurrentCart(holdCartName);
                  setHoldCartName('');
                  setShowHoldDialog(false);
                }}
                className="px-4 py-1.5 bg-teal-850 text-white rounded-lg text-xs font-bold hover:bg-teal-850/95 cursor-pointer"
              >
                Suspend Sale
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAILED PRINT-READY RECEIPT VISUAL MODAL */}
      {showReceiptModal && printedReceipt && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl my-8 relative">
            
            <button
              onClick={() => {
                setShowReceiptModal(false);
                setPrintedReceipt(null);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={16} />
            </button>

            {/* Print Area Selector ID */}
            <div id="print-receipt-area" className="flex flex-col gap-4 font-mono text-[11px] leading-relaxed text-slate-900 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              
              <div className="text-center pb-6 border-b-2 border-slate-900 mb-6 flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center text-white text-xl font-bold mb-3">O</div>
                <h3 className="font-black text-black font-display text-lg tracking-tight uppercase leading-none">
                  {settings.find(s => s.key === 'clinic_name')?.value || 'OviCare Pharmacy'}
                </h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase mt-2 tracking-[0.2em]">
                  {currentBranch.code} &middot; {currentBranch.city}
                </p>
                <p className="text-[9px] text-slate-400 mt-2 max-w-[220px]">
                  {currentBranch.address} &middot; {currentBranch.phone}
                </p>
              </div>

              <div className="space-y-1.5 border-b border-slate-100 pb-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">DOC REF:</span>
                  <span className="font-bold">{printedReceipt.sale.receipt_number}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">TIMESTAMP:</span>
                  <span>{new Date(printedReceipt.sale.sale_date).toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">CASHIER:</span>
                  <span>{currentProfile.full_name.split(' ')[0]}</span>
                </div>
                {printedReceipt.patient && (
                  <div className="flex items-center justify-between border-t border-slate-50 pt-1.5 mt-1.5">
                    <span className="text-slate-400">PATIENT:</span>
                    <span className="font-bold">{printedReceipt.patient.full_name}</span>
                  </div>
                )}
              </div>

              <div className="py-4 border-b-2 border-slate-900 border-dashed space-y-3">
                <div className="flex items-center justify-between font-black text-[10px] text-slate-400 uppercase tracking-widest">
                  <span>Description</span>
                  <span>Total</span>
                </div>
                {printedReceipt.cartSnapshot.map((item: any) => (
                  <div key={item.id} className="space-y-1">
                    <div className="flex justify-between font-bold">
                      <span>{item.product.name}</span>
                      <span>${(item.product.selling_price * item.quantity).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>{item.quantity} x ${item.product.selling_price.toFixed(2)}</span>
                      <span>Batch: {item.inventory.batch_number}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2 py-4">
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase font-bold text-[10px]">Subtotal</span>
                  <span>${printedReceipt.sale.subtotal.toFixed(2)}</span>
                </div>
                {printedReceipt.sale.discount_amount > 0 && (
                  <div className="flex justify-between text-rose-600 font-bold">
                    <span className="uppercase text-[10px]">Discount</span>
                    <span>-${printedReceipt.sale.discount_amount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase font-bold text-[10px]">Tax (15%)</span>
                  <span>${printedReceipt.sale.tax_amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-black text-sm border-t-2 border-slate-900 pt-3 mt-1">
                  <span>TOTAL AMOUNT</span>
                  <span>${printedReceipt.sale.total_amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-1">
                  <span>PAYMENT VIA</span>
                  <span className="uppercase">{printedReceipt.sale.payment_method}</span>
                </div>
              </div>

              <div className="text-center mt-6 space-y-4">
                <div className="flex justify-center">
                  <QrCode size={64} className="text-slate-900 opacity-20" />
                </div>
                <p className="font-sans text-[10px] text-slate-400 leading-relaxed italic max-w-[240px] mx-auto">
                  "{settings.find(s => s.key === 'receipt_footer_text')?.value || 'Providing excellence in pharmaceutical care.'}"
                </p>
                <div className="text-[8px] font-bold text-slate-300 uppercase tracking-[0.3em]">
                  *** End of Transaction ***
                </div>
              </div>
            </div>

            {/* Control buttons */}
            <div className="grid grid-cols-2 gap-3 mt-5">
              <button
                onClick={() => window.print()}
                className="flex items-center justify-center gap-1.5 py-3 border border-teal-800 text-teal-900 font-bold rounded-xl text-xs hover:bg-teal-50 cursor-pointer transition"
              >
                <Printer size={13} /> Browser Print
              </button>
              <button
                onClick={() => {
                  addNotification('WhatsApp Remitted', 'Electronic ticket copy logged to patient phone queues.', 'success');
                  setShowReceiptModal(false);
                  setPrintedReceipt(null);
                }}
                className="flex items-center justify-center gap-1.5 py-3 bg-emerald-700 text-white font-bold rounded-xl text-xs hover:bg-emerald-600 cursor-pointer transition"
              >
                <Phone size={13} /> Send WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
