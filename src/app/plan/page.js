'use client';

import { useEffect, useRef, useState } from 'react';
import { Nav } from '@/components/ui/Nav';
import { InputForm } from '@/components/tool/InputForm';
import { ClarificationChat } from '@/components/tool/ClarificationChat';
import { ConflictPanel } from '@/components/tool/ConflictPanel';
import { OutputPanel } from '@/components/tool/OutputPanel';
import { useRunState } from '@/hooks/useRunState';
import { useClarificationChat } from '@/hooks/useClarificationChat';
import {
  analyseConflicts,
  isClearedToGenerate,
  hasExhaustedResolutionRounds,
  reconcileAfterResolution,
} from '@/logic/conflictAnalyser';
import { MAX_RESOLUTION_ROUNDS } from '@/logic/constants';

// Main tool screen (/plan). PROJECT.md §10 "User Journey":
//   input -> chat -> conflict (conditional) -> generating -> output
//
// Full pipeline, database-backed: every generate/refresh call inserts a
// run into Supabase (src/app/api/generate, src/app/api/refresh) and the
// returned runId is used for the feedback PATCH and for refreshedFrom.
export default function PlanPage() {
  const runState = useRunState();
  const chat = useClarificationChat();
  const [conflicts, setConflicts] = useState([]);
  const [generationError, setGenerationError] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const hasStartedGeneration = useRef(false);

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
      runState.updateRunData({ category, clarifiedIntent: clarified_intent });
      runState.goToGenerating();
      return;
    }

    setConflicts(clarification_conflicts);
    runState.goToConflict({ category, clarifiedIntent: clarified_intent });
  }

  async function handleResolve(index, resolutionText) {
    const result = await chat.submitConflictResolution(conflicts[index].description, resolutionText);
    if (result && result.type === 'analysis') {
      const updated = reconcileAfterResolution(conflicts, index, result.conflicts || []);
      setConflicts(updated);
    }
  }

  function handleOverride(index) {
    setConflicts((prev) => prev.map((c, i) => (i === index ? { ...c, status: 'overridden' } : c)));
  }

  function handleNoteTaken(index) {
    setConflicts((prev) => prev.map((c, i) => (i === index ? { ...c, status: 'noted' } : c)));
  }

  function handleIgnore(index) {
    setConflicts((prev) => prev.map((c, i) => (i === index ? { ...c, status: 'ignored' } : c)));
  }

  function handleOverrideAll() {
    setConflicts((prev) =>
      prev.map((c) => (c.severity === 'critical' && c.status === 'pending' ? { ...c, status: 'overridden' } : c))
    );
    runState.goToGenerating();
  }

  function handleStartOver() {
    chat.reset();
    setConflicts([]);
    setFeedback(null);
    hasStartedGeneration.current = false;
    runState.startOver();
  }

  // Once every Critical conflict is resolved/overridden, advance
  // automatically — no separate "Continue" click needed.
  useEffect(() => {
    if (runState.screen === 'conflict' && conflicts.length > 0 && isClearedToGenerate(conflicts)) {
      runState.goToGenerating();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conflicts, runState.screen]);

  // Fire the generation call exactly once per entry into 'generating'.
  useEffect(() => {
    if (runState.screen !== 'generating' || hasStartedGeneration.current) return;
    hasStartedGeneration.current = true;
    setGenerationError(null);

    const { config, clarifiedIntent, category } = runState.runData;

    fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        featureInput: config.featureInput,
        clarifiedIntent,
        clarificationChat: chat.history,
        clarificationConflicts: conflicts,
        category,
        priorityModel: config.priorityModel,
        teamSize: config.teamSize,
        sprintCapacity: config.sprintCapacity,
        sprintDuration: config.sprintDuration,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Generation failed.');
        runState.goToOutput(data);
        runState.updateRunData({ runId: data.runId });
      })
      .catch((err) => {
        setGenerationError(err.message);
        hasStartedGeneration.current = false;
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runState.screen]);

  async function handleRefresh() {
    setIsRefreshing(true);
    const { config, clarifiedIntent, runId } = runState.runData;

    try {
      const res = await fetch('/api/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          featureInput: config.featureInput,
          clarifiedIntent,
          clarificationChat: chat.history,
          clarificationConflicts: conflicts,
          priorityModel: config.priorityModel,
          teamSize: config.teamSize,
          sprintCapacity: config.sprintCapacity,
          sprintDuration: config.sprintDuration,
          refreshedFrom: runId ?? null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Refresh failed.');
      runState.updateRunData({ result: data, runId: data.runId });
      setFeedback(null);
    } catch (err) {
      setGenerationError(err.message);
    } finally {
      setIsRefreshing(false);
    }
  }

  // Optimistic — one vote per run, a later vote overwrites. PROJECT.md §6.
  async function handleFeedback(type) {
    const previous = feedback;
    setFeedback(type);
    const { runId } = runState.runData;
    if (!runId) return; // Supabase wasn't reachable at generation time - nothing to persist against.

    try {
      const res = await fetch('/api/feedback', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ runId, feedback: type }),
      });
      if (!res.ok) throw new Error('Feedback failed to save.');
    } catch (err) {
      console.error('[feedback]', err.message);
      setFeedback(previous);
    }
  }

  const showForceChoice = hasExhaustedResolutionRounds(conflicts, MAX_RESOLUTION_ROUNDS);

  return (
    <>
      <Nav />
      <main className={`mx-auto px-8 py-16 ${runState.screen === 'output' ? 'max-w-[760px]' : 'max-w-[700px]'}`}>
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
              onOverride={handleOverride}
              onNoteTaken={handleNoteTaken}
              onIgnore={handleIgnore}
              onOverrideAll={handleOverrideAll}
              onStartOver={handleStartOver}
            />
          </>
        )}

        {runState.screen === 'generating' && (
          <div className="border border-bd rounded-lg bg-sf-raised p-6">
            {generationError ? (
              <>
                <p className="font-body text-sm text-tx-primary">{generationError}</p>
                <button
                  type="button"
                  onClick={handleStartOver}
                  className="mt-4 font-body text-xs font-medium bg-sf-surface border border-bd rounded-sm px-3 py-1.5"
                >
                  Start Over
                </button>
              </>
            ) : (
              <>
                <p className="font-body text-sm text-tx-secondary">Building your sprint plan...</p>
                <p className="font-body text-sm text-tx-primary mt-4">
                  &ldquo;{runState.runData.clarifiedIntent}&rdquo;
                </p>
              </>
            )}
          </div>
        )}

        {runState.screen === 'output' && runState.runData.result && (
          <OutputPanel
            data={runState.runData.result}
            priorityModel={runState.runData.config.priorityModel}
            sprintCapacity={runState.runData.config.sprintCapacity}
            feedback={feedback}
            onFeedback={handleFeedback}
            onRefresh={handleRefresh}
            isRefreshing={isRefreshing}
          />
        )}
      </main>
    </>
  );
}
