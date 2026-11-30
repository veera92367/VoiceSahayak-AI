import { Pencil, Plus, Search, ShoppingBag, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Language, SaleItem, SalesFilter } from '../types/shop';
import { t } from '../i18n/translations';
import {
  formatCurrency,
  formatDisplayDate,
  getLocalDateKey,
  getYesterdayDateKey,
} from '../utils/storage';

interface SalesViewProps {
  lang: Language;
  sales: SaleItem[];
  filter: SalesFilter;
  onChangeFilter: (f: SalesFilter) => void;
  onAddSale: () => void;
  onEditSale: (sale: SaleItem) => void;
  onDeleteSale: (sale: SaleItem) => void;
}

export function SalesView({
  lang,
  sales,
  filter,
  onChangeFilter,
  onAddSale,
  onEditSale,
  onDeleteSale,
}: SalesViewProps) {
  const [search, setSearch] = useState('');

  const todayKey = getLocalDateKey();
  const yesterdayKey = getYesterdayDateKey();

  const filteredSales = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sales.filter((s) => {
      if (filter === 'today' && s.date !== todayKey) return false;
      if (filter === 'yesterday' && s.date !== yesterdayKey) return false;
      if (!query) return true;
      return (
        s.itemName.toLowerCase().includes(query) ||
        (s.customerName && s.customerName.toLowerCase().includes(query)) ||
        s.paymentMethod.toLowerCase().includes(query)
      );
    });
  }, [sales, filter, search, todayKey, yesterdayKey]);

  const totalAmount = filteredSales.reduce((sum, s) => sum + s.amount, 0);

  const methodLabel = (method: SaleItem['paymentMethod']) => {
    if (method === 'upi') return t(lang, 'paymentUpi');
    if (method === 'credit') return t(lang, 'paymentCredit');
    return t(lang, 'paymentCash');
  };

  return (
    <section aria-label={t(lang, 'salesTitle')} className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {t(lang, 'salesTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 tabular-nums">
              <span>
                {t(lang, 'totalForView')}:{' '}
                <strong className="font-mono-num text-slate-900">
                  {formatCurrency(totalAmount)}
                </strong>
              </span>
              <span aria-hidden="true" className="mx-1.5">
                ·
              </span>
              <span>
                {filteredSales.length} {t(lang, 'entriesCount')}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onAddSale}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#0D6E52] hover:bg-[#09523D] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t(lang, 'btnAddSale')}</span>
          </button>
        </div>

        {/* Filters & Search */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Sales date filter"
            className="inline-flex items-center p-1 bg-slate-100 rounded-xl self-start"
          >
            {(
              [
                { id: 'all', label: t(lang, 'filterAll') },
                { id: 'today', label: t(lang, 'filterToday') },
                { id: 'yesterday', label: t(lang, 'filterYesterday') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeFilter(tab.id)}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 sm:max-w-xs">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(lang, 'searchSalesPlaceholder')}
              aria-label={t(lang, 'searchSalesPlaceholder')}
              className="w-full min-h-[44px] pl-9 pr-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0D6E52]"
            />
          </div>
        </div>
      </div>

      {/* Sales List */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {filteredSales.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto mb-2.5" aria-hidden="true" />
            <p className="text-sm font-semibold text-slate-800">{t(lang, 'emptySalesTitle')}</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              {t(lang, 'emptySalesDesc')}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filteredSales.map((sale) => (
              <li
                key={sale.id}
                className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                      {sale.itemName}
                    </p>
                    <span className="font-mono-num text-sm sm:text-base font-semibold text-slate-900 shrink-0 sm:hidden">
                      {formatCurrency(sale.amount)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 truncate">
                    <span>
                      {sale.quantity} {sale.unit}
                    </span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>{methodLabel(sale.paymentMethod)}</span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>{formatDisplayDate(sale.date, lang)}</span>
                    {sale.customerName && (
                      <>
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        <span>{sale.customerName}</span>
                      </>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="hidden sm:inline font-mono-num text-base font-semibold text-slate-900 mr-3">
                    {formatCurrency(sale.amount)}
                  </span>

                  <button
                    type="button"
                    onClick={() => onEditSale(sale)}
                    aria-label={`${t(lang, 'edit')} ${sale.itemName}`}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteSale(sale)}
                    aria-label={`${t(lang, 'delete')} ${sale.itemName}`}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
