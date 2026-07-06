'use client';

import { Fragment, useMemo, useState } from 'react';
import { RunDetail } from './RunDetail';
import { FEATURE_CATEGORIES } from '@/logic/constants';

const PRIORITY_MODELS = ['RICE', 'MoSCoW', 'Weighted Score'];
const PRIORITIES = ['P1', 'P2', 'P3'];

function formatTimestamp(iso) {
  const d = new Date(iso);
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

const COLUMNS = [
  { key: 'created_at', label: 'Timestamp' },
  { key: 'feature_input', label: 'Feature idea' },
  { key: 'priority_model', label: 'Model' },
  { key: 'priority', label: 'Priority' },
  { key: 'total_story_points', label: 'SP' },
  { key: 'sprint_count', label: 'Sprints' },
];

// Sortable Sprint Runs table with priority/model/category filters and an
// expandable full run detail per row. PROJECT.md §7.
export function RunsTable({ runs }) {
  const [sortKey, setSortKey] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc');
  const [filters, setFilters] = useState({ priority: 'All', model: 'All', category: 'All' });
  const [expandedId, setExpandedId] = useState(null);

  const filtered = useMemo(() => {
    return runs.filter((r) => {
      if (filters.priority !== 'All' && r.priority !== filters.priority) return false;
      if (filters.model !== 'All' && r.priority_model !== filters.model) return false;
      if (filters.category !== 'All' && r.category !== filters.category) return false;
      return true;
    });
  }, [runs, filters]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av == null) return 1;
      if (bv == null) return -1;
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return copy;
  }, [filtered, sortKey, sortDir]);

  function toggleSort(key) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  }

  if (runs.length === 0) {
    return <p className="font-body text-sm text-tx-secondary">No runs yet. Generate a plan at /plan to see it here.</p>;
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <FilterSelect
          label="Priority"
          value={filters.priority}
          options={['All', ...PRIORITIES]}
          onChange={(v) => setFilters((f) => ({ ...f, priority: v }))}
        />
        <FilterSelect
          label="Model"
          value={filters.model}
          options={['All', ...PRIORITY_MODELS]}
          onChange={(v) => setFilters((f) => ({ ...f, model: v }))}
        />
        <FilterSelect
          label="Category"
          value={filters.category}
          options={['All', ...FEATURE_CATEGORIES]}
          onChange={(v) => setFilters((f) => ({ ...f, category: v }))}
        />
      </div>

      <div className="border border-bd rounded-lg overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-sf-raised border-b border-bd">
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  onClick={() => toggleSort(col.key)}
                  className="text-left font-mono text-[10px] uppercase tracking-[0.04em] text-tx-secondary px-3 py-2 cursor-pointer select-none"
                >
                  {col.label} {sortKey === col.key ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                </th>
              ))}
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {sorted.map((run) => (
              <Fragment key={run.id}>
                <tr key={run.id} className="border-b border-bd">
                  <td className="font-mono text-[11px] text-tx-tertiary px-3 py-2">{formatTimestamp(run.created_at)}</td>
                  <td className="font-body text-xs text-tx-primary px-3 py-2 max-w-[220px] truncate">{run.feature_input}</td>
                  <td className="font-mono text-[11px] text-tx-secondary px-3 py-2">{run.priority_model}</td>
                  <td className="font-mono text-[11px] text-tx-secondary px-3 py-2">{run.priority}</td>
                  <td className="font-mono text-[11px] text-tx-secondary px-3 py-2">{run.total_story_points}</td>
                  <td className="font-mono text-[11px] text-tx-secondary px-3 py-2">{run.sprint_count}</td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => setExpandedId(expandedId === run.id ? null : run.id)}
                      className="font-body text-xs font-medium bg-sf-raised border border-bd rounded-sm px-2 py-1"
                    >
                      {expandedId === run.id ? 'Hide' : 'View'}
                    </button>
                  </td>
                </tr>
                {expandedId === run.id && (
                  <tr key={`${run.id}-detail`}>
                    <td colSpan={COLUMNS.length + 1} className="p-3 bg-sf-bg">
                      <RunDetail run={run} />
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FilterSelect({ label, value, options, onChange }) {
  return (
    <label className="flex items-center gap-1.5">
      <span className="font-body text-xs text-tx-secondary">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="font-body text-xs border-[1.5px] border-bd rounded-md px-2 py-1 bg-sf-surface"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}
