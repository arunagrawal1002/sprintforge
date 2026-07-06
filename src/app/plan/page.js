'use client';

import { useState } from 'react';
import { Nav } from '@/components/ui/Nav';
import { InputForm } from '@/components/tool/InputForm';

// Main tool screen (/plan). Owns input -> chat -> conflict -> generating
// -> output state (PROJECT.md §10). This build stage wires up the input
// state and a chat shell placeholder only — the real multi-turn
// clarification chat and conflict analyser land in the next stage
// (feat: clarification + conflict), where this local useState is
// replaced by src/hooks/useRunState.js.
export default function PlanPage() {
  const [screen, setScreen] = useState('input');
  const [config, setConfig] = useState(null);

  function handleSubmit(submittedConfig) {
    setConfig(submittedConfig);
    setScreen('chat-shell');
  }

  return (
    <>
      <Nav />
      <main className="max-w-[700px] mx-auto px-8 py-16">
        {screen === 'input' && (
          <>
            <h1 className="font-display font-bold text-[30px] tracking-[-0.02em] mb-6">
              What are you building?
            </h1>
            <InputForm onSubmit={handleSubmit} />
          </>
        )}

        {screen === 'chat-shell' && config && (
          <div className="border border-bd rounded-lg bg-sf-raised p-6">
            <p className="font-body text-sm text-tx-secondary">
              Analysing your feature brief...
            </p>
            <p className="font-body text-sm text-tx-primary mt-4">
              &ldquo;{config.featureInput}&rdquo;
            </p>
            <p className="font-mono text-[10px] text-tx-tertiary mt-4">
              Team {config.teamSize} &middot; {config.sprintDuration}wk sprints &middot; {config.sprintCapacity} SP &middot; {config.priorityModel}
            </p>
            <p className="font-body text-xs text-tx-tertiary mt-6">
              Clarification chat comes online in the next build stage.
            </p>
          </div>
        )}
      </main>
    </>
  );
}
