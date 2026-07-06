import {
  USER_IMPACT_KEYWORDS,
  BUSINESS_VALUE_KEYWORDS,
  DELIVERY_RISK_KEYWORDS,
  WEIGHTED_WEIGHTS,
  WEIGHTED_THRESHOLDS,
} from '../constants';
import { keywordTier } from './keywordTier';

const TIER_SCORE = { high: 9, medium: 5.5, low: 1.5 };

function effortToValueScore(businessValueRaw, totalStoryPoints) {
  const ratio = businessValueRaw / Math.max(1, totalStoryPoints);
  if (ratio > 0.5) return Math.min(10, 8 + (ratio - 0.5) * 4);
  if (ratio >= 0.2) return 4 + ((ratio - 0.2) / 0.3) * 3;
  return (ratio / 0.2) * 3;
}

// Weighted Score model. docs/SKILL_priority.md, Model 3.
export function scoreWeighted({ combinedText, totalStoryPoints }) {
  const userImpact = TIER_SCORE[keywordTier(combinedText, USER_IMPACT_KEYWORDS)];
  const businessValue = TIER_SCORE[keywordTier(combinedText, BUSINESS_VALUE_KEYWORDS)];
  const deliveryRisk = TIER_SCORE[keywordTier(combinedText, DELIVERY_RISK_KEYWORDS)];
  const effortToValue = effortToValueScore(businessValue, totalStoryPoints);

  const finalScore =
    userImpact * WEIGHTED_WEIGHTS.userImpact +
    businessValue * WEIGHTED_WEIGHTS.businessValue +
    deliveryRisk * WEIGHTED_WEIGHTS.deliveryRisk +
    effortToValue * WEIGHTED_WEIGHTS.effortToValue;

  const priority =
    finalScore >= WEIGHTED_THRESHOLDS.P1 ? 'P1' : finalScore >= WEIGHTED_THRESHOLDS.P2 ? 'P2' : 'P3';

  return {
    priority,
    priority_score: Math.round(finalScore * 10) / 10,
    priority_model: 'WeightedScore',
    priority_reason: `Weighted score ${Math.round(finalScore * 10) / 10}/10 - User Impact ${userImpact.toFixed(1)}, Business Value ${businessValue.toFixed(1)}, Delivery Risk ${deliveryRisk.toFixed(1)}, Effort-to-Value ${effortToValue.toFixed(1)}.`,
  };
}
