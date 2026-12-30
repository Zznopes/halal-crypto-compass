import React from 'react';
import { GitCompareArrows } from 'lucide-react';
import type {
  CoinGuideCategory,
  LunoHataCoinProfile,
} from '../../data/lunoHataCoinGuide';
import { CoinProfileCard } from './CoinProfileCard';

interface CategorySectionProps {
  category: CoinGuideCategory;
  coins: LunoHataCoinProfile[];
  expandedIds: Set<string>;
  onToggleExpand: (id: string) => void;
}

export const CategorySection: React.FC<CategorySectionProps> = ({
  category,
  coins,
  expandedIds,
  onToggleExpand,
}) => {
  return (
    <section
      aria-labelledby={`cat-heading-${category.id}`}
      className="space-y-4"
    >
      {/* Category Explanation & Comparison Header */}
      <div className="luno-card p-5 border-l-4 border-l-[#1D63DC] space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="space-y-1 min-w-0">
            <div className="luno-kicker">
              Category {category.number} of 5 • {category.shortLabel}
            </div>
            <h2
              id={`cat-heading-${category.id}`}
              className="text-base sm:text-lg font-extrabold text-[#12326B] dark:text-white leading-tight"
            >
              {category.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#EBF2FF] dark:bg-[#1D63DC]/20 text-[#1D63DC] dark:text-[#60A5FA] whitespace-nowrap">
              {coins.length} {coins.length === 1 ? 'Coin' : 'Coins'}
            </span>
            {coins.map((c) => (
              <span
                key={c.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#F4F6F9] dark:bg-[#0D1629] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#1E2F4D]"
              >
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: c.brandColor }}
                />
                {c.symbol}
              </span>
            ))}
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {category.summary}
        </p>

        <div className="luno-recessed p-3 flex items-start gap-2.5">
          <GitCompareArrows className="w-4 h-4 text-[#1D63DC] dark:text-[#60A5FA] shrink-0 mt-0.5" />
          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed min-w-0">
            <strong className="text-[#12326B] dark:text-white">
              How Coins in This Group Compare:
            </strong>{' '}
            {category.howSimilarAndDifferent}
          </p>
        </div>
      </div>

      {/* Responsive Coin Profile Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {coins.map((profile) => (
          <CoinProfileCard
            key={profile.id}
            profile={profile}
            categoryLabel={category.shortLabel}
            isExpanded={expandedIds.has(profile.id)}
            onToggleExpand={() => onToggleExpand(profile.id)}
          />
        ))}
      </div>
    </section>
  );
};
