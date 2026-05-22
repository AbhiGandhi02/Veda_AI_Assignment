'use client';

import { forwardRef } from 'react';
import type { QuestionPaper } from '@/lib/types';
import { DifficultyBadge } from './DifficultyBadge';

interface Props {
  paper: QuestionPaper;
}

export const QuestionPaperView = forwardRef<HTMLDivElement, Props>(function QuestionPaperView({ paper }, ref) {
  return (
    <div ref={ref} className="rounded-2xl bg-white px-8 py-10 text-[var(--color-ink)] sm:px-12 sm:py-14">
      {/* Header */}
      <header className="text-center">
        <h1 className="text-2xl font-bold">{paper.schoolName}</h1>
        <p className="mt-1 text-sm">Subject: {paper.subject}</p>
        <p className="text-sm">Class: {paper.grade}</p>
      </header>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p>Time Allowed: {paper.duration}</p>
        <p>Maximum Marks: {paper.totalMarks}</p>
      </div>

      <p className="mt-4 text-sm">{paper.generalInstructions}</p>

      {/* Student Info */}
      <div className="mt-6 space-y-2 text-sm">
        <div className="flex items-end gap-2">
          <span>Name:</span>
          <span className="flex-1 border-b border-dotted border-[var(--color-ink-subtle)]">&nbsp;</span>
        </div>
        <div className="flex items-end gap-2">
          <span>Roll Number:</span>
          <span className="flex-1 border-b border-dotted border-[var(--color-ink-subtle)]">&nbsp;</span>
        </div>
        <div className="flex items-end gap-2">
          <span>Class: {paper.grade}</span>
          <span className="ml-3">Section:</span>
          <span className="w-24 border-b border-dotted border-[var(--color-ink-subtle)]">&nbsp;</span>
        </div>
      </div>

      {/* Sections */}
      <div className="mt-8 space-y-8">
        {paper.sections.map((section) => (
          <section key={section.sectionLabel}>
            <h2 className="text-center text-lg font-semibold">{section.sectionLabel}</h2>
            <p className="mt-3 text-sm font-medium">{section.title}</p>
            <p className="mt-0.5 text-xs italic text-[var(--color-ink-muted)]">{section.instruction}</p>

            <ol className="mt-3 space-y-3 text-sm">
              {section.questions.map((q) => (
                <li key={q.questionNumber} className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-start gap-2">
                    <span className="font-medium tabular-nums">{q.questionNumber}.</span>
                    <DifficultyBadge difficulty={q.difficulty} />
                    <span className="flex-1">{q.text}</span>
                    <span className="whitespace-nowrap text-xs text-[var(--color-ink-muted)]">[{q.marks} Marks]</span>
                  </div>
                  {q.options && q.options.length > 0 && (
                    <ol className="ml-8 mt-1 grid grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                      {q.options.map((opt, i) => (
                        <li key={i}>
                          <span className="mr-2 font-medium">({String.fromCharCode(97 + i)})</span>
                          {opt}
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <p className="mt-10 text-center text-sm font-semibold">End of Question Paper</p>

      {/* Answer Key */}
      {paper.answerKey.length > 0 && (
        <section className="mt-10 border-t border-[var(--color-border)] pt-6">
          <h2 className="text-base font-semibold">Answer Key:</h2>
          <ol className="mt-3 space-y-2 text-sm">
            {paper.answerKey.map((a) => (
              <li key={a.questionNumber} className="flex gap-2">
                <span className="font-medium tabular-nums">{a.questionNumber}.</span>
                <span className="flex-1 whitespace-pre-line">{a.answer}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
});
