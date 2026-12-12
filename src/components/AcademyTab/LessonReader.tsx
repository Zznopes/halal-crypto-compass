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
          className="text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-[#D4D4D4]"
        >
          {block.text}
        </p>
      );

    case 'quote':
      return (
        <blockquote
          key={idx}
          className="nv-recessed border-l-[3px] border-l-[#76B900] p-4 space-y-1.5"
        >
          <div className="flex items-start gap-2.5">
            <Quote className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900] shrink-0 mt-1" />
            <p className="text-sm sm:text-base italic font-medium text-slate-800 dark:text-[#F2F2F2] leading-relaxed">
              {block.text}
            </p>
          </div>
          {block.attribution && (
            <footer className="text-xs font-semibold text-[#4D7C0F] dark:text-[#8CE000] pl-6">
              — {block.attribution}
            </footer>
          )}
        </blockquote>
      );

    case 'callout': {
      const toneMap = {
        emerald:
          'bg-[#76B900]/10 border-[#76B900]/40 border-l-[3px] border-l-[#76B900] text-slate-900 dark:text-[#E5E5E5]',
        amber:
          'bg-amber-500/10 border-amber-500/40 border-l-[3px] border-l-amber-500 text-amber-950 dark:text-amber-200',
        slate:
          'nv-recessed text-slate-800 dark:text-[#E5E5E5]',
      };
      return (
        <div
          key={idx}
          className={`rounded-sm border p-4 space-y-2 ${toneMap[block.tone]}`}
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
          className={`space-y-2.5 pl-5 text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-[#D4D4D4] ${
            block.ordered ? 'list-decimal' : 'list-disc'
          }`}
        >
          {block.items.map((item, i) => (
            <li key={i}>
              {item.label && (
                <strong className="text-slate-900 dark:text-[#F2F2F2]">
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
          className="overflow-x-auto rounded-sm border border-slate-300 dark:border-[#333333]"
        >
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100 dark:bg-[#181818] text-slate-800 dark:text-[#F2F2F2] font-bold">
                {block.headers.map((h, i) => (
                  <th
                    key={i}
                    className="py-3 px-4 border-b border-slate-300 dark:border-[#333333]"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#2E2E2E] bg-white dark:bg-[#202020]">
              {block.rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className="hover:bg-slate-50 dark:hover:bg-[#2A2A2A]"
                >
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`py-3 px-4 align-top leading-relaxed ${
                        cIdx === 0
                          ? 'font-bold text-slate-900 dark:text-[#F2F2F2] whitespace-nowrap'
                          : 'text-slate-700 dark:text-[#D4D4D4]'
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
        <div key={idx} className="nv-recessed p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-sm bg-[#76B900] text-[#0B0B0B] text-xs font-mono font-extrabold shrink-0">
              {block.number}
            </span>
            <h4 className="text-base font-bold text-slate-900 dark:text-[#F2F2F2]">
              Principle {block.number}: {block.title}
            </h4>
          </div>

          <div className="nv-panel p-3 text-xs sm:text-sm italic text-slate-700 dark:text-[#E5E5E5]">
            <strong className="not-italic text-[#4D7C0F] dark:text-[#8CE000]">
              Buffett’s Teaching:{' '}
            </strong>
            {block.teaching}
          </div>

          <p className="text-sm leading-relaxed text-slate-700 dark:text-[#D4D4D4]">
            <strong className="text-slate-900 dark:text-[#F2F2F2]">
              Full Explanation:{' '}
            </strong>
            {block.explanation}
          </p>

          {block.bulletPoints && (
            <ul className="space-y-1.5 pl-5 list-disc text-xs sm:text-sm text-slate-700 dark:text-[#D4D4D4] leading-relaxed tabular-nums">
              {block.bulletPoints.map((bp, i) => (
                <li key={i}>
                  <strong className="text-slate-900 dark:text-[#F2F2F2]">
                    {bp.label}{' '}
                  </strong>
                  {bp.text}
                </li>
              ))}
            </ul>
          )}

          <div className="pt-2 border-t border-slate-200 dark:border-[#2E2E2E] text-xs sm:text-sm text-[#4D7C0F] dark:text-[#8CE000]">
            <strong>Practical Rule: </strong>
            <span className="text-slate-700 dark:text-[#E5E5E5]">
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
    <article className="nv-panel p-5 sm:p-8 space-y-8">
      {/* Module Header */}
      <header className="pb-5 border-b border-slate-200 dark:border-[#333333] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-sm text-xs font-mono font-bold bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000] border border-[#76B900]/40">
            Module {module.number} of 6
          </span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-500 dark:text-[#8E8E8E]">
              <Clock className="w-3.5 h-3.5" />
              {module.readingTimeMinutes} min study
            </span>
            <button
              type="button"
              onClick={() => onToggleComplete(module.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-sm text-xs border transition-colors ${
                isCompleted
                  ? 'nv-btn-primary border-[#76B900]'
                  : 'nv-btn-secondary hover:border-[#76B900]'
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

        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-[#F2F2F2] leading-tight">
          {module.title}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-[#9A9A9A] italic">
          {module.subtitle}
        </p>
      </header>

      {/* Module Sections */}
      <div className="space-y-8">
        {module.sections.map((section) => (
          <section key={section.id} className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-[#F2F2F2]">
              {section.title}
            </h2>
            <div className="space-y-4">
              {section.blocks.map((block, bIdx) => renderBlock(block, bIdx))}
            </div>
          </section>
        ))}
      </div>

      {/* Bottom Navigation */}
      <footer className="pt-6 border-t border-slate-200 dark:border-[#333333] flex flex-wrap items-center justify-between gap-3">
        <div>
          {onPrev && (
            <button
              type="button"
              onClick={onPrev}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs nv-btn-secondary"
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
              className="px-4 py-2 rounded-sm text-xs font-semibold bg-[#76B900]/15 hover:bg-[#76B900]/25 text-[#4D7C0F] dark:text-[#8CE000] border border-[#76B900]/40 transition-colors"
            >
              Mark Module {module.number} Complete
            </button>
          )}
          {onNext && (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs nv-btn-primary"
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
