import {
  CheckCircle2,
  Clock,
  IndianRupee,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Language, PaymentFilter, PaymentItem } from '../types/shop';
import { t } from '../i18n/translations';
import { formatCurrency, formatDisplayDate } from '../utils/storage';

interface PaymentsViewProps {
  lang: Language;
  payments: PaymentItem[];
  filter: PaymentFilter;
  onChangeFilter: (f: PaymentFilter) => void;
  onAddPayment: () => void;
  onEditPayment: (payment: PaymentItem) => void;
  onDeletePayment: (payment: PaymentItem) => void;
  onToggleStatus: (id: string) => void;
}

export function PaymentsView({
  lang,
  payments,
  filter,
  onChangeFilter,
  onAddPayment,
  onEditPayment,
  onDeletePayment,
  onToggleStatus,
}: PaymentsViewProps) {
  const [search, setSearch] = useState('');

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();
    return payments.filter((p) => {
      if (filter === 'pending' && p.status !== 'pending') return false;
      if (filter === 'paid' && p.status !== 'paid') return false;
      if (!query) return true;
      return (
        p.partyName.toLowerCase().includes(query) ||
        (p.note && p.note.toLowerCase().includes(query)) ||
        (p.phone && p.phone.includes(query))
      );
    });
  }, [payments, filter, search]);

  const totalAmount = filteredPayments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <section aria-label={t(lang, 'paymentsTitle')} className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {t(lang, 'paymentsTitle')}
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
                {filteredPayments.length} {t(lang, 'entriesCount')}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onAddPayment}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#0D6E52] hover:bg-[#09523D] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t(lang, 'btnAddPayment')}</span>
          </button>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Payments status filter"
            className="inline-flex items-center p-1 bg-slate-100 rounded-xl self-start"
          >
            {(
              [
                { id: 'all', label: t(lang, 'filterAll') },
                { id: 'pending', label: t(lang, 'filterPending') },
                { id: 'paid', label: t(lang, 'filterPaid') },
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
              placeholder={t(lang, 'searchPaymentsPlaceholder')}
              aria-label={t(lang, 'searchPaymentsPlaceholder')}
              className="w-full min-h-[44px] pl-9 pr-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0D6E52]"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {filteredPayments.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <IndianRupee className="w-8 h-8 text-slate-300 mx-auto mb-2.5" aria-hidden="true" />
            <p className="text-sm font-semibold text-slate-800">{t(lang, 'emptyPaymentsTitle')}</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              {t(lang, 'emptyPaymentsDesc')}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filteredPayments.map((payment) => {
              const isPending = payment.status === 'pending';
              return (
                <li
                  key={payment.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                        {payment.partyName}
                      </p>
                      <span className="font-mono-num text-sm sm:text-base font-semibold text-slate-900 shrink-0 sm:hidden">
                        {formatCurrency(payment.amount)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      {isPending ? (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t(lang, 'statusPending')}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#0D6E52] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t(lang, 'statusPaid')}</span>
                        </span>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{formatDisplayDate(payment.date, lang)}</span>
                      {payment.phone && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">{payment.phone}</span>
                        </>
                      )}
                      {payment.note && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate max-w-[220px]">{payment.note}</span>
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-1.5 shrink-0">
                    <span className="hidden sm:inline font-mono-num text-base font-semibold text-slate-900 mr-2">
                      {formatCurrency(payment.amount)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onToggleStatus(payment.id)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                        isPending
                          ? 'bg-[#0D6E52]/10 hover:bg-[#0D6E52]/20 text-[#0D6E52]'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isPending ? t(lang, 'markPaid') : t(lang, 'markPending')}
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditPayment(payment)}
                      aria-label={`${t(lang, 'edit')} ${payment.partyName}`}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeletePayment(payment)}
                      aria-label={`${t(lang, 'delete')} ${payment.partyName}`}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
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
