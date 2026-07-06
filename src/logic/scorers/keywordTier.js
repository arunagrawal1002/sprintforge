// Shared keyword-tier matching for RICE and Weighted Score. Checks the
// combined text against high/medium/low keyword lists and returns the
// highest tier that matches; falls back to "medium" as a neutral
// baseline when nothing matches (docs/SKILL_priority.md defines the
// keyword lists but not an explicit no-match default).
export function keywordTier(text, keywords) {
  const lower = text.toLowerCase();
  if (keywords.high.some((kw) => lower.includes(kw))) return 'high';
  if (keywords.medium.some((kw) => lower.includes(kw))) return 'medium';
  if (keywords.low.some((kw) => lower.includes(kw))) return 'low';
  return 'medium';
}
