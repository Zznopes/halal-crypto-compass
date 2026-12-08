import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calculator,
  CheckCircle2,
  Circle,
  Search,
} from 'lucide-react';
import { ACADEMY_MODULES } from '../../data/academyContent';
import { LessonReader } from './LessonReader';
import { DcaSimulator } from './DcaSimulator';
import { DrawdownCalc } from './DrawdownCalc';
import { BuffettChecklist } from './BuffettChecklist';

const LS_ACADEMY_PROGRESS_KEY = 'hcc_academy_progress_v1';

export const AcademyLayout: React.FC = () => {
  const [selectedView, setSelectedView] = useState<string>('module-1');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LS_ACADEMY_PROGRESS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(LS_ACADEMY_PROGRESS_KEY, JSON.stringify(completedIds));
    } catch {
      // ignore
    }
  }, [completedIds]);

  const toggleModuleComplete = (moduleId: string) => {
    setCompletedIds((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ACADEMY_MODULES;
    return ACADEMY_MODULES.filter((mod) => {
      const blob = JSON.stringify(mod).toLowerCase();
      return blob.includes(q);
    });
  }, [searchQuery]);

  const activeModuleIndex = ACADEMY_MODULES.findIndex((m) => m.id === selectedView);
  const activeModule =
    activeModuleIndex >= 0 ? ACADEMY_MODULES[activeModuleIndex] : ACADEMY_MODULES[0];

  const progressPct = Math.round(
    (completedIds.length / ACADEMY_MODULES.length) * 100
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Sidebar: Search + Reading Progress + Chapter Navigation */}
      <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-28 space-y-4">
        <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Investment Academy
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Buffett, Graham & Halal Mastery
              </p>
            </div>
          </div>

          {/* Reading Progress Bar */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Mastery Progress
              </span>
              <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {completedIds.length} / {ACADEMY_MODULES.length} ({progressPct}%)
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Buffett, DCA, Riba, RSI..."
              aria-label="Search Academy curriculum"
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Chapter List */}
          <nav aria-label="Academy chapters" className="space-y-1.5">
            {filteredModules.map((mod) => {
              const isSelected = selectedView === mod.id;
              const isDone = completedIds.includes(mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    setSelectedView(mod.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start gap-2.5 ${
                    isSelected
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700'
                      : 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      Module {mod.number}
                    </div>
                    <div
                      className={`text-xs font-semibold leading-snug ${
                        isSelected
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {mod.title}
                    </div>
                  </div>
                </button>
              );
            })}

            {filteredModules.length === 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">
                No modules matched "{searchQuery}".
              </p>
            )}

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setSelectedView('interactive-lab');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center gap-2.5 ${
                  selectedView === 'interactive-lab'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-emerald-400'
                }`}
              >
                <Calculator className="w-4 h-4 shrink-0" />
                <div>
                  <div className="text-xs font-bold">
                    Interactive Simulators & 10-Point Checklist
                  </div>
                  <div
                    className={`text-[10px] ${
                      selectedView === 'interactive-lab'
                        ? 'text-emerald-100'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    All 3 interactive tools in one workspace
                  </div>
                </div>
              </button>
            </div>
          </nav>
        </div>
      </aside>

      {/* Right Column: Full Lesson Reader or Interactive Tools Suite */}
      <div className="lg:col-span-8 xl:col-span-9">
        {selectedView === 'interactive-lab' ? (
          <div className="space-y-6">
            <DcaSimulator />
            <DrawdownCalc />
            <BuffettChecklist />
          </div>
        ) : (
          <LessonReader
            module={activeModule}
            isCompleted={completedIds.includes(activeModule.id)}
            onToggleComplete={toggleModuleComplete}
            onPrev={
              activeModuleIndex > 0
                ? () => {
                    setSelectedView(ACADEMY_MODULES[activeModuleIndex - 1].id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                : undefined
            }
            onNext={
              activeModuleIndex < ACADEMY_MODULES.length - 1
                ? () => {
                    setSelectedView(ACADEMY_MODULES[activeModuleIndex + 1].id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                : () => {
                    setSelectedView('interactive-lab');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
            }
          />
        )}
      </div>
    </div>
  );
};
