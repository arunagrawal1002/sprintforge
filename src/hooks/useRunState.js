'use client';

import { useCallback, useState } from 'react';

// Screen state machine for /plan. PROJECT.md §10 "User Journey":
//   input -> chat -> conflict (conditional) -> generating -> output
//
// This hook only owns *which screen* is active and the accumulated run
// data needed by later screens (config, clarified_intent, conflicts,
// generated result). It doesn't call any APIs itself — that's
// useClarificationChat's job (chat/conflict screens) and, from the next
// build stage, the generation call (generating screen).
export function useRunState() {
  const [screen, setScreen] = useState('input'); // input | chat | conflict | generating | output
  const [runData, setRunData] = useState({});

  const goToChat = useCallback((config) => {
    setRunData((d) => ({ ...d, config }));
    setScreen('chat');
  }, []);

  const goToConflict = useCallback((conflictData) => {
    setRunData((d) => ({ ...d, ...conflictData }));
    setScreen('conflict');
  }, []);

  const goToGenerating = useCallback(() => {
    setScreen('generating');
  }, []);

  const goToOutput = useCallback((result) => {
    setRunData((d) => ({ ...d, result }));
    setScreen('output');
  }, []);

  const updateRunData = useCallback((patch) => {
    setRunData((d) => ({ ...d, ...patch }));
  }, []);

  const startOver = useCallback(() => {
    setRunData({});
    setScreen('input');
  }, []);

  return { screen, runData, goToChat, goToConflict, goToGenerating, goToOutput, updateRunData, startOver };
}
