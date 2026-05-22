'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X, Calendar } from 'lucide-react';
import { useStore, totalsFromDraft } from '@/lib/store';
import { api } from '@/lib/api';
import { UploadDropzone } from '@/components/UploadDropzone';
import { CustomSelect } from '@/components/CustomSelect';
import { NumberStepper } from '@/components/NumberStepper';
import { VoiceTextarea } from '@/components/VoiceTextarea';
import type { QuestionTypeConfig } from '@/lib/types';

const QUESTION_TYPE_OPTIONS = [
  'Multiple Choice Questions',
  'Short Questions',
  'Long Questions',
  'Diagram/Graph-Based Questions',
  'Numerical Problems',
  'True or False',
  'Fill in the Blanks',
];

const STEPS = [
  { num: 1, label: 'Assignment Details' },
  { num: 2, label: 'Review & Generate' },
];

export default function NewAssignmentPage() {
  const router = useRouter();
  const draft = useStore((s) => s.draft);
  const setDraft = useStore((s) => s.setDraft);
  const setQuestionTypes = useStore((s) => s.setQuestionTypes);
  const resetDraft = useStore((s) => s.resetDraft);
  const resetJob = useStore((s) => s.resetJob);

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { totalQuestions, totalMarks } = useMemo(() => totalsFromDraft(draft.questionTypes), [draft.questionTypes]);

  const addRow = () => {
    setQuestionTypes([
      ...draft.questionTypes,
      { type: QUESTION_TYPE_OPTIONS[0], count: 1, marks: 1 },
    ]);
  };

  const updateRow = (idx: number, patch: Partial<QuestionTypeConfig>) => {
    const next = draft.questionTypes.map((row, i) => (i === idx ? { ...row, ...patch } : row));
    setQuestionTypes(next);
  };

  const removeRow = (idx: number) => {
    if (draft.questionTypes.length <= 1) return;
    setQuestionTypes(draft.questionTypes.filter((_, i) => i !== idx));
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!draft.title.trim()) e.title = 'Title is required';
    if (!draft.subject.trim()) e.subject = 'Subject is required';
    if (!draft.grade.trim()) e.grade = 'Grade is required';
    if (!draft.schoolName.trim()) e.schoolName = 'School name is required';
    if (!draft.dueDate) e.dueDate = 'Due date is required';
    if (!draft.duration.trim()) e.duration = 'Duration is required';
    draft.questionTypes.forEach((qt, i) => {
      if (!qt.type) e[`qt-${i}-type`] = 'Required';
      if (!qt.count || qt.count < 1) e[`qt-${i}-count`] = 'Min 1';
      if (!qt.marks || qt.marks < 1) e[`qt-${i}-marks`] = 'Min 1';
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    setServerError(null);
    if (!validate()) return;
    setSubmitting(true);
    try {
      resetJob();
      const res = await api.createAssignment({
        title: draft.title.trim(),
        subject: draft.subject.trim(),
        grade: draft.grade.trim(),
        schoolName: draft.schoolName.trim(),
        dueDate: draft.dueDate,
        duration: draft.duration.trim(),
        questionTypes: draft.questionTypes.map((qt) => ({
          type: qt.type,
          count: Number(qt.count),
          marks: Number(qt.marks),
        })),
        totalQuestions,
        totalMarks,
        additionalInstructions: draft.additionalInstructions.trim(),
        file: draft.file,
      });
      resetDraft();
      router.push(`/assignments/${res.assignmentId}/output`);
    } catch (err) {
      setServerError((err as Error).message);
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:px-6">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-xl font-semibold">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--color-success)]" />
          Create Assignment
        </h1>
        <p className="mt-1 text-sm text-[var(--color-ink-muted)]">Set up a new assignment for your students.</p>
      </div>

      {/* Stepper */}
      <Stepper currentStep={step} />

      <div className="mt-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
        {step === 1 ? (
          <Step1
            draft={draft}
            setDraft={setDraft}
            errors={errors}
            updateRow={updateRow}
            removeRow={removeRow}
            addRow={addRow}
            totalQuestions={totalQuestions}
            totalMarks={totalMarks}
          />
        ) : (
          <Step2 draft={draft} totalQuestions={totalQuestions} totalMarks={totalMarks} />
        )}

        {serverError && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[var(--color-danger)]">
            {serverError}
          </div>
        )}
      </div>

      {/* Step nav */}
      <div className="mt-6 flex items-center justify-between">
        {step === 1 ? (
          <button
            type="button"
            onClick={() => router.push('/assignments')}
            className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm font-medium transition hover:border-[var(--color-ink)]"
          >
            ← Previous
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStep(1)}
            className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm font-medium transition hover:border-[var(--color-ink)]"
          >
            ← Edit
          </button>
        )}

        {step === 1 ? (
          <button
            type="button"
            onClick={() => {
              if (validate()) setStep(2);
            }}
            className="rounded-full bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[var(--color-accent-soft)]"
          >
            Next →
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="rounded-full bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[var(--color-accent-soft)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Submitting…' : 'Generate Paper ✨'}
          </button>
        )}
      </div>
    </div>
  );
}

function Stepper({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center gap-3 overflow-x-auto">
      {STEPS.map((s, idx) => {
        const isActive = s.num === currentStep;
        const isDone = s.num < currentStep;
        return (
          <div key={s.num} className="flex flex-1 items-center gap-3">
            <div
              className={`h-1 flex-1 rounded-full ${
                isActive || isDone ? 'bg-[var(--color-success)]' : 'bg-[var(--color-border)]'
              }`}
            />
            <span className={`whitespace-nowrap text-xs font-medium ${isActive ? 'text-[var(--color-ink)]' : 'text-[var(--color-ink-subtle)]'}`}>
              {s.num}. {s.label}
            </span>
            {idx === STEPS.length - 1 && <div className={`h-1 flex-1 rounded-full ${isDone ? 'bg-[var(--color-success)]' : 'bg-[var(--color-border)]'}`} />}
          </div>
        );
      })}
    </div>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 flex items-center gap-1 text-sm font-medium text-[var(--color-ink)]">
        {label}
        {required && <span className="text-[var(--color-danger)]">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-[var(--color-danger)]">{error}</p>}
    </div>
  );
}

const inputCls =
  'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm outline-none transition focus:border-[var(--color-ink)]';

function Step1({
  draft,
  setDraft,
  errors,
  updateRow,
  removeRow,
  addRow,
  totalQuestions,
  totalMarks,
}: {
  draft: ReturnType<typeof useStore.getState>['draft'];
  setDraft: (patch: Partial<ReturnType<typeof useStore.getState>['draft']>) => void;
  errors: Record<string, string>;
  updateRow: (idx: number, patch: Partial<QuestionTypeConfig>) => void;
  removeRow: (idx: number) => void;
  addRow: () => void;
  totalQuestions: number;
  totalMarks: number;
}) {
  return (
    <>
      <h2 className="text-base font-semibold">Assignment Details</h2>
      <p className="mt-1 text-xs text-[var(--color-ink-subtle)]">Basic information about your assignment.</p>

      <div className="mt-5 space-y-5">
        <Field label="Upload Material">
          <UploadDropzone file={draft.file} onChange={(f) => setDraft({ file: f })} />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Title" required error={errors.title}>
            <input
              type="text"
              placeholder="e.g. Quiz on Electricity"
              value={draft.title}
              onChange={(e) => setDraft({ title: e.target.value })}
              className={inputCls}
            />
          </Field>

          <Field label="Subject" required error={errors.subject}>
            <input
              type="text"
              placeholder="e.g. Science"
              value={draft.subject}
              onChange={(e) => setDraft({ subject: e.target.value })}
              className={inputCls}
            />
          </Field>

          <Field label="Class / Grade" required error={errors.grade}>
            <input
              type="text"
              placeholder="e.g. 5th"
              value={draft.grade}
              onChange={(e) => setDraft({ grade: e.target.value })}
              className={inputCls}
            />
          </Field>

          <Field label="School Name" required error={errors.schoolName}>
            <input
              type="text"
              value={draft.schoolName}
              onChange={(e) => setDraft({ schoolName: e.target.value })}
              className={inputCls}
            />
          </Field>

          <Field label="Due Date" required error={errors.dueDate}>
            <div className="relative">
              <input
                type="date"
                value={draft.dueDate}
                onChange={(e) => setDraft({ dueDate: e.target.value })}
                className={inputCls}
              />
              <Calendar className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-subtle)]" />
            </div>
          </Field>

          <Field label="Duration" required error={errors.duration}>
            <input
              type="text"
              placeholder="e.g. 45 minutes"
              value={draft.duration}
              onChange={(e) => setDraft({ duration: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>

        {/* Question types */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <label className="text-sm font-medium">Question Type</label>
            <div className="hidden items-center gap-3 text-xs font-medium text-[var(--color-ink-subtle)] sm:flex">
              <span className="w-24 text-center">No. of Questions</span>
              <span className="w-24 text-center">Marks</span>
            </div>
          </div>

          <div className="space-y-3">
            {draft.questionTypes.map((qt, i) => (
              <div
                key={i}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 sm:border-0 sm:bg-transparent sm:p-0"
              >
                {/* Top row: dropdown + remove */}
                <div className="flex items-center gap-2 sm:gap-3">
                  <CustomSelect
                    value={qt.type}
                    options={QUESTION_TYPE_OPTIONS}
                    onChange={(v) => updateRow(i, { type: v })}
                    className="min-w-0 flex-1"
                  />

                  <button
                    type="button"
                    onClick={() => removeRow(i)}
                    disabled={draft.questionTypes.length <= 1}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--color-ink-muted)] transition hover:bg-[var(--color-bg)] hover:text-[var(--color-danger)] disabled:cursor-not-allowed disabled:opacity-30"
                    aria-label="Remove row"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  {/* Steppers — desktop layout (inline) */}
                  <div className="hidden items-center gap-3 sm:flex">
                    <NumberStepper
                      value={qt.count}
                      onChange={(v) => updateRow(i, { count: v })}
                      ariaLabel="number of questions"
                    />
                    <NumberStepper
                      value={qt.marks}
                      onChange={(v) => updateRow(i, { marks: v })}
                      ariaLabel="marks"
                    />
                  </div>
                </div>

                {/* Steppers — mobile layout (stacked card row with labels) */}
                <div className="mt-3 grid grid-cols-2 gap-3 sm:hidden">
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[11px] font-medium text-[var(--color-ink-muted)]">No. of Questions</span>
                    <NumberStepper
                      value={qt.count}
                      onChange={(v) => updateRow(i, { count: v })}
                      ariaLabel="number of questions"
                    />
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[11px] font-medium text-[var(--color-ink-muted)]">Marks</span>
                    <NumberStepper
                      value={qt.marks}
                      onChange={(v) => updateRow(i, { marks: v })}
                      ariaLabel="marks"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addRow}
            className="mt-4 flex items-center gap-2 text-sm font-medium text-[var(--color-ink)] transition hover:opacity-80"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-accent)] text-white">
              <Plus className="h-4 w-4" />
            </span>
            Add Question Type
          </button>

          <div className="mt-4 flex justify-end gap-6 text-sm">
            <span className="font-medium">
              Total Questions : <span className="tabular-nums">{totalQuestions}</span>
            </span>
            <span className="font-medium">
              Total Marks : <span className="tabular-nums">{totalMarks}</span>
            </span>
          </div>
        </div>

        <Field label="Additional Information (For better output)">
          <VoiceTextarea
            value={draft.additionalInstructions}
            onChange={(v) => setDraft({ additionalInstructions: v })}
            placeholder="e.g. Generate a question paper for 3 hour exam duration…"
            rows={3}
          />
        </Field>
      </div>
    </>
  );
}

function Step2({
  draft,
  totalQuestions,
  totalMarks,
}: {
  draft: ReturnType<typeof useStore.getState>['draft'];
  totalQuestions: number;
  totalMarks: number;
}) {
  return (
    <>
      <h2 className="text-base font-semibold">Review &amp; Generate</h2>
      <p className="mt-1 text-xs text-[var(--color-ink-subtle)]">
        Confirm the details below. Generation typically takes 10–30 seconds.
      </p>

      <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ReviewRow label="Title" value={draft.title} />
        <ReviewRow label="Subject" value={draft.subject} />
        <ReviewRow label="Grade" value={draft.grade} />
        <ReviewRow label="School" value={draft.schoolName} />
        <ReviewRow label="Due Date" value={draft.dueDate} />
        <ReviewRow label="Duration" value={draft.duration} />
        <ReviewRow label="Total Questions" value={String(totalQuestions)} />
        <ReviewRow label="Total Marks" value={String(totalMarks)} />
        {draft.file && <ReviewRow label="Reference File" value={draft.file.name} />}
      </dl>

      <div className="mt-5">
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-ink-subtle)]">Sections</p>
        <ul className="mt-2 space-y-2">
          {draft.questionTypes.map((qt, i) => (
            <li
              key={i}
              className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            >
              <span className="font-medium">Section {String.fromCharCode(65 + i)}: {qt.type}</span>
              <span className="text-[var(--color-ink-muted)]">
                {qt.count} × {qt.marks} marks
              </span>
            </li>
          ))}
        </ul>
      </div>

      {draft.additionalInstructions && (
        <div className="mt-5">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-ink-subtle)]">
            Additional Instructions
          </p>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">{draft.additionalInstructions}</p>
        </div>
      )}
    </>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2">
      <dt className="text-xs uppercase tracking-wide text-[var(--color-ink-subtle)]">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium">{value || '—'}</dd>
    </div>
  );
}
