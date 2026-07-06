import { createClient } from '@supabase/supabase-js';

// Single shared Supabase client. Uses the public anon key — safe for
// client-side use per Supabase's row-level-security model. Server-side
// API routes (src/app/api/**) reuse this same singleton in v1; a
// service-role client is not introduced until it's actually needed.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // createClient() throws immediately on a missing/invalid URL, which
  // would crash the build and every route that imports this module
  // before .env.local is populated. Fall back to a syntactically valid
  // placeholder so the app builds and runs — real queries against it
  // will fail with a clear connection error rather than a build crash.
  console.warn(
    '[supabase] NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY is missing. ' +
    'Set them in .env.local (see .env.example). Using a placeholder client until then.'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
);
