import { NextResponse } from 'next/server';
import { generateEpic } from '@/lib/callGeneration';
import { runLogicLayer } from '@/logic/runLogicLayer';

// POST /api/generate — Claude Call 2 (generation mode), then the full
// logic layer (Effort -> Dependency -> Priority -> Sprint). Invoked once
// a run is cleared_to_generate (no pending Critical conflicts).
// Full spec: docs/SKILL_generation.md + docs/SKILL_effort.md,
// SKILL_dependency.md, SKILL_priority.md, SKILL_sprint.md.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const { clarifiedIntent, priorityModel, teamSize, sprintCapacity, sprintDuration } = body;

  try {
    const raw = await generateEpic({ clarifiedIntent, priorityModel, teamSize, sprintCapacity });
    const result = runLogicLayer({
      ...raw,
      priorityModel,
      sprintCapacity,
      sprintDurationWeeks: sprintDuration,
      clarifiedIntent,
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error('[api/generate] failed:', err);
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
