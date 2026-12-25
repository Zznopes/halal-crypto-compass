import React from 'react';
import { BookOpen, LineChart } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export const ExploreSubNav: React.FC = () => {
  const { activeTab, setActiveTab } = useAppContext();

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
        onClick={() => {
          setActiveTab('deep-dive');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
          activeTab === 'deep-dive'
            ? 'bg-white dark:bg-[#1D63DC] text-[#12326B] dark:text-white shadow-sm'
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <LineChart className="w-4 h-4 shrink-0" />
        <span>Markets & Charts</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'academy'}
        onClick={() => {
          setActiveTab('academy');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
          activeTab === 'academy'
            ? 'bg-white dark:bg-[#1D63DC] text-[#12326B] dark:text-white shadow-sm'
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <BookOpen className="w-4 h-4 shrink-0" />
        <span>Academy (6 Modules)</span>
      </button>
    </div>
  );
};
