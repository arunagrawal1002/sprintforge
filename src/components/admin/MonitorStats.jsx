'use client';

import { FEATURE_CATEGORIES } from '@/logic/constants';

const PRIORITY_MODELS = ['RICE', 'MoSCoW', 'Weighted Score'];
const PRIORITIES = ['P1', 'P2', 'P3'];

function StatCard({ label, value }) {
  return (
    <div className="bg-sf-surface border border-bd rounded-xl p-5 shadow-sm">
      <p className="font-mono text-[10px] uppercase tracking-[0.04em] text-tx-tertiary">{label}</p>
      <p className="font-display font-bold text-2xl mt-1">{value}</p>
    </div>
  );
}

function BarRow({ label, count, max }) {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0;
  return (
    <div className="mb-2.5">
      <div className="flex items-center justify-between mb-1">
        <span className="font-body text-xs text-tx-secondary">{label}</span>
        <span className="font-mono text-[10px] text-tx-tertiary">{count}</span>
      </div>
      <div className="h-[6px] rounded-full bg-bd">
        <div className="h-[6px] rounded-full bg-tx-primary" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// System-wide stats. PROJECT.md §7.
// Critical constraint: numeric priority_score is NEVER aggregated here -
// only the categorical `priority` tier (P1/P2/P3) is counted, which is
// safe across models. No average/sum of priority_score appears anywhere
// on this page.
export function MonitorStats({ runs }) {
  if (runs.length === 0) {
    return <p className="font-body text-sm text-tx-secondary">No runs yet. Generate a plan at /plan to see stats here.</p>;
  }

  const totalRuns = runs.length;
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const runsThisWeek = runs.filter((r) => new Date(r.created_at) >= sevenDaysAgo).length;

  const avgSP = Math.round(runs.reduce((sum, r) => sum + (r.total_story_points || 0), 0) / totalRuns);
  const avgSprints = (runs.reduce((sum, r) => sum + (r.sprint_count || 0), 0) / totalRuns).toFixed(1);

  const priorityCounts = PRIORITIES.reduce((acc, p) => ({ ...acc, [p]: runs.filter((r) => r.priority === p).length }), {});
  const modelCounts = PRIORITY_MODELS.reduce(
    (acc, m) => ({ ...acc, [m]: runs.filter((r) => r.priority_model === m).length }),
    {}
  );
  const categoryCounts = FEATURE_CATEGORIES.reduce(
    (acc, c) => ({ ...acc, [c]: runs.filter((r) => r.category === c).length }),
    {}
  );
  const feedbackCounts = {
    Positive: runs.filter((r) => r.feedback === 'positive').length,
    Negative: runs.filter((r) => r.feedback === 'negative').length,
    'No feedback': runs.filter((r) => !r.feedback).length,
  };

  const maxPriority = Math.max(...Object.values(priorityCounts));
  const maxModel = Math.max(...Object.values(modelCounts));
  const maxCategory = Math.max(...Object.values(categoryCounts));
  const maxFeedback = Math.max(...Object.values(feedbackCounts));

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Total runs" value={totalRuns} />
        <StatCard label="Runs this week" value={runsThisWeek} />
        <StatCard label="Avg SP / run" value={avgSP} />
        <StatCard label="Avg sprints / run" value={avgSprints} />
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div>
          <h2 className="font-display font-bold text-base mb-3">Priority distribution</h2>
          {PRIORITIES.map((p) => (
            <BarRow key={p} label={p} count={priorityCounts[p]} max={maxPriority} />
          ))}
        </div>

        <div>
          <h2 className="font-display font-bold text-base mb-3">Prioritisation model usage</h2>
          {PRIORITY_MODELS.map((m) => (
            <BarRow key={m} label={m} count={modelCounts[m]} max={maxModel} />
          ))}
        </div>

        <div>
          <h2 className="font-display font-bold text-base mb-3">Feature category breakdown</h2>
          {FEATURE_CATEGORIES.map((c) => (
            <BarRow key={c} label={c} count={categoryCounts[c]} max={maxCategory} />
          ))}
        </div>

        <div>
          <h2 className="font-display font-bold text-base mb-3">Feedback distribution</h2>
          {Object.entries(feedbackCounts).map(([label, count]) => (
            <BarRow key={label} label={label} count={count} max={maxFeedback} />
          ))}
        </div>
      </div>
    </div>
  );
}
