import { IndianRupee, LayoutGrid, Package, ShoppingBag } from 'lucide-react';
import { Language, TabView } from '../types/shop';
import { t } from '../i18n/translations';

interface BottomNavProps {
  lang: Language;
  activeTab: TabView;
  onNavigate: (tab: TabView) => void;
}

export function BottomNav({ lang, activeTab, onNavigate }: BottomNavProps) {
  const items: { id: TabView; label: string; Icon: typeof LayoutGrid }[] = [
    { id: 'dashboard', label: t(lang, 'navDashboard'), Icon: LayoutGrid },
    { id: 'sales', label: t(lang, 'navSales'), Icon: ShoppingBag },
    { id: 'stock', label: t(lang, 'navStock'), Icon: Package },
    { id: 'payments', label: t(lang, 'navPayments'), Icon: IndianRupee },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
    >
      <div className="grid grid-cols-4 h-14">
        {items.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`flex flex-col items-center justify-center min-h-[48px] px-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0D6E52] ${
                isActive ? 'text-[#0D6E52]' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon
                className={`w-5 h-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`}
                aria-hidden="true"
              />
              <span className="text-[11px] font-medium leading-tight mt-0.5 whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
