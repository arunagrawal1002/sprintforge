'use client';

import { useState } from 'react';
import { MAX_RESOLUTION_ROUNDS } from '@/logic/constants';

function ConflictRow({ conflict, index, isLoading, onResolve, onOverride, onNoteTaken, onIgnore }) {
  const [resolving, setResolving] = useState(false);
  const [resolutionText, setResolutionText] = useState('');

  const isCritical = conflict.severity === 'critical';
  const isDone = conflict.status !== 'pending';
  const roundsExhausted = conflict.resolution_rounds >= MAX_RESOLUTION_ROUNDS;

  function submitResolution(e) {
    e.preventDefault();
    if (!resolutionText.trim()) return;
    onResolve(index, resolutionText.trim());
    setResolutionText('');
    setResolving(false);
  }

  return (
    <div className="border border-bd rounded-lg p-4 bg-sf-surface">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span
            className={`font-mono text-[10px] tracking-[0.04em] px-2 py-0.5 rounded-sm ${
              isCritical ? 'bg-tx-primary text-white' : 'bg-sf-raised text-tx-secondary'
            }`}
          >
            {isCritical ? 'CRITICAL' : 'ADVISORY'}
          </span>
          <p className="font-body text-sm text-tx-primary mt-2">{conflict.description}</p>
          <p className="font-body text-xs text-tx-secondary mt-1">{conflict.impact}</p>
        </div>
      </div>

      {isDone ? (
        <p className="font-mono text-[10px] text-tx-tertiary mt-3 uppercase tracking-[0.04em]">
          Status: {conflict.status}
        </p>
      ) : isCritical ? (
        <div className="mt-3">
          {roundsExhausted ? (
            <p className="font-body text-xs text-tx-tertiary">
              Resolution attempts used for this conflict. Use the choice below to proceed.
            </p>
          ) : resolving ? (
            <form onSubmit={submitResolution} className="flex flex-col gap-2">
              <textarea
                autoFocus
                value={resolutionText}
                onChange={(e) => setResolutionText(e.target.value)}
                rows={2}
                placeholder="How would you like to resolve this?"
                className="font-body text-sm p-2 border-[1.5px] border-bd rounded-md outline-none focus:border-tx-primary"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="font-body text-xs font-semibold bg-tx-primary text-white rounded-sm px-3 py-1.5 disabled:opacity-40"
                >
                  Submit
                </button>
                <button
                  type="button"
                  onClick={() => setResolving(false)}
                  className="font-body text-xs text-tx-secondary px-3 py-1.5"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setResolving(true)}
                className="font-body text-xs font-medium bg-sf-raised border border-bd rounded-sm px-3 py-1.5"
              >
                Resolve
              </button>
              <button
                type="button"
                onClick={() => onOverride(index)}
                className="font-body text-xs font-medium text-tx-secondary px-3 py-1.5"
              >
                Override
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex gap-2 mt-3">
          <button
            type="button"
            onClick={() => onNoteTaken(index)}
            className="font-body text-xs font-medium bg-sf-raised border border-bd rounded-sm px-3 py-1.5"
          >
            Note Taken
          </button>
          <button
            type="button"
            onClick={() => onIgnore(index)}
            className="font-body text-xs font-medium text-tx-secondary px-3 py-1.5"
          >
            Ignore
          </button>
        </div>
      )}
    </div>
  );
}

// Displays clarification_conflicts, split by severity, with the
// resolve/override/note/ignore UX from docs/SKILL_clarification.md,
// Component 2. Force-choice banner appears once any Critical conflict
// has exhausted MAX_RESOLUTION_ROUNDS.
export function ConflictPanel({
  conflicts,
  isLoading,
  showForceChoice,
  onResolve,
  onOverride,
  onNoteTaken,
  onIgnore,
  onOverrideAll,
  onStartOver,
}) {
  const critical = conflicts.filter((c) => c.severity === 'critical');
  const advisory = conflicts.filter((c) => c.severity !== 'critical');

  return (
    <div className="flex flex-col gap-6">
      {showForceChoice && (
        <div className="border-[1.5px] border-bd-strong rounded-lg p-4 bg-sf-raised">
          <p className="font-body text-sm text-tx-primary">
            Two resolution rounds used without clearing every critical conflict.
          </p>
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              onClick={onOverrideAll}
              className="font-body text-xs font-semibold bg-tx-primary text-white rounded-sm px-3 py-1.5"
            >
              Override all remaining and proceed
            </button>
            <button
              type="button"
              onClick={onStartOver}
              className="font-body text-xs font-medium text-tx-secondary px-3 py-1.5"
            >
              Start Over
            </button>
          </div>
        </div>
      )}

      {critical.length > 0 && (
        <div>
          <h2 className="font-display font-bold text-base mb-2">Critical</h2>
          <div className="flex flex-col gap-2">
            {conflicts.map((c, i) =>
              c.severity === 'critical' ? (
                <ConflictRow
                  key={i}
                  conflict={c}
                  index={i}
                  isLoading={isLoading}
                  onResolve={onResolve}
                  onOverride={onOverride}
                  onNoteTaken={onNoteTaken}
                  onIgnore={onIgnore}
                />
              ) : null
            )}
          </div>
        </div>
      )}

      {advisory.length > 0 && (
        <div>
          <h2 className="font-display font-bold text-base mb-2">Advisory</h2>
          <div className="flex flex-col gap-2">
            {conflicts.map((c, i) =>
              c.severity !== 'critical' ? (
                <ConflictRow
                  key={i}
                  conflict={c}
                  index={i}
                  isLoading={isLoading}
                  onResolve={onResolve}
                  onOverride={onOverride}
                  onNoteTaken={onNoteTaken}
                  onIgnore={onIgnore}
                />
              ) : null
            )}
          </div>
        </div>
      )}
    </div>
  );
}
