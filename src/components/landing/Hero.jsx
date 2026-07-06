import Link from 'next/link';
import { Button } from '../ui/Button';

// Landing hero. DESIGN.md §14.
// "sprint plans." is set in --tx-tertiary — the fading/crossed-out phrase
// being replaced by "Start shipping." Do not add strikethrough decoration;
// the colour fade alone carries the effect.
export function Hero() {
  return (
    <section className="max-w-[760px] mx-auto px-8 pt-24 pb-16">
      <p className="font-mono text-[11px] tracking-[0.1em] text-tx-tertiary uppercase">
        AI-powered sprint planning
      </p>

      <h1 className="font-display font-extrabold text-[60px] leading-none tracking-[-0.04em] mt-3">
        <span className="block text-tx-primary">Stop writing</span>
        <span className="block text-tx-tertiary">sprint plans.</span>
        <span className="block text-tx-primary">Start shipping.</span>
      </h1>

      <p className="font-body text-[15px] leading-[1.7] text-tx-secondary max-w-[420px] mt-6">
        A plain-language feature idea goes in. A structured, sprint-ready,
        Jira-aligned plan comes out — after SprintForge pressure-tests it
        as a thought partner, not a form processor.
      </p>

      <Link href="/plan" className="inline-block mt-8">
        <Button variant="primary" className="!text-[15px] !px-[30px] !py-[13px]">
          Start Planning →
        </Button>
      </Link>
    </section>
  );
}
