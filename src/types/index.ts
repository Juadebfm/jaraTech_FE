// THE TEJ EXPERIENCE - Data Models for Salon Inventory Management

export type UserRole = 'Administrator' | 'OperationsManager' | 'StoreClerk';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email?: string;
}

export interface Item {
  id: string;
  code: string;
  name: string;
  description?: string;
  category: string;
  unit: string;
  reorder_level: number;
  max_stock_level: number;
  current_cost: number; // Moving average cost
  track_lot: boolean;
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Warehouse {
  id: string;
  code: string;
  name: string;
  address: string;
  manager: string;
  active: boolean;
  created_at: Date;
}

export interface Location {
  id: string;
  warehouse_id: string;
  code: string;
  name: string;
  zone?: string;
  active: boolean;
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  address?: string;
  active: boolean;
  created_at: Date;
}

export interface Customer {
  id: string;
  code: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  active: boolean;
  created_at: Date;
}

export type POStatus = 'Draft' | 'Submitted' | 'Approved' | 'Partially Received' | 'Closed';

export interface PurchaseOrder {
  id: string;
  po_number: string;
  supplier_id: string;
  warehouse_id: string;
  status: POStatus;
  order_date: Date;
  expected_date?: Date;
  total_amount: number;
  approved_by?: string;
  approved_at?: Date;
  notes?: string;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

export interface POLine {
  id: string;
  po_id: string;
  item_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  received_qty: number;
  line_number: number;
}

export interface QuickPurchaseOrder {
  id: string;
  po_number: string;
  supplier_name: string;
  warehouse_id: string;
  item_id: string;
  quantity: number;
  unit_price: number;
  expected_date?: Date;
  notes?: string;
  created_at: Date;
}

export interface QuickSale {
  id: string;
  sale_number: string;
  warehouse_id: string;
  item_id: string;
  quantity: number;
  sale_amount: number;
  customer_name?: string;
  notes?: string;
  created_at: Date;
}

export interface QuickTransferRecord {
  id: string;
  transfer_number: string;
  from_warehouse_id: string;
  to_warehouse_id: string;
  item_id: string;
  quantity: number;
  notes?: string;
  created_at: Date;
}

export type GRNStatus = 'Draft' | 'Posted';

export interface GoodsReceivedNote {
  id: string;
  grn_number: string;
  po_id: string;
  warehouse_id: string;
  supplier_id: string;
  status: GRNStatus;
  received_date: Date;
  total_amount: number;
  posted_by?: string;
  posted_at?: Date;
  notes?: string;
  created_by: string;
  created_at: Date;
}

export interface GRNLine {
  id: string;
  grn_id: string;
  po_line_id: string;
  item_id: string;
  ordered_qty: number;
  received_qty: number;
  unit_price: number;
  total_price: number;
  variance_qty: number;
  variance_reason?: string;
  lot_number?: string;
  expiry_date?: Date;
}

export interface Transfer {
  id: string;
  transfer_number: string;
  from_warehouse_id: string;
  to_warehouse_id: string;
  transfer_date: Date;
  status: 'Draft' | 'In Transit' | 'Received';
  notes?: string;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

export interface TransferLine {
  id: string;
  transfer_id: string;
  item_id: string;
  quantity: number;
  from_location_id?: string;
  to_location_id?: string;
}

export interface Adjustment {
  id: string;
  adjustment_number: string;
  warehouse_id: string;
  adjustment_date: Date;
  reason: string;
  status: 'Draft' | 'Posted';
  total_value: number;
  posted_by?: string;
  posted_at?: Date;
  created_by: string;
  created_at: Date;
}

export interface AdjustmentLine {
  id: string;
  adjustment_id: string;
  item_id: string;
  location_id?: string;
  book_qty: number;
  actual_qty: number;
  variance_qty: number;
  unit_cost: number;
  variance_value: number;
  reason?: string;
}

export interface Service {
  id: string;
  code: string;
  name: string;
  description?: string;
  duration_minutes: number;
  price: number;
  category: string;
  active: boolean;
  created_at: Date;
}

export interface ServiceBOM {
  id: string;
  service_id: string;
  item_id: string;
  quantity_required: number;
  unit: string;
}

export interface ServiceTransaction {
  id: string;
  service_id: string;
  customer_id?: string;
  warehouse_id: string;
  staff_member: string;
  service_date: Date;
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
  total_amount: number;
  notes?: string;
  created_by: string;
  created_at: Date;
}

export type LedgerRefType = 'GRN' | 'SALE' | 'TRANSFER_OUT' | 'TRANSFER_IN' | 'ADJUSTMENT' | 'CONSUME' | 'OPENING';

export interface StockLedger {
  id: string;
  item_id: string;
  warehouse_id: string;
  location_id?: string;
  transaction_date: Date;
  ref_type: LedgerRefType;
  ref_id: string;
  ref_number: string;
  quantity: number; // Positive for IN, Negative for OUT
  unit_cost: number;
  total_value: number;
  running_qty: number;
  moving_avg_cost: number;
  lot_number?: string;
  expiry_date?: Date;
  created_at: Date;
}

export interface StockSummary {
  item_id: string;
  warehouse_id: string;
  location_id?: string;
  on_hand_qty: number;
  moving_avg_cost: number;
  total_value: number;
  last_transaction_date?: Date;
  reorder_level: number;
  is_below_reorder: boolean;
}

export interface AuditLog {
  id: string;
  user_id: string;
  user_role: UserRole;
  action: string;
  entity_type: string;
  entity_id: string;
  old_values?: any;
  new_values?: any;
  timestamp: Date;
  ip_address?: string;
  user_agent?: string;
  summary: string;
}

// Report Types
export interface StockOnHandReport {
  item_code: string;
  item_name: string;
  warehouse_name: string;
  location_name?: string;
  on_hand_qty: number;
  unit_cost: number;
  total_value: number;
  reorder_level: number;
  status: 'Normal' | 'Low Stock' | 'Out of Stock';
}

export interface InventoryValuationReport {
  item_code: string;
  item_name: string;
  category: string;
  total_qty: number;
  moving_avg_cost: number;
  total_value: number;
  percentage_of_total: number;
}

export interface POvsGRNVarianceReport {
  po_number: string;
  supplier_name: string;
  item_code: string;
  item_name: string;
  ordered_qty: number;
  received_qty: number;
  variance_qty: number;
  variance_percentage: number;
  ordered_value: number;
  received_value: number;
  variance_value: number;
}
export type BookingStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";

export interface Booking {
  id: string;
  reference: string;
  customer_name: string;
  customer_phone?: string;
  customer_email?: string;
  preferred_branch?: string;
  preferred_staff?: string;
  service_name?: string;
  start_time: Date;
  end_time?: Date;
  status: BookingStatus;
  notes?: string;
  rescheduled_from?: Date;
  late_change_fee_due?: boolean;
  late_change_fee_amount?: number;
  late_change_fee_acknowledged_at?: Date;
  created_at: Date;
  updated_at: Date;
  source?: string;
  discount_code?: string;
}
