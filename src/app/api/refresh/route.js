import { NextResponse } from 'next/server';
import { generateEpic } from '@/lib/callGeneration';
import { runLogicLayer } from '@/logic/runLogicLayer';
import { supabase } from '@/lib/supabase';

// POST /api/refresh — re-invokes Claude Call 2 with the same
// clarified_intent, bypassing Call 1 and the Conflict Severity Analyser
// entirely, re-runs the logic layer, and inserts a NEW run row with
// `refreshed_from` pointing at the original. docs/SKILL_generation.md,
// "Refresh Invocation": "Creates a new run record. Previous run preserved."
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const {
    featureInput,
    clarifiedIntent,
    clarificationChat,
    clarificationConflicts,
    priorityModel,
    teamSize,
    sprintCapacity,
    sprintDuration,
    refreshedFrom,
  } = body;

  try {
    const raw = await generateEpic({ clarifiedIntent, priorityModel, teamSize, sprintCapacity });
    const { category, epic, sprintWarnings, sprintPlan } = runLogicLayer({
      ...raw,
      priorityModel,
      sprintCapacity,
      sprintDurationWeeks: sprintDuration,
      clarifiedIntent,
    });

    const { data: run, error } = await supabase
      .from('runs')
      .insert({
        feature_input: featureInput,
        clarified_intent: clarifiedIntent,
        clarification_chat: clarificationChat ?? null,
        clarification_conflicts: clarificationConflicts ?? null,
        sprint_warnings: sprintWarnings,
        team_size: teamSize,
        sprint_capacity: sprintCapacity,
        sprint_duration: sprintDuration,
        priority_model: epic.priorityModel,
        priority: epic.priority,
        priority_score: epic.priorityScore,
        priority_reason: epic.priorityReason,
        total_story_points: epic.totalStoryPoints,
        sprint_count: epic.sprintCount,
        category,
        refreshed_from: refreshedFrom ?? null,
        prd_output: { name: epic.name, ...epic.prd }, // epic.name has no dedicated column - nested here since it's PRD-adjacent metadata
        tasks_output: epic.stories,
        sprint_plan: sprintPlan,
      })
      .select()
      .single();

    if (error) {
      console.error('[api/refresh] Supabase insert failed:', error.message);
      return NextResponse.json({ category, epic, sprintWarnings, runId: null, persistError: error.message });
    }

    return NextResponse.json({ category, epic, sprintWarnings, runId: run.id });
  } catch (err) {
    console.error('[api/refresh] failed:', err);
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
