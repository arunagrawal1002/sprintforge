// Conflict Severity Analyser — rule-based, deterministic. No AI calls.
// Full spec: docs/SKILL_clarification.md, Component 2.
//
// Claude Call 1 reports conflicts using a coarse 4-value type enum
// (scope | persona | urgency | dependency) and deliberately does NOT
// self-assess severity (see docs/SKILL_clarification.md: "Do not include
// severity ... Do not self-assess severity."). This module is the single
// source of truth for severity — same conflict type always gets the same
// classification, which is what makes it auditable.
import {
  COMPLEXITY_SP_RANGE,
  URGENCY_KEYWORDS,
  SUCCESS_METRIC_HINT_PATTERN,
} from './constants';

function classifyReportedConflict(conflict, { complexityEstimate, combinedText }) {
  let severity;

  switch (conflict.type) {
    case 'persona':
      // "No identifiable user persona" — user stories cannot be generated.
      severity = 'critical';
      break;

    case 'urgency': {
      // Urgency-priority mismatch is only Critical when paired with high
      // complexity — a small urgent feature isn't a planning hazard.
      const lowerText = combinedText.toLowerCase();
      const hasUrgencySignal = URGENCY_KEYWORDS.some((kw) => lowerText.includes(kw));
      const isHighComplexity = complexityEstimate === 'Large' || complexityEstimate === 'Very Large';
      severity = hasUrgencySignal && isHighComplexity ? 'critical' : 'advisory';
      break;
    }

    case 'dependency': {
      // Call 1's taxonomy doesn't distinguish "unknown external system"
      // (Critical) from "third-party tool without specs" (Advisory) at the
      // type level — both are reported as "dependency". We read the
      // description/impact text for a total-absence-of-information signal;
      // partial information (a tool is named, just under-specified) is the
      // lesser Advisory case.
      const text = `${conflict.description} ${conflict.impact}`.toLowerCase();
      const noContextAtAll = /(unknown|unclear|no context|not specified|not mentioned|zero context)/.test(text);
      severity = noContextAtAll ? 'critical' : 'advisory';
      break;
    }

    case 'scope':
    default:
      // Ambiguous scope / feature bundling — plan may be inflated but not broken.
      severity = 'advisory';
  }

  return {
    type: conflict.type,
    description: conflict.description,
    impact: conflict.impact,
    severity,
    status: 'pending',
    resolution_rounds: 0,
  };
}

function checkSpOverflow(complexityEstimate, sprintCapacity) {
  const range = COMPLEXITY_SP_RANGE[complexityEstimate];
  if (!range || !sprintCapacity) return null;

  if (range.midpoint > 2 * sprintCapacity) {
    return {
      type: 'sp_overflow',
      description: `Feature estimated as ${complexityEstimate} (${range.min}-${range.max} SP). Sprint capacity is ${sprintCapacity} SP.`,
      impact: 'This feature may span more sprints than typical. Consider scoping it down or increasing sprint capacity.',
      severity: 'advisory',
      status: 'pending',
      resolution_rounds: 0,
    };
  }
  return null;
}

function checkSuccessMetric(combinedText) {
  if (SUCCESS_METRIC_HINT_PATTERN.test(combinedText)) return null;

  return {
    type: 'no_success_metric',
    description: 'No measurable success metric found in the brief or clarification answers.',
    impact: 'PRD quality drops - the epic ships without a way to judge whether it worked.',
    severity: 'advisory',
    status: 'pending',
    resolution_rounds: 0,
  };
}

// analyseConflicts() — entry point. Called once, right after Claude Call 1
// returns its final `type: "analysis"` object.
//
// Returns the shape documented in docs/SKILL_clarification.md's
// "Output of Conflict Severity Analyser":
//   { clarification_conflicts, cleared_to_generate, category, clarified_intent }
export function analyseConflicts({
  conflicts = [],
  complexityEstimate,
  category,
  clarifiedIntent,
  sprintCapacity,
  chatText = '',
}) {
  const combinedText = `${chatText}\n${clarifiedIntent || ''}`;

  const classified = conflicts.map((c) => classifyReportedConflict(c, { complexityEstimate, combinedText }));

  const spOverflow = checkSpOverflow(complexityEstimate, sprintCapacity);
  const successMetric = checkSuccessMetric(combinedText);

  const clarificationConflicts = [
    ...classified,
    ...(spOverflow ? [spOverflow] : []),
    ...(successMetric ? [successMetric] : []),
  ];

  return {
    clarification_conflicts: clarificationConflicts,
    cleared_to_generate: isClearedToGenerate(clarificationConflicts),
    category,
    clarified_intent: clarifiedIntent,
  };
}

// A run is cleared to generate once every Critical conflict has been
// resolved or explicitly overridden. Advisory conflicts never block —
// they only need a status (noted/ignored) for the audit trail.
export function isClearedToGenerate(conflictsList) {
  return conflictsList.every(
    (c) => c.severity !== 'critical' || c.status === 'resolved' || c.status === 'overridden'
  );
}

// True once any Critical conflict has exhausted its resolution attempts
// without success — the UI must present the force choice (Override all /
// Start Over) at that point. docs/SKILL_clarification.md, "Conflict
// Resolution Exit Condition".
export function hasExhaustedResolutionRounds(conflictsList, maxRounds) {
  return conflictsList.some(
    (c) => c.severity === 'critical' && c.status === 'pending' && c.resolution_rounds >= maxRounds
  );
}

// After a Critical conflict's "Resolve" round, Claude returns a fresh
// analysis. We only reconcile the one conflict being resolved — other
// conflicts (advisory, or other criticals) are untouched by this round.
// If Claude no longer reports a conflict of the same type, it's resolved.
// If it still does, the round counts against MAX_RESOLUTION_ROUNDS and the
// description/impact are refreshed with Claude's latest read.
export function reconcileAfterResolution(conflicts, resolvedIndex, newAnalysisConflicts) {
  const resolvedType = conflicts[resolvedIndex].type;
  const stillPresent = newAnalysisConflicts.find((c) => c.type === resolvedType);

  return conflicts.map((c, i) => {
    if (i !== resolvedIndex) return c;
    if (!stillPresent) {
      return { ...c, status: 'resolved' };
    }
    return {
      ...c,
      description: stillPresent.description,
      impact: stillPresent.impact,
      resolution_rounds: c.resolution_rounds + 1,
    };
  });
}
