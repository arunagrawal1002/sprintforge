import { supabase } from '@/lib/supabase';
import { RunsTable } from '@/components/admin/RunsTable';

// Always fetch fresh from Supabase - this must never be statically
// cached at build time, or admins would see a build-time snapshot.
export const dynamic = 'force-dynamic';

// /admin/runs — Sprint Runs. Server Component: fetches all runs once per
// request. PROJECT.md §7. Localhost-only enforcement already happened in
// src/middleware.js before this ever renders.
export default async function RunsPage() {
  const { data: runs, error } = await supabase
    .from('runs')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return (
      <div>
        <h1 className="font-display font-bold text-2xl mb-4">Sprint Runs</h1>
        <p className="font-body text-sm text-tx-secondary">
          Couldn&apos;t load runs from Supabase: {error.message}
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display font-bold text-2xl mb-4">Sprint Runs</h1>
      <RunsTable runs={runs || []} />
    </div>
  );
}
