'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import {
  Plus,
  Home,
  Users,
  ClipboardList,
  Sparkles,
  Library,
  Settings,
  X,
} from 'lucide-react';
import { useStore } from '@/lib/store';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/groups', label: 'My Groups', icon: Users },
  { href: '/assignments', label: 'Assignments', icon: ClipboardList },
  { href: '/toolkit', label: "AI Teacher's Toolkit", icon: Sparkles },
  { href: '/library', label: 'My Library', icon: Library },
];

function SidebarContent({ onLinkClick }: { onLinkClick?: () => void }) {
  const pathname = usePathname();
  return (
    <>
      {/* Logo */}
      <Link href="/" onClick={onLinkClick} className="mb-5 flex items-center gap-2 px-2">
        <Image
          src="/vedaai-logo.png"
          alt="VedaAI"
          width={36}
          height={36}
          priority
          className="h-9 w-9 rounded-lg object-contain"
        />
        <span className="text-lg font-semibold tracking-tight">VedaAI</span>
      </Link>

      {/* Primary CTA */}
      <Link
        href="/assignments/new"
        onClick={onLinkClick}
        className="mb-5 flex items-center justify-center gap-2 rounded-full bg-[var(--color-accent)] px-4 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[var(--color-accent-soft)]"
      >
        <Plus className="h-4 w-4" />
        Create Assignment
      </Link>

      {/* Nav */}
      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onLinkClick}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-[var(--color-bg)] text-[var(--color-ink)]'
                  : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-bg)] hover:text-[var(--color-ink)]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        <Link
          href="/settings"
          onClick={onLinkClick}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--color-ink-muted)] transition hover:bg-[var(--color-bg)] hover:text-[var(--color-ink)]"
        >
          <Settings className="h-4 w-4" />
          Settings
        </Link>

        <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-warn-soft)] text-base">
            🏫
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Delhi Public School</p>
            <p className="truncate text-xs text-[var(--color-ink-subtle)]">Bokaro Steel City</p>
          </div>
        </div>
      </div>
    </>
  );
}

export function Sidebar() {
  const mobileNavOpen = useStore((s) => s.mobileNavOpen);
  const setMobileNavOpen = useStore((s) => s.setMobileNavOpen);

  // Lock body scroll when the mobile drawer is open
  useEffect(() => {
    if (mobileNavOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [mobileNavOpen]);

  // Close on Escape
  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileNavOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileNavOpen, setMobileNavOpen]);

  return (
    <>
      {/* Desktop sidebar — always rendered, hidden on mobile */}
      <aside className="hidden flex-col gap-1 border-r border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-5 md:flex md:w-64 lg:w-72">
        <SidebarContent />
      </aside>

      {/* Mobile drawer — backdrop + slide-in */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity md:hidden ${
          mobileNavOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={() => setMobileNavOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={`fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col gap-1 border-l border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-5 shadow-xl transition-transform duration-200 md:hidden ${
          mobileNavOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-hidden={!mobileNavOpen}
      >
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-ink-muted)] transition hover:bg-[var(--color-bg)] hover:text-[var(--color-ink)]"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
        <SidebarContent onLinkClick={() => setMobileNavOpen(false)} />
      </aside>
    </>
  );
}
