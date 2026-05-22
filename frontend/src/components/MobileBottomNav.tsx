'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, ClipboardList, Library, Sparkles, Plus } from 'lucide-react';

const TABS = [
  { href: '/', label: 'Home', icon: LayoutGrid },
  { href: '/assignments', label: 'Assignments', icon: ClipboardList },
  { href: '/library', label: 'Library', icon: Library },
  { href: '/toolkit', label: 'AI Toolkit', icon: Sparkles },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <>
      {/* Floating + button — mobile only, hovering just above the tab bar */}
      <Link
        href="/assignments/new"
        className="fixed bottom-24 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-lg transition active:scale-95 md:hidden"
        aria-label="Create assignment"
      >
        <Plus className="h-5 w-5" />
      </Link>

      <nav className="fixed inset-x-4 bottom-4 z-30 flex h-14 items-stretch overflow-hidden rounded-full border border-black/40 bg-[var(--color-accent)] text-white/70 shadow-xl md:hidden">
        {TABS.map((tab) => {
          const isActive =
            tab.href === '/' ? pathname === '/' : pathname?.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 transition ${
                isActive ? 'text-white' : 'hover:text-white'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.25]' : ''}`} />
              <span className={`text-[10px] ${isActive ? 'font-semibold' : 'font-medium'}`}>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
