import { NextResponse } from 'next/server';
import { generateEpic } from '@/lib/callGeneration';

// POST /api/generate — Claude Call 2 (generation mode), invoked once a
// run is cleared_to_generate (no pending Critical conflicts).
// Full spec: docs/SKILL_generation.md.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  try {
    const result = await generateEpic(body);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
