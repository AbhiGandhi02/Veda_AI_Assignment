'use client';

import { Minus, Plus } from 'lucide-react';

interface Props {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  ariaLabel?: string;
}

export function NumberStepper({ value, onChange, min = 1, max = 999, ariaLabel }: Props) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  return (
    <div className="flex h-11 w-24 items-center justify-between gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5">
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1))}
        disabled={value <= min}
        className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--color-ink-muted)] transition hover:bg-[var(--color-bg)] hover:text-[var(--color-ink)] disabled:cursor-not-allowed disabled:opacity-30"
        aria-label={`Decrease ${ariaLabel || ''}`}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>

      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(clamp(parseInt(e.target.value || '0', 10)))}
        className="w-full appearance-none bg-transparent text-center text-sm font-semibold tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        aria-label={ariaLabel}
      />

      <button
        type="button"
        onClick={() => onChange(clamp(value + 1))}
        disabled={value >= max}
        className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--color-ink-muted)] transition hover:bg-[var(--color-bg)] hover:text-[var(--color-ink)] disabled:cursor-not-allowed disabled:opacity-30"
        aria-label={`Increase ${ariaLabel || ''}`}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
