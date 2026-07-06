import { MoscowBadge } from '../ui/Badge';
import { SubTaskCard } from './SubTaskCard';

// Story card — user story, MoSCoW tag (MoSCoW model only), acceptance
// criteria, sub-tasks. PROJECT.md §5.
// story_points / sprint / sprint_dates are logic-layer output (Effort
// Estimator, Sprint Allocator) — rendered as "—" until that stage lands.
export function StoryCard({ story }) {
  return (
    <div className="bg-sf-raised border border-bd rounded-lg p-4 mb-2">
      <div className="flex items-start justify-between gap-3">
        <p className="font-body text-sm text-tx-primary flex-1">{story.title}</p>
        <div className="flex items-center gap-2 shrink-0">
          <MoscowBadge classification={story.moscow_classification} />
          <span className="font-mono text-[10px] text-tx-tertiary uppercase">To Do</span>
        </div>
      </div>

      <div className="flex items-center gap-3 mt-2">
        <span className="font-mono text-[10px] text-tx-tertiary">
          {story.storyPoints != null ? `${story.storyPoints} SP` : '— SP'}
        </span>
        <span className="font-mono text-[10px] text-tx-tertiary">
          {story.sprint != null ? `Sprint ${story.sprint}` : 'Sprint —'}
        </span>
        {story.sprintDates && (
          <span className="font-mono text-[10px] text-tx-tertiary">{story.sprintDates}</span>
        )}
      </div>

      <ul className="mt-3 flex flex-col gap-1">
        {story.acceptance_criteria.map((criterion, i) => (
          <li key={i} className="font-body text-xs text-tx-secondary pl-3 relative before:content-['-'] before:absolute before:left-0">
            {criterion}
          </li>
        ))}
      </ul>

      <div className="mt-3 flex flex-col gap-1.5">
        {story.subtasks.map((subtask) => (
          <SubTaskCard key={subtask.id} subtask={subtask} />
        ))}
      </div>
    </div>
  );
}
