'use client';

import { useState } from 'react';

// Multi-turn clarification chat. docs/SKILL_clarification.md, Component 1.
// Renders past Q&A as a transcript, then the live question as clickable
// multiple choice — typing is only required for the "Other" option.
export function ClarificationChat({ history, currentQuestion, isLoading, error, onAnswer }) {
  const [freeText, setFreeText] = useState('');
  const [selectedOther, setSelectedOther] = useState(false);

  function handleOptionClick(option) {
    if (option.text.startsWith('Other')) {
      setSelectedOther(true);
      return;
    }
    onAnswer(option.text);
  }

  function handleFreeTextSubmit(e) {
    e.preventDefault();
    if (!freeText.trim()) return;
    onAnswer(freeText.trim());
    setFreeText('');
    setSelectedOther(false);
  }

  return (
    <div className="flex flex-col gap-4">
      {history.map((turn, i) => (
        <div key={i} className="flex flex-col gap-2">
          <div className="bg-sf-raised border border-bd rounded-lg px-4 py-3">
            <p className="font-body text-sm text-tx-primary">{turn.question.question}</p>
          </div>
          <div className="self-end bg-tx-primary text-white rounded-lg px-4 py-2 max-w-[80%]">
            <p className="font-body text-sm">{turn.answer}</p>
          </div>
        </div>
      ))}

      {isLoading && (
        <p className="font-body text-sm text-tx-secondary">Analysing your feature brief...</p>
      )}

      {error && (
        <p className="font-body text-sm text-tx-primary bg-sf-raised border border-bd-strong rounded-md px-3 py-2">
          {error}
        </p>
      )}

      {!isLoading && currentQuestion && (
        <div className="bg-sf-raised border border-bd rounded-lg px-4 py-3">
          <p className="font-body text-sm text-tx-primary mb-3">{currentQuestion.question}</p>
          <div className="flex flex-col gap-2">
            {(currentQuestion.options || []).map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => handleOptionClick(option)}
                className="text-left font-body text-sm border-[1.5px] border-bd rounded-md px-3 py-2 bg-sf-surface hover:border-tx-primary transition-colors duration-150"
              >
                {option.text}
              </button>
            ))}
          </div>

          {selectedOther && (
            <form onSubmit={handleFreeTextSubmit} className="mt-3 flex gap-2">
              <input
                autoFocus
                value={freeText}
                onChange={(e) => setFreeText(e.target.value)}
                placeholder="Describe..."
                className="flex-1 font-body text-sm p-2 border-[1.5px] border-bd rounded-md outline-none focus:border-tx-primary"
              />
              <button
                type="submit"
                className="font-body text-sm font-semibold bg-tx-primary text-white rounded-md px-4 py-2"
              >
                Send
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
