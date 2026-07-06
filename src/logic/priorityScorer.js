// Priority Scorer — third component in the logic layer. Routes to the
// sub-module matching the user-selected model. All three normalise to
// the same output shape. Full spec: docs/SKILL_priority.md.
import { scoreRice } from './scorers/riceScorer';
import { scoreMoscow } from './scorers/moscowScorer';
import { scoreWeighted } from './scorers/weightedScorer';

// { priorityModel, stories, combinedText, totalStoryPoints } ->
// { priority, priority_score, priority_model, priority_reason, storyPriorities? }
export function scorePriority({ priorityModel, stories, combinedText, totalStoryPoints }) {
  switch (priorityModel) {
    case 'MoSCoW':
      return scoreMoscow({ stories });
    case 'Weighted Score':
    case 'WeightedScore':
      return scoreWeighted({ combinedText, totalStoryPoints });
    case 'RICE':
    default:
      return scoreRice({ combinedText, totalStoryPoints });
  }
}
