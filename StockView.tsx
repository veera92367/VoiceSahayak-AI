import { AlertTriangle, Minus, Package, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Language, StockFilter, StockItem } from '../types/shop';
import { t } from '../i18n/translations';
import { formatCurrency } from '../utils/storage';

interface StockViewProps {
  lang: Language;
  stock: StockItem[];
  filter: StockFilter;
  onChangeFilter: (f: StockFilter) => void;
  onAddStock: () => void;
  onEditStock: (item: StockItem) => void;
  onDeleteStock: (item: StockItem) => void;
  onAdjustQuantity: (id: string, delta: number) => void;
}

export function StockView({
  lang,
  stock,
  filter,
  onChangeFilter,
  onAddStock,
  onEditStock,
  onDeleteStock,
  onAdjustQuantity,
}: StockViewProps) {
  const [search, setSearch] = useState('');

  const filteredStock = useMemo(() => {
    const query = search.trim().toLowerCase();
    return stock.filter((item) => {
      if (filter === 'low' && item.quantity > item.lowStockThreshold) return false;
      if (!query) return true;
      return item.name.toLowerCase().includes(query);
    });
  }, [stock, filter, search]);

  const totalValue = filteredStock.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );

  return (
    <section aria-label={t(lang, 'stockTitle')} className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {t(lang, 'stockTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 tabular-nums">
              <span>
                {t(lang, 'stockValueLabel')}:{' '}
                <strong className="font-mono-num text-slate-900">
                  {formatCurrency(totalValue)}
                </strong>
              </span>
              <span aria-hidden="true" className="mx-1.5">
                ·
              </span>
              <span>
                {filteredStock.length} {t(lang, 'entriesCount')}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onAddStock}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#0D6E52] hover:bg-[#09523D] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t(lang, 'btnAddStock')}</span>
          </button>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Stock filter"
            className="inline-flex items-center p-1 bg-slate-100 rounded-xl self-start"
          >
            {(
              [
                { id: 'all', label: t(lang, 'filterAll') },
                { id: 'low', label: t(lang, 'filterLowStock') },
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
              placeholder={t(lang, 'searchStockPlaceholder')}
              aria-label={t(lang, 'searchStockPlaceholder')}
              className="w-full min-h-[44px] pl-9 pr-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0D6E52]"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {filteredStock.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <Package className="w-8 h-8 text-slate-300 mx-auto mb-2.5" aria-hidden="true" />
            <p className="text-sm font-semibold text-slate-800">{t(lang, 'emptyStockTitle')}</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              {t(lang, 'emptyStockDesc')}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filteredStock.map((item) => {
              const isLow = item.quantity <= item.lowStockThreshold;
              return (
                <li
                  key={item.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span className="font-mono-num">
                        {formatCurrency(item.unitPrice)} / {item.unit}
                      </span>
                      <span aria-hidden="true">·</span>
                      {isLow ? (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t(lang, 'lowStockTag')}</span>
                        </span>
                      ) : (
                        <span className="text-[#0D6E52] font-medium">{t(lang, 'inStockTag')}</span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                    {/* Quick Stepper */}
                    <div className="inline-flex items-center border border-slate-200 rounded-xl bg-slate-50">
                      <button
                        type="button"
                        onClick={() => onAdjustQuantity(item.id, -1)}
                        disabled={item.quantity <= 0}
                        aria-label={`Decrease ${item.name}`}
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40 rounded-l-xl transition-colors"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <span className="px-3 font-mono-num text-sm font-semibold text-slate-900 min-w-[68px] text-center">
                        {item.quantity} {item.unit}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAdjustQuantity(item.id, 1)}
                        aria-label={`Increase ${item.name}`}
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-slate-700 hover:bg-slate-100 rounded-r-xl transition-colors"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditStock(item)}
                        aria-label={`${t(lang, 'edit')} ${item.name}`}
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteStock(item)}
                        aria-label={`${t(lang, 'delete')} ${item.name}`}
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
