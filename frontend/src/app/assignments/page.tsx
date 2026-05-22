'use client';

import Link from 'next/link';
import { useEffect, useState, useMemo } from 'react';
import { Plus, Search, FileX2, SlidersHorizontal, ChevronLeft } from 'lucide-react';
import { api } from '@/lib/api';
import { useStore } from '@/lib/store';
import { AssignmentCard } from '@/components/AssignmentCard';

export default function AssignmentsPage() {
  const assignments = useStore((s) => s.assignments);
  const setAssignments = useStore((s) => s.setAssignments);
  const removeAssignment = useStore((s) => s.removeAssignment);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let alive = true;
    api
      .listAssignments()
      .then((data) => {
        if (!alive) return;
        setAssignments(data);
        setError(null);
      })
      .catch((e: Error) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [setAssignments]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return assignments;
    return assignments.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.subject.toLowerCase().includes(q) ||
        a.grade.toLowerCase().includes(q),
    );
  }, [assignments, query]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this assignment?')) return;
    try {
      await api.deleteAssignment(id);
      removeAssignment(id);
    } catch (e) {
      alert(`Delete failed: ${(e as Error).message}`);
    }
  };

  const showHeader = loading || !!error || assignments.length > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-6 pt-3 md:px-6">
      {showHeader && (
        <>
          {/* Mobile sub-header — back arrow + centered title */}
          <div className="flex items-center justify-center md:hidden">
            <Link
              href="/"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-ink-muted)] shadow-sm transition hover:text-[var(--color-ink)]"
              aria-label="Back"
            >
              <ChevronLeft className="h-4 w-4" />
            </Link>
            <h1 className="flex-1 text-center text-base font-semibold">Assignments</h1>
            <span className="h-9 w-9" aria-hidden />
          </div>

          {/* Desktop header — green dot + description */}
          <div className="hidden flex-wrap items-end justify-between gap-4 md:flex">
            <div>
              <h1 className="flex items-center gap-2 text-xl font-semibold">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--color-success)]" />
                Assignments
              </h1>
              <p className="mt-0.5 text-sm text-[var(--color-ink-muted)]">
                Manage and create assignments for your classes.
              </p>
            </div>
          </div>

          {/* Toolbar — Filter By + Search inside one rounded white container */}
          <div className="mt-3 flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pl-4 pr-2">
            <button
              type="button"
              className="flex shrink-0 items-center gap-2 rounded-full px-2 py-1 text-sm font-medium text-[var(--color-ink-muted)] transition hover:text-[var(--color-ink)]"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filter By
            </button>
            <div className="ml-2 h-6 w-px bg-[var(--color-border)]" aria-hidden />
            <div className="relative ml-auto w-full max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-subtle)]" />
              <input
                type="text"
                placeholder="Search Assignment"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] py-1.5 pl-9 pr-3 text-sm outline-none transition focus:border-[var(--color-ink)] focus:bg-[var(--color-surface)]"
              />
            </div>
          </div>
        </>
      )}

      {/* Body */}
      <div className={showHeader ? 'mt-4' : ''}>
        {loading && <SkeletonGrid />}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[var(--color-danger)]">
            {error}
          </div>
        )}
        {!loading && !error && filtered.length === 0 && (
          <EmptyState hasAny={assignments.length > 0} query={query} />
        )}
        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            {filtered.map((a) => (
              <AssignmentCard key={a._id} assignment={a} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      {/* Bottom CTA — desktop only; mobile uses the floating + on the bottom nav */}
      {!loading && assignments.length > 0 && (
        <div className="sticky bottom-6 mt-10 hidden justify-center md:flex">
          <Link
            href="/assignments/new"
            className="flex items-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-3 text-sm font-medium text-white shadow-lg transition hover:bg-[var(--color-accent-soft)]"
          >
            <Plus className="h-4 w-4" />
            Create Assignment
          </Link>
        </div>
      )}
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="h-36 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]"
        />
      ))}
    </div>
  );
}

function EmptyState({ hasAny, query }: { hasAny: boolean; query: string }) {
  if (hasAny && query) {
    return (
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center">
        <p className="text-sm text-[var(--color-ink-muted)]">No assignments match &ldquo;{query}&rdquo;.</p>
      </div>
    );
  }
  return (
    <div className="flex min-h-[calc(100vh-7rem)] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-20 text-center">
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[var(--color-bg)]">
        <FileX2 className="h-10 w-10 text-[var(--color-ink-subtle)]" />
      </div>
      <h2 className="mt-6 text-base font-semibold">No assignments yet</h2>
      <p className="mt-2 max-w-md text-sm text-[var(--color-ink-muted)]">
        Create your first assignment to start collecting and grading student submissions. You can set up rubrics, define
        marking criteria, and let AI assist with grading.
      </p>
      <Link
        href="/assignments/new"
        className="mt-6 flex items-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[var(--color-accent-soft)]"
      >
        <Plus className="h-4 w-4" />
        Create Your First Assignment
      </Link>
    </div>
  );
}
