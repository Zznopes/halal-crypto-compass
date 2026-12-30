import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Scale,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { LunoHataCoinProfile } from '../../data/lunoHataCoinGuide';
import { useAppContext } from '../../context/AppContext';
import { formatDirectCurrency } from '../../utils/formatters';

interface CoinProfileCardProps {
  profile: LunoHataCoinProfile;
  categoryLabel: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

export const CoinProfileCard: React.FC<CoinProfileCardProps> = ({
  profile,
  categoryLabel,
  isExpanded,
  onToggleExpand,
}) => {
  const { snapshot, currency, selectCoinForDeepDive } = useAppContext();

  const liveCoin = profile.coreWatchlistCoinId
    ? snapshot?.coins.find((c) => c.id === profile.coreWatchlistCoinId) ?? null
    : null;

  const livePriceLabel = liveCoin
    ? currency === 'MYR'
      ? formatDirectCurrency(liveCoin.priceMyr, 'MYR')
      : formatDirectCurrency(liveCoin.priceUsd, 'USD')
    : null;

  const isHataExclusive = !profile.lunoMalaysia && profile.hataMalaysia;

  return (
    <article className="luno-card p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-[#1D63DC]/60 dark:hover:border-[#3B82F6]/60 transition-colors min-w-0">
      <div className="space-y-3.5 min-w-0">
        {/* Card Header: Avatar + Name + Live Price / Est. Year */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="w-10 h-10 rounded-full inline-flex items-center justify-center font-extrabold text-white text-base shrink-0 select-none shadow-sm"
              style={{ backgroundColor: profile.brandColor }}
            >
              {profile.glyph}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                <h3 className="text-base font-extrabold text-[#12326B] dark:text-white leading-tight">
                  {profile.name}
                </h3>
                <span className="text-xs font-bold text-slate-400 dark:text-slate-400">
                  {profile.symbol}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 break-words">
                Est. {profile.launchYear} • {categoryLabel}
              </p>
            </div>
          </div>

          {livePriceLabel ? (
            <div className="text-right shrink-0">
              <div className="text-xs font-extrabold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                {livePriceLabel}
              </div>
              <div className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                Live Spot • Core 7
              </div>
            </div>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-[#162440] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#263B63] shrink-0 whitespace-nowrap">
              Guide Profile
            </span>
          )}
        </div>

        {/* Availability & SC Malaysia SAC Badges */}
        <div className="flex flex-wrap items-center gap-1.5">
          {profile.lunoMalaysia && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EBF2FF] dark:bg-[#1D63DC]/20 text-[#1D63DC] dark:text-[#60A5FA] border border-[#1D63DC]/20 dark:border-[#3B82F6]/30">
              Luno MY
            </span>
          )}
          {profile.hataMalaysia && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                isHataExclusive
                  ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/35'
                  : 'bg-slate-100 dark:bg-[#162440] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-[#263B63]'
              }`}
            >
              {isHataExclusive ? 'Hata MY Exclusive' : 'Hata MY'}
            </span>
          )}
          <span className="luno-pill-emerald px-2.5 py-0.5 text-[10px] sm:text-[11px]">
            <ShieldCheck className="w-3 h-3 shrink-0" />
            <span className="break-words">{profile.sacMeeting}</span>
          </span>
        </div>

        {/* Tagline & Plain-English Core Summary */}
        <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
          {profile.tagline}
        </p>

        <div className="luno-recessed p-3 flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-[#1D63DC] dark:text-[#60A5FA] shrink-0 mt-0.5" />
          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed min-w-0">
            <strong className="text-[#12326B] dark:text-white">
              Real-World Analogy:
            </strong>{' '}
            {profile.realWorldAnalogy}
          </p>
        </div>

        <div className="space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            What It Actually Is
          </div>
          <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
            {profile.whatItActuallyIs}
          </p>
        </div>

        {/* Consensus & Supply Specs */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-1.5 text-[11px]">
          <span className="px-2.5 py-1 rounded-lg bg-[#F4F6F9] dark:bg-[#0D1629] text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-[#1A2945] break-words">
            <strong className="text-slate-900 dark:text-white">Consensus:</strong>{' '}
            {profile.consensus}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#F4F6F9] dark:bg-[#0D1629] text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-[#1A2945] break-words">
            <strong className="text-slate-900 dark:text-white">Supply:</strong>{' '}
            {profile.supplyModel}
          </span>
        </div>

        {/* Expandable Deep Investor Breakdown */}
        {isExpanded && (
          <div className="pt-3 border-t border-slate-200/80 dark:border-[#1E2F4D] space-y-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#12326B] dark:text-[#60A5FA]">
                <Wrench className="w-3.5 h-3.5 shrink-0" />
                <span>1. Token Function &amp; Why People Need It</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {profile.tokenUtility}
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#12326B] dark:text-[#60A5FA]">
                <Scale className="w-3.5 h-3.5 shrink-0" />
                <span>2. How It Compares to Similar Coins</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {profile.howItComparesToPeers}
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>3. SC Malaysia SAC Shariah Basis (Spot Only)</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {profile.shariahRationale}
              </p>
            </div>

            <div className="luno-recessed p-3 border-l-4 border-l-amber-500 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>4. Key Risks Before You Invest</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {profile.investorRisks}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="pt-3 border-t border-slate-100 dark:border-[#1E2F4D] flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs luno-btn-secondary"
        >
          <span>
            {isExpanded ? 'Hide Full Breakdown' : 'Read Full Investor Breakdown'}
          </span>
          {isExpanded ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>

        {profile.coreWatchlistCoinId !== null && (
          <button
            type="button"
            onClick={() => {
              if (profile.coreWatchlistCoinId) {
                selectCoinForDeepDive(profile.coreWatchlistCoinId);
              }
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs luno-btn-primary"
          >
            <span>Live Chart &amp; DCA Plan</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </article>
  );
};
