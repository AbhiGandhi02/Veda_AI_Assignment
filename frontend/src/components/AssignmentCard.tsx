'use client';

import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { MoreVertical, Eye, Trash2 } from 'lucide-react';
import type { Assignment } from '@/lib/types';

interface Props {
  assignment: Assignment;
  onDelete: (id: string) => void;
}

const fmtDate = (raw: string) => {
  if (!raw) return '—';
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) return raw;
    return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
  } catch {
    return raw;
  }
};

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  pending: { label: 'Queued', cls: 'bg-[var(--color-warn-soft)] text-[var(--color-warn)]' },
  processing: { label: 'Generating', cls: 'bg-[var(--color-info-soft)] text-[var(--color-info)]' },
  completed: { label: 'Ready', cls: 'bg-[var(--color-success-soft)] text-[var(--color-success)]' },
  failed: { label: 'Failed', cls: 'bg-red-100 text-[var(--color-danger)]' },
};

export function AssignmentCard({ assignment, onDelete }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  const badge = STATUS_BADGE[assignment.status];
  const href = `/assignments/${assignment._id}/output`;

  return (
    <div className="group relative flex flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition hover:border-[var(--color-ink-subtle)] hover:shadow-sm sm:p-5">
      {/* Whole-card overlay link — sits behind interactive controls */}
      <Link
        href={href}
        aria-label={`Open ${assignment.title || 'assignment'}`}
        className="absolute inset-0 z-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ink)]"
      />

      {/* Content — non-interactive so clicks fall through to the overlay link */}
      <div className="pointer-events-none relative flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold leading-snug underline underline-offset-4 decoration-[var(--color-ink)] group-hover:decoration-2 sm:text-lg">
            {assignment.title || 'Untitled'}
          </h3>
          {/* Spacer matching kebab size so the title doesn't slide under it */}
          <span className="h-7 w-7 shrink-0" aria-hidden />
        </div>

        {badge && (
          <span className={`mt-2 inline-flex w-fit items-center rounded-full px-2 py-0.5 text-xs font-medium ${badge.cls}`}>
            {badge.label}
          </span>
        )}

        <div className="mt-auto flex items-end justify-between pt-5 text-xs text-[var(--color-ink-muted)] sm:text-sm">
          <p>
            <span className="font-semibold text-[var(--color-ink)]">Assigned on</span> : {fmtDate(assignment.createdAt)}
          </p>
          <p>
            <span className="font-semibold text-[var(--color-ink)]">Due</span> : {fmtDate(assignment.dueDate)}
          </p>
        </div>
      </div>

      {/* Kebab menu — interactive layer on top of the overlay link */}
      <div className="absolute right-3 top-3 z-20 sm:right-4 sm:top-4" ref={menuRef}>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setMenuOpen((v) => !v);
          }}
          className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--color-ink-muted)] hover:bg-[var(--color-bg)]"
          aria-label="More"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
        {menuOpen && (
          <div className="absolute right-0 top-9 z-30 w-44 overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] shadow-lg">
            <Link
              href={href}
              className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-[var(--color-bg)]"
              onClick={(e) => e.stopPropagation()}
            >
              <Eye className="h-4 w-4" />
              View Assignment
            </Link>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setMenuOpen(false);
                onDelete(assignment._id);
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-[var(--color-danger)] hover:bg-[var(--color-bg)]"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
