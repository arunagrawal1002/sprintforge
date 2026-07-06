import { anthropic, CLAUDE_MODEL } from './anthropic';
import { parseClaudeJson } from './parseClaudeJson';
import { assemblePrompt } from '@/prompts';

// Shared by /api/generate and /api/refresh — both invoke Claude Call 2
// identically (docs/SKILL_generation.md: "Refresh Invocation ... the
// Claude call itself is identical"). Only the calling route differs.
//
// Returns the raw Call 2 output: { category, epic: { name, prd, stories } }.
// Story points, dependencies, priority, and sprint assignment are NOT
// present yet — those are assigned by the logic layer (src/logic/**),
// which lands in the next build stage. Output components render
// defensively around their absence until then.
export async function generateEpic({ clarifiedIntent, priorityModel, teamSize, sprintCapacity }) {
  if (!clarifiedIntent || !priorityModel || !teamSize || !sprintCapacity) {
    const err = new Error('clarifiedIntent, priorityModel, teamSize, and sprintCapacity are required.');
    err.status = 400;
    throw err;
  }

  const systemPrompt = assemblePrompt('generate', {
    clarifiedIntent,
    priorityModel,
    teamSize,
    sprintCapacity,
  });

  let response;
  try {
    response = await anthropic.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{ role: 'user', content: 'Generate the PRD and work breakdown now.' }],
    });
  } catch (err) {
    console.error('[callGeneration] Anthropic call failed:', err);
    const wrapped = new Error('Generation call failed. Try again.');
    wrapped.status = 502;
    throw wrapped;
  }

  const rawText = response.content?.[0]?.text ?? '';

  let parsed;
  try {
    parsed = parseClaudeJson(rawText);
  } catch (err) {
    // docs/SKILL_generation.md: "If JSON parse fails: return error to UI,
    // do not proceed to logic layer."
    console.error('[callGeneration] Failed to parse Claude response as JSON:', rawText);
    const wrapped = new Error('Generation response was not valid JSON. Try again.');
    wrapped.status = 502;
    throw wrapped;
  }

  if (!parsed.epic || !Array.isArray(parsed.epic.stories)) {
    const wrapped = new Error('Generation response did not match the expected schema.');
    wrapped.status = 502;
    throw wrapped;
  }

  return parsed;
}
