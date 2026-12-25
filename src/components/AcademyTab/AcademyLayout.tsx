import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calculator,
  CheckCircle2,
  Circle,
  Search,
} from 'lucide-react';
import { ACADEMY_MODULES } from '../../data/academyContent';
import { parseSafeAcademyProgress } from '../../utils/security';
import { ExploreSubNav } from '../Layout/ExploreSubNav';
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
      return parseSafeAcademyProgress(
        localStorage.getItem(LS_ACADEMY_PROGRESS_KEY),
        ACADEMY_MODULES.map((m) => m.id)
      );
    } catch {
      return [];
    }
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ExploreSubNav />
        <p className="text-xs text-slate-500 dark:text-slate-400">
          6 unabridged modules + 3 interactive tools
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Sidebar: Search + Reading Progress + Chapter Navigation */}
      <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-16 space-y-4">
        <div className="nv-panel p-4 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#1D63DC] dark:text-[#60A5FA]" />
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
              <span className="font-mono font-bold text-[#1D63DC] dark:text-emerald-400 tabular-nums">
                {completedIds.length} / {ACADEMY_MODULES.length} ({progressPct}%)
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-200 dark:bg-[#0D1629] overflow-hidden">
              <div
                className="h-full bg-[#1D63DC] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Buffett, DCA, Riba, RSI..."
              aria-label="Search Academy curriculum"
              className="w-full pl-8 pr-3 py-2 text-xs nv-input"
            />
          </div>

          {/* Chapter List */}
          <nav aria-label="Academy chapters" className="space-y-1">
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
                  className={`relative w-full text-left p-2.5 rounded-lg border transition-colors flex items-start gap-2.5 ${
                    isSelected
                      ? 'bg-[#EBF2FF]/70 dark:bg-[#1D63DC]/15 border-blue-200 dark:border-[#1D63DC]/40'
                      : 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-[#162440]'
                  }`}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1 bottom-1 w-[3px] bg-[#1D63DC]"
                    />
                  )}
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-[#1D63DC] dark:text-[#60A5FA] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#1D63DC] dark:text-[#60A5FA]">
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

            <div className="pt-2 border-t border-slate-200 dark:border-[#1E2F4D]">
              <button
                type="button"
                onClick={() => {
                  setSelectedView('interactive-lab');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`w-full text-left p-2.5 rounded-lg border transition-colors flex items-center gap-2.5 ${
                  selectedView === 'interactive-lab'
                    ? 'nv-btn-primary border-[#1D63DC]'
                    : 'nv-recessed text-slate-700 dark:text-slate-100 hover:border-[#1D63DC] dark:hover:border-[#1D63DC]'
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
                        ? 'text-blue-100 font-medium'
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
    </div>
  );
};
