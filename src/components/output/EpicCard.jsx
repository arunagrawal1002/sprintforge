import { PriorityBadge, Tag } from '../ui/Badge';

// Epic card — name, priority (single source of truth for the whole
// feature), PRD, roll-up totals. PROJECT.md §5.
// priority / priority_score / priority_reason / total_story_points /
// sprint_count are Priority Scorer + Sprint Allocator output — logic
// layer lands in the next build stage, so these render as placeholders
// until then.
export function EpicCard({ epic, category, priorityModel }) {
  return (
    <div className="bg-sf-surface border-[1.5px] border-bd-strong rounded-2xl p-7 shadow-md mb-5">
      <div className="flex items-start justify-between gap-4">
        <h1 className="font-display font-bold text-[30px] tracking-[-0.02em]">{epic.name}</h1>
        <div className="flex items-center gap-2 shrink-0">
          <PriorityBadge priority={epic.priority} />
          <Tag>{category}</Tag>
        </div>
      </div>

      <div className="flex items-center gap-3 mt-2">
        <span className="font-mono text-[11px] text-tx-tertiary">Model: {priorityModel}</span>
        <span className="font-mono text-[11px] text-tx-tertiary">
          {epic.totalStoryPoints != null ? `${epic.totalStoryPoints} SP total` : 'SP total —'}
        </span>
        <span className="font-mono text-[11px] text-tx-tertiary">
          {epic.sprintCount != null ? `${epic.sprintCount} sprints` : 'sprints —'}
        </span>
      </div>

      {epic.priorityReason && (
        <p className="font-body text-xs text-tx-secondary mt-2">{epic.priorityReason}</p>
      )}

      <div className="mt-5 pt-5 border-t border-bd flex flex-col gap-3">
        <div>
          <p className="font-body text-xs font-medium text-tx-secondary">Problem</p>
          <p className="font-body text-sm text-tx-primary mt-0.5">{epic.prd.problem_statement}</p>
        </div>
        <div>
          <p className="font-body text-xs font-medium text-tx-secondary">Goal</p>
          <p className="font-body text-sm text-tx-primary mt-0.5">{epic.prd.goal}</p>
        </div>
        <div>
          <p className="font-body text-xs font-medium text-tx-secondary">Success metric</p>
          <p className="font-body text-sm text-tx-primary mt-0.5">{epic.prd.success_metric}</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="font-body text-xs font-medium text-tx-secondary">In scope</p>
            <ul className="mt-0.5">
              {epic.prd.in_scope.map((item, i) => (
                <li key={i} className="font-body text-xs text-tx-secondary">{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-body text-xs font-medium text-tx-secondary">Out of scope</p>
            <ul className="mt-0.5">
              {epic.prd.out_of_scope.map((item, i) => (
                <li key={i} className="font-body text-xs text-tx-secondary">{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
