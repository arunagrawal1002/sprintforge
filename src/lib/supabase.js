import { createClient } from '@supabase/supabase-js';

// Single shared Supabase client. Uses the public anon key — safe for
// client-side use per Supabase's row-level-security model. Server-side
// API routes (src/app/api/**) reuse this same singleton in v1; a
// service-role client is not introduced until it's actually needed.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Don't throw at import time in dev — allows scaffold/build to run before
  // .env.local is populated. Real calls will fail loudly and clearly instead.
  console.warn(
    '[supabase] NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY is missing. ' +
    'Set them in .env.local (see .env.example).'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
