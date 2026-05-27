/**
 * OviCare — Unified TypeScript Schemas and Types
 */

export type UserRole =
  | 'super_admin'
  | 'director'
  | 'branch_manager'
  | 'pharmacist'
  | 'cashier'
  | 'inventory_clerk'
  | 'customer';

export interface Profile {
  id: string; // matches user_id
  full_name: string;
  role: UserRole;
  branch_id: string;
  phone: string;
  avatar_url: string;
  is_active: boolean;
  created_at: string;
  last_login: string;
  email: string;
}

export interface Branch {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  manager_id: string;
  is_active: boolean;
  opening_hours: string;
  latitude: number;
  longitude: number;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  parent_id?: string;
  icon?: string;
  color?: string;
  branch_id?: string;
  created_at: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact_person: string;
  email: string;
  phone: string;
  address: string;
  payment_terms: string;
  rating: number; // 1 to 5
  is_active: boolean;
  notes: string;
  created_at: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  generic_name: string;
  brand: string;
  category_id: string;
  description: string;
  unit: string;
  dosage_form: string;
  strength: string;
  requires_prescription: boolean;
  is_controlled: boolean;
  reorder_level: number;
  reorder_quantity: number;
  storage_temp: string;
  supplier_id: string;
  is_active: boolean;
  image_url: string;
  created_at: string;
  selling_price: number;
  cost_price: number;
}

export interface InventoryItem {
  id: string;
  product_id: string;
  branch_id: string;
  batch_number: string;
  expiry_date: string; // YYYY-MM-DD
  quantity_in_stock: number;
  cost_price: number;
  selling_price: number;
  location_in_store: string;
  created_at: string;
  updated_at: string;
}

export interface PurchaseOrder {
  id: string;
  po_number: string;
  supplier_id: string;
  branch_id: string;
  status: 'Draft' | 'Sent' | 'Confirmed' | 'Partially Received' | 'Fully Received';
  ordered_by: string; // Profile id
  total_amount: number;
  notes: string;
  order_date: string;
  expected_date: string;
  received_date?: string;
  created_at: string;
}

export interface PurchaseOrderItem {
  id: string;
  po_id: string;
  product_id: string;
  quantity_ordered: number;
  quantity_received: number;
  unit_cost: number;
  total_cost: number;
}

export interface Patient {
  id: string;
  patient_code: string; // e.g. PAT-1004
  full_name: string;
  date_of_birth: string;
  gender: string;
  phone: string;
  email: string;
  address: string;
  blood_type: string;
  allergies: string[]; // List of products/substances patient is allergic to
  chronic_conditions: string[];
  insurance_provider: string;
  insurance_number: string;
  loyalty_points: number;
  registered_branch_id: string;
  created_at: string;
}

export interface Prescription {
  id: string;
  prescription_number: string;
  patient_id: string;
  prescriber_name: string;
  prescriber_license: string;
  prescriber_phone: string;
  issue_date: string;
  expiry_date: string;
  status: 'Pending' | 'Verifying' | 'Dispensing' | 'Ready' | 'Completed' | 'Expired';
  branch_id: string;
  dispensed_by?: string;
  notes: string;
  created_at: string;
}

export interface PrescriptionItem {
  id: string;
  prescription_id: string;
  product_id: string;
  dosage: string; // e.g., "1 tablet"
  frequency: string; // e.g., "3 times daily"
  duration: string; // e.g., "7 days"
  quantity_prescribed: number;
  quantity_dispensed: number;
  notes: string;
}

export interface Sale {
  id: string;
  receipt_number: string;
  branch_id: string;
  cashier_id: string;
  patient_id?: string;
  prescription_id?: string;
  sale_date: string;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total_amount: number;
  payment_method: 'Cash' | 'Card' | 'Mobile Money' | 'Insurance' | 'Split';
  payment_reference?: string;
  status: 'Completed' | 'Refunded' | 'Held';
  notes: string;
  created_at: string;
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string;
  inventory_id: string;
  quantity: number;
  unit_price: number;
  discount: number;
  total_price: number;
}

export interface Expense {
  id: string;
  branch_id: string;
  category: 'Rent' | 'Utilities' | 'Salaries' | 'Supplier Payments' | 'Equipment' | 'Marketing' | 'Miscellaneous';
  description: string;
  amount: number;
  payment_method: string;
  receipt_url?: string;
  recorded_by: string; // Profile id
  expense_date: string;
  created_at: string;
}

export interface LoyaltyTransaction {
  id: string;
  patient_id: string;
  sale_id?: string;
  points_earned: number;
  points_redeemed: number;
  balance_after: number;
  transaction_type: 'Earned' | 'Redeemed' | 'Adjusted';
  notes: string;
  created_at: string;
}

export interface LoyaltyReward {
  id: string;
  name: string;
  description: string;
  points_required: number;
  discount_value: number;
  discount_type: 'Cash' | 'Percentage';
  is_active: boolean;
  valid_until: string;
  created_at: string;
}

export interface Notification {
  id: string;
  recipient_id: string; // role-group or direct uuid
  title: string;
  body: string;
  type: 'critical' | 'warning' | 'info' | 'success';
  is_read: boolean;
  action_url?: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  user_name: string;
  role: string;
  action: string;
  table_name: string;
  record_id: string;
  old_values?: string;
  new_values?: string;
  ip_address: string;
  branch_id: string;
  created_at: string;
}

export interface StockAdjustment {
  id: string;
  product_id: string;
  branch_id: string;
  adjustment_type: 'Addition' | 'Deduction';
  quantity: number;
  reason: 'Theft' | 'Damage' | 'Counting Error' | 'Return' | 'Disposal' | 'Other';
  approved_by: string; // name or id
  notes: string;
  created_at: string;
}

export interface InterBranchTransfer {
  id: string;
  from_branch_id: string;
  to_branch_id: string;
  product_id: string;
  quantity: number;
  status: 'Requested' | 'Approved' | 'In Transit' | 'Received' | 'Cancelled';
  requested_by: string;
  approved_by?: string;
  notes: string;
  created_at: string;
}

export interface DrugInteraction {
  id: string;
  drug_a_id: string; // product id
  drug_b_id: string; // product id
  severity: 'Low' | 'Medium' | 'High' | 'Severe';
  description: string;
  recommendation: string;
}

export interface SystemSettings {
  id: string;
  key: string;
  value: string;
  description: string;
  updated_by: string;
  updated_at: string;
}
