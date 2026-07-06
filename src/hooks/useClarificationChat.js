'use client';

import { useCallback, useRef, useState } from 'react';

// Owns the multi-turn message array for Claude Call 1 and drives
// POST /api/clarify one round at a time. No server-side session — this
// hook's state *is* the session (docs/SKILL_clarification.md: "State is
// lost on page refresh — acceptable in v1").
//
// `history` here is exactly what gets written to the `clarification_chat`
// jsonb column once a run is saved (wired in the database-integration stage).
export function useClarificationChat() {
  const [history, setHistory] = useState([]); // [{ question, answer }]
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const configRef = useRef(null); // { featureInput, sprintCapacity, teamSize }

  const callClarify = useCallback(async (historyForCall, forceAnalysis = false) => {
    const config = configRef.current;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/clarify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...config, history: historyForCall, forceAnalysis }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Clarification request failed.');

      if (data.type === 'analysis') {
        setCurrentQuestion(null);
        setAnalysis(data);
      } else {
        setCurrentQuestion(data);
      }
      return data;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const start = useCallback(
    async ({ featureInput, sprintCapacity, teamSize }) => {
      configRef.current = { featureInput, sprintCapacity, teamSize };
      setHistory([]);
      setAnalysis(null);
      setCurrentQuestion(null);
      return callClarify([]);
    },
    [callClarify]
  );

  const submitAnswer = useCallback(
    async (answerText) => {
      if (!currentQuestion) return;
      const nextHistory = [...history, { question: currentQuestion, answer: answerText }];
      setHistory(nextHistory);
      return callClarify(nextHistory);
    },
    [callClarify, currentQuestion, history]
  );

  // Used by ConflictPanel's "Resolve" action — sends the user's resolution
  // as a fresh turn and forces Claude straight back into analysis mode
  // instead of asking another generic question.
  const submitConflictResolution = useCallback(
    async (conflictDescription, resolutionText) => {
      const syntheticQuestion = {
        type: 'question',
        question: `Resolving conflict: ${conflictDescription}`,
      };
      const nextHistory = [...history, { question: syntheticQuestion, answer: resolutionText }];
      setHistory(nextHistory);
      return callClarify(nextHistory, true);
    },
    [callClarify, history]
  );

  const reset = useCallback(() => {
    configRef.current = null;
    setHistory([]);
    setCurrentQuestion(null);
    setAnalysis(null);
    setError(null);
  }, []);

  return {
    config: configRef.current,
    history,
    currentQuestion,
    analysis,
    isLoading,
    error,
    start,
    submitAnswer,
    submitConflictResolution,
    reset,
  };
}
