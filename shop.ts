export type Language = 'en' | 'te';

export type TabView = 'dashboard' | 'sales' | 'stock' | 'payments';

export type SalesFilter = 'all' | 'today' | 'yesterday';

export type StockFilter = 'all' | 'low';

export type PaymentFilter = 'all' | 'pending' | 'paid';

export type PaymentMethod = 'cash' | 'upi' | 'credit';

export interface SaleItem {
  id: string;
  itemName: string;
  quantity: number;
  unit: string;
  amount: number;
  paymentMethod: PaymentMethod;
  customerName?: string;
  date: string; // YYYY-MM-DD local date
  createdAt: string; // ISO timestamp
}

export interface StockItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  lowStockThreshold: number;
  updatedAt: string;
}

export interface PaymentItem {
  id: string;
  partyName: string;
  phone?: string;
  amount: number;
  status: 'pending' | 'paid';
  note?: string;
  date: string; // YYYY-MM-DD
  updatedAt: string;
}

export type ModalState =
  | { type: 'closed' }
  | { type: 'sale'; mode: 'add' | 'edit'; item?: Partial<SaleItem> }
  | { type: 'stock'; mode: 'add' | 'edit'; item?: Partial<StockItem> }
  | { type: 'payment'; mode: 'add' | 'edit'; item?: Partial<PaymentItem> };

export interface ToastMessage {
  id: string;
  kind: 'success' | 'error' | 'info';
  text: string;
}

export type CommandAction =
  | { type: 'NAVIGATE'; tab: TabView; filter?: string; feedbackEn: string; feedbackTe: string }
  | { type: 'OPEN_ADD_SALE'; prefill?: Partial<SaleItem>; feedbackEn: string; feedbackTe: string }
  | { type: 'QUICK_ADD_SALE'; sale: Omit<SaleItem, 'id' | 'createdAt'>; feedbackEn: string; feedbackTe: string }
  | { type: 'OPEN_ADD_STOCK'; prefill?: Partial<StockItem>; feedbackEn: string; feedbackTe: string }
  | { type: 'QUICK_ADD_STOCK'; stock: Omit<StockItem, 'id' | 'updatedAt'>; feedbackEn: string; feedbackTe: string }
  | { type: 'OPEN_ADD_PAYMENT'; prefill?: Partial<PaymentItem>; feedbackEn: string; feedbackTe: string }
  | { type: 'QUICK_ADD_PAYMENT'; payment: Omit<PaymentItem, 'id' | 'updatedAt'>; feedbackEn: string; feedbackTe: string }
  | { type: 'UNKNOWN'; raw: string; feedbackEn: string; feedbackTe: string };
