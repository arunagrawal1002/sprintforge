'use client';

import { useState } from 'react';

// Output action bar: Copy (Markdown) | thumbs up | thumbs down | Refresh.
// DESIGN.md §13, PROJECT.md §6.
// Feedback is local-only in this build stage — persistence to the
// `feedback` column arrives with the database-integration stage.
export function ActionBar({ markdown, feedback, onFeedback, onRefresh, isRefreshing }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="flex items-center gap-2 px-3.5 py-2.5 bg-sf-surface border border-bd rounded-lg shadow-xs mt-4">
      <button
        type="button"
        onClick={handleCopy}
        className="font-body text-xs font-medium bg-sf-raised border border-bd text-tx-secondary rounded-sm px-3 py-1.5 hover:border-bd-strong"
      >
        {copied ? 'Copied' : 'Copy MD'}
      </button>

      <button
        type="button"
        onClick={() => onFeedback('positive')}
        aria-pressed={feedback === 'positive'}
        className={`font-body text-xs rounded-sm px-3 py-1.5 border ${feedback === 'positive' ? 'bg-tx-primary text-white border-tx-primary' : 'bg-sf-raised text-tx-secondary border-bd'}`}
      >
        👍
      </button>

      <button
        type="button"
        onClick={() => onFeedback('negative')}
        aria-pressed={feedback === 'negative'}
        className={`font-body text-xs rounded-sm px-3 py-1.5 border ${feedback === 'negative' ? 'bg-tx-primary text-white border-tx-primary' : 'bg-sf-raised text-tx-secondary border-bd'}`}
      >
        👎
      </button>

      <div className="flex-1" />

      <button
        type="button"
        onClick={onRefresh}
        disabled={isRefreshing}
        className="font-body text-xs font-medium bg-sf-raised border border-bd text-tx-secondary rounded-sm px-3 py-1.5 hover:border-bd-strong disabled:opacity-40"
      >
        {isRefreshing ? 'Refreshing…' : '↺ Refresh'}
      </button>
    </div>
  );
}
