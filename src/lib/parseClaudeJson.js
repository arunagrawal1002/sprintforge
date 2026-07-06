// Claude is instructed to return raw JSON (no markdown, no preamble) for
// both Call 1 and Call 2, but models occasionally wrap output in a
// ```json fence anyway. Strip that defensively before parsing so a
// harmless formatting quirk doesn't fail the whole run.
export function parseClaudeJson(text) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  const jsonText = fenced ? fenced[1] : trimmed;
  return JSON.parse(jsonText);
}
