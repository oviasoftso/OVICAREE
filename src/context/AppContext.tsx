import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Profile,
  Branch,
  Category,
  Supplier,
  Product,
  InventoryItem,
  Patient,
  Prescription,
  PrescriptionItem,
  Sale,
  SaleItem,
  Expense,
  Notification,
  AuditLog,
  PurchaseOrder,
  PurchaseOrderItem,
  StockAdjustment,
  InterBranchTransfer,
  DrugInteraction,
  SystemSettings,
  LoyaltyTransaction
} from '../types';
import { getTable, saveTable, initializeDb, logAction } from '../db/offlineDb';

interface CartItem {
  id: string; // unique cart row id
  product: Product;
  inventory: InventoryItem;
  quantity: number;
}

interface AppContextType {
  // Profiles
  currentProfile: Profile | null;
  profiles: Profile[];
  switchProfile: (id: string) => void;
  isLoading: boolean;

  // Connection Simulation
  isOfflineMode: boolean; // Computed or simulated
  simulateDisconnect: boolean; // Direct toggle
  toggleSimulateDisconnect: () => void;

  // Scoped Branch
  currentBranch: Branch | null;
  branches: Branch[];
  switchBranch: (id: string) => void;

  // Active States & Tables
  categories: Category[];
  suppliers: Supplier[];
  products: Product[];
  inventory: InventoryItem[];
  patients: Patient[];
  prescriptions: Prescription[];
  prescriptionItems: PrescriptionItem[];
  sales: Sale[];
  saleItems: SaleItem[];
  expenses: Expense[];
  notifications: Notification[];
  purchaseOrders: PurchaseOrder[];
  purchaseOrderItems: PurchaseOrderItem[];
  stockAdjustments: StockAdjustment[];
  interBranchTransfers: InterBranchTransfer[];
  drugInteractions: DrugInteraction[];
  settings: SystemSettings[];
  auditLogs: AuditLog[];

  // POS State
  cart: CartItem[];
  addToCart: (product: Product, inventory: InventoryItem) => void;
  updateCartQuantity: (product_id: string, qty: number) => void;
  removeFromCart: (product_id: string) => void;
  clearCart: () => void;
  checkoutPOS: (
    paymentMethod: 'Cash' | 'Card' | 'Mobile Money' | 'Insurance' | 'Split',
    patientId: string | undefined,
    prescriptionId: string | undefined,
    cashReceived: number,
    discountAmount: number,
    notes: string
  ) => Sale | null;

  // Hold / Resume
  heldCarts: { id: string; name: string; items: CartItem[]; date: string }[];
  holdCurrentCart: (name: string) => void;
  resumeHeldCart: (heldId: string) => void;
  deleteHeldCart: (heldId: string) => void;

  // Database Actions Mutators (Persisters)
  addProduct: (product: Omit<Product, 'id' | 'sku' | 'created_at'>) => Product;
  updateProduct: (product: Product) => void;
  addInventoryItem: (item: Omit<InventoryItem, 'id' | 'created_at' | 'updated_at'>) => void;
  updateInventoryItem: (item: InventoryItem) => void;
  addPatient: (patient: Omit<Patient, 'id' | 'patient_code' | 'loyalty_points' | 'created_at'>) => Patient;
  updatePatient: (patient: Patient) => void;
  addPrescription: (rx: Omit<Prescription, 'id' | 'prescription_number' | 'created_at'>, items: Omit<PrescriptionItem, 'id' | 'prescription_id'>[]) => Prescription;
  updatePrescriptionStatus: (id: string, status: Prescription['status']) => void;
  dispensePrescription: (id: string, itemsDispensed: { product_id: string; quantity: number }[]) => boolean;
  addExpense: (expense: Omit<Expense, 'id' | 'created_at'>) => void;
  addPurchaseOrder: (po: Omit<PurchaseOrder, 'id' | 'po_number' | 'created_at'>, items: Omit<PurchaseOrderItem, 'id' | 'po_id'>[]) => void;
  receivePurchaseOrder: (id: string, receivedItems: { product_id: string; receivedQty: number }[]) => void;
  addStockAdjustment: (adj: Omit<StockAdjustment, 'id' | 'created_at'>) => void;
  addInterBranchTransfer: (trans: Omit<InterBranchTransfer, 'id' | 'created_at'>) => void;
  updateInterBranchTransfer: (id: string, status: InterBranchTransfer['status'], approvedBy?: string) => void;
  addNotification: (title: string, body: string, type: Notification['type']) => void;
  markNotificationsAsRead: () => void;
  updateSettingValue: (key: string, value: string) => void;
  resetAllDatabase: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);

  // Connection simulator state
  const [simulateDisconnect, setSimulateDisconnect] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState(!navigator.onLine);

  // Active session profiles
  const [currentProfile, setCurrentProfile] = useState<Profile | null>(null);
  const [currentBranch, setCurrentBranch] = useState<Branch | null>(null);

  // POS Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [heldCarts, setHeldCarts] = useState<{ id: string; name: string; items: CartItem[]; date: string }[]>([]);

  // Tables from offline DB
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [prescriptionItems, setPrescriptionItems] = useState<PrescriptionItem[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [saleItems, setSaleItems] = useState<SaleItem[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [purchaseOrderItems, setPurchaseOrderItems] = useState<PurchaseOrderItem[]>([]);
  const [stockAdjustments, setStockAdjustments] = useState<StockAdjustment[]>([]);
  const [interBranchTransfers, setInterBranchTransfers] = useState<InterBranchTransfer[]>([]);
  const [drugInteractions, setDrugInteractions] = useState<DrugInteraction[]>([]);
  const [settings, setSettings] = useState<SystemSettings[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Initialize DB and load states
  useEffect(() => {
    initializeDb();
    loadAllTables();

    // Browser online/offline event handlers
    const updateOnlineStatus = () => {
      setIsOfflineMode(!navigator.onLine || simulateDisconnect);
    };
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    setIsLoading(false);

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, []);

  // Update computed offline state if simulator changes
  useEffect(() => {
    setIsOfflineMode(!navigator.onLine || simulateDisconnect);
  }, [simulateDisconnect]);

  const loadAllTables = () => {
    const prf = getTable<Profile>('profiles');
    const brn = getTable<Branch>('branches');
    const cat = getTable<Category>('categories');
    const sup = getTable<Supplier>('suppliers');
    const prod = getTable<Product>('products');
    const inv = getTable<InventoryItem>('inventory');
    const pat = getTable<Patient>('patients');
    const rx = getTable<Prescription>('prescriptions');
    const rxItems = getTable<PrescriptionItem>('prescription_items');
    const sl = getTable<Sale>('sales');
    const slItems = getTable<SaleItem>('sale_items');
    const exp = getTable<Expense>('expenses');
    const notif = getTable<Notification>('notifications');
    const po = getTable<PurchaseOrder>('purchase_orders');
    const poItems = getTable<PurchaseOrderItem>('purchase_order_items');
    const adjustments = getTable<StockAdjustment>('stock_adjustments');
    const transfers = getTable<InterBranchTransfer>('inter_branch_transfers');
    const interactions = getTable<DrugInteraction>('drug_interactions');
    const sysSettings = getTable<SystemSettings>('system_settings');
    const logs = getTable<AuditLog>('audit_logs');

    setProfiles(prf);
    setBranches(brn);
    setCategories(cat);
    setSuppliers(sup);
    setProducts(prod);
    setInventory(inv);
    setPatients(pat);
    setPrescriptions(rx);
    setPrescriptionItems(rxItems);
    setSales(sl);
    setSaleItems(slItems);
    setExpenses(exp);
    setNotifications(notif);
    setPurchaseOrders(po);
    setPurchaseOrderItems(poItems);
    setStockAdjustments(adjustments);
    setInterBranchTransfers(transfers);
    setDrugInteractions(interactions);
    setSettings(sysSettings);
    setAuditLogs(logs);

    // Default session: Unified Office Admin Director
    if (prf.length > 0) {
      const defaultUser = prf.find(p => p.email === 'director@healthhaven.co.zw') || prf[0];
      setCurrentProfile(defaultUser);
      const defaultBranch = brn.find(b => b.id === defaultUser.branch_id) || brn[0];
      setCurrentBranch(defaultBranch);
    }
  };

  const switchProfile = (profileId: string) => {
    const target = profiles.find(p => p.id === profileId);
    if (target) {
      setCurrentProfile(target);
      // Automatically snap to user's assigned branch or general default
      const branchObj = branches.find(b => b.id === target.branch_id);
      if (branchObj) {
        setCurrentBranch(branchObj);
      }
      logAction(target.id, target.full_name, target.role, 'LOGIN_ROLE_SWITCH', 'profiles', target.id, target.branch_id);
      loadAllTables();
    }
  };

  const switchBranch = (branchId: string) => {
    const target = branches.find(b => b.id === branchId);
    if (target) {
      setCurrentBranch(target);
      if (currentProfile) {
        logAction(currentProfile.id, currentProfile.full_name, currentProfile.role, 'SWITCH_BRANCH_SCOPE', 'branches', target.id, target.id);
      }
    }
  };

  const toggleSimulateDisconnect = () => {
    setSimulateDisconnect(prev => {
      const next = !prev;
      if (currentProfile) {
        logAction(
          currentProfile.id,
          currentProfile.full_name,
          currentProfile.role,
          next ? 'SET_OFFLINE_ISOLATION_ON' : 'SET_OFFLINE_ISOLATION_OFF',
          'network_simulation',
          'local',
          currentProfile.branch_id
        );
      }
      return next;
    });
  };

  // Toast / Prompt notifier
  const addNotification = (title: string, body: string, type: Notification['type']) => {
    const currentNotifs = getTable<Notification>('notifications');
    const newNotif: Notification = {
      id: `notif-${Date.now()}`,
      recipient_id: 'all',
      title,
      body,
      type,
      is_read: false,
      created_at: new Date().toISOString()
    };
    const nextNotifs = [newNotif, ...currentNotifs];
    saveTable('notifications', nextNotifs);
    setNotifications(nextNotifs);
  };

  const markNotificationsAsRead = () => {
    const currentNotifs = getTable<Notification>('notifications');
    const updated = currentNotifs.map(n => ({ ...n, is_read: true }));
    saveTable('notifications', updated);
    setNotifications(updated);
  };

  // POS CART ACTIONS
  const addToCart = (product: Product, invItem: InventoryItem) => {
    setCart(prev => {
      const existing = prev.find(item => item.inventory.id === invItem.id);
      if (existing) {
        if (existing.quantity >= invItem.quantity_in_stock) {
          addNotification('Quantity Limit Reached', `Only ${invItem.quantity_in_stock} items of batch ${invItem.batch_number} are available.`, 'warning');
          return prev;
        }
        return prev.map(item =>
          item.inventory.id === invItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { id: `cart-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`, product, inventory: invItem, quantity: 1 }];
    });
  };

  const updateCartQuantity = (product_id: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(product_id);
      return;
    }
    setCart(prev =>
      prev.map(item => {
        if (item.product.id === product_id) {
          if (qty > item.inventory.quantity_in_stock) {
            addNotification('Stock Alert', `Requested qty (${qty}) exceeds batch stock of ${item.inventory.quantity_in_stock}.`, 'warning');
            return { ...item, quantity: item.inventory.quantity_in_stock };
          }
          return { ...item, quantity: qty };
        }
        return item;
      })
    );
  };

  const removeFromCart = (product_id: string) => {
    setCart(prev => prev.filter(item => item.product.id !== product_id));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Hold Carts
  const holdCurrentCart = (name: string) => {
    if (cart.length === 0) return;
    setHeldCarts(prev => [
      ...prev,
      {
        id: `held-${Date.now()}`,
        name: name || `Held Cart #${prev.length + 1}`,
        items: [...cart],
        date: new Date().toISOString()
      }
    ]);
    setCart([]);
    addNotification('Cart Suspended', `Cart held as "${name || 'Unnamed'}" successfully.`, 'info');
  };

  const resumeHeldCart = (heldId: string) => {
    const found = heldCarts.find(h => h.id === heldId);
    if (found) {
      setCart(found.items);
      setHeldCarts(prev => prev.filter(h => h.id !== heldId));
      addNotification('Cart Restored', `Suspended sale "${found.name}" retrieved.`, 'success');
    }
  };

  const deleteHeldCart = (heldId: string) => {
    setHeldCarts(prev => prev.filter(h => h.id !== heldId));
    addNotification('Held Cart Cleared', 'Held receipt permanently removed.', 'info');
  };

  const checkoutPOS = (
    paymentMethod: 'Cash' | 'Card' | 'Mobile Money' | 'Insurance' | 'Split',
    patientId: string | undefined,
    prescriptionId: string | undefined,
    cashReceived: number,
    discountAmount: number,
    notes: string
  ): Sale | null => {
    if (cart.length === 0 || !currentBranch || !currentProfile) return null;

    // Calculate subtotal, tax and total
    const subtotal = cart.reduce((accum, item) => accum + item.product.selling_price * item.quantity, 0);
    const taxRate = parseFloat(settings.find(s => s.key === 'tax_rate_percentage')?.value || '15') / 100;
    const tax_amount = parseFloat(((subtotal - discountAmount) * taxRate).toFixed(2));
    const total_amount = parseFloat((subtotal - discountAmount + tax_amount).toFixed(2));

    const masterSales = getTable<Sale>('sales');
    const masterSaleItems = getTable<SaleItem>('sale_items');
    const masterInventory = getTable<InventoryItem>('inventory');
    const masterPatients = getTable<Patient>('patients');

    const receiptNum = `HH-${currentBranch.code}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${(masterSales.length + 1).toString().padStart(4, '0')}`;
    const newSaleId = `sale-${Date.now()}`;

    const newSale: Sale = {
      id: newSaleId,
      receipt_number: receiptNum,
      branch_id: currentBranch.id,
      cashier_id: currentProfile.id,
      patient_id: patientId,
      prescription_id: prescriptionId,
      sale_date: new Date().toISOString(),
      subtotal,
      discount_amount: discountAmount,
      tax_amount,
      total_amount,
      payment_method: paymentMethod,
      payment_reference: paymentMethod === 'Insurance' ? `INS-${Math.floor(100000 + Math.random() * 900000)}` : paymentMethod === 'Mobile Money' ? `ECO-${Math.floor(100000 + Math.random() * 900000)}` : undefined,
      status: 'Completed',
      notes,
      created_at: new Date().toISOString()
    };

    // Process and decrease inventory
    const transactingItems: SaleItem[] = [];
    const stockUpdateNotifs: string[] = [];

    for (const cartItem of cart) {
      const invItemIndex = masterInventory.findIndex(item => item.id === cartItem.inventory.id);
      if (invItemIndex === -1 || masterInventory[invItemIndex].quantity_in_stock < cartItem.quantity) {
        addNotification('Inventory Transaction Error', `Insuffient stock in batch ${cartItem.inventory.batch_number} for ${cartItem.product.name}`, 'critical');
        return null;
      }

      // Deduct stock
      masterInventory[invItemIndex].quantity_in_stock -= cartItem.quantity;
      masterInventory[invItemIndex].updated_at = new Date().toISOString();

      // Check low stock warning
      if (masterInventory[invItemIndex].quantity_in_stock <= cartItem.product.reorder_level) {
        stockUpdateNotifs.push(`${cartItem.product.name} is now low in stock (Qty: ${masterInventory[invItemIndex].quantity_in_stock}).`);
      }

      // Formulate line sale item
      transactingItems.push({
        id: `sitem-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        sale_id: newSaleId,
        product_id: cartItem.product.id,
        inventory_id: cartItem.inventory.id,
        quantity: cartItem.quantity,
        unit_price: cartItem.product.selling_price,
        discount: 0,
        total_price: cartItem.product.selling_price * cartItem.quantity
      });
    }

    // Process Patient Loyalty Points
    if (patientId) {
      const patIndex = masterPatients.findIndex(p => p.id === patientId);
      if (patIndex !== -1) {
        // e.g. $1 = 10 points
        const earnRate = parseFloat(settings.find(s => s.key === 'loyalty_earn_rate')?.value || '10');
        const pointsEarned = Math.round(total_amount * earnRate);
        masterPatients[patIndex].loyalty_points += pointsEarned;

        // Create loyalty log transaction
        const masterLoyaltyLogs = getTable<LoyaltyTransaction>('loyalty_transactions');
        masterLoyaltyLogs.unshift({
          id: `loylog-${Date.now()}`,
          patient_id: patientId,
          sale_id: newSaleId,
          points_earned: pointsEarned,
          points_redeemed: 0,
          balance_after: masterPatients[patIndex].loyalty_points,
          transaction_type: 'Earned',
          notes: `Earned points from receipt ${receiptNum}`,
          created_at: new Date().toISOString()
        });
        saveTable('loyalty_transactions', masterLoyaltyLogs);
      }
    }

    // Update Prescriptions states if bound
    if (prescriptionId) {
      const masterRx = getTable<Prescription>('prescriptions');
      const rxIndex = masterRx.findIndex(r => r.id === prescriptionId);
      if (rxIndex !== -1) {
        masterRx[rxIndex].status = 'Completed';
        masterRx[rxIndex].dispensed_by = currentProfile.full_name;
        saveTable('prescriptions', masterRx);
      }
    }

    // Save master tables
    saveTable('sales', [newSale, ...masterSales]);
    saveTable('sale_items', [...transactingItems, ...masterSaleItems]);
    saveTable('inventory', masterInventory);
    saveTable('patients', masterPatients);

    logAction(
      currentProfile.id,
      currentProfile.full_name,
      currentProfile.role,
      `COMPLETE_SALE_CHECKOUT receipt: ${receiptNum}`,
      'sales',
      newSaleId,
      currentBranch.id
    );

    // Fire stock level warnings
    stockUpdateNotifs.forEach(notifBody => {
      addNotification('Low Stock Alert', notifBody, 'warning');
    });

    addNotification('Sale Completed', `Checked out receipt ${receiptNum} for $${total_amount}`, 'success');

    // Reload state tables
    loadAllTables();
    clearCart();

    return newSale;
  };

  // CORE MUTATOR METHODS (DATABASE WRITERS)
  const addProduct = (prodData: Omit<Product, 'id' | 'sku' | 'created_at'>): Product => {
    const masterProds = getTable<Product>('products');
    const sku = `SKU-${prodData.name.toUpperCase().slice(0, 4).replace(/\s/g, '')}-${Math.floor(100 + Math.random() * 900)}`;
    const newProd: Product = {
      ...prodData,
      id: `prod-${Date.now()}`,
      sku,
      created_at: new Date().toISOString()
    };
    const nextList = [newProd, ...masterProds];
    saveTable('products', nextList);
    setProducts(nextList);

    if (currentProfile) {
      logAction(currentProfile.id, currentProfile.full_name, currentProfile.role, `INSERT_NEW_PRODUCT ${newProd.name}`, 'products', newProd.id, currentProfile.branch_id);
    }
    return newProd;
  };

  const updateProduct = (updated: Product) => {
    const list = products.map(p => (p.id === updated.id ? updated : p));
    saveTable('products', list);
    setProducts(list);
    if (currentProfile) {
      logAction(currentProfile.id, currentProfile.full_name, currentProfile.role, `UPDATE_PRODUCT ${updated.name}`, 'products', updated.id, currentProfile.branch_id);
    }
  };

  const addInventoryItem = (itemData: Omit<InventoryItem, 'id' | 'created_at' | 'updated_at'>) => {
    const master = getTable<InventoryItem>('inventory');
    const newItem: InventoryItem = {
      ...itemData,
      id: `inv-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const nextList = [newItem, ...master];
    saveTable('inventory', nextList);
    setInventory(nextList);

    if (currentProfile) {
      logAction(currentProfile.id, currentProfile.full_name, currentProfile.role, `ADD_STOCK_BATCH for ${newItem.product_id} batch ${newItem.batch_number}`, 'inventory', newItem.id, currentProfile.branch_id);
    }
  };

  const updateInventoryItem = (updated: InventoryItem) => {
    const list = getTable<InventoryItem>('inventory').map(i => (i.id === updated.id ? { ...updated, updated_at: new Date().toISOString() } : i));
    saveTable('inventory', list);
    setInventory(list);
    if (currentProfile) {
      logAction(currentProfile.id, currentProfile.full_name, currentProfile.role, `UPDATE_INVENTORY_QTY batch ${updated.batch_number} to ${updated.quantity_in_stock}`, 'inventory', updated.id, currentProfile.branch_id);
    }
  };

  const addPatient = (patData: Omit<Patient, 'id' | 'patient_code' | 'loyalty_points' | 'created_at'>): Patient => {
    const master = getTable<Patient>('patients');
    const code = `PAT-${1000 + master.length + 1}`;
    const newPat: Patient = {
      ...patData,
      id: `pat-${Date.now()}`,
      patient_code: code,
      loyalty_points: 0,
      created_at: new Date().toISOString()
    };
    const nextList = [newPat, ...master];
    saveTable('patients', nextList);
    setPatients(nextList);

    if (currentProfile) {
      logAction(currentProfile.id, currentProfile.full_name, currentProfile.role, `REGISTER_PATIENT ${newPat.full_name}`, 'patients', newPat.id, currentProfile.branch_id);
    }
    return newPat;
  };

  const updatePatient = (updated: Patient) => {
    const list = patients.map(p => (p.id === updated.id ? updated : p));
    saveTable('patients', list);
    setPatients(list);
    if (currentProfile) {
      logAction(currentProfile.id, currentProfile.full_name, currentProfile.role, `UPDATE_PATIENT_RECORDS ${updated.full_name}`, 'patients', updated.id, currentProfile.branch_id);
    }
  };

  const addPrescription = (rxData: Omit<Prescription, 'id' | 'prescription_number' | 'created_at'>, itemsData: Omit<PrescriptionItem, 'id' | 'prescription_id'>[]): Prescription => {
    const masterRx = getTable<Prescription>('prescriptions');
    const masterRxItems = getTable<PrescriptionItem>('prescription_items');
    const num = `RX-2026-${(masterRx.length + 1).toString().padStart(4, '0')}`;
    const newRxId = `rx-${Date.now()}`;

    const newRx: Prescription = {
      ...rxData,
      id: newRxId,
      prescription_number: num,
      created_at: new Date().toISOString()
    };

    const newItems: PrescriptionItem[] = itemsData.map((item, idx) => ({
      ...item,
      id: `rxitem-${Date.now()}-${idx}`,
      prescription_id: newRxId
    }));

    saveTable('prescriptions', [newRx, ...masterRx]);
    saveTable('prescription_items', [...newItems, ...masterRxItems]);

    addNotification('New Prescription', `Doctor uploaded Prescription ${num} for processing`, 'info');

    if (currentProfile) {
      logAction(currentProfile.id, currentProfile.full_name, currentProfile.role, `CREATE_PRESCRIPTION ${num}`, 'prescriptions', newRx.id, currentProfile.branch_id);
    }

    loadAllTables();
    return newRx;
  };

  const updatePrescriptionStatus = (id: string, status: Prescription['status']) => {
    const list = getTable<Prescription>('prescriptions').map(r => (r.id === id ? { ...r, status } : r));
    saveTable('prescriptions', list);
    setPrescriptions(list);
  };

  const dispensePrescription = (id: string, itemsDispensed: { product_id: string; quantity: number }[]): boolean => {
    // Pharmacy prescription dispense checker
    const rxItemsList = getTable<PrescriptionItem>('prescription_items');
    const inventoryList = getTable<InventoryItem>('inventory');

    // verify and adjust rx items dispenser counts
    const updatedRxItems = rxItemsList.map(item => {
      if (item.prescription_id === id) {
        const matchingDispense = itemsDispensed.find(it => it.product_id === item.product_id);
        if (matchingDispense) {
          return {
            ...item,
            quantity_dispensed: Math.min(item.quantity_prescribed, item.quantity_dispensed + matchingDispense.quantity)
          };
        }
      }
      return item;
    });

    saveTable('prescription_items', updatedRxItems);

    const rxList = getTable<Prescription>('prescriptions').map(r => {
      if (r.id === id) {
        return {
          ...r,
          status: 'Ready' as const,
          dispensed_by: currentProfile?.full_name || 'System Pharmacist'
        };
      }
      return r;
    });

    saveTable('prescriptions', rxList);
    addNotification('Prescription Ready', `Prescription was successfully verified & prepared for collection.`, 'success');

    if (currentProfile) {
      logAction(currentProfile.id, currentProfile.full_name, currentProfile.role, `DISPENSE_PRESCRIPTION rx: ${id}`, 'prescriptions', id, currentProfile.branch_id);
    }

    loadAllTables();
    return true;
  };

  const addExpense = (expData: Omit<Expense, 'id' | 'created_at'>) => {
    const master = getTable<Expense>('expenses');
    const newExp: Expense = {
      ...expData,
      id: `exp-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    const nextList = [newExp, ...master];
    saveTable('expenses', nextList);
    setExpenses(nextList);

    if (currentProfile) {
      logAction(currentProfile.id, currentProfile.full_name, currentProfile.role, `RECORD_EXPENSE $${newExp.amount} for ${newExp.category}`, 'expenses', newExp.id, currentProfile.branch_id);
    }
  };

  const addPurchaseOrder = (poData: Omit<PurchaseOrder, 'id' | 'po_number' | 'created_at'>, itemsData: Omit<PurchaseOrderItem, 'id' | 'po_id'>[]) => {
    const masterPo = getTable<PurchaseOrder>('purchase_orders');
    const masterPoItems = getTable<PurchaseOrderItem>('purchase_order_items');
    const poId = `po-${Date.now()}`;
    const poNum = `PO-${currentBranch?.code || 'MAIN'}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${(masterPo.length + 1).toString().padStart(3, '0')}`;

    const newPo: PurchaseOrder = {
      ...poData,
      id: poId,
      po_number: poNum,
      created_at: new Date().toISOString()
    };

    const newItems: PurchaseOrderItem[] = itemsData.map((it, idx) => ({
      ...it,
      id: `poitem-${Date.now()}-${idx}`,
      po_id: poId
    }));

    saveTable('purchase_orders', [newPo, ...masterPo]);
    saveTable('purchase_order_items', [...newItems, ...masterPoItems]);

    addNotification('Purchase Order Issued', `Created ${poNum} successfully. Supplier notified.`, 'info');

    if (currentProfile) {
      logAction(currentProfile.id, currentProfile.full_name, currentProfile.role, `CREATE_PURCHASE_ORDER ${poNum}`, 'purchase_orders', poId, currentProfile.branch_id);
    }

    loadAllTables();
  };

  const receivePurchaseOrder = (id: string, receivedList: { product_id: string; receivedQty: number }[]) => {
    const masterPo = getTable<PurchaseOrder>('purchase_orders');
    const masterPoItems = getTable<PurchaseOrderItem>('purchase_order_items');
    const masterInventory = getTable<InventoryItem>('inventory');

    const poIndex = masterPo.findIndex(p => p.id === id);
    if (poIndex === -1 || !currentBranch) return;

    // Update quantities in PO Items
    const nextItems = masterPoItems.map(item => {
      if (item.po_id === id) {
        const update = receivedList.find(r => r.product_id === item.product_id);
        if (update) {
          return {
            ...item,
            quantity_received: item.quantity_received + update.receivedQty
          };
        }
      }
      return item;
    });

    // Check if fully received
    const poItemsForThisId = nextItems.filter(item => item.po_id === id);
    const fullyReceived = poItemsForThisId.every(item => item.quantity_received >= item.quantity_ordered);

    masterPo[poIndex].status = fullyReceived ? 'Fully Received' : 'Partially Received';
    masterPo[poIndex].received_date = new Date().toISOString().slice(0, 10);

    // RESTOCK INVENTORY BATCHES FOR RECEIVED ITEMS
    poItemsForThisId.forEach(poItem => {
      const recv = receivedList.find(r => r.product_id === poItem.product_id);
      if (recv && recv.receivedQty > 0) {
        // search matching product with branch on inventory
        const existingBatchIndex = masterInventory.findIndex(inv => inv.product_id === poItem.product_id && inv.branch_id === currentBranch.id);
        if (existingBatchIndex !== -1) {
          masterInventory[existingBatchIndex].quantity_in_stock += recv.receivedQty;
          masterInventory[existingBatchIndex].updated_at = new Date().toISOString();
        } else {
          // Add a brand new batch of stock
          masterInventory.push({
            id: `inv-restock-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            product_id: poItem.product_id,
            branch_id: currentBranch.id,
            batch_number: `B-REC-${Math.floor(100 + Math.random() * 900)}`,
            expiry_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10), // Default 1 year from now
            quantity_in_stock: recv.receivedQty,
            cost_price: poItem.unit_cost,
            selling_price: poItem.unit_cost * 1.5, // 50% standard margin markup
            location_in_store: 'Main Bay',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
        }
      }
    });

    saveTable('purchase_orders', masterPo);
    saveTable('purchase_order_items', nextItems);
    saveTable('inventory', masterInventory);

    addNotification('Goods Received', `Acknowledged stock loads of orders for PO ${masterPo[poIndex].po_number}`, 'success');

    if (currentProfile) {
      logAction(currentProfile.id, currentProfile.full_name, currentProfile.role, `RECEIVE_PURCHASE_ORDER ${id}`, 'purchase_orders', id, currentProfile.branch_id);
    }

    loadAllTables();
  };

  const addStockAdjustment = (adjData: Omit<StockAdjustment, 'id' | 'created_at'>) => {
    const masterAdj = getTable<StockAdjustment>('stock_adjustments');
    const masterInv = getTable<InventoryItem>('inventory');

    const newAdj: StockAdjustment = {
      ...adjData,
      id: `adj-${Date.now()}`,
      created_at: new Date().toISOString()
    };

    // Apply arithmetic directly to inventory item matching
    const invIndex = masterInv.findIndex(i => i.product_id === adjData.product_id && i.branch_id === adjData.branch_id);
    if (invIndex !== -1) {
      if (adjData.adjustment_type === 'Addition') {
        masterInv[invIndex].quantity_in_stock += adjData.quantity;
      } else {
        masterInv[invIndex].quantity_in_stock = Math.max(0, masterInv[invIndex].quantity_in_stock - adjData.quantity);
      }
      masterInv[invIndex].updated_at = new Date().toISOString();
      saveTable('inventory', masterInv);
    }

    saveTable('stock_adjustments', [newAdj, ...masterAdj]);
    addNotification('Stock Adjusted', `Admin logged a ${adjData.adjustment_type} adjustment of ${adjData.quantity} units.`, 'warning');

    if (currentProfile) {
      logAction(currentProfile.id, currentProfile.full_name, currentProfile.role, `LOG_STOCK_ADJUSTMENT for ${adjData.product_id}`, 'stock_adjustments', newAdj.id, currentProfile.branch_id);
    }

    loadAllTables();
  };

  const addInterBranchTransfer = (transData: Omit<InterBranchTransfer, 'id' | 'created_at'>) => {
    const list = getTable<InterBranchTransfer>('inter_branch_transfers');
    const newTrans: InterBranchTransfer = {
      ...transData,
      id: `trans-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    saveTable('inter_branch_transfers', [newTrans, ...list]);
    addNotification('Transfer Requested', 'Stock transfer proposal raised to other branch.', 'info');

    if (currentProfile) {
      logAction(currentProfile.id, currentProfile.full_name, currentProfile.role, `REQUEST_STOCK_TRANSFER for ${newTrans.product_id}`, 'inter_branch_transfers', newTrans.id, currentProfile.branch_id);
    }

    loadAllTables();
  };

  const updateInterBranchTransfer = (id: string, status: InterBranchTransfer['status'], approvedBy?: string) => {
    const master = getTable<InterBranchTransfer>('inter_branch_transfers');
    const masterInv = getTable<InventoryItem>('inventory');

    const index = master.findIndex(t => t.id === id);
    if (index === -1) return;

    master[index].status = status;
    if (approvedBy) {
      master[index].approved_by = approvedBy;
    }

    // If fully Approved & Received, execute stock levels rebalance
    if (status === 'Received') {
      const transferObj = master[index];
      const quantity = transferObj.quantity;

      // 1. Deduct from ORIGINating branch
      const originIndex = masterInv.findIndex(i => i.product_id === transferObj.product_id && i.branch_id === transferObj.from_branch_id);
      if (originIndex !== -1) {
        masterInv[originIndex].quantity_in_stock = Math.max(0, masterInv[originIndex].quantity_in_stock - quantity);
        masterInv[originIndex].updated_at = new Date().toISOString();
      }

      // 2. Add to TARGET branch
      const targetIndex = masterInv.findIndex(i => i.product_id === transferObj.product_id && i.branch_id === transferObj.to_branch_id);
      if (targetIndex !== -1) {
        masterInv[targetIndex].quantity_in_stock += quantity;
        masterInv[targetIndex].updated_at = new Date().toISOString();
      } else {
        // Create new row
        masterInv.push({
          id: `inv-transfer-${Date.now()}`,
          product_id: transferObj.product_id,
          branch_id: transferObj.to_branch_id,
          batch_number: `B-TFR-${Math.floor(100 + Math.random() * 900)}`,
          expiry_date: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10), // 6 months default
          quantity_in_stock: quantity,
          cost_price: 10,
          selling_price: 15,
          location_in_store: 'Transfer Drawer',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      }

      saveTable('inventory', masterInv);
      addNotification('Transfer Completed', `Successfully reallocated ${quantity} items between branches.`, 'success');
    }

    saveTable('inter_branch_transfers', master);
    loadAllTables();
  };

  const updateSettingValue = (key: string, value: string) => {
    const list = settings.map(s => (s.key === key ? { ...s, value, updated_at: new Date().toISOString() } : s));
    saveTable('system_settings', list);
    setSettings(list);
    addNotification('Settings Saved', `Successfully updated value for ${key}`, 'success');
  };

  const resetAllDatabase = () => {
    setIsLoading(true);
    initializeDb(true);
    loadAllTables();
    setCart([]);
    setIsLoading(false);
    addNotification('Database Flushed', 'All local registries re-seeded to factory demo state.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentProfile,
        profiles,
        switchProfile,
        isLoading,

        isOfflineMode,
        simulateDisconnect,
        toggleSimulateDisconnect,

        currentBranch,
        branches,
        switchBranch,

        categories,
        suppliers,
        products,
        inventory,
        patients,
        prescriptions,
        prescriptionItems,
        sales,
        saleItems,
        expenses,
        notifications,
        purchaseOrders,
        purchaseOrderItems,
        stockAdjustments,
        interBranchTransfers,
        drugInteractions,
        settings,
        auditLogs,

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

        addProduct,
        updateProduct,
        addInventoryItem,
        updateInventoryItem,
        addPatient,
        updatePatient,
        addPrescription,
        updatePrescriptionStatus,
        dispensePrescription,
        addExpense,
        addPurchaseOrder,
        receivePurchaseOrder,
        addStockAdjustment,
        addInterBranchTransfer,
        updateInterBranchTransfer,
        addNotification,
        markNotificationsAsRead,
        updateSettingValue,
        resetAllDatabase
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used inside an AppProvider context frame.');
  }
  return context;
}
