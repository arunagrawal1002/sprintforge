import { PERSONA } from './persona';
import { getCall1Instructions } from './call1';
import { getCall2Instructions } from './call2';

// assemblePrompt(callType, variables) -> full system prompt string.
//
// Injection order (see docs/persona.md "Injection Points"):
//   [persona.md content]
//   ---
//   [SKILL-specific instructions for this call, incl. run-specific variables]
//
// callType: 'clarify' (Call 1) | 'generate' (Call 2, also used by /api/refresh)
export function assemblePrompt(callType, variables = {}) {
  let instructions;

  switch (callType) {
    case 'clarify':
      instructions = getCall1Instructions(variables);
      break;
    case 'generate':
      instructions = getCall2Instructions(variables);
      break;
    default:
      throw new Error(`assemblePrompt: unknown callType "${callType}". Expected "clarify" or "generate".`);
  }

  return `${PERSONA}\n\n---\n\n${instructions}`;
}
