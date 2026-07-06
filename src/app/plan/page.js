'use client';

import { Nav } from '@/components/ui/Nav';
import { InputForm } from '@/components/tool/InputForm';
import { ClarificationChat } from '@/components/tool/ClarificationChat';
import { ConflictPanel } from '@/components/tool/ConflictPanel';
import { useRunState } from '@/hooks/useRunState';
import { useClarificationChat } from '@/hooks/useClarificationChat';
import {
  analyseConflicts,
  isClearedToGenerate,
  hasExhaustedResolutionRounds,
  reconcileAfterResolution,
} from '@/logic/conflictAnalyser';
import { MAX_RESOLUTION_ROUNDS } from '@/logic/constants';
import { useState } from 'react';

// Main tool screen (/plan). PROJECT.md §10 "User Journey":
//   input -> chat -> conflict (conditional) -> generating -> output
//
// This build stage wires input -> chat -> conflict end to end, including
// the rule-based Conflict Severity Analyser and the resolve/override/
// note/ignore UX. The "generating" screen below is a placeholder — Claude
// Call 2 and the logic layer land in the next two build stages.
export default function PlanPage() {
  const runState = useRunState();
  const chat = useClarificationChat();
  const [conflicts, setConflicts] = useState([]);

  function chatTextFromHistory(history) {
    return history.map((t) => `${t.question.question} ${t.answer}`).join('\n');
  }

  async function handleInputSubmit(config) {
    runState.goToChat(config);
    await chat.start({
      featureInput: config.featureInput,
      sprintCapacity: config.sprintCapacity,
      teamSize: config.teamSize,
    });
  }

  async function handleAnswer(answerText) {
    const result = await chat.submitAnswer(answerText);
    if (result && result.type === 'analysis') {
      routeAfterAnalysis(result, [...chat.history, { question: chat.currentQuestion, answer: answerText }]);
    }
  }

  function routeAfterAnalysis(analysis, historyAtAnalysis) {
    const { clarification_conflicts, category, clarified_intent } = analyseConflicts({
      conflicts: analysis.conflicts,
      complexityEstimate: analysis.complexity_estimate,
      category: analysis.category,
      clarifiedIntent: analysis.clarified_intent,
      sprintCapacity: runState.runData.config.sprintCapacity,
      chatText: chatTextFromHistory(historyAtAnalysis),
    });

    if (clarification_conflicts.length === 0) {
      // None detected -> skip conflict screen entirely. PROJECT.md §10, state 4.
      runState.goToGenerating();
      runState.updateRunData({ category, clarifiedIntent: clarified_intent });
      return;
    }

    setConflicts(clarification_conflicts);
    runState.goToConflict({ category, clarifiedIntent: clarified_intent });
  }

  function maybeAdvanceToGenerating(nextConflicts) {
    if (isClearedToGenerate(nextConflicts)) {
      runState.goToGenerating();
    }
  }

  async function handleResolve(index, resolutionText) {
    const result = await chat.submitConflictResolution(conflicts[index].description, resolutionText);
    if (result && result.type === 'analysis') {
      const updated = reconcileAfterResolution(conflicts, index, result.conflicts || []);
      setConflicts(updated);
    }
  }

  function handleOverride(index) {
    const updated = conflicts.map((c, i) => (i === index ? { ...c, status: 'overridden' } : c));
    setConflicts(updated);
  }

  function handleNoteTaken(index) {
    const updated = conflicts.map((c, i) => (i === index ? { ...c, status: 'noted' } : c));
    setConflicts(updated);
  }

  function handleIgnore(index) {
    const updated = conflicts.map((c, i) => (i === index ? { ...c, status: 'ignored' } : c));
    setConflicts(updated);
  }

  function handleOverrideAll() {
    const updated = conflicts.map((c) => (c.severity === 'critical' && c.status === 'pending' ? { ...c, status: 'overridden' } : c));
    setConflicts(updated);
    runState.goToGenerating();
  }

  function handleStartOver() {
    chat.reset();
    setConflicts([]);
    runState.startOver();
  }

  const showForceChoice = hasExhaustedResolutionRounds(conflicts, MAX_RESOLUTION_ROUNDS);
  const readyToContinue = conflicts.length > 0 && isClearedToGenerate(conflicts) && !showForceChoice;

  return (
    <>
      <Nav />
      <main className="max-w-[700px] mx-auto px-8 py-16">
        {runState.screen === 'input' && (
          <>
            <h1 className="font-display font-bold text-[30px] tracking-[-0.02em] mb-6">
              What are you building?
            </h1>
            <InputForm onSubmit={handleInputSubmit} />
          </>
        )}

        {runState.screen === 'chat' && (
          <>
            <h1 className="font-display font-bold text-[30px] tracking-[-0.02em] mb-6">
              A few questions first
            </h1>
            <ClarificationChat
              history={chat.history}
              currentQuestion={chat.currentQuestion}
              isLoading={chat.isLoading}
              error={chat.error}
              onAnswer={handleAnswer}
            />
          </>
        )}

        {runState.screen === 'conflict' && (
          <>
            <h1 className="font-display font-bold text-[30px] tracking-[-0.02em] mb-6">
              Before we generate
            </h1>
            <ConflictPanel
              conflicts={conflicts}
              isLoading={chat.isLoading}
              showForceChoice={showForceChoice}
              onResolve={handleResolve}
              onOverride={(i) => {
                handleOverride(i);
                maybeAdvanceToGenerating(conflicts.map((c, idx) => (idx === i ? { ...c, status: 'overridden' } : c)));
              }}
              onNoteTaken={(i) => {
                handleNoteTaken(i);
                maybeAdvanceToGenerating(conflicts.map((c, idx) => (idx === i ? { ...c, status: 'noted' } : c)));
              }}
              onIgnore={(i) => {
                handleIgnore(i);
                maybeAdvanceToGenerating(conflicts.map((c, idx) => (idx === i ? { ...c, status: 'ignored' } : c)));
              }}
              onOverrideAll={handleOverrideAll}
              onStartOver={handleStartOver}
            />
            {readyToContinue && (
              <button
                type="button"
                onClick={() => runState.goToGenerating()}
                className="mt-6 font-body text-sm font-semibold bg-tx-primary text-white rounded-md px-6 py-3"
              >
                Continue to generation →
              </button>
            )}
          </>
        )}

        {runState.screen === 'generating' && (
          <div className="border border-bd rounded-lg bg-sf-raised p-6">
            <p className="font-body text-sm text-tx-secondary">Building your sprint plan...</p>
            <p className="font-body text-sm text-tx-primary mt-4">
              &ldquo;{runState.runData.clarifiedIntent}&rdquo;
            </p>
            <p className="font-body text-xs text-tx-tertiary mt-6">
              AI generation and the logic layer come online in the next build stage.
            </p>
          </div>
        )}
      </main>
    </>
  );
}
