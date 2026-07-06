// Effort Estimator — first component in the logic layer. Rule-based only.
// Full spec: docs/SKILL_effort.md.
//
// Runs on the flat, epic-wide sub-task list (not per-story) so the
// Dependency Detector after it can reason about prerequisites across
// story boundaries.
import { STORY_POINTS_BY_TYPE, DEFAULT_STORY_POINTS } from './constants';

// tasks: [{ id, title, type, ... }] -> same tasks with story_points + estimated added.
export function estimateEffort(tasks) {
  return tasks.map((task) => {
    const points = STORY_POINTS_BY_TYPE[task.type];
    if (points != null) {
      return { ...task, story_points: points, estimated: 'exact' };
    }
    // Unrecognised/missing type - docs/SKILL_effort.md default.
    return { ...task, story_points: DEFAULT_STORY_POINTS, estimated: 'approximate' };
  });
}

export function sumStoryPoints(tasks) {
  return tasks.reduce((sum, t) => sum + (t.story_points || 0), 0);
}
