'use client';

import Link from 'next/link';
import { Button } from './Button';

// Sticky nav — wordmark + ghost Home + primary Start Planning CTA.
// DESIGN.md §12.
export function Nav() {
  return (
    <nav className="sticky top-0 z-[100] flex items-center justify-between h-[54px] px-10 bg-sf-surface border-b border-bd">
      <Link href="/" className="font-display font-extrabold text-lg tracking-[-0.04em] text-tx-primary no-underline">
        SprintForge
      </Link>
      <div className="flex items-center gap-2">
        <Link href="/">
          <Button variant="ghost">Home</Button>
        </Link>
        <Link href="/plan">
          <Button variant="primary" className="!px-4 !py-2 text-sm">Start Planning →</Button>
        </Link>
      </div>
    </nav>
  );
}
