'use client';

import { EpicCard } from '../output/EpicCard';
import { StoryCard } from '../output/StoryCard';
import { SprintGroup } from '../output/SprintGroup';
import { NotInScope } from '../output/NotInScope';
import { ActionBar } from '../output/ActionBar';
import { epicToMarkdown } from '../output/exportMarkdown';

// Orchestrates the full Jira-aligned output: Epic -> (Sprint groups ->)
// Story -> Sub-task, Not In Scope, and the action bar. PROJECT.md §5, §6.
//
// hasSprintData gates whether stories render inside SprintGroup wrappers.
// Now that the logic layer (src/logic/runLogicLayer.js) assigns
// story.sprint, this switches to the grouped view automatically.
export function OutputPanel({ data, priorityModel, sprintCapacity, feedback, onFeedback, onRefresh, isRefreshing }) {
  const { category, epic, sprintWarnings = [] } = data;

  const inScopeStories = epic.stories.filter((s) => s.moscow_classification !== "Won't Have");
  const notInScopeStories = epic.stories.filter((s) => s.moscow_classification === "Won't Have");

  const hasSprintData = inScopeStories.some((s) => s.sprint != null);

  let sprintGroups = [];
  if (hasSprintData) {
    const bySprint = new Map();
    inScopeStories.forEach((s) => {
      const key = s.sprint;
      if (!bySprint.has(key)) bySprint.set(key, []);
      bySprint.get(key).push(s);
    });
    sprintGroups = [...bySprint.entries()]
      .sort(([a], [b]) => a - b)
      .map(([sprintNumber, stories]) => ({
        sprintNumber,
        stories,
        capacityUsed: stories.reduce((sum, s) => sum + (s.storyPoints || 0), 0),
        sprintDates: stories[0]?.sprintDates,
      }));
  }

  const markdown = epicToMarkdown({ epic, category, priorityModel });

  return (
    <div>
      <EpicCard epic={epic} category={category} priorityModel={priorityModel} />

      {sprintWarnings.map((warning, i) => (
        <div key={i} className="border border-bd-strong rounded-md bg-sf-raised px-3 py-2 mb-3">
          <p className="font-body text-xs text-tx-secondary">{warning.message}</p>
        </div>
      ))}

      {hasSprintData
        ? sprintGroups.map((group) => (
            <SprintGroup
              key={group.sprintNumber}
              sprintNumber={group.sprintNumber}
              sprintDates={group.sprintDates}
              capacityUsed={group.capacityUsed}
              capacityTotal={sprintCapacity}
              stories={group.stories}
            />
          ))
        : inScopeStories.map((story) => <StoryCard key={story.id} story={story} />)}

      {hasSprintData && (
        <p className="font-mono text-[10px] text-tx-tertiary mt-1">
          Sprint dates projected from today. Adjust to your actual sprint calendar.
        </p>
      )}

      <NotInScope stories={notInScopeStories} />

      <ActionBar
        markdown={markdown}
        feedback={feedback}
        onFeedback={onFeedback}
        onRefresh={onRefresh}
        isRefreshing={isRefreshing}
      />
    </div>
  );
}
