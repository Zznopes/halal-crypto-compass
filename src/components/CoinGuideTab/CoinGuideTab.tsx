import React, { useMemo, useState } from 'react';
import {
  ChevronsDownUp,
  ChevronsUpDown,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  COIN_GUIDE_CATEGORIES,
  LUNO_HATA_RESEARCH_META,
  LUNO_HATA_SHARIAH_COINS,
  filterCoinGuideProfiles,
  groupCoinsByCategory,
  type CoinFunctionalCategoryId,
  type ExchangeFilterMode,
} from '../../data/lunoHataCoinGuide';
import { ExploreSubNav } from '../Layout/ExploreSubNav';
import { CategorySection } from './CategorySection';

const EXCHANGE_FILTERS: { id: ExchangeFilterMode; label: string }[] = [
  { id: 'ALL', label: `All Halal (${LUNO_HATA_RESEARCH_META.combinedShariahCoins})` },
  {
    id: 'BOTH',
    label: `Both Luno & Hata (${LUNO_HATA_RESEARCH_META.sharedOnBothApps})`,
  },
  { id: 'LUNO', label: `Luno MY (${LUNO_HATA_RESEARCH_META.lunoShariahCoins})` },
  { id: 'HATA', label: `Hata MY (${LUNO_HATA_RESEARCH_META.hataShariahCoins})` },
  {
    id: 'HATA_ONLY',
    label: `Hata Only (${LUNO_HATA_RESEARCH_META.hataExclusiveCoins})`,
  },
];

export const CoinGuideTab: React.FC = () => {
  const [exchangeFilter, setExchangeFilter] = useState<ExchangeFilterMode>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<CoinFunctionalCategoryId | 'ALL'>(
    'ALL'
  );
  const [query, setQuery] = useState<string>('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const coin of LUNO_HATA_SHARIAH_COINS) {
      counts[coin.categoryId] = (counts[coin.categoryId] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredCoins = useMemo(
    () =>
      filterCoinGuideProfiles({
        exchangeFilter,
        categoryFilter,
        query,
      }),
    [exchangeFilter, categoryFilter, query]
  );

  const groupedSections = useMemo(
    () => groupCoinsByCategory(filteredCoins),
    [filteredCoins]
  );

  const allVisibleExpanded =
    filteredCoins.length > 0 && filteredCoins.every((c) => expandedIds.has(c.id));

  const handleToggleCard = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleToggleAllVisible = () => {
    if (allVisibleExpanded) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(filteredCoins.map((c) => c.id)));
    }
  };

  const handleResetFilters = () => {
    setExchangeFilter('ALL');
    setCategoryFilter('ALL');
    setQuery('');
  };

  const hasActiveFilter =
    exchangeFilter !== 'ALL' || categoryFilter !== 'ALL' || query.trim() !== '';

  return (
    <div className="space-y-6">
      {/* Top Explore Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ExploreSubNav />
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Know what every Shariah-approved coin on Luno MY &amp; Hata MY actually does
        </p>
      </div>

      {/* Hero Research Overview Card */}
      <section className="luno-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="luno-kicker">
              Malaysian Regulated DAX Research • Luno MY &amp; Hata MY
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#12326B] dark:text-white leading-tight">
              Shariah-Certified Coin Encyclopedia (15 Digital Assets)
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              While Luno Malaysia lists{' '}
              <strong className="text-slate-900 dark:text-white">
                {LUNO_HATA_RESEARCH_META.lunoTotalMyrCoins}
              </strong>{' '}
              MYR coins and Hata Malaysia offers{' '}
              <strong className="text-slate-900 dark:text-white">
                {LUNO_HATA_RESEARCH_META.hataInstantBuyMyrCoins}
              </strong>{' '}
              Instant-Buy assets ({LUNO_HATA_RESEARCH_META.hataOrderbookMyrCoins} MYR
              Spot Orderbook pairs), only{' '}
              <strong className="text-slate-900 dark:text-white">
                {LUNO_HATA_RESEARCH_META.combinedShariahCoins} digital assets
              </strong>{' '}
              carry official Shariah-compliant certification across both platforms. Each
              coin is grouped below into{' '}
              <strong className="text-slate-900 dark:text-white">
                5 functional categories
              </strong>{' '}
              so you understand what you are actually buying before investing.
            </p>
          </div>

          <span className="luno-pill-emerald px-3 py-1.5 text-xs shrink-0 self-start">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Spot Ownership Only • Zero Riba</span>
          </span>
        </div>

        {/* 4 Summary KPI Stat Tiles */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="luno-recessed p-3.5 space-y-0.5">
            <div className="text-lg sm:text-xl font-extrabold text-[#12326B] dark:text-white tabular-nums">
              {LUNO_HATA_RESEARCH_META.combinedShariahCoins} Halal Coins
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              SC Malaysia SAC Approved
            </div>
          </div>

          <div className="luno-recessed p-3.5 space-y-0.5">
            <div className="text-lg sm:text-xl font-extrabold text-[#1D63DC] dark:text-[#60A5FA] tabular-nums">
              {LUNO_HATA_RESEARCH_META.sharedOnBothApps} on Both Apps
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Luno MY + Hata MY
            </div>
          </div>

          <div className="luno-recessed p-3.5 space-y-0.5">
            <div className="text-lg sm:text-xl font-extrabold text-indigo-700 dark:text-indigo-300 tabular-nums">
              {LUNO_HATA_RESEARCH_META.hataExclusiveCoins} Hata Exclusive
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Worldcoin • WLD
            </div>
          </div>

          <div className="luno-recessed p-3.5 space-y-0.5">
            <div className="text-lg sm:text-xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {COIN_GUIDE_CATEGORIES.length} Function Groups
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Grouped by Real Utility
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {LUNO_HATA_RESEARCH_META.lastVerifiedLabel}. Educational guide only — your
          live Quant Watchlist, Wallets, and Alerts remain strictly focused on the 7 core
          allowlisted coins (BTC, ETH, SOL, XRP, ADA, LINK, LTC).
        </p>
      </section>

      {/* Interactive Search & Filter Controls */}
      <section className="luno-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              maxLength={80}
              onChange={(e) => setQuery(e.target.value.slice(0, 80))}
              placeholder="Search coin, function, analogy, or SAC meeting (e.g. remittance, oracle, WLD)..."
              aria-label="Search Luno and Hata Shariah Coin Guide"
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm luno-input"
            />
          </div>

          <button
            type="button"
            onClick={handleToggleAllVisible}
            disabled={filteredCoins.length === 0}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs luno-btn-secondary whitespace-nowrap shrink-0"
          >
            {allVisibleExpanded ? (
              <>
                <ChevronsDownUp className="w-3.5 h-3.5" />
                <span>Collapse All</span>
              </>
            ) : (
              <>
                <ChevronsUpDown className="w-3.5 h-3.5" />
                <span>Expand All Details</span>
              </>
            )}
          </button>
        </div>

        {/* App Availability Filter Pills */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Filter by App Availability
          </div>
          <div
            role="group"
            aria-label="Filter coins by exchange app"
            className="flex flex-wrap gap-1.5"
          >
            {EXCHANGE_FILTERS.map((opt) => {
              const isActive = exchangeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setExchangeFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                    isActive
                      ? 'bg-[#1D63DC] text-white border-[#1D63DC] shadow-sm'
                      : 'bg-[#F4F6F9] dark:bg-[#0D1629] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#1E2F4D] hover:border-[#1D63DC]/50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Functional Category Filter Pills */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Filter by Functional Category
          </div>
          <div
            role="group"
            aria-label="Filter coins by functional category"
            className="flex flex-wrap gap-1.5"
          >
            <button
              type="button"
              onClick={() => setCategoryFilter('ALL')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                categoryFilter === 'ALL'
                  ? 'bg-[#12326B] dark:bg-[#1D63DC] text-white border-[#12326B] dark:border-[#1D63DC] shadow-sm'
                  : 'bg-[#F4F6F9] dark:bg-[#0D1629] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#1E2F4D] hover:border-[#1D63DC]/50'
              }`}
            >
              All Categories ({COIN_GUIDE_CATEGORIES.length})
            </button>
            {COIN_GUIDE_CATEGORIES.map((cat) => {
              const isActive = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                    isActive
                      ? 'bg-[#12326B] dark:bg-[#1D63DC] text-white border-[#12326B] dark:border-[#1D63DC] shadow-sm'
                      : 'bg-[#F4F6F9] dark:bg-[#0D1629] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#1E2F4D] hover:border-[#1D63DC]/50'
                  }`}
                >
                  {cat.number}. {cat.shortLabel} ({categoryCounts[cat.id] ?? 0})
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Match Counter */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-[#1A2945] text-xs text-slate-500 dark:text-slate-400">
          <span>
            Showing{' '}
            <strong className="text-slate-900 dark:text-white tabular-nums">
              {filteredCoins.length}
            </strong>{' '}
            of {LUNO_HATA_RESEARCH_META.combinedShariahCoins} coins across{' '}
            <strong className="text-slate-900 dark:text-white tabular-nums">
              {groupedSections.length}
            </strong>{' '}
            {groupedSections.length === 1 ? 'category' : 'categories'}
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 font-semibold text-[#1D63DC] dark:text-[#60A5FA] hover:underline"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </section>

      {/* Grouped Functional Category Sections */}
      {groupedSections.length > 0 ? (
        <div className="space-y-8">
          {groupedSections.map((group) => (
            <CategorySection
              key={group.category.id}
              category={group.category}
              coins={group.coins}
              expandedIds={expandedIds}
              onToggleExpand={handleToggleCard}
            />
          ))}
        </div>
      ) : (
        <div className="luno-card p-10 text-center space-y-3">
          <p className="text-sm font-bold text-[#12326B] dark:text-white">
            No Shariah-certified Luno &amp; Hata coins match your filters
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Try clearing your search or switching back to &ldquo;All Halal (15)&rdquo;.
            Uncertified, meme, riba/lending, and privacy coins are intentionally excluded
            from this guide.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs luno-btn-primary"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      )}
    </div>
  );
};
