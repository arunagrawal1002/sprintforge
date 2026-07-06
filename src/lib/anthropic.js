import Anthropic from '@anthropic-ai/sdk';

// Single shared Anthropic client, server-side only (API routes under
// src/app/api/**). Never import this from a client component — the API
// key must not reach the browser bundle.
const apiKey = process.env.ANTHROPIC_API_KEY;

if (!apiKey) {
  console.warn(
    '[anthropic] ANTHROPIC_API_KEY is missing. Set it in .env.local (see .env.example).'
  );
}

export const anthropic = new Anthropic({ apiKey });

// Model used for both Call 1 (clarification) and Call 2 (generation).
// Centralised here so an upgrade is a one-line change.
export const CLAUDE_MODEL = 'claude-sonnet-4-6';
