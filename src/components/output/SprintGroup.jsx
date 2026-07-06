import { StoryCard } from './StoryCard';

// Sprint group — the signature element. DESIGN.md §11.
// Only renders once Sprint Allocator assigns story.sprint (next build
// stage) — see OutputPanel's hasSprintData check. The ghost number is
// structural (marks a new sprint starting), not decorative: never
// change its colour beyond --bd, always keep overflow hidden.
export function SprintGroup({ sprintNumber, sprintDates, capacityUsed, capacityTotal, stories }) {
  const pct = capacityTotal ? Math.min(100, Math.round((capacityUsed / capacityTotal) * 100)) : 0;

  return (
    <div className="relative bg-sf-surface border border-bd border-t-[3px] border-t-tx-primary rounded-b-lg pt-[18px] px-[18px] pb-3 mb-3 overflow-hidden">
      <span
        className="absolute -right-1 -top-6 font-display font-extrabold text-tx-tertiary/0 text-[110px] leading-none tracking-[-0.04em] select-none pointer-events-none"
        style={{ color: 'var(--bd)' }}
      >
        {sprintNumber}
      </span>

      <div className="relative">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display font-bold text-lg">Sprint {sprintNumber}</h2>
          {sprintDates && <span className="font-mono text-[10px] text-tx-tertiary">{sprintDates}</span>}
        </div>

        {capacityTotal != null && (
          <div className="mt-2 mb-3">
            <div className="h-[3px] rounded-full bg-bd">
              <div className="h-[3px] rounded-full bg-tx-primary transition-[width] duration-[400ms]" style={{ width: `${pct}%` }} />
            </div>
            <p className="font-mono text-[10px] text-tx-tertiary mt-1">{capacityUsed} / {capacityTotal} SP</p>
          </div>
        )}

        {stories.map((story) => (
          <StoryCard key={story.id} story={story} />
        ))}
      </div>
    </div>
  );
}
