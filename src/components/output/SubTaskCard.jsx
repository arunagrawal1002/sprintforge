import { Tag } from '../ui/Badge';

// Sub-task row. PROJECT.md §5.
// story_points, sprint, and depends_on are assigned by the logic layer
// (Effort Estimator / Dependency Detector / Sprint Allocator).
export function SubTaskCard({ subtask }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 px-3 bg-sf-bg border border-bd rounded-md">
      <div className="flex items-center gap-2 min-w-0">
        <Tag>{subtask.type}</Tag>
        <p className="font-body text-[13px] text-tx-primary truncate">{subtask.title}</p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <span className="font-mono text-[10px] text-tx-tertiary">
          {subtask.storyPoints != null ? `${subtask.storyPoints} SP` : '— SP'}
        </span>
        <span className="font-mono text-[10px] text-tx-tertiary">
          {subtask.sprint != null ? `Sprint ${subtask.sprint}` : 'Sprint —'}
        </span>
        <span className="font-mono text-[10px] text-tx-tertiary">
          {subtask.dependsOn ? `depends on ${subtask.dependsOn}` : 'no dependency'}
        </span>
        <span className="font-mono text-[10px] text-tx-tertiary uppercase">To Do</span>
      </div>
    </div>
  );
}
