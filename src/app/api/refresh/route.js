import { NextResponse } from 'next/server';
import { generateEpic } from '@/lib/callGeneration';
import { runLogicLayer } from '@/logic/runLogicLayer';

// POST /api/refresh — re-invokes Claude Call 2 with the same
// clarified_intent, bypassing Call 1 and the Conflict Severity Analyser
// entirely, then re-runs the full logic layer against the fresh output.
// docs/SKILL_generation.md, "Refresh Invocation".
//
// v1 has no database yet, so `refreshedFrom` is accepted here for
// shape-compatibility with the eventual `runs` table but isn't
// persisted — the client just replaces the on-screen result.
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
    return NextResponse.json({ ...result, refreshedFrom: body.refreshedFrom ?? null });
  } catch (err) {
    console.error('[api/refresh] failed:', err);
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
