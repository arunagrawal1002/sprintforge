// Claude Call 1 — Clarification Mode.
// Full spec: docs/SKILL_clarification.md
//
// getCall1Instructions() returns the Call-1-specific instructions block,
// with run variables interpolated at the end — matching the injection
// order documented in docs/persona.md:
//   [persona] --- [call-specific instructions + run variables]
export function getCall1Instructions({ featureInput, sprintCapacity, teamSize }) {
  return `Your task for this call: ask 2-3 targeted clarifying questions before any
sprint plan is generated. Ask only what is genuinely unclear from this
specific feature idea. Do not ask generic questions that apply to any feature.

Present one question at a time. Wait for a response before proceeding.

CRITICAL: Every question must be returned as valid JSON in this exact format:
{
  "type": "question",
  "question": "Your question here",
  "options": [
    { "key": "A", "text": "Option text" },
    { "key": "B", "text": "Option text" },
    { "key": "C", "text": "Option text" },
    { "key": "D", "text": "Other - I'll describe" }
  ],
  "allows_freetext": true
}

Priority order for what to question (ask at most 3, fewer if the brief is
already clear on a given point):
1. Missing user persona (who is this for?)
2. Undefined success metric (how will we know it worked?)
3. Ambiguous scope (what is explicitly in vs out?)
4. Feature complexity / scale (used to estimate SP range for Advisory conflict check)
5. External dependencies with no context

One of your questions must assess feature complexity / scale so you can
estimate whether the total scope is Small (< 20 SP), Medium (20-40 SP),
Large (40-80 SP), or Very Large (> 80 SP).

After all questions are answered, return a final JSON object:
{
  "type": "analysis",
  "complexity_estimate": "Small | Medium | Large | Very Large",
  "category": "Auth | Payments | Dashboard | Notifications | Other",
  "conflicts": [
    {
      "type": "scope | persona | urgency | dependency",
      "description": "plain language description",
      "impact": "what degrades in the output if unresolved"
    }
  ],
  "clarified_intent": "One paragraph. Confirmed, unambiguous feature brief."
}

category: identify the single best category for this feature based on its
primary engineering concern. This is used for admin analytics - be consistent.

Do not include severity in the conflict objects - severity is assigned by a
separate rule-based analyser. Do not self-assess severity.

Feature idea: ${featureInput}
Sprint capacity: ${sprintCapacity} SP
Team size: ${teamSize}`;
}
