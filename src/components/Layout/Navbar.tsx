import React from 'react';
import {
  BookOpen,
  Calculator,
  Compass,
  Info,
  LineChart,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  Terminal,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import type { TabId } from '../../types/market';

const NAV_TABS: {
  id: TabId;
  label: string;
  shortLabel: string;
  sublabel: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'overview',
    label: 'Home',
    shortLabel: 'Home',
    sublabel: 'Brief & Watchlist',
    icon: <Compass className="w-4 h-4" />,
  },
  {
    id: 'deep-dive',
    label: 'Coin Deep-Dive',
    shortLabel: 'Charts',
    sublabel: '90d Chart & Planner',
    icon: <LineChart className="w-4 h-4" />,
  },
  {
    id: 'buy-calculator',
    label: 'Buy Calculator',
    shortLabel: 'Calc',
    sublabel: 'Portfolio & Break-Even',
    icon: <Calculator className="w-4 h-4" />,
  },
  {
    id: 'shariah',
    label: 'Shariah Hub',
    shortLabel: 'Shariah',
    sublabel: 'SAC Rulings & Zakat',
    icon: <ShieldCheck className="w-4 h-4" />,
  },
  {
    id: 'academy',
    label: 'Investment Academy',
    shortLabel: 'Academy',
    sublabel: '6 Modules & Labs',
    icon: <BookOpen className="w-4 h-4" />,
  },
  {
    id: 'automation',
    label: 'System & Logs',
    shortLabel: 'System',
    sublabel: 'Pipeline & Reports',
    icon: <Terminal className="w-4 h-4" />,
  },
];

export const Navbar: React.FC = () => {
  const {
    currency,
    setCurrency,
    theme,
    toggleTheme,
    activeTab,
    setActiveTab,
    isRefreshingLive,
    refreshLiveSpotPrices,
    setIsAboutOpen,
  } = useAppContext();

  const handleSelectTab = (tabId: TabId) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Desktop Left Sidebar Rail (NVIDIA App Architecture) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white dark:bg-[#111111] border-r border-slate-300 dark:border-[#2A2A2A] z-40">
        {/* Brand Header */}
        <div className="px-4 py-4 border-b border-slate-200 dark:border-[#242424]">
          <button
            type="button"
            onClick={() => handleSelectTab('overview')}
            className="flex items-center gap-2.5 text-left focus:outline-none group w-full"
          >
            <div className="w-8 h-8 rounded-sm bg-[#76B900] text-[#0B0B0B] flex items-center justify-center group-hover:bg-[#86D100] transition-colors shrink-0">
              <Compass className="w-4 h-4 stroke-[2.4]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-[#F2F2F2] leading-tight">
                HALALCRYPTO
              </div>
              <div className="text-[10px] font-mono font-semibold uppercase tracking-[0.08em] text-[#4D7C0F] dark:text-[#76B900]">
                COMPASS // SAC-7
              </div>
            </div>
          </button>
        </div>

        {/* Vertical Navigation List */}
        <nav
          aria-label="Primary sidebar navigation"
          className="flex-1 py-3 px-2 space-y-1 overflow-y-auto"
        >
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-sm text-left transition-colors ${
                  isActive
                    ? 'bg-slate-100 dark:bg-[#1F1F1F] text-slate-900 dark:text-[#F2F2F2]'
                    : 'text-slate-600 dark:text-[#A3A3A3] hover:bg-slate-50 dark:hover:bg-[#1A1A1A] hover:text-slate-900 dark:hover:text-[#F2F2F2]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1 bottom-1 w-[3px] bg-[#76B900]"
                  />
                )}
                <span
                  className={
                    isActive
                      ? 'text-[#4D7C0F] dark:text-[#76B900] shrink-0'
                      : 'text-slate-500 dark:text-[#7A7A7A] shrink-0'
                  }
                >
                  {tab.icon}
                </span>
                <div className="min-w-0">
                  <div
                    className={`text-xs leading-tight truncate ${
                      isActive ? 'font-bold' : 'font-medium'
                    }`}
                  >
                    {tab.label}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-[#737373] truncate mt-0.5">
                    {tab.sublabel}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Bottom System Utility Dock */}
        <div className="p-3 border-t border-slate-200 dark:border-[#242424] space-y-2.5 bg-slate-50/70 dark:bg-[#0D0D0D]">
          <div className="flex items-center gap-2 px-2.5 py-1.5 nv-recessed">
            <span className="w-2 h-2 rounded-full bg-[#76B900] shrink-0" />
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-700 dark:text-[#C5C5C5] truncate">
              SPOT ONLY • 7 SAC ASSETS
            </span>
          </div>

          {/* Currency Switcher */}
          <div
            role="group"
            aria-label="Global currency switcher"
            className="grid grid-cols-2 rounded-sm bg-slate-200/80 dark:bg-[#1A1A1A] p-0.5 border border-slate-300 dark:border-[#2E2E2E]"
          >
            <button
              type="button"
              onClick={() => setCurrency('MYR')}
              className={`py-1.5 rounded-sm text-[11px] font-bold transition-colors ${
                currency === 'MYR'
                  ? 'bg-[#76B900] text-[#0B0B0B]'
                  : 'text-slate-600 dark:text-[#A3A3A3] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              MYR (RM)
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={`py-1.5 rounded-sm text-[11px] font-bold transition-colors ${
                currency === 'USD'
                  ? 'bg-[#76B900] text-[#0B0B0B]'
                  : 'text-slate-600 dark:text-[#A3A3A3] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              USD ($)
            </button>
          </div>

          {/* Refresh, Theme & About Row */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={refreshLiveSpotPrices}
              disabled={isRefreshingLive}
              title="Refresh Live Spot Prices from CoinGecko"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] nv-btn-secondary"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#4D7C0F] dark:text-[#76B900] ${
                  isRefreshingLive ? 'animate-spin' : ''
                }`}
              />
              <span>{isRefreshingLive ? 'Syncing' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              className="p-1.5 nv-btn-secondary"
            >
              {theme === 'light' ? (
                <Moon className="w-3.5 h-3.5" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-[#76B900]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              aria-label="About and Educational Disclaimer"
              title="About & Educational Disclaimer"
              className="p-1.5 nv-btn-secondary"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sticky Top Utility Header (<lg) */}
      <header className="lg:hidden sticky top-0 z-40 bg-white/95 dark:bg-[#111111]/95 backdrop-blur border-b border-slate-300 dark:border-[#2A2A2A]">
        <div className="px-3 py-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleSelectTab('overview')}
            className="flex items-center gap-2 text-left focus:outline-none min-w-0"
          >
            <div className="w-7 h-7 rounded-sm bg-[#76B900] text-[#0B0B0B] flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4 stroke-[2.4]" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold tracking-tight text-slate-900 dark:text-[#F2F2F2] truncate">
                HALALCRYPTO
              </div>
              <div className="text-[9px] font-mono font-semibold uppercase tracking-[0.06em] text-[#4D7C0F] dark:text-[#76B900]">
                COMPASS // SAC-7
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <div
              role="group"
              aria-label="Global currency switcher"
              className="inline-flex rounded-sm bg-slate-200/80 dark:bg-[#1A1A1A] p-0.5 border border-slate-300 dark:border-[#2E2E2E]"
            >
              <button
                type="button"
                onClick={() => setCurrency('MYR')}
                className={`px-2 py-1 rounded-sm text-[11px] font-bold transition-colors ${
                  currency === 'MYR'
                    ? 'bg-[#76B900] text-[#0B0B0B]'
                    : 'text-slate-600 dark:text-[#A3A3A3]'
                }`}
              >
                MYR
              </button>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`px-2 py-1 rounded-sm text-[11px] font-bold transition-colors ${
                  currency === 'USD'
                    ? 'bg-[#76B900] text-[#0B0B0B]'
                    : 'text-slate-600 dark:text-[#A3A3A3]'
                }`}
              >
                USD
              </button>
            </div>

            <button
              type="button"
              onClick={refreshLiveSpotPrices}
              disabled={isRefreshingLive}
              aria-label="Refresh Live Spot Prices"
              title="Refresh Live Spot Prices"
              className="p-1.5 nv-btn-secondary"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#4D7C0F] dark:text-[#76B900] ${
                  isRefreshingLive ? 'animate-spin' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              className="p-1.5 nv-btn-secondary"
            >
              {theme === 'light' ? (
                <Moon className="w-3.5 h-3.5" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-[#76B900]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              aria-label="About and Educational Disclaimer"
              title="About & Educational Disclaimer"
              className="p-1.5 nv-btn-secondary"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed 6-Column Bottom Navigation Bar (<lg) */}
      <nav
        aria-label="Primary mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-6 bg-white/95 dark:bg-[#111111]/95 backdrop-blur border-t border-slate-300 dark:border-[#2A2A2A]"
      >
        {NAV_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2 px-0.5 text-center transition-colors ${
                isActive
                  ? 'text-[#4D7C0F] dark:text-[#76B900] bg-slate-100/80 dark:bg-[#1B1B1B]'
                  : 'text-slate-600 dark:text-[#8E8E8E]'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-2 h-[2px] bg-[#76B900]"
                />
              )}
              {tab.icon}
              <span className="text-[10px] font-semibold leading-none truncate max-w-full">
                {tab.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
