import { Language, PaymentItem, SaleItem, StockItem } from '../types/shop';

const STORAGE_KEYS = {
  INITIALIZED: 'voicesahayak_initialized_v1',
  SALES: 'voicesahayak_sales_v1',
  STOCK: 'voicesahayak_stock_v1',
  PAYMENTS: 'voicesahayak_payments_v1',
  LANGUAGE: 'voicesahayak_lang_v1',
};

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDisplayDate(dateStr: string, lang: Language): string {
  const today = getLocalDateKey();
  const yesterday = getYesterdayDateKey();
  if (dateStr === today) return lang === 'te' ? 'ఈరోజు' : 'Today';
  if (dateStr === yesterday) return lang === 'te' ? 'నిన్న' : 'Yesterday';

  const parts = dateStr.split('-').map(Number);
  if (parts.length === 3) {
    const dt = new Date(parts[0], parts[1] - 1, parts[2]);
    return dt.toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
    });
  }
  return dateStr;
}

export function createSeedData(): {
  sales: SaleItem[];
  stock: StockItem[];
  payments: PaymentItem[];
} {
  const today = getLocalDateKey();
  const yesterday = getYesterdayDateKey();
  const nowIso = new Date().toISOString();

  const sales: SaleItem[] = [
    {
      id: 'sale-1',
      itemName: 'Sona Masoori Rice',
      quantity: 5,
      unit: 'kg',
      amount: 325,
      paymentMethod: 'upi',
      customerName: 'Lakshmi Devi',
      date: today,
      createdAt: nowIso,
    },
    {
      id: 'sale-2',
      itemName: 'Sunflower Cooking Oil',
      quantity: 2,
      unit: 'L',
      amount: 290,
      paymentMethod: 'cash',
      customerName: 'Walk-in',
      date: today,
      createdAt: nowIso,
    },
    {
      id: 'sale-3',
      itemName: 'Toor Dal',
      quantity: 2,
      unit: 'kg',
      amount: 310,
      paymentMethod: 'credit',
      customerName: 'Ramesh Kumar',
      date: today,
      createdAt: nowIso,
    },
    {
      id: 'sale-4',
      itemName: 'Sugar',
      quantity: 3,
      unit: 'kg',
      amount: 138,
      paymentMethod: 'cash',
      date: yesterday,
      createdAt: nowIso,
    },
    {
      id: 'sale-5',
      itemName: 'Tea Powder (250g)',
      quantity: 4,
      unit: 'pkt',
      amount: 460,
      paymentMethod: 'upi',
      customerName: 'Srinivas Rao',
      date: yesterday,
      createdAt: nowIso,
    },
  ];

  const stock: StockItem[] = [
    {
      id: 'stock-1',
      name: 'Sona Masoori Rice',
      quantity: 42,
      unit: 'kg',
      unitPrice: 65,
      lowStockThreshold: 15,
      updatedAt: nowIso,
    },
    {
      id: 'stock-2',
      name: 'Sunflower Cooking Oil',
      quantity: 4,
      unit: 'L',
      unitPrice: 145,
      lowStockThreshold: 6,
      updatedAt: nowIso,
    },
    {
      id: 'stock-3',
      name: 'Toor Dal',
      quantity: 18,
      unit: 'kg',
      unitPrice: 155,
      lowStockThreshold: 8,
      updatedAt: nowIso,
    },
    {
      id: 'stock-4',
      name: 'Sugar',
      quantity: 3,
      unit: 'kg',
      unitPrice: 46,
      lowStockThreshold: 10,
      updatedAt: nowIso,
    },
    {
      id: 'stock-5',
      name: 'Bath Soap Pack',
      quantity: 24,
      unit: 'pcs',
      unitPrice: 38,
      lowStockThreshold: 8,
      updatedAt: nowIso,
    },
  ];

  const payments: PaymentItem[] = [
    {
      id: 'pay-1',
      partyName: 'Ramesh Kumar',
      phone: '9848012345',
      amount: 750,
      status: 'pending',
      note: 'Weekly groceries & Toor Dal',
      date: today,
      updatedAt: nowIso,
    },
    {
      id: 'pay-2',
      partyName: 'Padma Tiffin Center',
      phone: '9989054321',
      amount: 1420,
      status: 'pending',
      note: 'Rice & oil balance',
      date: yesterday,
      updatedAt: nowIso,
    },
    {
      id: 'pay-3',
      partyName: 'Venkat Reddy',
      phone: '9701122334',
      amount: 540,
      status: 'paid',
      note: 'Paid via PhonePe',
      date: yesterday,
      updatedAt: nowIso,
    },
  ];

  return { sales, stock, payments };
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadShopState(): {
  sales: SaleItem[];
  stock: StockItem[];
  payments: PaymentItem[];
  language: Language;
} {
  const isInitialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED) === 'true';
  const savedLang = localStorage.getItem(STORAGE_KEYS.LANGUAGE);
  const language: Language = savedLang === 'te' ? 'te' : 'en';

  if (!isInitialized) {
    const seed = createSeedData();
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(seed.sales));
    localStorage.setItem(STORAGE_KEYS.STOCK, JSON.stringify(seed.stock));
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(seed.payments));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    return { ...seed, language };
  }

  return {
    sales: safeParse<SaleItem[]>(localStorage.getItem(STORAGE_KEYS.SALES), []),
    stock: safeParse<StockItem[]>(localStorage.getItem(STORAGE_KEYS.STOCK), []),
    payments: safeParse<PaymentItem[]>(localStorage.getItem(STORAGE_KEYS.PAYMENTS), []),
    language,
  };
}

export function saveSales(sales: SaleItem[]): void {
  localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
}

export function saveStock(stock: StockItem[]): void {
  localStorage.setItem(STORAGE_KEYS.STOCK, JSON.stringify(stock));
}

export function savePayments(payments: PaymentItem[]): void {
  localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
}

export function saveLanguage(lang: Language): void {
  localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
}

export function resetToSeedData(): {
  sales: SaleItem[];
  stock: StockItem[];
  payments: PaymentItem[];
} {
  const seed = createSeedData();
  saveSales(seed.sales);
  saveStock(seed.stock);
  savePayments(seed.payments);
  localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  return seed;
}
