import { MOSCOW_SCORE } from '../constants';

const TIER_BY_CLASSIFICATION = {
  'Must Have': 'P1',
  'Should Have': 'P2',
  'Could Have': 'P3',
};

// MoSCoW model. docs/SKILL_priority.md, Model 2.
// Classifies at story level (Claude already assigned moscow_classification
// in Call 2 — no additional keyword detection here). Epic priority is
// derived as the majority classification across in-scope stories.
export function scoreMoscow({ stories }) {
  const storyPriorities = new Map();

  for (const story of stories) {
    const tier = TIER_BY_CLASSIFICATION[story.moscow_classification] || null; // null = Won't Have / excluded
    storyPriorities.set(story.id, tier);
  }

  const tierCounts = { P1: 0, P2: 0, P3: 0 };
  for (const tier of storyPriorities.values()) {
    if (tier) tierCounts[tier] += 1;
  }

  const totalClassified = tierCounts.P1 + tierCounts.P2 + tierCounts.P3;

  let epicPriority;
  let reason;
  if (totalClassified === 0) {
    // Rare edge case: every story is Won't Have.
    epicPriority = 'P3';
    reason = 'All stories classified Won’t Have — epic defaulted to P3 (rare edge case).';
  } else {
    // Majority wins; ties broken toward the more critical tier.
    epicPriority = ['P1', 'P2', 'P3'].reduce((best, tier) =>
      tierCounts[tier] > tierCounts[best] ? tier : best
    , 'P3');
    reason = `${tierCounts[epicPriority]} of ${totalClassified} classified stories are ${
      epicPriority === 'P1' ? 'Must Have' : epicPriority === 'P2' ? 'Should Have' : 'Could Have'
    } — epic prioritised as ${epicPriority}.`;
  }

  return {
    priority: epicPriority,
    priority_score: MOSCOW_SCORE[epicPriority],
    priority_model: 'MoSCoW',
    priority_reason: reason,
    storyPriorities, // Map<storyId, 'P1'|'P2'|'P3'|null> — used internally for Sprint Allocator chain sorting, not displayed per-story in the UI.
  };
}
