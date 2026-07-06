import { NextResponse } from 'next/server';
import { anthropic, CLAUDE_MODEL } from '@/lib/anthropic';
import { parseClaudeJson } from '@/lib/parseClaudeJson';
import { assemblePrompt } from '@/prompts';

// POST /api/clarify — Claude Call 1 (clarification mode).
// Full spec: docs/SKILL_clarification.md, Component 1.
//
// Multi-turn by re-invocation: the client (src/hooks/useClarificationChat.js)
// rebuilds the full message array on every round and posts it here fresh.
// No server-side session — state lives in React state only (v1 scope).
//
// Request body:
//   featureInput, sprintCapacity, teamSize  — run variables
//   history: [{ question, answer }]         — prior rounds, in order
//   forceAnalysis: boolean                   — true only for a conflict
//                                               resolution round (see below)
//
// Response: the parsed JSON Claude returned — either
//   { type: 'question', question, options, allows_freetext }
// or
//   { type: 'analysis', complexity_estimate, category, conflicts, clarified_intent }
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const { featureInput, sprintCapacity, teamSize, history = [], forceAnalysis = false } = body;

  if (!featureInput || !sprintCapacity || !teamSize) {
    return NextResponse.json(
      { error: 'featureInput, sprintCapacity, and teamSize are required.' },
      { status: 400 }
    );
  }

  let systemPrompt = assemblePrompt('clarify', { featureInput, sprintCapacity, teamSize });

  if (forceAnalysis) {
    // Conflict-resolution round: the user just responded to a specific
    // Critical conflict, not a fresh clarifying question. Force Claude to
    // re-run its analysis instead of asking a 4th generic question.
    // docs/SKILL_clarification.md — "Conflict Resolution Exit Condition".
    systemPrompt += `\n\n---\n\nThe user is now responding to a previously surfaced conflict, not a new clarifying question. Re-evaluate all conflicts in light of this new information and return an updated "type": "analysis" JSON object only. Do not ask another question.`;
  }

  const messages = [{ role: 'user', content: 'Begin clarification for this feature.' }];
  for (const turn of history) {
    messages.push({ role: 'assistant', content: JSON.stringify(turn.question) });
    messages.push({ role: 'user', content: turn.answer });
  }

  let response;
  try {
    response = await anthropic.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 1024,
      system: systemPrompt,
      messages,
    });
  } catch (err) {
    console.error('[api/clarify] Anthropic call failed:', err);
    return NextResponse.json({ error: 'Clarification call failed. Try again.' }, { status: 502 });
  }

  const rawText = response.content?.[0]?.text ?? '';

  let parsed;
  try {
    parsed = parseClaudeJson(rawText);
  } catch (err) {
    console.error('[api/clarify] Failed to parse Claude response as JSON:', rawText);
    return NextResponse.json(
      { error: 'Clarification response was not valid JSON. Try again.' },
      { status: 502 }
    );
  }

  return NextResponse.json(parsed);
}
