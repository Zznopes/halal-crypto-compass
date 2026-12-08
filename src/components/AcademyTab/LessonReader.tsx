import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Quote,
} from 'lucide-react';
import type { AcademyBlock, AcademyModule } from '../../data/academyContent';
import { DcaSimulator } from './DcaSimulator';
import { DrawdownCalc } from './DrawdownCalc';
import { BuffettChecklist } from './BuffettChecklist';

interface LessonReaderProps {
  module: AcademyModule;
  isCompleted: boolean;
  onToggleComplete: (moduleId: string) => void;
  onPrev?: () => void;
  onNext?: () => void;
}

function renderBlock(block: AcademyBlock, idx: number) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p
          key={idx}
          className="text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-300"
        >
          {block.text}
        </p>
      );

    case 'quote':
      return (
        <blockquote
          key={idx}
          className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border-l-4 border-emerald-600 p-4 space-y-1.5"
        >
          <div className="flex items-start gap-2.5">
            <Quote className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
            <p className="text-sm sm:text-base italic font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
              {block.text}
            </p>
          </div>
          {block.attribution && (
            <footer className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 pl-6">
              — {block.attribution}
            </footer>
          )}
        </blockquote>
      );

    case 'callout': {
      const toneMap = {
        emerald:
          'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200',
        amber:
          'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200',
        slate:
          'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200',
      };
      return (
        <div
          key={idx}
          className={`rounded-xl border p-4 space-y-2 ${toneMap[block.tone]}`}
        >
          <h4 className="text-xs sm:text-sm font-bold">{block.title}</h4>
          {block.body && (
            <p className="text-xs sm:text-sm leading-relaxed opacity-95">
              {block.body}
            </p>
          )}
          {block.items && (
            <ul className="space-y-1.5 text-xs sm:text-sm leading-relaxed list-disc pl-5 tabular-nums">
              {block.items.map((it, i) => (
                <li key={i}>{it}</li>
              ))}
            </ul>
          )}
        </div>
      );
    }

    case 'list': {
      const ListTag = block.ordered ? 'ol' : 'ul';
      return (
        <ListTag
          key={idx}
          className={`space-y-2.5 pl-5 text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 ${
            block.ordered ? 'list-decimal' : 'list-disc'
          }`}
        >
          {block.items.map((item, i) => (
            <li key={i}>
              {item.label && (
                <strong className="text-slate-900 dark:text-white">
                  {item.label}{' '}
                </strong>
              )}
              <span>{item.text}</span>
            </li>
          ))}
        </ListTag>
      );
    }

    case 'table':
      return (
        <div
          key={idx}
          className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800"
        >
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 font-bold">
                {block.headers.map((h, i) => (
                  <th key={i} className="py-3 px-4 border-b border-slate-200 dark:border-slate-700">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#111827]">
              {block.rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-900/50"
                >
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`py-3 px-4 align-top leading-relaxed ${
                        cIdx === 0
                          ? 'font-bold text-slate-900 dark:text-white whitespace-nowrap'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'principle':
      return (
        <div
          key={idx}
          className="rounded-2xl bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-5 space-y-3"
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-600 text-white text-xs font-extrabold shrink-0">
              {block.number}
            </span>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              Principle {block.number}: {block.title}
            </h4>
          </div>

          <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-3 text-xs sm:text-sm italic text-slate-700 dark:text-slate-200">
            <strong className="not-italic text-emerald-700 dark:text-emerald-400">
              Buffett’s Teaching:{' '}
            </strong>
            {block.teaching}
          </div>

          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-white">
              Full Explanation:{' '}
            </strong>
            {block.explanation}
          </p>

          {block.bulletPoints && (
            <ul className="space-y-1.5 pl-5 list-disc text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed tabular-nums">
              {block.bulletPoints.map((bp, i) => (
                <li key={i}>
                  <strong className="text-slate-900 dark:text-white">
                    {bp.label}{' '}
                  </strong>
                  {bp.text}
                </li>
              ))}
            </ul>
          )}

          <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm text-emerald-800 dark:text-emerald-300">
            <strong>Practical Rule: </strong>
            <span className="text-slate-700 dark:text-slate-200">
              {block.practicalRule}
            </span>
          </div>
        </div>
      );

    case 'widget':
      if (block.widgetId === 'dca-simulator') return <DcaSimulator key={idx} />;
      if (block.widgetId === 'drawdown-calc') return <DrawdownCalc key={idx} />;
      if (block.widgetId === 'buffett-checklist') return <BuffettChecklist key={idx} />;
      return null;

    default:
      return null;
  }
}

export const LessonReader: React.FC<LessonReaderProps> = ({
  module,
  isCompleted,
  onToggleComplete,
  onPrev,
  onNext,
}) => {
  return (
    <article className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 sm:p-8 shadow-sm space-y-8">
      {/* Module Header */}
      <header className="pb-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            Module {module.number} of 6
          </span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              {module.readingTimeMinutes} min study
            </span>
            <button
              type="button"
              onClick={() => onToggleComplete(module.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                isCompleted
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
              }`}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Completed
                </>
              ) : (
                <>
                  <Circle className="w-3.5 h-3.5" />
                  Mark Complete
                </>
              )}
            </button>
          </div>
        </div>

        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
          {module.title}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 italic">
          {module.subtitle}
        </p>
      </header>

      {/* Module Sections */}
      <div className="space-y-8">
        {module.sections.map((section) => (
          <section key={section.id} className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {section.title}
            </h2>
            <div className="space-y-4">
              {section.blocks.map((block, bIdx) => renderBlock(block, bIdx))}
            </div>
          </section>
        ))}
      </div>

      {/* Bottom Navigation */}
      <footer className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          {onPrev && (
            <button
              type="button"
              onClick={onPrev}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Previous Module
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!isCompleted && (
            <button
              type="button"
              onClick={() => onToggleComplete(module.id)}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 transition-colors"
            >
              Mark Module {module.number} Complete
            </button>
          )}
          {onNext && (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
            >
              Next Module
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </footer>
    </article>
  );
};
