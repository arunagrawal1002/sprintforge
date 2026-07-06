// Rule-based thresholds and keyword lists shared across the logic layer.
// This file is pure data — no AI calls, no side effects. Extended by
// later build stages (effort, dependency, priority, sprint) as those
// components land.

// docs/SKILL_clarification.md — SP Overflow Check.
// Complexity is known before Effort Estimator runs (which needs the full
// Call 2 breakdown), so overflow risk is estimated from Claude's
// complexity_estimate using the midpoint of each rough SP range.
export const COMPLEXITY_SP_RANGE = {
  Small: { min: 0, max: 20, midpoint: 10 },
  Medium: { min: 20, max: 40, midpoint: 30 },
  Large: { min: 40, max: 80, midpoint: 60 },
  'Very Large': { min: 80, max: 160, midpoint: 120 },
};

// docs/SKILL_clarification.md — Critical Conflict Rules: urgency-priority
// mismatch fires on these signals combined with Large/Very Large complexity.
export const URGENCY_KEYWORDS = [
  'asap', 'urgent', 'urgently', 'deadline', 'due date', 'time-sensitive', 'time sensitive',
];

// docs/SKILL_clarification.md — Advisory Conflict Rules: "No success metric".
// Heuristic: absence of any measurable-outcome language anywhere in the
// feature input, clarification answers, or clarified_intent.
export const SUCCESS_METRIC_HINT_PATTERN =
  /(\d+%|\bpercent\b|\brate\b|\bmetric\b|\bmeasur\w*|\breduc\w*|\bincreas\w*|\bconversion\b|\bretention\b|\bdrop-?off\b|\bNPS\b|\bCSAT\b|\bactivation\b|\bchurn\b)/i;

// docs/SKILL_clarification.md — Conflict Resolution Exit Condition.
export const MAX_RESOLUTION_ROUNDS = 2;

// docs/SKILL_clarification.md — Question Format. Complexity buckets in the
// order Call 1 is instructed to use.
export const COMPLEXITY_LEVELS = ['Small', 'Medium', 'Large', 'Very Large'];

// docs/SKILL_generation.md / PROJECT.md §5 — feature categories used
// consistently across clarification, generation, and admin analytics.
export const FEATURE_CATEGORIES = ['Auth', 'Payments', 'Dashboard', 'Notifications', 'Other'];
