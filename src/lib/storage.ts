// THE TEJ EXPERIENCE - Client-side Storage & Data Management
import { 
  Item, Warehouse, Location, Supplier, Customer, PurchaseOrder, POLine,
  GoodsReceivedNote, GRNLine, Transfer, TransferLine, Adjustment, AdjustmentLine,
  Service, ServiceBOM, ServiceTransaction, StockLedger, Booking, BookingStatus, AuditLog, User, UserRole,
  QuickPurchaseOrder, QuickSale, QuickTransferRecord
} from '@/types';

const STORAGE_KEYS = {
  CURRENT_USER: 'tej_current_user',
  ITEMS: 'tej_items',
  WAREHOUSES: 'tej_warehouses',
  LOCATIONS: 'tej_locations',
  SUPPLIERS: 'tej_suppliers',
  CUSTOMERS: 'tej_customers',
  PURCHASE_ORDERS: 'tej_purchase_orders',
  PO_LINES: 'tej_po_lines',
  GRNS: 'tej_grns',
  GRN_LINES: 'tej_grn_lines',
  TRANSFERS: 'tej_transfers',
  TRANSFER_LINES: 'tej_transfer_lines',
  ADJUSTMENTS: 'tej_adjustments',
  ADJUSTMENT_LINES: 'tej_adjustment_lines',
  SERVICES: 'tej_services',
  SERVICE_BOMS: 'tej_service_boms',
  SERVICE_TRANSACTIONS: 'tej_service_transactions',
  BOOKINGS: 'tej_bookings',
  STOCK_LEDGER: 'tej_stock_ledger',
  AUDIT_LOG: 'tej_audit_log',
  COUNTERS: 'tej_counters',
  QUICK_PURCHASE_ORDERS: 'tej_quick_purchase_orders',
  QUICK_SALES: 'tej_quick_sales',
  QUICK_TRANSFERS: 'tej_quick_transfers'
} as const;

// Data Adapter Interface for future API integration
export interface DataAdapter {
  // Authentication
  login(role: UserRole, name: string): Promise<User>;
  getCurrentUser(): Promise<User | null>;
  logout(): Promise<void>;

  // Items
  listItems(): Promise<Item[]>;
  getItem(id: string): Promise<Item | null>;
  saveItem(item: Omit<Item, 'id' | 'created_at' | 'updated_at'>): Promise<Item>;
  updateItem(id: string, item: Partial<Item>): Promise<Item>;
  deleteItem(id: string): Promise<void>;

  // Bookings
  listBookings(filters?: { status?: string; branch?: string; query?: string; from?: Date; to?: Date; }): Promise<Booking[]>;
  getBooking(id: string): Promise<Booking | null>;
  saveBooking(
    booking: Omit<Booking, "id" | "reference" | "created_at" | "updated_at"> & { reference?: string }
  ): Promise<Booking>;
  updateBooking(id: string, booking: Partial<Booking>): Promise<Booking>;
  deleteBooking(id: string): Promise<void>;

  // Warehouses
  listWarehouses(): Promise<Warehouse[]>;
  getWarehouse(id: string): Promise<Warehouse | null>;
  saveWarehouse(warehouse: Omit<Warehouse, 'id' | 'created_at'>): Promise<Warehouse>;

  createQuickPurchaseOrder(input: {
    supplierName: string;
    warehouseId: string;
    itemId: string;
    quantity: number;
    unitPrice: number;
    expectedDate?: Date;
    notes?: string;
  }): Promise<QuickPurchaseOrder>;
  recordQuickSale(input: {
    warehouseId: string;
    itemId: string;
    quantity: number;
    saleAmount: number;
    customerName?: string;
    notes?: string;
  }): Promise<QuickSale>;
  createQuickTransfer(input: {
    fromWarehouseId: string;
    toWarehouseId: string;
    itemId: string;
    quantity: number;
    notes?: string;
  }): Promise<QuickTransferRecord>;

  // Stock Operations
  postGRN(grn: GoodsReceivedNote, lines: GRNLine[]): Promise<void>;
  postTransfer(transfer: Transfer, lines: TransferLine[]): Promise<void>;
  postAdjustment(adjustment: Adjustment, lines: AdjustmentLine[]): Promise<void>;
  postServiceConsumption(serviceTransaction: ServiceTransaction): Promise<void>;
  
  // Stock Ledger
  getStockLedger(filters?: any): Promise<StockLedger[]>;
  getStockSummary(itemId?: string, warehouseId?: string): Promise<any[]>;

  // Audit
  logAction(action: string, entityType: string, entityId: string, summary: string, oldValues?: any, newValues?: any): Promise<void>;
  getAuditLog(filters?: any): Promise<AuditLog[]>;
}

// Local Storage Implementation
class LocalStorageAdapter implements DataAdapter {
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private getCounter(type: string): number {
    const counters = this.getFromStorage(STORAGE_KEYS.COUNTERS) || {};
    return counters[type] || 1;
  }

  private incrementCounter(type: string): number {
    const counters = this.getFromStorage(STORAGE_KEYS.COUNTERS) || {};
    const newCounter = (counters[type] || 0) + 1;
    counters[type] = newCounter;
    this.saveToStorage(STORAGE_KEYS.COUNTERS, counters);
    return newCounter;
  }

  private formatSequence(prefix: string, counter: number, pad: number = 4): string {
    return `${prefix}${counter.toString().padStart(pad, '0')}`;
  }

  private getFromStorage<T>(key: string): T | null {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  private saveToStorage<T>(key: string, data: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save to storage:', error);
    }
  }

  // Authentication
  async login(role: UserRole, name: string): Promise<User> {
    const user: User = {
      id: this.generateId(),
      name,
      role,
      email: `${name.toLowerCase().replace(' ', '.')}@tejexperience.com`
    };
    
    this.saveToStorage(STORAGE_KEYS.CURRENT_USER, user);
    await this.logAction('LOGIN', 'USER', user.id, `${name} logged in as ${role}`);
    return user;
  }

  async getCurrentUser(): Promise<User | null> {
    return this.getFromStorage<User>(STORAGE_KEYS.CURRENT_USER);
  }

  async logout(): Promise<void> {
    const user = await this.getCurrentUser();
    if (user) {
      await this.logAction('LOGOUT', 'USER', user.id, `${user.name} logged out`);
    }
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }

  // Items
  async listItems(): Promise<Item[]> {
    const items = this.getFromStorage<Item[]>(STORAGE_KEYS.ITEMS);
    return (items || [])
      .map(item => ({ ...item, created_at: new Date(item.created_at), updated_at: new Date(item.updated_at) }));
  }

  async getItem(id: string): Promise<Item | null> {
    const items = await this.listItems();
    return items.find(item => item.id === id) || null;
  }

  async saveItem(itemData: Omit<Item, 'id' | 'created_at' | 'updated_at'>): Promise<Item> {
    const items = await this.listItems();
    const item: Item = {
      ...itemData,
      id: this.generateId(),
      created_at: new Date(),
      updated_at: new Date()
    };
    
    items.push(item);
    this.saveToStorage(STORAGE_KEYS.ITEMS, items);
    
    await this.logAction('CREATE', 'ITEM', item.id, `Created item: ${item.code} - ${item.name}`);
    return item;
  }

  async updateItem(id: string, itemData: Partial<Item>): Promise<Item> {
    const items = await this.listItems();
    const index = items.findIndex(item => item.id === id);
    
    if (index === -1) {
      throw new Error('Item not found');
    }

    const oldItem = { ...items[index] };
    const updatedItem = { ...items[index], ...itemData, updated_at: new Date() };
    items[index] = updatedItem;
    
    this.saveToStorage(STORAGE_KEYS.ITEMS, items);
    await this.logAction('UPDATE', 'ITEM', id, `Updated item: ${updatedItem.code}`, oldItem, updatedItem);
    
    return updatedItem;
  }

  async deleteItem(id: string): Promise<void> {
    const items = await this.listItems();
    const item = items.find(i => i.id === id);
    const filteredItems = items.filter(item => item.id !== id);
    
    this.saveToStorage(STORAGE_KEYS.ITEMS, filteredItems);
    
    if (item) {
      await this.logAction('DELETE', 'ITEM', id, `Deleted item: ${item.code} - ${item.name}`);
    }
  }

  // Bookings
  async listBookings(filters?: { status?: string; branch?: string; query?: string; from?: Date; to?: Date; }): Promise<Booking[]> {
    const stored = this.getFromStorage<Booking[]>(STORAGE_KEYS.BOOKINGS);
    const bookings = (stored || [])
      .map((booking) => ({
        ...booking,
        start_time: new Date(booking.start_time),
        end_time: booking.end_time ? new Date(booking.end_time) : undefined,
        rescheduled_from: booking.rescheduled_from ? new Date(booking.rescheduled_from) : undefined,
        late_change_fee_acknowledged_at: booking.late_change_fee_acknowledged_at
          ? new Date(booking.late_change_fee_acknowledged_at)
          : undefined,
        created_at: new Date(booking.created_at),
        updated_at: new Date(booking.updated_at),
      }))
      .sort((a, b) => a.start_time.getTime() - b.start_time.getTime());

    if (!filters) {
      return bookings;
    }

    const { status, branch, query, from, to } = filters;

    return bookings.filter((booking) => {
      const matchesStatus = status ? booking.status === status : true;
      const matchesBranch = branch ? booking.preferred_branch === branch : true;
      const matchesQuery = query
        ? `${booking.customer_name} ${booking.service_name ?? ""} ${booking.preferred_staff ?? ""}`
            .toLowerCase()
            .includes(query.toLowerCase())
        : true;
      const matchesFrom = from ? booking.start_time >= from : true;
      const matchesTo = to ? booking.start_time <= to : true;

      return matchesStatus && matchesBranch && matchesQuery && matchesFrom && matchesTo;
    });
  }

  async getBooking(id: string): Promise<Booking | null> {
    const bookings = await this.listBookings();
    return bookings.find((booking) => booking.id === id) || null;
  }

  async saveBooking(
    bookingData: Omit<Booking, "id" | "reference" | "created_at" | "updated_at"> & { reference?: string }
  ): Promise<Booking> {
    const bookings = await this.listBookings();
    const counter = this.incrementCounter("booking");
    const referenceNumber =
      bookingData.reference ?? `TEJ-BOOK-${counter.toString().padStart(4, "0")}`;

    const booking: Booking = {
      ...bookingData,
      id: this.generateId(),
      reference: referenceNumber,
      status: bookingData.status ?? "Pending",
      created_at: new Date(),
      updated_at: new Date(),
      start_time: new Date(bookingData.start_time),
      end_time: bookingData.end_time ? new Date(bookingData.end_time) : undefined,
      rescheduled_from: bookingData.rescheduled_from
        ? new Date(bookingData.rescheduled_from)
        : undefined,
      late_change_fee_due: bookingData.late_change_fee_due ?? false,
      late_change_fee_amount: bookingData.late_change_fee_amount,
      late_change_fee_acknowledged_at: bookingData.late_change_fee_acknowledged_at
        ? new Date(bookingData.late_change_fee_acknowledged_at)
        : undefined,
    };

    bookings.push(booking);
    this.saveToStorage(STORAGE_KEYS.BOOKINGS, bookings);
    await this.logAction(
      "CREATE",
      "BOOKING",
      booking.id,
      `Created booking: ${booking.reference} for ${booking.customer_name}`
    );
    return booking;
  }

  async updateBooking(id: string, bookingData: Partial<Booking>): Promise<Booking> {
    const bookings = await this.listBookings();
    const index = bookings.findIndex((booking) => booking.id === id);

    if (index === -1) {
      throw new Error("Booking not found");
    }

    const oldBooking = { ...bookings[index] };
    const updatedBooking: Booking = {
      ...bookings[index],
      ...bookingData,
      start_time: bookingData.start_time ? new Date(bookingData.start_time) : bookings[index].start_time,
      end_time: bookingData.end_time ? new Date(bookingData.end_time) : bookings[index].end_time,
      updated_at: new Date(),
    };

    if (Object.prototype.hasOwnProperty.call(bookingData, "rescheduled_from")) {
      updatedBooking.rescheduled_from = bookingData.rescheduled_from
        ? new Date(bookingData.rescheduled_from)
        : undefined;
    }

    if (Object.prototype.hasOwnProperty.call(bookingData, "late_change_fee_acknowledged_at")) {
      updatedBooking.late_change_fee_acknowledged_at = bookingData.late_change_fee_acknowledged_at
        ? new Date(bookingData.late_change_fee_acknowledged_at)
        : undefined;
    }

    bookings[index] = updatedBooking;
    this.saveToStorage(STORAGE_KEYS.BOOKINGS, bookings);
    await this.logAction(
      "UPDATE",
      "BOOKING",
      id,
      `Updated booking: ${updatedBooking.reference}`,
      oldBooking,
      updatedBooking
    );

    return updatedBooking;
  }

  async deleteBooking(id: string): Promise<void> {
    const bookings = await this.listBookings();
    const booking = bookings.find((b) => b.id === id);
    const filtered = bookings.filter((b) => b.id !== id);

    this.saveToStorage(STORAGE_KEYS.BOOKINGS, filtered);

    if (booking) {
      await this.logAction(
        "DELETE",
        "BOOKING",
        id,
        `Deleted booking: ${booking.reference} for ${booking.customer_name}`
      );
    }
  }

  // Warehouses
  async listWarehouses(): Promise<Warehouse[]> {
    const warehouses = this.getFromStorage<Warehouse[]>(STORAGE_KEYS.WAREHOUSES);
    return (warehouses || [])
      .map(warehouse => ({ ...warehouse, created_at: new Date(warehouse.created_at) }));
  }

  async getWarehouse(id: string): Promise<Warehouse | null> {
    const warehouses = await this.listWarehouses();
    return warehouses.find(warehouse => warehouse.id === id) || null;
  }

  async saveWarehouse(warehouseData: Omit<Warehouse, 'id' | 'created_at'>): Promise<Warehouse> {
    const warehouses = await this.listWarehouses();
    const warehouse: Warehouse = {
      ...warehouseData,
      id: this.generateId(),
      created_at: new Date()
    };
    
    warehouses.push(warehouse);
    this.saveToStorage(STORAGE_KEYS.WAREHOUSES, warehouses);
    
    await this.logAction('CREATE', 'WAREHOUSE', warehouse.id, `Created warehouse: ${warehouse.code} - ${warehouse.name}`);
    return warehouse;
  }

  async createQuickPurchaseOrder({
    supplierName,
    warehouseId,
    itemId,
    quantity,
    unitPrice,
    expectedDate,
    notes
  }: {
    supplierName: string;
    warehouseId: string;
    itemId: string;
    quantity: number;
    unitPrice: number;
    expectedDate?: Date;
    notes?: string;
  }): Promise<QuickPurchaseOrder> {
    const orders = this.getFromStorage<QuickPurchaseOrder[]>(STORAGE_KEYS.QUICK_PURCHASE_ORDERS) || [];
    const counter = this.incrementCounter('quick_purchase_order');
    const purchaseOrder: QuickPurchaseOrder = {
      id: this.generateId(),
      po_number: this.formatSequence('PO-', counter),
      supplier_name: supplierName,
      warehouse_id: warehouseId,
      item_id: itemId,
      quantity,
      unit_price: unitPrice,
      expected_date: expectedDate,
      notes,
      created_at: new Date()
    };

    orders.unshift(purchaseOrder);
    this.saveToStorage(STORAGE_KEYS.QUICK_PURCHASE_ORDERS, orders);

    await this.logAction(
      'CREATE',
      'QUICK_PURCHASE_ORDER',
      purchaseOrder.id,
      `Created purchase order ${purchaseOrder.po_number} for ${supplierName}`,
      undefined,
      purchaseOrder
    );

    return purchaseOrder;
  }

  async recordQuickSale({
    warehouseId,
    itemId,
    quantity,
    saleAmount,
    customerName,
    notes
  }: {
    warehouseId: string;
    itemId: string;
    quantity: number;
    saleAmount: number;
    customerName?: string;
    notes?: string;
  }): Promise<QuickSale> {
    const sales = this.getFromStorage<QuickSale[]>(STORAGE_KEYS.QUICK_SALES) || [];
    const counter = this.incrementCounter('quick_sale');
    const sale: QuickSale = {
      id: this.generateId(),
      sale_number: this.formatSequence('SALE-', counter),
      warehouse_id: warehouseId,
      item_id: itemId,
      quantity,
      sale_amount: saleAmount,
      customer_name: customerName,
      notes,
      created_at: new Date()
    };

    sales.unshift(sale);
    this.saveToStorage(STORAGE_KEYS.QUICK_SALES, sales);

    await this.logAction(
      'CREATE',
      'QUICK_SALE',
      sale.id,
      `Recorded sale ${sale.sale_number} for item ${itemId}`,
      undefined,
      sale
    );

    return sale;
  }

  async createQuickTransfer({
    fromWarehouseId,
    toWarehouseId,
    itemId,
    quantity,
    notes
  }: {
    fromWarehouseId: string;
    toWarehouseId: string;
    itemId: string;
    quantity: number;
    notes?: string;
  }): Promise<QuickTransferRecord> {
    const transfers = this.getFromStorage<QuickTransferRecord[]>(STORAGE_KEYS.QUICK_TRANSFERS) || [];
    const counter = this.incrementCounter('quick_transfer');
    const transfer: QuickTransferRecord = {
      id: this.generateId(),
      transfer_number: this.formatSequence('TRF-', counter),
      from_warehouse_id: fromWarehouseId,
      to_warehouse_id: toWarehouseId,
      item_id: itemId,
      quantity,
      notes,
      created_at: new Date()
    };

    transfers.unshift(transfer);
    this.saveToStorage(STORAGE_KEYS.QUICK_TRANSFERS, transfers);

    await this.logAction(
      'CREATE',
      'QUICK_TRANSFER',
      transfer.id,
      `Created stock transfer ${transfer.transfer_number} from ${fromWarehouseId} to ${toWarehouseId}`,
      undefined,
      transfer
    );

    return transfer;
  }

  // Stock Operations (simplified for now)
  async postGRN(grn: GoodsReceivedNote, lines: GRNLine[]): Promise<void> {
    // Implementation will be added with GRN functionality
    await this.logAction('POST', 'GRN', grn.id, `Posted GRN: ${grn.grn_number}`);
  }

  async postTransfer(transfer: Transfer, lines: TransferLine[]): Promise<void> {
    await this.logAction('POST', 'TRANSFER', transfer.id, `Posted Transfer: ${transfer.transfer_number}`);
  }

  async postAdjustment(adjustment: Adjustment, lines: AdjustmentLine[]): Promise<void> {
    await this.logAction('POST', 'ADJUSTMENT', adjustment.id, `Posted Adjustment: ${adjustment.adjustment_number}`);
  }

  async postServiceConsumption(serviceTransaction: ServiceTransaction): Promise<void> {
    await this.logAction('CONSUME', 'SERVICE', serviceTransaction.id, `Service consumption for: ${serviceTransaction.service_id}`);
  }

  async getStockLedger(filters?: any): Promise<StockLedger[]> {
    const ledger = this.getFromStorage<StockLedger[]>(STORAGE_KEYS.STOCK_LEDGER);
    return (ledger || [])
      .map(entry => ({ ...entry, transaction_date: new Date(entry.transaction_date), created_at: new Date(entry.created_at) }));
  }

  async getStockSummary(itemId?: string, warehouseId?: string): Promise<any[]> {
    // Implementation will calculate from stock ledger
    return [];
  }

  // Audit
  async logAction(action: string, entityType: string, entityId: string, summary: string, oldValues?: any, newValues?: any): Promise<void> {
    const user = await this.getCurrentUser();
    if (!user) return;

    const auditLogs = this.getFromStorage<AuditLog[]>(STORAGE_KEYS.AUDIT_LOG) || [];
    const auditEntry: AuditLog = {
      id: this.generateId(),
      user_id: user.id,
      user_role: user.role,
      action,
      entity_type: entityType,
      entity_id: entityId,
      old_values: oldValues,
      new_values: newValues,
      timestamp: new Date(),
      summary
    };

    auditLogs.push(auditEntry);
    this.saveToStorage(STORAGE_KEYS.AUDIT_LOG, auditLogs);
  }

  async getAuditLog(filters?: any): Promise<AuditLog[]> {
    const logs = this.getFromStorage<AuditLog[]>(STORAGE_KEYS.AUDIT_LOG);
    return (logs || [])
      .map(log => ({ ...log, timestamp: new Date(log.timestamp) }))
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }
}

// Global instance
export const dataAdapter = new LocalStorageAdapter();

// Sample data seeding
export const seedSampleData = async () => {
  const items = await dataAdapter.listItems();
  if (items.length > 0) return; // Already seeded

  // Sample Warehouses
  const mainWarehouse = await dataAdapter.saveWarehouse({
    code: 'TEJ-MAIN',
    name: 'TEJ Main Salon - Victoria Island',
    address: 'Victoria Island, Lagos, Nigeria',
    manager: 'Adunni Okafor',
    active: true
  });

  const branchWarehouse = await dataAdapter.saveWarehouse({
    code: 'TEJ-LEKKI',
    name: 'TEJ Branch - Lekki Phase 1',
    address: 'Lekki Phase 1, Lagos, Nigeria', 
    manager: 'Folake Adebayo',
    active: true
  });

  // Sample Items
  const sampleItems = [
    {
      code: 'SHMP-001',
      name: 'Premium Moisturizing Shampoo',
      description: 'Luxury moisturizing shampoo for all hair types',
      category: 'Hair Care',
      unit: 'Bottle',
      reorder_level: 10,
      max_stock_level: 100,
      current_cost: 8500,
      track_lot: false,
      active: true
    },
    {
      code: 'COND-001', 
      name: 'Deep Conditioning Treatment',
      description: 'Professional deep conditioning treatment',
      category: 'Hair Care',
      unit: 'Tube',
      reorder_level: 8,
      max_stock_level: 80,
      current_cost: 12000,
      track_lot: false,
      active: true
    },
    {
      code: 'MASK-001',
      name: 'Hydrating Face Mask',
      description: 'Premium hydrating face mask with natural ingredients',
      category: 'Skin Care',
      unit: 'Pack',
      reorder_level: 15,
      max_stock_level: 150,
      current_cost: 6500,
      track_lot: true,
      active: true
    },
    {
      code: 'OIL-001',
      name: 'Argan Hair Oil',
      description: 'Pure Moroccan Argan oil for hair treatment',
      category: 'Hair Care',
      unit: 'Bottle',
      reorder_level: 12,
      max_stock_level: 120,
      current_cost: 15000,
      track_lot: false,
      active: true
    },
    {
      code: 'TOWEL-001',
      name: 'Premium Cotton Towels',
      description: 'High-quality cotton towels for salon use',
      category: 'Accessories',
      unit: 'Piece',
      reorder_level: 20,
      max_stock_level: 200,
      current_cost: 3500,
      track_lot: false,
      active: true
    }
  ];

  for (const itemData of sampleItems) {
    await dataAdapter.saveItem(itemData);
  }

  const toDateTime = (daysFromNow: number, hour: number, minute: number) => {
    const date = new Date();
    date.setDate(date.getDate() + daysFromNow);
    date.setHours(hour, minute, 0, 0);
    return date;
  };

  const sampleBookings = [
    {
      customer_name: "Lola Adeyemi",
      customer_phone: "+234 806 123 4567",
      customer_email: "lola.adeyemi@example.com",
      service_name: "Luxury Hair Styling",
      preferred_staff: "Chioma Kalu",
      preferred_branch: mainWarehouse.name,
      start_time: toDateTime(0, 11, 0),
      end_time: toDateTime(0, 12, 30),
      status: "Confirmed" as BookingStatus,
      notes: "Prefers argan oil finish.",
      source: "Mobile App",
    },
    {
      customer_name: "Uche Okonkwo",
      customer_phone: "+234 703 555 1122",
      customer_email: "uche.okonkwo@example.com",
      service_name: "Signature Facial Treatment",
      preferred_staff: "Folake Adebayo",
      preferred_branch: branchWarehouse.name,
      start_time: toDateTime(1, 14, 0),
      end_time: toDateTime(1, 15, 30),
      status: "Pending" as BookingStatus,
      notes: "Request aromatherapy add-on",
      source: "Website",
    },
    {
      customer_name: "Amara Nwachukwu",
      customer_phone: "+234 805 901 7777",
      customer_email: "amara.nwachukwu@example.com",
      service_name: "Executive Mani-Pedi",
      preferred_staff: "Bola Daniel",
      preferred_branch: mainWarehouse.name,
      start_time: toDateTime(-1, 10, 30),
      end_time: toDateTime(-1, 11, 30),
      status: "Completed" as BookingStatus,
      source: "Phone",
    },
  ];

  for (const booking of sampleBookings) {
    await dataAdapter.saveBooking(booking);
  }

  console.log('✅ Sample data seeded successfully!');
};
