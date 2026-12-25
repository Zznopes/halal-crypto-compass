import React from 'react';
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  Eye,
  EyeOff,
  LineChart,
  Plus,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { convertCurrencyAmount } from '../../utils/purchaseCalc';
import { formatDirectCurrency, formatSignedPct } from '../../utils/formatters';

export const PortfolioHeroCard: React.FC = () => {
  const {
    currency,
    snapshot,
    unifiedPortfolio,
    hideBalances,
    toggleHideBalances,
    setActiveTab,
    sendPortfolioValueToZakat,
    triggeredAlerts,
    setIsAlertsOpen,
  } = useAppContext();

  const usdToMyr = snapshot?.usdToMyr ?? 4.35;
  const secondaryCurrency = currency === 'MYR' ? 'USD' : 'MYR';
  const hasHoldings = unifiedPortfolio.activeCoinCount > 0;

  const secondaryVal = convertCurrencyAmount(
    unifiedPortfolio.totalLiveValue,
    currency,
    secondaryCurrency,
    usdToMyr
  );

  const maskedAmount = currency === 'MYR' ? 'RM ••••••' : '$••••••';
  const maskedSecondary = secondaryCurrency === 'MYR' ? 'RM ••••' : '$••••';
  const pnlPositive = unifiedPortfolio.totalUnrealizedPnl >= 0;

  const quickActions = [
    {
      label: 'Log Buy',
      icon: <Plus className="w-5 h-5" />,
      onClick: () => setActiveTab('buy-calculator'),
    },
    {
      label: 'Charts',
      icon: <LineChart className="w-5 h-5" />,
      onClick: () => setActiveTab('deep-dive'),
    },
    {
      label: 'Academy',
      icon: <BookOpen className="w-5 h-5" />,
      onClick: () => setActiveTab('academy'),
    },
    {
      label: 'Zakat',
      icon: <ShieldCheck className="w-5 h-5" />,
      onClick: () => {
        if (unifiedPortfolio.totalLiveValueMyr > 0) {
          sendPortfolioValueToZakat(unifiedPortfolio.totalLiveValueMyr);
        } else {
          setActiveTab('shariah');
          window.setTimeout(() => {
            document
              .getElementById('zakat-calculator-section')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
        }
      },
    },
  ];

  return (
    <section
      aria-label="Combined spot portfolio summary"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#12326B] via-[#163E85] to-[#1D63DC] text-white p-5 sm:p-7 shadow-lg shadow-[#12326B]/15"
    >
      {/* Subtle geometric background rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/[0.06]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-16 w-64 h-64 rounded-full bg-emerald-400/[0.09]"
      />

      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        {/* Left: Balance & P&L */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-blue-100">
              Combined Spot Portfolio
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400/20 text-emerald-100 border border-emerald-300/30">
              <ShieldCheck className="w-3 h-3" />
              SC SAC-7 • Spot Only
            </span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums leading-none">
              {hideBalances
                ? maskedAmount
                : formatDirectCurrency(unifiedPortfolio.totalLiveValue, currency)}
            </div>
            <button
              type="button"
              onClick={toggleHideBalances}
              aria-label={hideBalances ? 'Show portfolio balances' : 'Hide portfolio balances'}
              title={hideBalances ? 'Show Balances' : 'Hide Balances'}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              {hideBalances ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-blue-100 tabular-nums">
            {hasHoldings ? (
              <>
                <span>
                  ≈ {hideBalances ? maskedSecondary : formatDirectCurrency(secondaryVal, secondaryCurrency)}
                </span>
                <span className="text-blue-300/60">•</span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    pnlPositive
                      ? 'bg-emerald-400/25 text-emerald-100'
                      : 'bg-rose-400/25 text-rose-100'
                  }`}
                >
                  {pnlPositive ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                  {hideBalances
                    ? '••••••'
                    : `${pnlPositive ? '+' : ''}${formatDirectCurrency(
                        unifiedPortfolio.totalUnrealizedPnl,
                        currency
                      )} (${formatSignedPct(unifiedPortfolio.totalUnrealizedPnlPct, 1)})`}
                </span>
                <span className="text-xs text-blue-200/90">
                  {unifiedPortfolio.activeCoinCount} / 7 wallets active
                </span>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('buy-calculator')}
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-blue-100 hover:text-white underline underline-offset-4"
              >
                Track your spot holdings in MYR & USD — tap Log Buy to start
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Right: 4 Circular Luno Quick Actions + Alert Trigger */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-5">
          {quickActions.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={action.onClick}
              className="group flex flex-col items-center gap-1.5 focus:outline-none"
            >
              <span className="w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-white text-[#12326B] group-hover:bg-blue-50 group-active:scale-95 transition-all flex items-center justify-center shadow-md">
                {action.icon}
              </span>
              <span className="text-xs font-semibold text-blue-50">
                {action.label}
              </span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => setIsAlertsOpen(true)}
            className="group flex flex-col items-center gap-1.5 focus:outline-none"
          >
            <span className="relative w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white transition-all flex items-center justify-center">
              <Bell className="w-5 h-5" />
              {triggeredAlerts.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-400 text-[#0A1224] text-[10px] font-extrabold flex items-center justify-center">
                  {triggeredAlerts.length}
                </span>
              )}
            </span>
            <span className="text-xs font-semibold text-blue-50">Alerts</span>
          </button>
        </div>
      </div>
    </section>
  );
};
