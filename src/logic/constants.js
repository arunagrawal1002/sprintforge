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

// docs/SKILL_effort.md — Task Type -> Story Points Mapping.
export const STORY_POINTS_BY_TYPE = {
  UI: 3,
  API: 5,
  DB: 8,
  Auth: 13,
  Integration: 8,
};
export const DEFAULT_STORY_POINTS = 5; // unrecognised type falls back here, flagged "approximate"

// docs/SKILL_dependency.md — title-level keyword matching per rule.
export const DEPENDENCY_KEYWORDS = {
  authConsumer: ['callback', 'protected', 'authenticated', 'oauth', 'sso'],
  integrationConsumer: ['consume', 'connect', 'send to', 'fetch from'],
};

// docs/SKILL_priority.md — RICE thresholds.
export const RICE_THRESHOLDS = { P1: 40, P2: 15 };

// docs/SKILL_priority.md — MoSCoW story-level tier -> priority score (admin-only, never displayed to user, never aggregated cross-model).
export const MOSCOW_SCORE = { P1: 100, P2: 66, P3: 33 };

// docs/SKILL_priority.md — Weighted Score dimension weights and thresholds.
export const WEIGHTED_WEIGHTS = { userImpact: 0.3, businessValue: 0.3, deliveryRisk: 0.25, effortToValue: 0.15 };
export const WEIGHTED_THRESHOLDS = { P1: 7.0, P2: 4.0 };

// docs/SKILL_priority.md — keyword tiers, Weighted Score model. Reused for
// RICE's Reach/Impact signal extraction too, since SKILL_priority.md
// doesn't define a separate keyword list for RICE ("derived ... using
// keyword detection" without naming the list) — reusing the User Impact
// tiers is the closest documented signal and is applied consistently.
export const USER_IMPACT_KEYWORDS = {
  high: ['login', 'checkout', 'onboarding', 'core', 'primary flow', 'blocking', 'crash'],
  medium: ['dashboard', 'notification', 'profile', 'settings'],
  low: ['internal', 'backend only', 'admin', 'developer tooling'],
};
export const BUSINESS_VALUE_KEYWORDS = {
  high: ['revenue', 'payment', 'subscription', 'compliance', 'regulatory', 'churn', 'conversion'],
  medium: ['retention', 'engagement', 'referral', 'growth', 'acquisition'],
  low: ['minor', 'cosmetic', 'nice to have', 'low demand'],
};
export const DELIVERY_RISK_KEYWORDS = {
  high: ['blocks', 'required for', 'foundation', 'all other features depend', 'critical path'],
  medium: ['related to', 'enables', 'improves', 'needed before'],
  low: ['standalone', 'independent', 'isolated', 'no dependencies'],
};

// docs/SKILL_sprint.md — capacity check thresholds (multiples of sprint_capacity).
export const SPRINT_OVERFLOW_MULTIPLE = 2;
