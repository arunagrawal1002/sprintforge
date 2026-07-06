import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// PATCH /api/feedback — thumbs up/down on a run. One vote per run;
// a subsequent vote overwrites. PROJECT.md §6.
export async function PATCH(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const { runId, feedback } = body;

  if (!runId || !['positive', 'negative'].includes(feedback)) {
    return NextResponse.json(
      { error: 'runId and feedback ("positive" | "negative") are required.' },
      { status: 400 }
    );
  }

  const { error } = await supabase.from('runs').update({ feedback }).eq('id', runId);

  if (error) {
    console.error('[api/feedback] Supabase update failed:', error.message);
    return NextResponse.json({ error: error.message }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
