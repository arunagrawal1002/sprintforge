// Orchestrates the full logic layer in sequence, per PROJECT.md §3:
//   Effort Estimator -> Dependency Detector -> Priority Scorer -> Sprint Allocator
//
// Input: the raw Claude Call 2 output ({ category, epic: { name, prd, stories } })
// plus run config. Output: the same shape with every logic-layer field
// merged in, ready for the output components (EpicCard/StoryCard/
// SubTaskCard/SprintGroup) which already render around these fields.
//
// No AI calls here - pure rule-based composition of the four modules.
import { estimateEffort, sumStoryPoints } from './effortEstimator';
import { detectDependencies } from './dependencyDetector';
import { scorePriority } from './priorityScorer';
import { allocateSprints } from './sprintAllocator';

export function runLogicLayer({ category, epic, priorityModel, sprintCapacity, sprintDurationWeeks, clarifiedIntent }) {
  // Flatten sub-tasks epic-wide (with a storyId back-reference) so the
  // Dependency Detector can reason across story boundaries.
  const flat = [];
  epic.stories.forEach((story) => {
    const excluded = story.moscow_classification === "Won't Have";
    story.subtasks.forEach((subtask) => {
      flat.push({ ...subtask, storyId: story.id, excluded });
    });
  });

  const inScope = flat.filter((t) => !t.excluded);
  const excludedTasks = flat.filter((t) => t.excluded);

  // 1. Effort Estimator — run on everything so excluded tasks still show
  // an SP value in "Not in scope"; the Epic's total_story_points only
  // counts in-scope work (Won't Have isn't part of the committed plan).
  const estimatedInScope = estimateEffort(inScope);
  const estimatedExcluded = estimateEffort(excludedTasks);
  const totalStoryPoints = sumStoryPoints(estimatedInScope);

  // 2. Dependency Detector — in-scope tasks only.
  const withDeps = detectDependencies(estimatedInScope);

  // 3. Priority Scorer.
  const combinedText = `${clarifiedIntent || ''}\n${epic.stories.map((s) => s.title).join(' ')}`;
  const priorityResult = scorePriority({ priorityModel, stories: epic.stories, combinedText, totalStoryPoints });

  const withPriority = withDeps.map((t) => ({
    ...t,
    priority:
      priorityModel === 'MoSCoW'
        ? priorityResult.storyPriorities.get(t.storyId) || 'P3'
        : priorityResult.priority,
  }));

  // 4. Sprint Allocator.
  const { sprint_count, sprints, warnings } = allocateSprints(withPriority, {
    sprintCapacity,
    sprintDurationWeeks,
  });

  const enrichedById = new Map();
  sprints.forEach((sprint) => {
    sprint.tasks.forEach((t) => enrichedById.set(t.id, { ...t, sprintDates: sprint.sprintDatesDisplay }));
  });
  estimatedExcluded.forEach((t) => enrichedById.set(t.id, t));
  const titleById = new Map(flat.map((t) => [t.id, t.title]));

  const mergedStories = epic.stories.map((story) => {
    const mergedSubtasks = story.subtasks.map((subtask) => {
      const enriched = enrichedById.get(subtask.id) || subtask;
      return {
        ...subtask,
        storyPoints: enriched.story_points,
        estimated: enriched.estimated,
        dependsOn: enriched.depends_on ? titleById.get(enriched.depends_on) : null,
        sprint: enriched.sprint ?? null,
        sprintDates: enriched.sprintDates ?? null,
        dependencyNote: enriched.dependency_note ?? null,
      };
    });

    const storyPoints = mergedSubtasks.reduce((sum, s) => sum + (s.storyPoints || 0), 0);
    // A story isn't "done" until its last sub-task is - display the
    // sprint/dates of whichever sub-task lands latest.
    const lastSubtask = mergedSubtasks.reduce(
      (max, s) => (s.sprint != null && (!max || s.sprint > max.sprint) ? s : max),
      null
    );

    return {
      ...story,
      subtasks: mergedSubtasks,
      storyPoints,
      sprint: lastSubtask ? lastSubtask.sprint : null,
      sprintDates: lastSubtask ? lastSubtask.sprintDates : null,
    };
  });

  const enrichedEpic = {
    ...epic,
    stories: mergedStories,
    priority: priorityResult.priority,
    priorityModel: priorityResult.priority_model,
    priorityScore: priorityResult.priority_score,
    priorityReason: priorityResult.priority_reason,
    totalStoryPoints,
    sprintCount: sprint_count,
  };

  return { category, epic: enrichedEpic, sprintWarnings: warnings, sprintPlan: sprints };
}
