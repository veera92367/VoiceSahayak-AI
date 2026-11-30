import { AlertCircle, X } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Language,
  ModalState,
  PaymentItem,
  PaymentMethod,
  SaleItem,
  StockItem,
} from '../types/shop';
import { t } from '../i18n/translations';
import { getLocalDateKey, getYesterdayDateKey } from '../utils/storage';

interface EntityModalProps {
  lang: Language;
  modal: ModalState;
  stockItems: StockItem[];
  onClose: () => void;
  onSaveSale: (data: Omit<SaleItem, 'id' | 'createdAt'>, editId?: string) => void;
  onSaveStock: (data: Omit<StockItem, 'id' | 'updatedAt'>, editId?: string) => void;
  onSavePayment: (data: Omit<PaymentItem, 'id' | 'updatedAt'>, editId?: string) => void;
}

const UNITS = ['kg', 'L', 'pcs', 'pkt', 'box', 'g'];

export function EntityModal({
  lang,
  modal,
  stockItems,
  onClose,
  onSaveSale,
  onSaveStock,
  onSavePayment,
}: EntityModalProps) {
  const [error, setError] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Sale fields
  const [saleItemName, setSaleItemName] = useState('');
  const [saleQty, setSaleQty] = useState('1');
  const [saleUnit, setSaleUnit] = useState('kg');
  const [saleAmount, setSaleAmount] = useState('');
  const [saleMethod, setSaleMethod] = useState<PaymentMethod>('cash');
  const [saleCustomer, setSaleCustomer] = useState('');
  const [saleDate, setSaleDate] = useState(getLocalDateKey());

  // Stock fields
  const [stockName, setStockName] = useState('');
  const [stockQty, setStockQty] = useState('10');
  const [stockUnit, setStockUnit] = useState('kg');
  const [stockPrice, setStockPrice] = useState('');
  const [stockThreshold, setStockThreshold] = useState('5');

  // Payment fields
  const [payParty, setPayParty] = useState('');
  const [payPhone, setPayPhone] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payStatus, setPayStatus] = useState<'pending' | 'paid'>('pending');
  const [payNote, setPayNote] = useState('');
  const [payDate, setPayDate] = useState(getLocalDateKey());

  useEffect(() => {
    setError(null);
    if (modal.type === 'sale') {
      const item = modal.item;
      setSaleItemName(item?.itemName ?? '');
      setSaleQty(item?.quantity !== undefined ? String(item.quantity) : '1');
      setSaleUnit(item?.unit ?? 'kg');
      setSaleAmount(item?.amount !== undefined ? String(item.amount) : '');
      setSaleMethod(item?.paymentMethod ?? 'cash');
      setSaleCustomer(item?.customerName ?? '');
      setSaleDate(item?.date ?? getLocalDateKey());
    } else if (modal.type === 'stock') {
      const item = modal.item;
      setStockName(item?.name ?? '');
      setStockQty(item?.quantity !== undefined ? String(item.quantity) : '10');
      setStockUnit(item?.unit ?? 'kg');
      setStockPrice(item?.unitPrice !== undefined ? String(item.unitPrice) : '');
      setStockThreshold(
        item?.lowStockThreshold !== undefined ? String(item.lowStockThreshold) : '5'
      );
    } else if (modal.type === 'payment') {
      const item = modal.item;
      setPayParty(item?.partyName ?? '');
      setPayPhone(item?.phone ?? '');
      setPayAmount(item?.amount !== undefined ? String(item.amount) : '');
      setPayStatus(item?.status ?? 'pending');
      setPayNote(item?.note ?? '');
      setPayDate(item?.date ?? getLocalDateKey());
    }
  }, [modal]);

  if (modal.type === 'closed') return null;

  const getTitle = () => {
    if (modal.type === 'sale') {
      return modal.mode === 'edit' ? t(lang, 'editSaleModalTitle') : t(lang, 'addSaleModalTitle');
    }
    if (modal.type === 'stock') {
      return modal.mode === 'edit'
        ? t(lang, 'editStockModalTitle')
        : t(lang, 'addStockModalTitle');
    }
    return modal.mode === 'edit'
      ? t(lang, 'editPaymentModalTitle')
      : t(lang, 'addPaymentModalTitle');
  };

  const showValidationError = (msg: string) => {
    setError(msg);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSave = () => {
    setError(null);

    if (modal.type === 'sale') {
      const name = saleItemName.trim();
      const qty = Number(saleQty);
      const amt = Number(saleAmount);
      if (!name) {
        showValidationError(t(lang, 'errItemRequired'));
        return;
      }
      if (!saleQty.trim() || !Number.isFinite(qty) || qty <= 0) {
        showValidationError(t(lang, 'errValidQuantity'));
        return;
      }
      if (!saleAmount.trim() || !Number.isFinite(amt) || amt <= 0) {
        showValidationError(t(lang, 'errValidAmount'));
        return;
      }
      onSaveSale(
        {
          itemName: name,
          quantity: qty,
          unit: saleUnit,
          amount: amt,
          paymentMethod: saleMethod,
          customerName: saleCustomer.trim() || undefined,
          date: saleDate || getLocalDateKey(),
        },
        modal.mode === 'edit' ? modal.item?.id : undefined
      );
      return;
    }

    if (modal.type === 'stock') {
      const name = stockName.trim();
      const qty = Number(stockQty);
      const price = Number(stockPrice || 0);
      const threshold = Number(stockThreshold || 5);
      if (!name) {
        showValidationError(t(lang, 'errItemRequired'));
        return;
      }
      if (stockQty.trim() === '' || !Number.isFinite(qty) || qty < 0) {
        showValidationError(t(lang, 'errValidStockQuantity'));
        return;
      }
      if (!Number.isFinite(price) || price < 0) {
        showValidationError(t(lang, 'errValidPrice'));
        return;
      }
      onSaveStock(
        {
          name,
          quantity: qty,
          unit: stockUnit,
          unitPrice: price,
          lowStockThreshold: Number.isFinite(threshold) && threshold >= 0 ? threshold : 5,
        },
        modal.mode === 'edit' ? modal.item?.id : undefined
      );
      return;
    }

    if (modal.type === 'payment') {
      const party = payParty.trim();
      const amt = Number(payAmount);
      if (!party) {
        showValidationError(t(lang, 'errPartyRequired'));
        return;
      }
      if (!payAmount.trim() || !Number.isFinite(amt) || amt <= 0) {
        showValidationError(t(lang, 'errValidAmount'));
        return;
      }
      onSavePayment(
        {
          partyName: party,
          phone: payPhone.trim() || undefined,
          amount: amt,
          status: payStatus,
          note: payNote.trim() || undefined,
          date: payDate || getLocalDateKey(),
        },
        modal.mode === 'edit' ? modal.item?.id : undefined
      );
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSave();
  };

  const handlePickStockSuggestion = (st: StockItem) => {
    setSaleItemName(st.name);
    setSaleUnit(st.unit);
    const qtyNum = Number(saleQty) || 1;
    if (st.unitPrice > 0) {
      setSaleAmount(String(Math.round(qtyNum * st.unitPrice)));
    }
    setError(null);
  };

  const submitLabel = modal.type === 'sale' ? t(lang, 'saveSale') : t(lang, 'save');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="entity-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-xl max-h-[90dvh] flex flex-col overflow-hidden">
        {/* Drag Handle on Mobile */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 bg-slate-300 rounded-full" />
        </div>

        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <h2 id="entity-modal-title" className="font-display text-base sm:text-lg font-semibold text-slate-900">
            {getTitle()}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'cancel')}
            className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form
          id="entity-modal-form"
          noValidate
          onSubmit={handleSubmit}
          className="flex-1 flex flex-col min-h-0"
        >
          <div ref={scrollContainerRef} className="p-5 space-y-4 overflow-y-auto flex-1">
            {error && (
              <div
                role="alert"
                className="text-xs sm:text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {modal.type === 'sale' && (
              <>
                <div>
                  <label htmlFor="sale-item-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t(lang, 'fieldItemName')} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="sale-item-name"
                    type="text"
                    value={saleItemName}
                    onChange={(e) => {
                      setSaleItemName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={t(lang, 'fieldItemPlaceholder')}
                    className="w-full min-h-[46px] px-3.5 py-2 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                  />
                  {stockItems.length > 0 && modal.mode === 'add' && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {stockItems.slice(0, 4).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => handlePickStockSuggestion(st)}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors"
                        >
                          {st.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="sale-qty" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t(lang, 'fieldQuantity')} <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="sale-qty"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      value={saleQty}
                      onChange={(e) => {
                        setSaleQty(e.target.value);
                        if (error) setError(null);
                      }}
                      className="w-full min-h-[46px] px-3.5 py-2 text-base sm:text-sm font-mono-num text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                    />
                  </div>
                  <div>
                    <label htmlFor="sale-unit" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t(lang, 'fieldUnit')}
                    </label>
                    <select
                      id="sale-unit"
                      value={saleUnit}
                      onChange={(e) => setSaleUnit(e.target.value)}
                      className="w-full min-h-[46px] px-3 py-2 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="sale-amount" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t(lang, 'fieldAmount')} <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="sale-amount"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      value={saleAmount}
                      onChange={(e) => {
                        setSaleAmount(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="250"
                      className="w-full min-h-[46px] px-3.5 py-2 text-base sm:text-sm font-mono-num text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                    />
                  </div>
                  <div>
                    <label htmlFor="sale-method" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t(lang, 'fieldPaymentMode')}
                    </label>
                    <select
                      id="sale-method"
                      value={saleMethod}
                      onChange={(e) => setSaleMethod(e.target.value as PaymentMethod)}
                      className="w-full min-h-[46px] px-3 py-2 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                    >
                      <option value="cash">{t(lang, 'paymentCash')}</option>
                      <option value="upi">{t(lang, 'paymentUpi')}</option>
                      <option value="credit">{t(lang, 'paymentCredit')}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="sale-date" className="block text-xs font-semibold text-slate-700">
                        {t(lang, 'fieldDate')}
                      </label>
                      <div className="flex items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setSaleDate(getLocalDateKey())}
                          className="text-[#0D6E52] font-medium hover:underline py-0.5"
                        >
                          {t(lang, 'quickToday')}
                        </button>
                        <span className="text-slate-300">·</span>
                        <button
                          type="button"
                          onClick={() => setSaleDate(getYesterdayDateKey())}
                          className="text-[#0D6E52] font-medium hover:underline py-0.5"
                        >
                          {t(lang, 'quickYesterday')}
                        </button>
                      </div>
                    </div>
                    <input
                      id="sale-date"
                      type="date"
                      value={saleDate}
                      onChange={(e) => setSaleDate(e.target.value)}
                      className="w-full min-h-[46px] px-3 py-2 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                    />
                  </div>

                  <div>
                    <label htmlFor="sale-customer" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t(lang, 'fieldCustomerName')}
                    </label>
                    <input
                      id="sale-customer"
                      type="text"
                      value={saleCustomer}
                      onChange={(e) => setSaleCustomer(e.target.value)}
                      placeholder={t(lang, 'fieldCustomerPlaceholder')}
                      className="w-full min-h-[46px] px-3.5 py-2 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                    />
                  </div>
                </div>
              </>
            )}

            {modal.type === 'stock' && (
              <>
                <div>
                  <label htmlFor="stock-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t(lang, 'fieldItemName')} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="stock-name"
                    type="text"
                    value={stockName}
                    onChange={(e) => {
                      setStockName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={t(lang, 'fieldItemPlaceholder')}
                    className="w-full min-h-[46px] px-3.5 py-2 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="stock-qty" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t(lang, 'fieldQuantity')}
                    </label>
                    <input
                      id="stock-qty"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      value={stockQty}
                      onChange={(e) => setStockQty(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2 text-base sm:text-sm font-mono-num text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                    />
                  </div>
                  <div>
                    <label htmlFor="stock-unit" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t(lang, 'fieldUnit')}
                    </label>
                    <select
                      id="stock-unit"
                      value={stockUnit}
                      onChange={(e) => setStockUnit(e.target.value)}
                      className="w-full min-h-[46px] px-3 py-2 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="stock-price" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t(lang, 'fieldUnitPrice')}
                    </label>
                    <input
                      id="stock-price"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      value={stockPrice}
                      onChange={(e) => setStockPrice(e.target.value)}
                      placeholder="65"
                      className="w-full min-h-[46px] px-3.5 py-2 text-base sm:text-sm font-mono-num text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                    />
                  </div>
                  <div>
                    <label htmlFor="stock-threshold" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t(lang, 'fieldLowThreshold')}
                    </label>
                    <input
                      id="stock-threshold"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      value={stockThreshold}
                      onChange={(e) => setStockThreshold(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2 text-base sm:text-sm font-mono-num text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                    />
                  </div>
                </div>
              </>
            )}

            {modal.type === 'payment' && (
              <>
                <div>
                  <label htmlFor="pay-party" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t(lang, 'fieldPartyName')} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="pay-party"
                    type="text"
                    value={payParty}
                    onChange={(e) => {
                      setPayParty(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={t(lang, 'fieldPartyPlaceholder')}
                    className="w-full min-h-[46px] px-3.5 py-2 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="pay-amount" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t(lang, 'fieldAmount')} <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="pay-amount"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      value={payAmount}
                      onChange={(e) => {
                        setPayAmount(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="500"
                      className="w-full min-h-[46px] px-3.5 py-2 text-base sm:text-sm font-mono-num text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                    />
                  </div>
                  <div>
                    <label htmlFor="pay-status" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t(lang, 'fieldStatus')}
                    </label>
                    <select
                      id="pay-status"
                      value={payStatus}
                      onChange={(e) => setPayStatus(e.target.value as 'pending' | 'paid')}
                      className="w-full min-h-[46px] px-3 py-2 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                    >
                      <option value="pending">{t(lang, 'statusPending')}</option>
                      <option value="paid">{t(lang, 'statusPaid')}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="pay-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t(lang, 'fieldPhone')}
                    </label>
                    <input
                      id="pay-phone"
                      type="tel"
                      value={payPhone}
                      onChange={(e) => setPayPhone(e.target.value)}
                      placeholder={t(lang, 'fieldPhonePlaceholder')}
                      className="w-full min-h-[46px] px-3.5 py-2 text-base sm:text-sm font-mono-num text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                    />
                  </div>
                  <div>
                    <label htmlFor="pay-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t(lang, 'fieldDate')}
                    </label>
                    <input
                      id="pay-date"
                      type="date"
                      value={payDate}
                      onChange={(e) => setPayDate(e.target.value)}
                      className="w-full min-h-[46px] px-3 py-2 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="pay-note" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t(lang, 'fieldNote')}
                  </label>
                  <input
                    id="pay-note"
                    type="text"
                    value={payNote}
                    onChange={(e) => setPayNote(e.target.value)}
                    placeholder={t(lang, 'fieldNotePlaceholder')}
                    className="w-full min-h-[46px] px-3.5 py-2 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                  />
                </div>
              </>
            )}
          </div>

          {/* Sticky Bottom Action Bar inside Modal so Save Sale & Cancel are always visible and tappable on Android */}
          <div className="px-5 py-3.5 border-t border-slate-200 bg-white flex items-center gap-3 shrink-0 pb-safe">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors active:scale-[0.98]"
            >
              {t(lang, 'cancel')}
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0D6E52] hover:bg-[#09523D] text-white text-sm font-semibold transition-colors active:scale-[0.98]"
            >
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
