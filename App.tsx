import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DashboardView } from './components/DashboardView';
import { EntityModal } from './components/EntityModal';
import { Header } from './components/Header';
import { PaymentsView } from './components/PaymentsView';
import { SalesView } from './components/SalesView';
import { StockView } from './components/StockView';
import { VoiceCommandBar } from './components/VoiceCommandBar';
import { t } from './i18n/translations';
import {
  Language,
  ModalState,
  PaymentFilter,
  PaymentItem,
  SaleItem,
  SalesFilter,
  StockFilter,
  StockItem,
  TabView,
  ToastMessage,
} from './types/shop';
import { parseVoiceOrTextCommand } from './utils/commandParser';
import {
  getLocalDateKey,
  loadShopState,
  resetToSeedData,
  saveLanguage,
  savePayments,
  saveSales,
  saveStock,
} from './utils/storage';

type DeleteTarget =
  | { kind: 'sale'; id: string; label: string }
  | { kind: 'stock'; id: string; label: string }
  | { kind: 'payment'; id: string; label: string }
  | null;

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function App() {
  const [initial] = useState(() => loadShopState());
  const [lang, setLang] = useState<Language>(initial.language);
  const [sales, setSales] = useState<SaleItem[]>(initial.sales);
  const [stock, setStock] = useState<StockItem[]>(initial.stock);
  const [payments, setPayments] = useState<PaymentItem[]>(initial.payments);

  const [activeTab, setActiveTab] = useState<TabView>('dashboard');
  const [salesFilter, setSalesFilter] = useState<SalesFilter>('all');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>('all');

  const [modal, setModal] = useState<ModalState>({ type: 'closed' });
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((kind: ToastMessage['kind'], text: string) => {
    setToast({ id: String(Date.now()), kind, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist to localStorage whenever state updates
  useEffect(() => {
    saveSales(sales);
  }, [sales]);

  useEffect(() => {
    saveStock(stock);
  }, [stock]);

  useEffect(() => {
    savePayments(payments);
  }, [payments]);

  useEffect(() => {
    saveLanguage(lang);
    document.documentElement.lang = lang === 'te' ? 'te' : 'en';
  }, [lang]);

  const handleToggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'te' : 'en'));
  };

  // Sales CRUD
  const handleSaveSale = (data: Omit<SaleItem, 'id' | 'createdAt'>, editId?: string) => {
    const nextSales = editId
      ? sales.map((s) => (s.id === editId ? { ...s, ...data } : s))
      : [
          {
            ...data,
            id: createId('sale'),
            createdAt: new Date().toISOString(),
          },
          ...sales,
        ];

    setSales(nextSales);
    saveSales(nextSales);

    if (!editId) {
      const todayKey = getLocalDateKey();
      if (
        (salesFilter === 'today' && data.date !== todayKey) ||
        (salesFilter === 'yesterday' && data.date === todayKey)
      ) {
        setSalesFilter('all');
      }
      showToast('success', t(lang, 'toastSaleAdded'));
    } else {
      showToast('success', t(lang, 'toastSaleUpdated'));
    }
    setModal({ type: 'closed' });
  };

  // Stock CRUD
  const handleSaveStock = (data: Omit<StockItem, 'id' | 'updatedAt'>, editId?: string) => {
    if (editId) {
      setStock((prev) =>
        prev.map((item) =>
          item.id === editId
            ? { ...item, ...data, updatedAt: new Date().toISOString() }
            : item
        )
      );
      showToast('success', t(lang, 'toastStockUpdated'));
    } else {
      const newStock: StockItem = {
        ...data,
        id: createId('stock'),
        updatedAt: new Date().toISOString(),
      };
      setStock((prev) => [newStock, ...prev]);
      showToast('success', t(lang, 'toastStockAdded'));
    }
    setModal({ type: 'closed' });
  };

  const handleAdjustStockQuantity = (id: string, delta: number) => {
    setStock((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: Math.max(0, item.quantity + delta),
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
  };

  // Payment CRUD
  const handleSavePayment = (
    data: Omit<PaymentItem, 'id' | 'updatedAt'>,
    editId?: string
  ) => {
    if (editId) {
      setPayments((prev) =>
        prev.map((p) =>
          p.id === editId ? { ...p, ...data, updatedAt: new Date().toISOString() } : p
        )
      );
      showToast('success', t(lang, 'toastPaymentUpdated'));
    } else {
      const newPayment: PaymentItem = {
        ...data,
        id: createId('pay'),
        updatedAt: new Date().toISOString(),
      };
      setPayments((prev) => [newPayment, ...prev]);
      showToast('success', t(lang, 'toastPaymentAdded'));
    }
    setModal({ type: 'closed' });
  };

  const handleTogglePaymentStatus = (id: string) => {
    let nextStatus: 'pending' | 'paid' = 'paid';
    setPayments((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        nextStatus = p.status === 'pending' ? 'paid' : 'pending';
        return { ...p, status: nextStatus, updatedAt: new Date().toISOString() };
      })
    );
    showToast(
      'success',
      nextStatus === 'paid' ? t(lang, 'toastMarkedPaid') : t(lang, 'toastMarkedPending')
    );
  };

  // Delete confirmation
  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === 'sale') {
      setSales((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      showToast('success', t(lang, 'toastSaleDeleted'));
    } else if (deleteTarget.kind === 'stock') {
      setStock((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      showToast('success', t(lang, 'toastStockDeleted'));
    } else if (deleteTarget.kind === 'payment') {
      setPayments((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      showToast('success', t(lang, 'toastPaymentDeleted'));
    }
    setDeleteTarget(null);
  };

  const handleResetDemo = () => {
    const seed = resetToSeedData();
    setSales(seed.sales);
    setStock(seed.stock);
    setPayments(seed.payments);
    showToast('info', t(lang, 'toastResetDone'));
  };

  // Voice & text command execution
  const handleRunCommand = (rawCommand: string) => {
    const action = parseVoiceOrTextCommand(rawCommand);
    const msg = lang === 'te' ? action.feedbackTe : action.feedbackEn;

    switch (action.type) {
      case 'NAVIGATE':
        setActiveTab(action.tab);
        if (action.tab === 'sales' && action.filter) {
          setSalesFilter(action.filter as SalesFilter);
        } else if (action.tab === 'stock' && action.filter) {
          setStockFilter(action.filter as StockFilter);
        } else if (action.tab === 'payments' && action.filter) {
          setPaymentFilter(action.filter as PaymentFilter);
        }
        showToast('success', msg);
        break;

      case 'QUICK_ADD_SALE': {
        const newSale: SaleItem = {
          ...action.sale,
          id: createId('sale'),
          createdAt: new Date().toISOString(),
        };
        setSales((prev) => [newSale, ...prev]);
        setActiveTab('sales');
        setSalesFilter('today');
        showToast('success', msg);
        break;
      }

      case 'OPEN_ADD_SALE':
        setModal({ type: 'sale', mode: 'add', item: action.prefill });
        showToast('info', msg);
        break;

      case 'QUICK_ADD_STOCK': {
        const newStock: StockItem = {
          ...action.stock,
          id: createId('stock'),
          updatedAt: new Date().toISOString(),
        };
        setStock((prev) => [newStock, ...prev]);
        setActiveTab('stock');
        setStockFilter('all');
        showToast('success', msg);
        break;
      }

      case 'OPEN_ADD_STOCK':
        setModal({ type: 'stock', mode: 'add', item: action.prefill });
        showToast('info', msg);
        break;

      case 'QUICK_ADD_PAYMENT': {
        const newPay: PaymentItem = {
          ...action.payment,
          id: createId('pay'),
          updatedAt: new Date().toISOString(),
        };
        setPayments((prev) => [newPay, ...prev]);
        setActiveTab('payments');
        setPaymentFilter('pending');
        showToast('success', msg);
        break;
      }

      case 'OPEN_ADD_PAYMENT':
        setModal({ type: 'payment', mode: 'add', item: action.prefill });
        showToast('info', msg);
        break;

      case 'UNKNOWN':
        showToast('error', msg);
        break;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900">
      <Header
        lang={lang}
        activeTab={activeTab}
        onNavigate={setActiveTab}
        onToggleLang={handleToggleLanguage}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-24 md:pb-10 space-y-5">
        {/* Feedback Banner */}
        {toast && (
          <div
            role={toast.kind === 'error' ? 'alert' : 'status'}
            className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm font-medium ${
              toast.kind === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : toast.kind === 'error'
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-slate-100 border-slate-200 text-slate-800'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {toast.kind === 'success' && (
                <CheckCircle2 className="w-4 h-4 text-[#0D6E52] shrink-0" aria-hidden="true" />
              )}
              {toast.kind === 'error' && (
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
              )}
              {toast.kind === 'info' && (
                <Info className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
              )}
              <span className="break-words">{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss message"
              className="min-h-[36px] min-w-[36px] -mr-1.5 inline-flex items-center justify-center rounded-lg hover:bg-black/5 shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <VoiceCommandBar lang={lang} onRunCommand={handleRunCommand} />

        {activeTab === 'dashboard' && (
          <DashboardView
            lang={lang}
            sales={sales}
            stock={stock}
            payments={payments}
            onNavigate={setActiveTab}
            onShowSales={(f = 'all') => {
              setSalesFilter(f);
              setActiveTab('sales');
            }}
            onShowStock={(f = 'all') => {
              setStockFilter(f);
              setActiveTab('stock');
            }}
            onShowPayments={(f = 'all') => {
              setPaymentFilter(f);
              setActiveTab('payments');
            }}
            onAddSale={() => setModal({ type: 'sale', mode: 'add' })}
            onAddStock={() => setModal({ type: 'stock', mode: 'add' })}
            onAddPayment={() => setModal({ type: 'payment', mode: 'add' })}
            onResetDemo={handleResetDemo}
          />
        )}

        {activeTab === 'sales' && (
          <SalesView
            lang={lang}
            sales={sales}
            filter={salesFilter}
            onChangeFilter={setSalesFilter}
            onAddSale={() => setModal({ type: 'sale', mode: 'add' })}
            onEditSale={(sale) => setModal({ type: 'sale', mode: 'edit', item: sale })}
            onDeleteSale={(sale) =>
              setDeleteTarget({ kind: 'sale', id: sale.id, label: sale.itemName })
            }
          />
        )}

        {activeTab === 'stock' && (
          <StockView
            lang={lang}
            stock={stock}
            filter={stockFilter}
            onChangeFilter={setStockFilter}
            onAddStock={() => setModal({ type: 'stock', mode: 'add' })}
            onEditStock={(item) => setModal({ type: 'stock', mode: 'edit', item })}
            onDeleteStock={(item) =>
              setDeleteTarget({ kind: 'stock', id: item.id, label: item.name })
            }
            onAdjustQuantity={handleAdjustStockQuantity}
          />
        )}

        {activeTab === 'payments' && (
          <PaymentsView
            lang={lang}
            payments={payments}
            filter={paymentFilter}
            onChangeFilter={setPaymentFilter}
            onAddPayment={() => setModal({ type: 'payment', mode: 'add' })}
            onEditPayment={(payment) =>
              setModal({ type: 'payment', mode: 'edit', item: payment })
            }
            onDeletePayment={(payment) =>
              setDeleteTarget({
                kind: 'payment',
                id: payment.id,
                label: payment.partyName,
              })
            }
            onToggleStatus={handleTogglePaymentStatus}
          />
        )}
      </main>

      <BottomNav lang={lang} activeTab={activeTab} onNavigate={setActiveTab} />

      <EntityModal
        lang={lang}
        modal={modal}
        stockItems={stock}
        onClose={() => setModal({ type: 'closed' })}
        onSaveSale={handleSaveSale}
        onSaveStock={handleSaveStock}
        onSavePayment={handleSavePayment}
      />

      <ConfirmDialog
        lang={lang}
        open={deleteTarget !== null}
        itemLabel={deleteTarget?.label ?? ''}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
