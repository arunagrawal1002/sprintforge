import { supabase } from '@/lib/supabase';
import { MonitorStats } from '@/components/admin/MonitorStats';

// Always fetch fresh from Supabase - this must never be statically
// cached at build time, or admins would see a build-time snapshot.
export const dynamic = 'force-dynamic';

// /admin/monitor — System Monitor. Server Component: fetches all runs
// and computes aggregate stats client-side in MonitorStats. PROJECT.md §7.
export default async function MonitorPage() {
  const { data: runs, error } = await supabase.from('runs').select('*');

  if (error) {
    return (
      <div>
        <h1 className="font-display font-bold text-2xl mb-4">System Monitor</h1>
        <p className="font-body text-sm text-tx-secondary">
          Couldn&apos;t load runs from Supabase: {error.message}
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display font-bold text-2xl mb-6">System Monitor</h1>
      <MonitorStats runs={runs || []} />
    </div>
  );
}
