import { USER_IMPACT_KEYWORDS, RICE_THRESHOLDS } from '../constants';
import { keywordTier } from './keywordTier';

// RICE model. docs/SKILL_priority.md, Model 1.
// Reach/Impact/Confidence are not directly stated inputs (no numeric
// survey exists in v1) — they're derived from keyword signal + brief
// length, per the doc's "keyword detection + Claude Call 2 signal
// extraction" instruction. Reach/Impact reuse the Weighted Score model's
// User Impact keyword tiers, since SKILL_priority.md doesn't define a
// separate list for RICE.
export function scoreRice({ combinedText, totalStoryPoints }) {
  const tier = keywordTier(combinedText, USER_IMPACT_KEYWORDS);
  const lower = combinedText.toLowerCase();

  const reach = tier === 'high' ? 8 : tier === 'low' ? 2 : 5;

  let impact;
  if (lower.includes('blocking') || lower.includes('crash')) impact = 3;
  else if (tier === 'high') impact = 2;
  else if (tier === 'medium') impact = 1;
  else impact = 0.5;

  const wordCount = combinedText.trim().split(/\s+/).filter(Boolean).length;
  const confidence = wordCount < 15 ? 0.5 : wordCount > 60 ? 1.0 : 0.8;

  const effort = Math.max(1, totalStoryPoints);
  const score = (reach * impact * confidence) / effort;

  const priority = score >= RICE_THRESHOLDS.P1 ? 'P1' : score >= RICE_THRESHOLDS.P2 ? 'P2' : 'P3';

  return {
    priority,
    priority_score: Math.round(score * 10) / 10,
    priority_model: 'RICE',
    priority_reason: `RICE score ${Math.round(score * 10) / 10} = (Reach ${reach} x Impact ${impact} x Confidence ${confidence}) / Effort ${effort} SP.`,
  };
}
