import {
  Profile,
  Branch,
  Category,
  Supplier,
  Product,
  InventoryItem,
  PurchaseOrder,
  PurchaseOrderItem,
  Patient,
  Prescription,
  PrescriptionItem,
  Sale,
  SaleItem,
  Expense,
  LoyaltyTransaction,
  LoyaltyReward,
  Notification,
  AuditLog,
  StockAdjustment,
  InterBranchTransfer,
  DrugInteraction,
  SystemSettings,
  UserRole
} from '../types';

// Storage keys
const DB_PREFIX = 'ovicare_db_';
const keyFor = (table: string) => `${DB_PREFIX}${table}`;

// Seed helper
function seedIfEmpty<T>(table: string, seedData: T[]): T[] {
  const key = keyFor(table);
  const existing = localStorage.getItem(key);
  if (!existing) {
    localStorage.setItem(key, JSON.stringify(seedData));
    return seedData;
  }
  return JSON.parse(existing);
}

// Read database table
export function getTable<T>(table: string): T[] {
  const key = keyFor(table);
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

// Write database table
export function saveTable<T>(table: string, data: T[]): void {
  const key = keyFor(table);
  localStorage.setItem(key, JSON.stringify(data));
}

// Clear all data and reseed
export function resetDatabase() {
  const keys = Object.keys(localStorage);
  keys.forEach(k => {
    if (k.startsWith(DB_PREFIX)) {
      localStorage.removeItem(k);
    }
  });
  initializeDb(true);
}

// Export database as JSON string
export function exportDbJSON(): string {
  const data: Record<string, any> = {};
  const tables = [
    'profiles', 'branches', 'categories', 'suppliers', 'products',
    'inventory', 'purchase_orders', 'purchase_order_items', 'patients',
    'prescriptions', 'prescription_items', 'sales', 'sale_items',
    'expenses', 'loyalty_transactions', 'loyalty_rewards', 'notifications',
    'audit_logs', 'stock_adjustments', 'inter_branch_transfers',
    'drug_interactions', 'system_settings'
  ];
  tables.forEach(t => {
    data[t] = getTable(t);
  });
  return JSON.stringify(data, null, 2);
}

// Import database from JSON
export function importDbJSON(jsonStr: string): boolean {
  try {
    const data = JSON.parse(jsonStr);
    Object.keys(data).forEach(table => {
      localStorage.setItem(keyFor(table), JSON.stringify(data[table]));
    });
    return true;
  } catch (e) {
    console.error('Failed to import database:', e);
    return false;
  }
}

// Helper: Seed Data definitions
const initialBranches: Branch[] = [
  {
    id: 'branch-main',
    name: 'Health Haven Main Branch - Harare CBD',
    code: 'HRE-CBD',
    address: '99 Nelson Mandela Ave, Harare',
    city: 'Harare',
    phone: '+263 242 700001',
    email: 'cbd@healthhaven.co.zw',
    manager_id: 'prof-manager',
    is_active: true,
    opening_hours: '07:30 - 18:30',
    latitude: -17.8292,
    longitude: 31.0522,
    created_at: '2025-01-10T08:00:00Z'
  },
  {
    id: 'branch-borrowdale',
    name: 'Health Haven Borrowdale',
    code: 'HRE-BWD',
    address: 'Shop 14, Sam Levy Village, Borrowdale, Harare',
    city: 'Harare',
    phone: '+263 242 882045',
    email: 'borrowdale@healthhaven.co.zw',
    manager_id: 'prof-director',
    is_active: true,
    opening_hours: '08:00 - 21:00',
    latitude: -17.7562,
    longitude: 31.0978,
    created_at: '2025-02-15T09:00:00Z'
  },
  {
    id: 'branch-avondale',
    name: 'Health Haven Avondale',
    code: 'HRE-AVN',
    address: 'Avondale Shopping Centre, Harare',
    city: 'Harare',
    phone: '+263 242 335100',
    email: 'avondale@healthhaven.co.zw',
    manager_id: 'prof-clerk',
    is_active: true,
    opening_hours: '08:00 - 19:00',
    latitude: -17.7981,
    longitude: 31.0366,
    created_at: '2025-03-01T08:30:00Z'
  }
];

const initialProfiles: Profile[] = [
  {
    id: 'prof-super',
    full_name: 'Dr. Oliver Marere',
    role: 'super_admin',
    branch_id: 'branch-main',
    phone: '+263 771 999 888',
    avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200',
    is_active: true,
    created_at: '2025-01-11T09:00:00Z',
    last_login: '2026-05-26T10:15:00Z',
    email: 'director@healthhaven.co.zw'
  }
];

const initialCategories: Category[] = [
  { id: 'cat-antibiotics', name: 'Antibiotics', description: 'Bacterial infection medications', created_at: '2025-01-01T00:00:00Z' },
  { id: 'cat-analgesics', name: 'Analgesics', description: 'Pain relief and antipyretics', created_at: '2025-01-01T00:00:00Z' },
  { id: 'cat-cardio', name: 'Cardiovascular', description: 'Hypertension, heart, and lipid agents', created_at: '2025-01-01T00:00:00Z' },
  { id: 'cat-breathing', name: 'Respiratory', description: 'Asthma, COPD, and allergic rhinitis', created_at: '2025-01-01T00:00:00Z' },
  { id: 'cat-diabetic', name: 'Antidiabetics', description: 'Blood glucose regulating therapies', created_at: '2025-01-01T00:00:00Z' },
  { id: 'cat-vits', name: 'Vitamins & Wellness', description: 'OTC vitamins, dietary supplements', created_at: '2025-01-01T00:00:00Z' },
  { id: 'cat-derm', name: 'Dermatology', description: 'Skin creams, ointments and antiseptics', created_at: '2025-01-01T00:00:00Z' }
];

const initialSuppliers: Supplier[] = [
  {
    id: 'supp-caps',
    name: 'Caps Pharmaceuticals',
    contact_person: 'Mr. John Matibe',
    email: 'sales@caps.co.zw',
    phone: '+263 242 620005',
    address: 'Manchester Rd, Southerton, Harare',
    payment_terms: 'Net 30',
    rating: 5,
    is_active: true,
    notes: 'Primary national supplier of generic items and standard dosage units.',
    created_at: '2025-01-01T00:00:00Z'
  },
  {
    id: 'supp-pfizer',
    name: 'Pfizer South Africa Agency',
    contact_person: 'Brenda Du Preez',
    email: 'info@pfizer.co.za',
    phone: '+27 11 320 6000',
    address: 'Sandton, Johannesburg, SA',
    payment_terms: 'Net 45',
    rating: 4,
    is_active: true,
    notes: 'Premium innovator medication logistics partner.',
    created_at: '2025-01-01T00:00:00Z'
  },
  {
    id: 'supp-varichem',
    name: 'Varichem Pharmaceuticals',
    contact_person: 'Farai Chomu',
    email: 'contracts@varichem.co.zw',
    phone: '+263 242 610332',
    address: 'Gleneagles Rd, Willowvale, Harare',
    payment_terms: 'Net 15',
    rating: 4,
    is_active: true,
    notes: 'Specialist sterile drug manufacturer and local distributor.',
    created_at: '2025-01-02T00:00:00Z'
  }
];

const initialProducts: Product[] = [
  {
    id: 'prod-amox',
    sku: 'SKU-AMOX-500',
    name: 'Amoxicillin 500mg',
    generic_name: 'Amoxicillin Trihydrate',
    brand: 'Amoxil',
    category_id: 'cat-antibiotics',
    description: 'Oral broad-spectrum beta-lactam antibiotic.',
    unit: 'Box of 15 Capsules',
    dosage_form: 'Capsule',
    strength: '500mg',
    requires_prescription: true,
    is_controlled: false,
    reorder_level: 25,
    reorder_quantity: 100,
    storage_temp: 'Below 25°C',
    supplier_id: 'supp-caps',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=200',
    created_at: '2025-01-05T00:00:00Z',
    selling_price: 12.50,
    cost_price: 6.20
  },
  {
    id: 'prod-para',
    sku: 'SKU-PARA-500',
    name: 'Paracetamol 500mg',
    generic_name: 'Acetaminophen',
    brand: 'Panado',
    category_id: 'cat-analgesics',
    description: 'Effective temporary relief of mild to moderate pain and fever.',
    unit: 'Pack of 20 Tablets',
    dosage_form: 'Tablet',
    strength: '500mg',
    requires_prescription: false,
    is_controlled: false,
    reorder_level: 50,
    reorder_quantity: 200,
    storage_temp: 'Below 30°C',
    supplier_id: 'supp-caps',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&q=80&w=200',
    created_at: '2025-01-05T00:00:00Z',
    selling_price: 2.20,
    cost_price: 0.80
  },
  {
    id: 'prod-ibup',
    sku: 'SKU-IBUP-400',
    name: 'Ibuprofen 400mg',
    generic_name: 'Ibuprofen',
    brand: 'Nurofen',
    category_id: 'cat-analgesics',
    description: 'Non-steroidal anti-inflammatory drug (NSAID).',
    unit: 'Pack of 30 Tablets',
    dosage_form: 'Tablet',
    strength: '400mg',
    requires_prescription: false,
    is_controlled: false,
    reorder_level: 30,
    reorder_quantity: 120,
    storage_temp: 'Below 25°C',
    supplier_id: 'supp-caps',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1607619056574-7b8d304f3c6f?auto=format&fit=crop&q=80&w=200',
    created_at: '2025-01-05T00:00:00Z',
    selling_price: 4.80,
    cost_price: 1.90
  },
  {
    id: 'prod-metf',
    sku: 'SKU-METF-850',
    name: 'Metformin 850mg',
    generic_name: 'Metformin Hydrochloride',
    brand: 'Glucophage',
    category_id: 'cat-diabetic',
    description: 'Oral antihyperglycemic agent for Type 2 diabetes management.',
    unit: 'Box of 60 Tablets',
    dosage_form: 'Tablet',
    strength: '850mg',
    requires_prescription: true,
    is_controlled: false,
    reorder_level: 20,
    reorder_quantity: 80,
    storage_temp: 'Below 25°C',
    supplier_id: 'supp-varichem',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&q=80&w=200',
    created_at: '2025-01-06T00:00:00Z',
    selling_price: 18.00,
    cost_price: 8.50
  },
  {
    id: 'prod-ator',
    sku: 'SKU-ATOR-20',
    name: 'Atorvastatin 20mg',
    generic_name: 'Atorvastatin Calcium',
    brand: 'Lipitor',
    category_id: 'cat-cardio',
    description: 'HMG-CoA reductase inhibitor for lipid modification.',
    unit: 'Pack of 30 Tablets',
    dosage_form: 'Tablet',
    strength: '20mg',
    requires_prescription: true,
    is_controlled: false,
    reorder_level: 20,
    reorder_quantity: 60,
    storage_temp: 'Below 25°C',
    supplier_id: 'supp-pfizer',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&q=80&w=200',
    created_at: '2025-01-06T00:00:00Z',
    selling_price: 24.00,
    cost_price: 11.00
  },
  {
    id: 'prod-salb',
    sku: 'SKU-SALB-100',
    name: 'Salbutamol Inhaler 100mcg',
    generic_name: 'Salbutamol Sulfate',
    brand: 'Ventolin',
    category_id: 'cat-breathing',
    description: 'Beta2-adrenergic agonist bronchodilator for reliving asthma spasms.',
    unit: 'Inhaler unit (200 puffs)',
    dosage_form: 'Aerosol Inhaler',
    strength: '100mcg/puff',
    requires_prescription: true,
    is_controlled: false,
    reorder_level: 15,
    reorder_quantity: 50,
    storage_temp: 'Below 30°C, Do not freeze',
    supplier_id: 'supp-pfizer',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&q=80&w=200',
    created_at: '2025-01-07T00:00:00Z',
    selling_price: 8.50,
    cost_price: 3.50
  },
  {
    id: 'prod-vitc',
    sku: 'SKU-VITC-1000',
    name: 'Vitamin C 1000mg',
    generic_name: 'Ascorbic Acid',
    brand: 'C-Taro',
    category_id: 'cat-vits',
    description: 'Powerful immune booster effervescent tabs.',
    unit: 'Tube of 10 effervescent tablets',
    dosage_form: 'Effervescent Tablet',
    strength: '1000mg',
    requires_prescription: false,
    is_controlled: false,
    reorder_level: 40,
    reorder_quantity: 150,
    storage_temp: 'Below 25°C, moisture sensitive',
    supplier_id: 'supp-caps',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1616679911721-fe6eec10fcd5?auto=format&fit=crop&q=80&w=200',
    created_at: '2025-01-07T00:00:00Z',
    selling_price: 4.50,
    cost_price: 1.50
  },
  {
    id: 'prod-insu',
    sku: 'SKU-INSU-GLAR',
    name: 'Insulin Glargine 100 U/mL',
    generic_name: 'Insulin Glargine',
    brand: 'Lantus SoloStar',
    category_id: 'cat-diabetic',
    description: 'Long-acting basal insulin analog for diabetes mellitus injection.',
    unit: 'Box of 5 SoloStar pens',
    dosage_form: 'Injection Pen',
    strength: '100 U/mL (3ml)',
    requires_prescription: true,
    is_controlled: true,
    reorder_level: 8,
    reorder_quantity: 30,
    storage_temp: 'Refrigerated 2°C - 8°C',
    supplier_id: 'supp-pfizer',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=200',
    created_at: '2025-01-08T00:00:00Z',
    selling_price: 55.00,
    cost_price: 32.00
  },
  {
    id: 'prod-coco',
    sku: 'SKU-COCO-30',
    name: 'Co-Codamol 30/500mg',
    generic_name: 'Paracetamol & Codeine Phosphate hemihydrate',
    brand: 'Solpadeine Forte',
    category_id: 'cat-analgesics',
    description: 'Codeine compound analgesic. Controlled due to addiction risk.',
    unit: 'Pack of 32 Effervescent Tablets',
    dosage_form: 'Effervescent Tablet',
    strength: '30mg/500mg',
    requires_prescription: true,
    is_controlled: true,
    reorder_level: 12,
    reorder_quantity: 50,
    storage_temp: 'Below 25°C',
    supplier_id: 'supp-varichem',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1607619056574-7b8d304f3c6f?auto=format&fit=crop&q=80&w=200',
    created_at: '2025-01-10T00:00:00Z',
    selling_price: 14.20,
    cost_price: 7.00
  },
  {
    id: 'prod-augm',
    sku: 'SKU-AUGM-625',
    name: 'Augmentin 625mg',
    generic_name: 'Co-Amoxiclav (Amoxicillin & Clavulanic Acid)',
    brand: 'Augmentin',
    category_id: 'cat-antibiotics',
    description: 'Co-Amoxiclav systemic antibacterial treatment.',
    unit: 'Pack of 14 Tablets',
    dosage_form: 'Tablet',
    strength: '500mg/125mg',
    requires_prescription: true,
    is_controlled: false,
    reorder_level: 15,
    reorder_quantity: 60,
    storage_temp: 'Below 25°C',
    supplier_id: 'supp-pfizer',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=200',
    created_at: '2025-01-10T00:00:00Z',
    selling_price: 22.00,
    cost_price: 10.50
  }
];

const initialInventory: InventoryItem[] = [
  // branch-main
  { id: 'inv-amox-main-1', product_id: 'prod-amox', branch_id: 'branch-main', batch_number: 'B-AMX-201', expiry_date: '2026-11-30', quantity_in_stock: 48, cost_price: 6.20, selling_price: 12.50, location_in_store: 'Cabinet A3', created_at: '2025-01-10T00:00:00Z', updated_at: '2026-05-26T12:00:00Z' },
  { id: 'inv-para-main-1', product_id: 'prod-para', branch_id: 'branch-main', batch_number: 'B-PRC-409', expiry_date: '2027-02-28', quantity_in_stock: 140, cost_price: 0.80, selling_price: 2.20, location_in_store: 'Bay 1, Shelf B', created_at: '2025-01-10T00:00:00Z', updated_at: '2026-05-26T12:00:00Z' },
  { id: 'inv-ibup-main-1', product_id: 'prod-ibup', branch_id: 'branch-main', batch_number: 'B-IBP-122', expiry_date: '2026-08-31', quantity_in_stock: 8, cost_price: 1.90, selling_price: 4.80, location_in_store: 'Bay 1, Shelf C', created_at: '2025-01-10T00:00:00Z', updated_at: '2026-05-26T12:00:00Z' }, // Low stock
  { id: 'inv-metf-main-1', product_id: 'prod-metf', branch_id: 'branch-main', batch_number: 'B-MTF-303', expiry_date: '2026-12-15', quantity_in_stock: 35, cost_price: 8.50, selling_price: 18.00, location_in_store: 'Cabinet C1', created_at: '2025-01-10T00:00:00Z', updated_at: '2026-05-26T12:00:00Z' },
  { id: 'inv-ator-main-1', product_id: 'prod-ator', branch_id: 'branch-main', batch_number: 'B-ATR-902', expiry_date: '2026-06-15', quantity_in_stock: 12, cost_price: 11.00, selling_price: 24.00, location_in_store: 'Cabinet C2', created_at: '2025-01-10T00:00:00Z', updated_at: '2026-05-26T12:00:00Z' }, // Expiring soon (<30 days from 2026-05-26)
  { id: 'inv-salb-main-1', product_id: 'prod-salb', branch_id: 'branch-main', batch_number: 'B-SLB-770', expiry_date: '2026-05-29', quantity_in_stock: 15, cost_price: 3.50, selling_price: 8.50, location_in_store: 'Inhalers Drawer', created_at: '2025-01-10T00:00:00Z', updated_at: '2026-05-26T12:00:00Z' }, // Critical Expiry (Next few days)
  { id: 'inv-vitc-main-1', product_id: 'prod-vitc', branch_id: 'branch-main', batch_number: 'B-VTC-111', expiry_date: '2027-04-30', quantity_in_stock: 90, cost_price: 1.50, selling_price: 4.50, location_in_store: 'OTC Counter', created_at: '2025-01-10T00:00:00Z', updated_at: '2026-05-26T12:00:00Z' },
  { id: 'inv-insu-main-1', product_id: 'prod-insu', branch_id: 'branch-main', batch_number: 'B-INS-808', expiry_date: '2026-10-31', quantity_in_stock: 4, cost_price: 32.00, selling_price: 55.00, location_in_store: 'Fridge A', created_at: '2025-01-10T00:00:00Z', updated_at: '2026-05-26T12:00:00Z' }, // Low Stock & Controlled
  { id: 'inv-coco-main-1', product_id: 'prod-coco', branch_id: 'branch-main', batch_number: 'B-CCO-441', expiry_date: '2026-09-30', quantity_in_stock: 22, cost_price: 7.00, selling_price: 14.20, location_in_store: 'Safe Drawer', created_at: '2025-01-10T00:00:00Z', updated_at: '2026-05-26T12:00:00Z' },
  { id: 'inv-augm-main-1', product_id: 'prod-augm', branch_id: 'branch-main', batch_number: 'B-AUG-506', expiry_date: '2026-05-20', quantity_in_stock: 14, cost_price: 10.50, selling_price: 22.00, location_in_store: 'Cabinet B1', created_at: '2025-01-10T00:00:00Z', updated_at: '2026-05-26T12:00:00Z' }, // EXPIRED slightly!

  // branch-borrowdale
  { id: 'inv-amox-bwd-1', product_id: 'prod-amox', branch_id: 'branch-borrowdale', batch_number: 'B-AMX-202', expiry_date: '2026-11-30', quantity_in_stock: 30, cost_price: 6.20, selling_price: 12.50, location_in_store: 'Antibiotics Bay', created_at: '2025-02-15T00:00:00Z', updated_at: '2026-05-26T12:00:00Z' },
  { id: 'inv-para-bwd-1', product_id: 'prod-para', branch_id: 'branch-borrowdale', batch_number: 'B-PRC-410', expiry_date: '2027-02-28', quantity_in_stock: 100, cost_price: 0.80, selling_price: 2.20, location_in_store: 'Pain Section', created_at: '2025-02-15T00:00:00Z', updated_at: '2026-05-26T12:00:00Z' },
  { id: 'inv-vitc-bwd-1', product_id: 'prod-vitc', branch_id: 'branch-borrowdale', batch_number: 'B-VTC-112', expiry_date: '2027-04-30', quantity_in_stock: 55, cost_price: 1.50, selling_price: 4.50, location_in_store: 'Vitamins Isle', created_at: '2025-02-15T00:00:00Z', updated_at: '2026-05-26T12:00:00Z' }
];

const initialPatients: Patient[] = [
  {
    id: 'pat-tariro',
    patient_code: 'PAT-1001',
    full_name: 'Tariro Ncube',
    date_of_birth: '1992-04-12',
    gender: 'Female',
    phone: '+263 773 112 004',
    email: 'tariro@gmail.com',
    address: 'Block E, Avondale Garden Flats, Harare',
    blood_type: 'O+',
    allergies: ['Amoxicillin', 'Augmentin'], // Allergenic to Penicillin drugs!
    chronic_conditions: ['Asthma'],
    insurance_provider: 'CIMAS Health',
    insurance_number: 'CIMAS-887190A',
    loyalty_points: 345,
    registered_branch_id: 'branch-main',
    created_at: '2025-02-01T14:30:00Z'
  },
  {
    id: 'pat-farai',
    patient_code: 'PAT-1002',
    full_name: 'Farai Gumbo',
    date_of_birth: '1975-09-24',
    gender: 'Male',
    phone: '+263 771 230 445',
    email: 'fgumbo@work.co.zw',
    address: '44 Samora Machel Ave, Harare',
    blood_type: 'A+',
    allergies: ['Sulfa Drugs'],
    chronic_conditions: ['Hypertension', 'Type 2 Diabetes'],
    insurance_provider: 'PSMAS',
    insurance_number: 'PSMAS-449102-2',
    loyalty_points: 120,
    registered_branch_id: 'branch-main',
    created_at: '2025-02-10T11:00:00Z'
  },
  {
    id: 'pat-mercy',
    patient_code: 'PAT-1003',
    full_name: 'Mercy Maposa',
    date_of_birth: '1984-07-03',
    gender: 'Female',
    phone: '+263 772 344 556',
    email: 'mercy_maposa@yahoo.com',
    address: '12 Glen Lorne, Harare',
    blood_type: 'AB-',
    allergies: [],
    chronic_conditions: ['None'],
    insurance_provider: 'Heritage Insurance',
    insurance_number: 'HRT-00912-M',
    loyalty_points: 820, // High points -> Silver/Gold loyalty
    registered_branch_id: 'branch-borrowdale',
    created_at: '2025-02-18T10:00:00Z'
  }
];

const initialPrescriptions: Prescription[] = [
  {
    id: 'presc-tariro-1',
    prescription_number: 'RX-2026-0001',
    patient_id: 'pat-tariro',
    prescriber_name: 'Dr. John Sibanda',
    prescriber_license: 'MD-88129',
    prescriber_phone: '+263 772 331 440',
    issue_date: '2026-05-20',
    expiry_date: '2026-06-20',
    status: 'Pending',
    branch_id: 'branch-main',
    notes: 'Please double check patient Penicillin allergy before any beta-lactam substitutions.',
    created_at: '2026-05-20T10:00:00Z'
  },
  {
    id: 'presc-farai-1',
    prescription_number: 'RX-2026-0002',
    patient_id: 'pat-farai',
    prescriber_name: 'Dr. Chamu Muzivi',
    prescriber_license: 'MD-55610',
    prescriber_phone: '+263 773 999 123',
    issue_date: '2026-05-22',
    expiry_date: '2026-11-22',
    status: 'Dispensing',
    branch_id: 'branch-main',
    notes: 'Long term diabetic care refill.',
    created_at: '2026-05-22T09:30:00Z'
  },
  {
    id: 'presc-mercy-1',
    prescription_number: 'RX-2026-0003',
    patient_id: 'pat-mercy',
    prescriber_name: 'Dr. Helen Vance',
    prescriber_license: 'MD-91280',
    prescriber_phone: '+263 772 121 999',
    issue_date: '2026-05-24',
    expiry_date: '2026-06-24',
    status: 'Completed',
    branch_id: 'branch-borrowdale',
    dispensed_by: 'prof-manager',
    notes: 'Check allergy check before handing over.',
    created_at: '2026-05-24T15:00:00Z'
  }
];

const initialPrescriptionItems: PrescriptionItem[] = [
  // tariro prescription: Ventolin inhaler
  {
    id: 'pitem-1',
    prescription_id: 'presc-tariro-1',
    product_id: 'prod-salb',
    dosage: '2 puffs',
    frequency: 'Up to 4 times daily as needed',
    duration: '30 days',
    quantity_prescribed: 1,
    quantity_dispensed: 0,
    notes: 'Demonstrated inhaler technique in store.'
  },
  // farai prescription: Metformin & Atorvastatin
  {
    id: 'pitem-2',
    prescription_id: 'presc-farai-1',
    product_id: 'prod-metf',
    dosage: '1 tablet',
    frequency: 'Twice daily with meals',
    duration: '1 month',
    quantity_prescribed: 1, // 1 Box of 60
    quantity_dispensed: 0,
    notes: 'Refill every 30 days.'
  },
  {
    id: 'pitem-3',
    prescription_id: 'presc-farai-1',
    product_id: 'prod-ator',
    dosage: '1 tablet',
    frequency: 'Once daily at night',
    duration: '30 days',
    quantity_prescribed: 1,
    quantity_dispensed: 0,
    notes: 'Advise on low cholesterol eating.'
  },
  // mercy prescription: Cocodamol
  {
    id: 'pitem-4',
    prescription_id: 'presc-mercy-1',
    product_id: 'prod-coco',
    dosage: '2 tablets',
    frequency: 'Every 6 hours as needed',
    duration: '10 days',
    quantity_prescribed: 1,
    quantity_dispensed: 1,
    notes: 'Pain relief following root canal.'
  }
];

const initialDrugInteractions: DrugInteraction[] = [
  {
    id: 'di-1',
    drug_a_id: 'prod-insu',
    drug_b_id: 'prod-ibup',
    severity: 'Medium',
    description: 'NSAIDs like Ibuprofen may enhance the hypoglycemic effect of insulin, leading to an increased risk of hypoglycemia.',
    recommendation: 'Monitor blood glucose levels carefully. Adjust insulin dose if necessary.'
  },
  {
    id: 'di-2',
    drug_a_id: 'prod-para',
    drug_b_id: 'prod-coco',
    severity: 'Severe',
    description: 'Co-Codamol already contains 500mg of Acetaminophen (Paracetamol) per unit. Combining with standard Paracetamol risks critical overdose leading to severe liver toxicity and failure.',
    recommendation: 'CRITICAL WARNING: Do not dispense together. Substitute or advice strong medication separation.'
  },
  {
    id: 'di-3',
    drug_a_id: 'prod-augm',
    drug_b_id: 'prod-amox',
    severity: 'Medium',
    description: 'Duplicate beta-lactam therapeutic coverage. Augmentin and Amoxicillin belong to the same antibiotic class.',
    recommendation: 'Check prescriptions; combine or consult prescriber to avoid antibiotic toxicity or GI distress.'
  }
];

const initialSales: Sale[] = [
  {
    id: 'sale-1',
    receipt_number: 'HH-CBD-20260515-0012',
    branch_id: 'branch-main',
    cashier_id: 'prof-cashier',
    patient_id: 'pat-tariro',
    sale_date: '2026-05-15T11:45:00Z',
    subtotal: 10.00,
    discount_amount: 1.00,
    tax_amount: 1.35,
    total_amount: 10.35,
    payment_method: 'Mobile Money',
    payment_reference: 'ECO-991208',
    status: 'Completed',
    notes: 'Self purchased OTC items.',
    created_at: '2026-05-15T11:45:00Z'
  },
  {
    id: 'sale-2',
    receipt_number: 'HH-CBD-20260520-0045',
    branch_id: 'branch-main',
    cashier_id: 'prof-cashier',
    patient_id: 'pat-farai',
    sale_date: '2026-05-20T14:30:00Z',
    subtotal: 12.50,
    discount_amount: 0.00,
    tax_amount: 1.88,
    total_amount: 14.38,
    payment_method: 'Cash',
    status: 'Completed',
    notes: 'In-store generic cash sale.',
    created_at: '2026-05-20T14:30:00Z'
  },
  {
    id: 'sale-3',
    receipt_number: 'HH-BWD-20260524-0010',
    branch_id: 'branch-borrowdale',
    cashier_id: 'prof-manager',
    patient_id: 'pat-mercy',
    prescription_id: 'presc-mercy-1',
    sale_date: '2026-05-24T15:15:00Z',
    subtotal: 14.20,
    discount_amount: 2.00,
    tax_amount: 1.83,
    total_amount: 14.03,
    payment_method: 'Insurance',
    payment_reference: 'PRE-AUTH-889',
    status: 'Completed',
    notes: 'Dispensed under prescription coverage.',
    created_at: '2026-05-24T15:15:00Z'
  }
];

const initialSaleItems: SaleItem[] = [
  { id: 'sitem-1', sale_id: 'sale-1', product_id: 'prod-vitc', inventory_id: 'inv-vitc-main-1', quantity: 2, unit_price: 4.50, discount: 0.50, total_price: 8.00 },
  { id: 'sitem-2', sale_id: 'sale-1', product_id: 'prod-para', inventory_id: 'inv-para-main-1', quantity: 1, unit_price: 2.20, discount: 0.00, total_price: 2.20 },
  { id: 'sitem-3', sale_id: 'sale-2', product_id: 'prod-amox', inventory_id: 'inv-amox-main-1', quantity: 1, unit_price: 12.50, discount: 0.00, total_price: 12.50 },
  { id: 'sitem-4', sale_id: 'sale-3', product_id: 'prod-coco', inventory_id: 'inv-coco-main-1', quantity: 1, unit_price: 14.20, discount: 2.00, total_price: 12.20 }
];

const initialExpenses: Expense[] = [
  { id: 'exp-1', branch_id: 'branch-main', category: 'Rent', description: 'Harare CBD Shop Space Rent May', amount: 800.00, payment_method: 'Bank Transfer', recorded_by: 'prof-director', expense_date: '2026-05-01', created_at: '2026-05-01T08:00:00Z' },
  { id: 'exp-2', branch_id: 'branch-main', category: 'Utilities', description: 'Zesa Power tokens batch', amount: 150.00, payment_method: 'Mobile Money', recorded_by: 'prof-manager', expense_date: '2026-05-10', created_at: '2026-05-10T12:00:00Z' },
  { id: 'exp-3', branch_id: 'branch-borrowdale', category: 'Salaries', description: 'Borrowdale Parttime Pharmacist wages', amount: 450.00, payment_method: 'Bank Transfer', recorded_by: 'prof-director', expense_date: '2026-05-25', created_at: '2026-05-25T16:00:00Z' }
];

const initialAuditLogs: AuditLog[] = [
  { id: 'log-1', user_id: 'prof-super', user_name: 'Mercy Chizunza', role: 'super_admin', action: 'SYSTEM_BOOTSTRAP', table_name: 'system_settings', record_id: 'all', ip_address: '127.0.0.1', branch_id: 'branch-main', created_at: '2026-05-26T13:43:00Z' }
];

const initialSystemSettings: SystemSettings[] = [
  { id: 'set-tax', key: 'tax_rate_percentage', value: '15', description: 'Standard pharmaceutical VAT percentage applied during POS checkout.', updated_by: 'prof-super', updated_at: '2026-05-26T13:43:00Z' },
  { id: 'set-currency', key: 'system_currency', value: 'USD', description: 'Standard billing currency code displayed in all invoice prints.', updated_by: 'prof-super', updated_at: '2026-05-26T13:43:00Z' },
  { id: 'set-loyalty', key: 'loyalty_earn_rate', value: '10', description: 'Loyalty points earned per unit currency spent (e.g. $1 = 10 pts).', updated_by: 'prof-super', updated_at: '2026-05-26T13:43:00Z' },
  { id: 'set-receipt-footer', key: 'receipt_footer_text', value: 'Thank you for choosing Health Haven Pharmacy. We care for you! Powered by Ovia Software Solutions.', description: 'The printed message overlay printed at receipt terminal bottoms.', updated_by: 'prof-super', updated_at: '2026-05-26T13:43:00Z' }
];

const initialNotifications: Notification[] = [
  { id: 'not-1', recipient_id: 'all', title: 'Welcome to OviCare v1.0', body: 'The system has bootstrapped successfully with robust local storage offline syncing and realistic demonstration clinic dataset. Welcome Sarah, Oliver, Tatenda and team.', type: 'success', is_read: false, created_at: '2026-05-26T13:43:00Z' },
  { id: 'not-2', recipient_id: 'pharmacist', title: 'Controlled Substance Low stock Alert', body: 'Insulin Glargine 100 U/mL (Lantus SoloStar) stock at Health Haven Main Branch - Harare CBD has dropped to 4 pens, below reorder level (8).', type: 'warning', is_read: false, created_at: '2026-05-26T13:43:10Z' },
  { id: 'not-3', recipient_id: 'branch_manager', title: 'Batch Expired Core warning', body: 'Batch B-AUG-506 of Augmentin 625mg expired on 2026-05-20. Please reconcile and log write-off adjustment.', type: 'critical', is_read: false, created_at: '2026-05-26T13:43:15Z' }
];

const initialPurchaseOrders: PurchaseOrder[] = [
  {
    id: 'po-1',
    po_number: 'PO-MAIN-20260515-001',
    supplier_id: 'supp-caps',
    branch_id: 'branch-main',
    status: 'Partially Received',
    ordered_by: 'prof-super',
    total_amount: 620.00,
    notes: 'Urgent restocking of standard anti-infective and analgesic boxes.',
    order_date: '2026-05-15',
    expected_date: '2026-05-25',
    created_at: '2026-05-15T09:00:00Z'
  }
];

const initialPurchaseOrderItems: PurchaseOrderItem[] = [
  { id: 'poitem-1', po_id: 'po-1', product_id: 'prod-amox', quantity_ordered: 100, quantity_received: 50, unit_cost: 6.20, total_cost: 310.00 }
];

// Master Initialization Entry Point
export function initializeDb(force = false) {
  if (force) {
    localStorage.clear();
  }
  seedIfEmpty<Branch>('branches', initialBranches);
  seedIfEmpty<Profile>('profiles', initialProfiles);
  seedIfEmpty<Category>('categories', initialCategories);
  seedIfEmpty<Supplier>('suppliers', initialSuppliers);
  seedIfEmpty<Product>('products', initialProducts);
  seedIfEmpty<InventoryItem>('inventory', initialInventory);
  seedIfEmpty<Patient>('patients', initialPatients);
  seedIfEmpty<Prescription>('prescriptions', initialPrescriptions);
  seedIfEmpty<PrescriptionItem>('prescription_items', initialPrescriptionItems);
  seedIfEmpty<DrugInteraction>('drug_interactions', initialDrugInteractions);
  seedIfEmpty<Sale>('sales', initialSales);
  seedIfEmpty<SaleItem>('sale_items', initialSaleItems);
  seedIfEmpty<Expense>('expenses', initialExpenses);
  seedIfEmpty<AuditLog>('audit_logs', initialAuditLogs);
  seedIfEmpty<SystemSettings>('system_settings', initialSystemSettings);
  seedIfEmpty<Notification>('notifications', initialNotifications);
  seedIfEmpty<PurchaseOrder>('purchase_orders', initialPurchaseOrders);
  seedIfEmpty<PurchaseOrderItem>('purchase_order_items', initialPurchaseOrderItems);
  seedIfEmpty<StockAdjustment>('stock_adjustments', []);
  seedIfEmpty<InterBranchTransfer>('inter_branch_transfers', []);
  seedIfEmpty<LoyaltyTransaction>('loyalty_transactions', []);
}

// Add logs
export function logAction(user_id: string, name: string, role: string, action: string, table: string, record_id: string, branch: string, old_v?: string, new_v?: string) {
  const current = getTable<AuditLog>('audit_logs');
  const log: AuditLog = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    user_id,
    user_name: name,
    role,
    action,
    table_name: table,
    record_id,
    old_values: old_v,
    new_values: new_v,
    ip_address: 'Offline Local Client',
    branch_id: branch,
    created_at: new Date().toISOString()
  };
  current.unshift(log); // newest logger on top
  saveTable('audit_logs', current.slice(0, 500)); // keep up to 500 logs local
}
