import React, { useMemo, useState } from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import { SHARIAH_ALLOWLIST } from '../../config/shariahAllowlist';

export const ComplianceTable: React.FC = () => {
  const [query, setQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'ALL' | 'Tier 1' | 'Tier 2'>('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SHARIAH_ALLOWLIST.filter((coin) => {
      if (tierFilter !== 'ALL' && coin.tierGroup !== tierFilter) return false;
      if (!q) return true;
      return (
        coin.name.toLowerCase().includes(q) ||
        coin.symbol.toLowerCase().includes(q) ||
        coin.sacMeeting.toLowerCase().includes(q) ||
        coin.coreUtility.toLowerCase().includes(q) ||
        coin.screeningRationale.toLowerCase().includes(q)
      );
    });
  }, [query, tierFilter]);

  return (
    <div className="nv-panel p-5 sm:p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-[#F2F2F2]">
            Verified Shariah-Compliant Digital Asset Allowlist (7 Coins)
          </h2>
          <p className="text-xs text-slate-500 dark:text-[#8E8E8E]">
            Hard-coded allowlist enforced across data ingestion and frontend rendering
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 dark:text-[#7A7A7A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search coin, SAC meeting..."
              aria-label="Search Shariah allowlist"
              className="w-full pl-8 pr-3 py-1.5 text-xs nv-input"
            />
          </div>

          {/* Tier Filter */}
          <div className="inline-flex rounded-sm bg-slate-200/80 dark:bg-[#181818] p-0.5 border border-slate-300 dark:border-[#333333]">
            {(['ALL', 'Tier 1', 'Tier 2'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`px-2.5 py-1 rounded-sm text-xs transition-colors ${
                  tierFilter === tier
                    ? 'bg-[#76B900] text-[#0B0B0B] font-bold'
                    : 'text-slate-600 dark:text-[#A3A3A3] font-semibold hover:text-slate-900 dark:hover:text-[#F2F2F2]'
                }`}
              >
                {tier === 'ALL' ? 'All (7)' : tier}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-[#333333] text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-[#9A9A9A]">
              <th className="py-3 pr-4">Asset</th>
              <th className="py-3 px-4">Role / Tier</th>
              <th className="py-3 px-4">Official SC Malaysia SAC Reference</th>
              <th className="py-3 px-4">Core Network Utility & Screening Basis</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-[#2E2E2E]">
            {filtered.map((coin) => (
              <tr
                key={coin.id}
                className="hover:bg-slate-50 dark:hover:bg-[#2A2A2A] transition-colors"
              >
                <td className="py-3.5 pr-4 align-top whitespace-nowrap">
                  <div className="font-bold text-slate-900 dark:text-[#F2F2F2]">
                    {coin.name}
                  </div>
                  <div className="text-xs font-mono font-bold text-[#4D7C0F] dark:text-[#8CE000]">
                    {coin.symbol}
                  </div>
                </td>
                <td className="py-3.5 px-4 align-top whitespace-nowrap">
                  <span className="inline-block px-2 py-0.5 rounded-sm text-xs font-mono font-medium bg-slate-100 dark:bg-[#181818] text-slate-700 dark:text-[#C5C5C5] border border-slate-200 dark:border-[#333333]">
                    {coin.tier}
                  </span>
                </td>
                <td className="py-3.5 px-4 align-top">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs font-semibold bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000] border border-[#76B900]/40">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    {coin.sacMeeting}
                  </span>
                </td>
                <td className="py-3.5 px-4 align-top space-y-1 max-w-md">
                  <p className="text-xs font-medium text-slate-800 dark:text-[#E5E5E5]">
                    {coin.coreUtility}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-[#9A9A9A]">
                    {coin.screeningRationale}
                  </p>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="py-8 text-center text-xs text-slate-500 dark:text-[#8E8E8E]"
                >
                  No allowlisted coins match "{query}". Remember: non-allowlisted tokens
                  are intentionally blocked.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
