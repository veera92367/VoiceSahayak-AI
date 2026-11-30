import { Globe } from 'lucide-react';
import { Language, TabView } from '../types/shop';
import { t } from '../i18n/translations';

interface HeaderProps {
  lang: Language;
  activeTab: TabView;
  onNavigate: (tab: TabView) => void;
  onToggleLang: () => void;
}

export function Header({ lang, activeTab, onNavigate, onToggleLang }: HeaderProps) {
  const navItems: { id: TabView; label: string }[] = [
    { id: 'dashboard', label: t(lang, 'navDashboard') },
    { id: 'sales', label: t(lang, 'navSales') },
    { id: 'stock', label: t(lang, 'navStock') },
    { id: 'payments', label: t(lang, 'navPayments') },
  ];

  return (
    <header className="sticky top-0 z-30 h-13 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E52] rounded-md px-1 py-1"
        >
          {t(lang, 'appName')}
        </button>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E52] rounded-t-sm ${
                  isActive
                    ? 'border-[#0D6E52] text-[#0D6E52]'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onToggleLang}
          aria-label="Switch language"
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E52]"
        >
          <Globe className="w-3.5 h-3.5 text-[#0D6E52]" aria-hidden="true" />
          <span>{t(lang, 'langSwitchLabel')}</span>
        </button>
      </div>
    </header>
  );
}
