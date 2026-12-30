import React from 'react';
import { BookOpen, Layers, LineChart } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export const ExploreSubNav: React.FC = () => {
  const { activeTab, setActiveTab } = useAppContext();

  const switchTo = (tab: 'deep-dive' | 'coin-guide' | 'academy') => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      role="tablist"
      aria-label="Explore section switcher"
      className="inline-flex w-full sm:w-auto rounded-full bg-slate-200/70 dark:bg-[#0D1629] p-1 border border-slate-200 dark:border-[#1E2F4D]"
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'deep-dive'}
        onClick={() => switchTo('deep-dive')}
        className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-4 py-2 rounded-full text-[11px] sm:text-sm font-semibold whitespace-nowrap transition-all ${
          activeTab === 'deep-dive'
            ? 'bg-white dark:bg-[#1D63DC] text-[#12326B] dark:text-white shadow-sm'
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <LineChart className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        <span>
          Markets<span className="hidden sm:inline"> &amp; Charts</span>
        </span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'coin-guide'}
        onClick={() => switchTo('coin-guide')}
        className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-4 py-2 rounded-full text-[11px] sm:text-sm font-semibold whitespace-nowrap transition-all ${
          activeTab === 'coin-guide'
            ? 'bg-white dark:bg-[#1D63DC] text-[#12326B] dark:text-white shadow-sm'
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        <span>
          Coin Guide<span className="hidden sm:inline"> (15)</span>
        </span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'academy'}
        onClick={() => switchTo('academy')}
        className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-4 py-2 rounded-full text-[11px] sm:text-sm font-semibold whitespace-nowrap transition-all ${
          activeTab === 'academy'
            ? 'bg-white dark:bg-[#1D63DC] text-[#12326B] dark:text-white shadow-sm'
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        <span>
          Academy<span className="hidden sm:inline"> (6 Modules)</span>
        </span>
      </button>
    </div>
  );
};
