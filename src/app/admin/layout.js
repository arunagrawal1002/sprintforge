'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Shared admin layout — nav between Sprint Runs and System Monitor.
// PROJECT.md §7: localhost only, blocked in production via
// src/middleware.js (already enforced before any admin page renders).
const TABS = [
  { href: '/admin/runs', label: 'Sprint Runs' },
  { href: '/admin/monitor', label: 'System Monitor' },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();

  return (
    <div>
      <nav className="sticky top-0 z-[100] flex items-center justify-between h-[54px] px-10 bg-sf-surface border-b border-bd">
        <div className="flex items-center gap-6">
          <span className="font-display font-extrabold text-lg tracking-[-0.04em]">SprintForge Admin</span>
          <div className="flex items-center gap-1">
            {TABS.map((tab) => (
              <Link
                key={tab.href}
                href={tab.href}
                className={`font-body text-[13px] px-3 py-1.5 rounded-md ${
                  pathname === tab.href ? 'bg-tx-primary text-white font-semibold' : 'text-tx-secondary'
                }`}
              >
                {tab.label}
              </Link>
            ))}
          </div>
        </div>
        <Link href="/" className="font-body text-[13px] text-tx-secondary">
          Home
        </Link>
      </nav>
      <main className="max-w-[960px] mx-auto px-8 py-10">{children}</main>
    </div>
  );
}
