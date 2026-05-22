import type { Difficulty } from '@/lib/types';

const STYLES: Record<Difficulty, { label: string; cls: string }> = {
  easy: { label: 'Easy', cls: 'bg-[var(--color-success-soft)] text-[var(--color-success)]' },
  medium: { label: 'Moderate', cls: 'bg-[var(--color-warn-soft)] text-[var(--color-warn)]' },
  hard: { label: 'Challenging', cls: 'bg-red-100 text-[var(--color-danger)]' },
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const s = STYLES[difficulty] || STYLES.medium;
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${s.cls}`}>
      {s.label}
    </span>
  );
}
