import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, Sparkles } from 'lucide-react';

interface Props {
  title: string;
  description: string;
  icon?: LucideIcon;
}

export function ComingSoon({ title, description, icon: Icon = Sparkles }: Props) {
  return (
    <div className="mx-auto max-w-7xl px-6 py-6">
      <div className="flex min-h-[calc(100vh-7rem)] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-20 text-center">
        <div className="relative">
          <div className="absolute inset-0 animate-pulse rounded-full bg-[var(--color-warn-soft)]" />
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[var(--color-warn-soft)]">
            <Icon className="h-10 w-10 text-[var(--color-warn)]" />
          </div>
        </div>

        <span className="mt-6 inline-flex items-center rounded-full bg-[var(--color-warn-soft)] px-3 py-1 text-xs font-medium uppercase tracking-wide text-[var(--color-warn)]">
          Coming Soon
        </span>

        <h1 className="mt-3 text-xl font-semibold">{title}</h1>
        <p className="mt-2 max-w-md text-sm text-[var(--color-ink-muted)]">{description}</p>

        <Link
          href="/assignments"
          className="mt-6 flex items-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[var(--color-accent-soft)]"
        >
          Go to Assignments <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
