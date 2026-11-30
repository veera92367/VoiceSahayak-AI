import {
  AlertTriangle,
  ArrowRight,
  IndianRupee,
  Package,
  Plus,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import { Language, PaymentItem, SaleItem, StockItem, TabView } from '../types/shop';
import { t } from '../i18n/translations';
import {
  formatCurrency,
  formatDisplayDate,
  getLocalDateKey,
  getYesterdayDateKey,
} from '../utils/storage';

interface DashboardViewProps {
  lang: Language;
  sales: SaleItem[];
  stock: StockItem[];
  payments: PaymentItem[];
  onShowSales: (filter?: 'all' | 'today' | 'yesterday') => void;
  onShowStock: (filter?: 'all' | 'low') => void;
  onShowPayments: (filter?: 'all' | 'pending' | 'paid') => void;
  onAddSale: () => void;
  onAddStock: () => void;
  onAddPayment: () => void;
  onResetDemo: () => void;
  onNavigate: (tab: TabView) => void;
}

export function DashboardView({
  lang,
  sales,
  stock,
  payments,
  onShowSales,
  onShowStock,
  onShowPayments,
  onAddSale,
  onAddStock,
  onAddPayment,
  onResetDemo,
}: DashboardViewProps) {
  const todayKey = getLocalDateKey();
  const yesterdayKey = getYesterdayDateKey();

  const todaySales = sales.filter((s) => s.date === todayKey);
  const todayTotal = todaySales.reduce((acc, s) => acc + s.amount, 0);

  const yesterdaySales = sales.filter((s) => s.date === yesterdayKey);
  const yesterdayTotal = yesterdaySales.reduce((acc, s) => acc + s.amount, 0);

  const lowStockItems = stock.filter((item) => item.quantity <= item.lowStockThreshold);

  const pendingPayments = payments.filter((p) => p.status === 'pending');
  const pendingTotal = pendingPayments.reduce((acc, p) => acc + p.amount, 0);

  const recentSales = [...sales].slice(0, 4);

  return (
    <div className="space-y-5">
      {/* KPI Summary Grid */}
      <section aria-label="Shop summary" className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <button
          type="button"
          onClick={() => onShowSales('today')}
          className="text-left bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 hover:border-[#0D6E52]/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E52]"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{t(lang, 'todaySalesTitle')}</span>
            <ShoppingBag className="w-4 h-4 text-[#0D6E52]" aria-hidden="true" />
          </div>
          <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 mt-2">
            {formatCurrency(todayTotal)}
          </p>
          <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
            <span>
              {todaySales.length} {t(lang, 'entriesCount')}
            </span>
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            <span>
              {t(lang, 'yesterdaySalesSummary')}: {formatCurrency(yesterdayTotal)}
            </span>
          </p>
        </button>

        <button
          type="button"
          onClick={() => onShowStock(lowStockItems.length > 0 ? 'low' : 'all')}
          className="text-left bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 hover:border-[#0D6E52]/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E52]"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{t(lang, 'stockOverviewTitle')}</span>
            <Package className="w-4 h-4 text-[#0D6E52]" aria-hidden="true" />
          </div>
          <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 mt-2">
            {stock.length}
          </p>
          <p
            className={`text-xs mt-1.5 tabular-nums flex items-center gap-1 ${
              lowStockItems.length > 0 ? 'text-amber-700 font-medium' : 'text-slate-500'
            }`}
          >
            {lowStockItems.length > 0 && (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {lowStockItems.length} {t(lang, 'lowStockCountLabel')}
            </span>
          </p>
        </button>

        <button
          type="button"
          onClick={() => onShowPayments('pending')}
          className="text-left bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 hover:border-[#0D6E52]/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E52]"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{t(lang, 'pendingPaymentsTitle')}</span>
            <IndianRupee className="w-4 h-4 text-amber-700" aria-hidden="true" />
          </div>
          <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 mt-2">
            {formatCurrency(pendingTotal)}
          </p>
          <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
            {pendingPayments.length} {t(lang, 'customersPendingLabel')}
          </p>
        </button>
      </section>

      {/* Primary Working Action Buttons */}
      <section
        aria-label={t(lang, 'quickActionsTitle')}
        className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5"
      >
        <h2 className="font-display text-sm font-semibold text-slate-900 mb-3">
          {t(lang, 'quickActionsTitle')}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <button
            type="button"
            onClick={onAddSale}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#0D6E52] hover:bg-[#09523D] text-white text-sm font-semibold whitespace-nowrap transition-colors active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t(lang, 'btnAddSale')}</span>
          </button>

          <button
            type="button"
            onClick={onAddStock}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold whitespace-nowrap transition-colors active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t(lang, 'btnAddStock')}</span>
          </button>

          <button
            type="button"
            onClick={() => onShowSales('all')}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-medium whitespace-nowrap transition-colors active:scale-[0.98]"
          >
            <ShoppingBag className="w-4 h-4 text-[#0D6E52] shrink-0" aria-hidden="true" />
            <span>{t(lang, 'btnShowSales')}</span>
          </button>

          <button
            type="button"
            onClick={() => onShowStock('all')}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-medium whitespace-nowrap transition-colors active:scale-[0.98]"
          >
            <Package className="w-4 h-4 text-[#0D6E52] shrink-0" aria-hidden="true" />
            <span>{t(lang, 'btnShowStock')}</span>
          </button>

          <button
            type="button"
            onClick={() => onShowPayments('all')}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-medium whitespace-nowrap transition-colors active:scale-[0.98]"
          >
            <IndianRupee className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            <span>{t(lang, 'btnShowPayments')}</span>
          </button>

          <button
            type="button"
            onClick={onAddPayment}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-medium whitespace-nowrap transition-colors active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t(lang, 'btnAddPayment')}</span>
          </button>
        </div>
      </section>

      {/* Two-Column Preview on Desktop, Stacked on Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Sales */}
        <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              {t(lang, 'recentSalesTitle')}
            </h2>
            <button
              type="button"
              onClick={() => onShowSales('all')}
              className="inline-flex items-center gap-1 min-h-[36px] px-2 text-xs font-semibold text-[#0D6E52] hover:text-[#09523D] whitespace-nowrap"
            >
              <span>{t(lang, 'viewAll')}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {recentSales.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">{t(lang, 'noRecentSales')}</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentSales.map((sale) => (
                <li key={sale.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{sale.itemName}</p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      <span>
                        {sale.quantity} {sale.unit}
                      </span>
                      <span aria-hidden="true" className="mx-1.5">
                        ·
                      </span>
                      <span className="uppercase">{sale.paymentMethod}</span>
                      <span aria-hidden="true" className="mx-1.5">
                        ·
                      </span>
                      <span>{formatDisplayDate(sale.date, lang)}</span>
                    </p>
                  </div>
                  <span className="font-mono-num text-sm font-semibold text-slate-900 shrink-0">
                    {formatCurrency(sale.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Low Stock & Pending Udhaar */}
        <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col gap-5">
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                {t(lang, 'lowStockAlertsTitle')}
              </h2>
              <button
                type="button"
                onClick={() => onShowStock('low')}
                className="inline-flex items-center gap-1 min-h-[36px] px-2 text-xs font-semibold text-[#0D6E52] hover:text-[#09523D] whitespace-nowrap"
              >
                <span>{t(lang, 'viewAll')}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            {lowStockItems.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">{t(lang, 'allStockHealthy')}</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {lowStockItems.slice(0, 3).map((item) => (
                  <li key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{item.name}</p>
                      <p className="text-xs text-amber-700 mt-0.5 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{t(lang, 'lowStockTag')}</span>
                      </p>
                    </div>
                    <span className="font-mono-num text-sm font-semibold text-amber-800 shrink-0">
                      {item.quantity} {item.unit}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                {t(lang, 'pendingPreviewTitle')}
              </h2>
              <button
                type="button"
                onClick={() => onShowPayments('pending')}
                className="inline-flex items-center gap-1 min-h-[36px] px-2 text-xs font-semibold text-[#0D6E52] hover:text-[#09523D] whitespace-nowrap"
              >
                <span>{t(lang, 'viewAll')}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            {pendingPayments.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">{t(lang, 'noPendingPayments')}</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {pendingPayments.slice(0, 3).map((p) => (
                  <li key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{p.partyName}</p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {formatDisplayDate(p.date, lang)}
                        {p.note ? ` · ${p.note}` : ''}
                      </p>
                    </div>
                    <span className="font-mono-num text-sm font-semibold text-amber-800 shrink-0">
                      {formatCurrency(p.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* Quiet Footer Action */}
      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={onResetDemo}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t(lang, 'resetSampleData')}</span>
        </button>
      </div>
    </div>
  );
}
