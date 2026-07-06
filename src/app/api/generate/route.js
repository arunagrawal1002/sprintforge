import { NextResponse } from 'next/server';
import { generateEpic } from '@/lib/callGeneration';
import { runLogicLayer } from '@/logic/runLogicLayer';
import { supabase } from '@/lib/supabase';

// POST /api/generate — Claude Call 2, the full logic layer, then a single
// insert of the complete run into Supabase. PROJECT.md §3 System Flow
// shows one "Supabase — stores full run" step after the logic layer, so
// v1 writes the whole record at once here rather than an earlier partial
// insert at clarification time.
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
    category: inputCategory,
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
        category: category ?? inputCategory,
        prd_output: { name: epic.name, ...epic.prd }, // epic.name has no dedicated column - nested here since it's PRD-adjacent metadata
        tasks_output: epic.stories,
        sprint_plan: sprintPlan,
      })
      .select()
      .single();

    if (error) {
      // Supabase isn't configured/reachable yet (missing project, bad
      // key, or the runs table hasn't been migrated). Don't fail the
      // whole generation - the user still gets their plan, just without
      // persistence, and the error is visible in server logs.
      console.error('[api/generate] Supabase insert failed:', error.message);
      return NextResponse.json({ category, epic, sprintWarnings, runId: null, persistError: error.message });
    }

    return NextResponse.json({ category, epic, sprintWarnings, runId: run.id });
  } catch (err) {
    console.error('[api/generate] failed:', err);
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
