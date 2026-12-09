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

const NAV_TABS: { id: TabId; label: string; shortLabel: string; icon: React.ReactNode }[] = [
  {
    id: 'overview',
    label: 'Overview & Daily Brief',
    shortLabel: 'Overview',
    icon: <Compass className="w-4 h-4" />,
  },
  {
    id: 'deep-dive',
    label: 'Coin Deep-Dive',
    shortLabel: 'Deep-Dive',
    icon: <LineChart className="w-4 h-4" />,
  },
  {
    id: 'buy-calculator',
    label: 'Buy Calculator',
    shortLabel: 'Buy Calc',
    icon: <Calculator className="w-4 h-4" />,
  },
  {
    id: 'shariah',
    label: 'Shariah Compliance Hub',
    shortLabel: 'Shariah Hub',
    icon: <ShieldCheck className="w-4 h-4" />,
  },
  {
    id: 'academy',
    label: 'Investment Academy',
    shortLabel: 'Academy',
    icon: <BookOpen className="w-4 h-4" />,
  },
  {
    id: 'automation',
    label: 'Automation & Logs',
    shortLabel: 'Automation',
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

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#111827]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        {/* Top Row: Brand + Global Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 py-3">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-2.5 text-left focus:outline-none group"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm group-hover:bg-emerald-700 transition-colors shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  HalalCrypto Compass
                </span>
                <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                  Spot Only • 7 SAC Coins
                </span>
              </div>
              <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400">
                Daily Shariah Market Intelligence & Value Investing Mastery
              </p>
            </div>
          </button>

          {/* Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Global Currency Switcher */}
            <div
              role="group"
              aria-label="Global currency switcher"
              className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700"
            >
              <button
                type="button"
                onClick={() => setCurrency('MYR')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                  currency === 'MYR'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                MYR (RM)
              </button>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                  currency === 'USD'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                USD ($)
              </button>
            </div>

            {/* Refresh Live Spot Prices */}
            <button
              type="button"
              onClick={refreshLiveSpotPrices}
              disabled={isRefreshingLive}
              title="Refresh Live Spot Prices from CoinGecko"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 ${
                  isRefreshingLive ? 'animate-spin' : ''
                }`}
              />
              <span className="hidden lg:inline">
                {isRefreshingLive ? 'Refreshing...' : 'Refresh Live Spot Prices'}
              </span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
            </button>

            {/* About & Disclaimer Modal Trigger */}
            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              aria-label="About and Educational Disclaimer"
              title="About & Educational Disclaimer"
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bottom Row: 5-Tab Navigation */}
        <nav
          aria-label="Primary tabs"
          className="flex items-center gap-1 overflow-x-auto pb-2 sm:pb-0 -mx-1 px-1"
        >
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex items-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition-colors shrink-0 ${
                  isActive
                    ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 dark:border-emerald-400 font-semibold'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {tab.icon}
                <span className="hidden md:inline">{tab.label}</span>
                <span className="md:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
