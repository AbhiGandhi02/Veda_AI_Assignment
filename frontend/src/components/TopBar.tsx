'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Bell, ChevronLeft, LayoutGrid, ChevronDown, Menu } from 'lucide-react';
import { useStore } from '@/lib/store';

function deriveCrumb(pathname: string | null): { label: string; backHref: string | null } {
  if (!pathname || pathname === '/') return { label: 'Home', backHref: null };
  if (pathname.startsWith('/assignments/new')) return { label: 'Create Assignment', backHref: '/assignments' };
  if (/^\/assignments\/[^/]+\/output/.test(pathname)) return { label: 'Question Paper', backHref: '/assignments' };
  if (/^\/assignments\/[^/]+$/.test(pathname)) return { label: 'Assignment', backHref: '/assignments' };
  if (pathname.startsWith('/assignments')) return { label: 'Assignment', backHref: null };
  if (pathname.startsWith('/groups')) return { label: 'My Groups', backHref: null };
  if (pathname.startsWith('/toolkit')) return { label: "AI Teacher's Toolkit", backHref: null };
  if (pathname.startsWith('/library')) return { label: 'My Library', backHref: null };
  if (pathname.startsWith('/settings')) return { label: 'Settings', backHref: null };
  return { label: 'Home', backHref: null };
}

export function TopBar() {
  const pathname = usePathname();
  const { label, backHref } = deriveCrumb(pathname);
  const setMobileNavOpen = useStore((s) => s.setMobileNavOpen);

  return (
    <header className="flex h-16 shrink-0 items-center bg-[var(--color-bg)] px-4 pt-3 md:px-6">
      {/* MOBILE — logo + bell + avatar + hamburger inside one pill */}
      <div className="flex w-full items-center justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] py-1.5 pl-3 pr-2 shadow-sm md:hidden">
        <Link href="/" className="flex items-center gap-1.5">
          <Image
            src="/vedaai-logo.png"
            alt="VedaAI"
            width={26}
            height={26}
            priority
            className="h-7 w-7 rounded-md object-contain"
          />
          <span className="text-sm font-semibold tracking-tight">VedaAI</span>
        </Link>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-ink-muted)] transition hover:bg-[var(--color-bg)] hover:text-[var(--color-ink)]"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--color-primary)]" />
          </button>

          <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[var(--color-info-soft)] text-xs font-semibold text-[var(--color-info)]">
            A
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-ink-muted)] transition hover:bg-[var(--color-bg)] hover:text-[var(--color-ink)]"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* DESKTOP — breadcrumb pill with bell + avatar */}
      <div className="hidden w-full items-center justify-between rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] py-1.5 pl-1.5 pr-2 shadow-sm md:flex">
        <div className="flex items-center gap-2 pr-4">
          {backHref ? (
            <Link
              href={backHref}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-bg)] text-[var(--color-ink-muted)] transition hover:bg-[var(--color-border)] hover:text-[var(--color-ink)]"
              aria-label="Back"
            >
              <ChevronLeft className="h-4 w-4" />
            </Link>
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-bg)] text-[var(--color-ink-muted)]">
              <ChevronLeft className="h-4 w-4 opacity-40" />
            </div>
          )}
          <LayoutGrid className="h-4 w-4 text-[var(--color-ink-muted)]" />
          <span className="text-sm font-medium text-[var(--color-ink)]">{label}</span>
        </div>

        <div className="flex items-center gap-2 pl-4">
          <button
            type="button"
            className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-bg)] text-[var(--color-ink-muted)] transition hover:bg-[var(--color-border)] hover:text-[var(--color-ink)]"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--color-primary)]" />
          </button>

          <button
            type="button"
            className="flex items-center gap-2 rounded-full bg-[var(--color-bg)] py-1 pl-1 pr-3 transition hover:bg-[var(--color-border)]"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-info-soft)] text-xs font-semibold text-[var(--color-info)]">
              A
            </div>
            <span className="text-sm font-medium">Abhi Gandhi</span>
            <ChevronDown className="h-4 w-4 text-[var(--color-ink-muted)]" />
          </button>
        </div>
      </div>
    </header>
  );
}
