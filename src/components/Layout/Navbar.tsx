import React from 'react';
import {
  Bell,
  BookOpen,
  Compass,
  Eye,
  EyeOff,
  Home,
  Info,
  Layers,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  User,
  Wallet,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import type { TabId } from '../../types/market';

const DESKTOP_NAV_TABS: {
  id: TabId;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'overview',
    label: 'Home',
    sublabel: 'Portfolio & Brief',
    icon: <Home className="w-4 h-4" />,
  },
  {
    id: 'buy-calculator',
    label: 'Wallets',
    sublabel: 'Holdings & Break-Even',
    icon: <Wallet className="w-4 h-4" />,
  },
  {
    id: 'deep-dive',
    label: 'Explore',
    sublabel: 'Coin Charts & Limits',
    icon: <Compass className="w-4 h-4" />,
  },
  {
    id: 'coin-guide',
    label: 'Coin Guide',
    sublabel: '15 Luno & Hata Coins',
    icon: <Layers className="w-4 h-4" />,
  },
  {
    id: 'shariah',
    label: 'Shariah Hub',
    sublabel: 'SAC-7 & Zakat',
    icon: <ShieldCheck className="w-4 h-4" />,
  },
  {
    id: 'academy',
    label: 'Academy',
    sublabel: '6 Modules & Labs',
    icon: <BookOpen className="w-4 h-4" />,
  },
  {
    id: 'automation',
    label: 'Profile & System',
    sublabel: 'Security & Reports',
    icon: <User className="w-4 h-4" />,
  },
];

// True Luno 5-Tab Mobile Bottom Navigation Bar (Option A)
const MOBILE_NAV_TABS: {
  id: TabId;
  label: string;
  icon: React.ReactNode;
  matchTabs: TabId[];
}[] = [
  {
    id: 'overview',
    label: 'Home',
    icon: <Home className="w-5 h-5" />,
    matchTabs: ['overview'],
  },
  {
    id: 'buy-calculator',
    label: 'Wallets',
    icon: <Wallet className="w-5 h-5" />,
    matchTabs: ['buy-calculator'],
  },
  {
    id: 'deep-dive',
    label: 'Explore',
    icon: <Compass className="w-5 h-5" />,
    matchTabs: ['deep-dive', 'coin-guide', 'academy'],
  },
  {
    id: 'shariah',
    label: 'Shariah',
    icon: <ShieldCheck className="w-5 h-5" />,
    matchTabs: ['shariah'],
  },
  {
    id: 'automation',
    label: 'Profile',
    icon: <User className="w-5 h-5" />,
    matchTabs: ['automation'],
  },
];

export const Navbar: React.FC = () => {
  const {
    currency,
    setCurrency,
    theme,
    toggleTheme,
    hideBalances,
    toggleHideBalances,
    activeTab,
    setActiveTab,
    isRefreshingLive,
    refreshLiveSpotPrices,
    triggeredAlerts,
    setIsAlertsOpen,
    setIsAboutOpen,
  } = useAppContext();

  const handleSelectTab = (tabId: TabId) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const alertCount = triggeredAlerts.length;

  return (
    <>
      {/* Desktop Left Sidebar (Luno Web Dashboard Architecture) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white dark:bg-[#0E182D] border-r border-slate-200 dark:border-[#1E2F4D] z-40">
        {/* Brand Header */}
        <div className="px-5 py-5 border-b border-slate-100 dark:border-[#1A2945]">
          <button
            type="button"
            onClick={() => handleSelectTab('overview')}
            className="flex items-center gap-3 text-left focus:outline-none group w-full"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#12326B] to-[#1D63DC] text-white flex items-center justify-center shadow-sm group-hover:scale-[1.03] transition-transform shrink-0">
              <Compass className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-extrabold tracking-tight text-[#12326B] dark:text-white leading-tight">
                HalalCrypto
              </div>
              <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                Compass • SAC-7 Spot
              </div>
            </div>
          </button>
        </div>

        {/* Vertical Navigation Pills */}
        <nav
          aria-label="Primary sidebar navigation"
          className="flex-1 py-4 px-3 space-y-1 overflow-y-auto"
        >
          {DESKTOP_NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all ${
                  isActive
                    ? 'bg-[#EBF2FF] dark:bg-[#1D63DC]/20 text-[#1D63DC] dark:text-[#60A5FA]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-[#162440]'
                }`}
              >
                <span
                  className={`shrink-0 ${
                    isActive
                      ? 'text-[#1D63DC] dark:text-[#60A5FA]'
                      : 'text-slate-400 dark:text-slate-400'
                  }`}
                >
                  {tab.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-sm leading-tight truncate ${
                      isActive ? 'font-bold' : 'font-medium'
                    }`}
                  >
                    {tab.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {tab.sublabel}
                  </div>
                </div>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-[#1D63DC] dark:bg-[#60A5FA] shrink-0"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Utility Dock */}
        <div className="p-3.5 border-t border-slate-100 dark:border-[#1A2945] space-y-2.5 bg-[#F8FAFC] dark:bg-[#0B1325]">
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/30">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Spot Only • Zero Riba
            </span>
          </div>

          {/* Currency Switcher */}
          <div
            role="group"
            aria-label="Global currency switcher"
            className="grid grid-cols-2 rounded-full bg-slate-200/75 dark:bg-[#162440] p-1"
          >
            <button
              type="button"
              onClick={() => setCurrency('MYR')}
              className={`py-1.5 rounded-full text-xs font-bold transition-all ${
                currency === 'MYR'
                  ? 'bg-[#1D63DC] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              MYR (RM)
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={`py-1.5 rounded-full text-xs font-bold transition-all ${
                currency === 'USD'
                  ? 'bg-[#1D63DC] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              USD ($)
            </button>
          </div>

          {/* Quick Utility Buttons */}
          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={toggleHideBalances}
              aria-label={hideBalances ? 'Show balances' : 'Hide balances'}
              title={hideBalances ? 'Show Balances' : 'Hide Balances'}
              className="flex items-center justify-center p-2 luno-btn-secondary"
            >
              {hideBalances ? (
                <EyeOff className="w-4 h-4 text-[#1D63DC] dark:text-[#60A5FA]" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsAlertsOpen(true)}
              aria-label="Open spot price alerts"
              title="Spot Price Alerts"
              className="relative flex items-center justify-center p-2 luno-btn-secondary"
            >
              <Bell className="w-4 h-4" />
              {alertCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {alertCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
              className="flex items-center justify-center p-2 luno-btn-secondary"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              aria-label="About and Educational Disclaimer"
              title="About & Disclaimer"
              className="flex items-center justify-center p-2 luno-btn-secondary"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={refreshLiveSpotPrices}
            disabled={isRefreshingLive}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs luno-btn-primary"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingLive ? 'animate-spin' : ''}`} />
            <span>{isRefreshingLive ? 'Syncing Spot...' : 'Refresh Live Prices'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sticky Top Header (<lg) */}
      <header className="lg:hidden sticky top-0 z-40 bg-white/95 dark:bg-[#0E182D]/95 backdrop-blur border-b border-slate-200 dark:border-[#1E2F4D]">
        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleSelectTab('overview')}
            className="flex items-center gap-2 text-left focus:outline-none min-w-0"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#12326B] to-[#1D63DC] text-white flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold tracking-tight text-[#12326B] dark:text-white truncate leading-tight">
                HalalCrypto
              </div>
              <div className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                SAC-7 Spot
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <div
              role="group"
              aria-label="Global currency switcher"
              className="inline-flex rounded-full bg-slate-100 dark:bg-[#162440] p-0.5 border border-slate-200 dark:border-[#263B63]"
            >
              <button
                type="button"
                onClick={() => setCurrency('MYR')}
                className={`px-2 py-1 rounded-full text-[11px] font-bold transition-colors ${
                  currency === 'MYR'
                    ? 'bg-[#1D63DC] text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                MYR
              </button>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`px-2 py-1 rounded-full text-[11px] font-bold transition-colors ${
                  currency === 'USD'
                    ? 'bg-[#1D63DC] text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                USD
              </button>
            </div>

            <button
              type="button"
              onClick={toggleHideBalances}
              aria-label={hideBalances ? 'Show balances' : 'Hide balances'}
              className="p-2 rounded-full bg-slate-100 dark:bg-[#162440] text-slate-700 dark:text-slate-200"
            >
              {hideBalances ? (
                <EyeOff className="w-4 h-4 text-[#1D63DC] dark:text-[#60A5FA]" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsAlertsOpen(true)}
              aria-label="Open spot price alerts"
              className="relative p-2 rounded-full bg-slate-100 dark:bg-[#162440] text-slate-700 dark:text-slate-200"
            >
              <Bell className="w-4 h-4" />
              {alertCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0E182D]" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              className="p-2 rounded-full bg-slate-100 dark:bg-[#162440] text-slate-700 dark:text-slate-200"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed 5-Tab Bottom Navigation Bar (Authentic Luno Layout) */}
      <nav
        aria-label="Primary mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 bg-white/95 dark:bg-[#0E182D]/95 backdrop-blur border-t border-slate-200 dark:border-[#1E2F4D] pb-[env(safe-area-inset-bottom)]"
      >
        {MOBILE_NAV_TABS.map((tab) => {
          const isActive = tab.matchTabs.includes(activeTab);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 text-center transition-colors ${
                isActive
                  ? 'text-[#1D63DC] dark:text-[#60A5FA]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <span
                className={`p-1 rounded-full transition-colors ${
                  isActive ? 'bg-[#EBF2FF] dark:bg-[#1D63DC]/20' : ''
                }`}
              >
                {tab.icon}
              </span>
              <span
                className={`text-[11px] leading-none truncate max-w-full ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
