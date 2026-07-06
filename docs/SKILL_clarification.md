# SKILL: Clarification + Conflict Detection

## Purpose
SprintForge is a thought partner, not a form processor. Before generating any
sprint plan, it runs a clarification loop — asking targeted questions based on
the feature idea, then analysing responses for conflicts. Only confirmed,
clarified intent proceeds to generation.

This SKILL covers two components that run sequentially:
1. Claude Call 1 — Clarification Mode (AI, multi-turn)
2. Conflict Severity Analyser (rule-based, automatic)

---

## Position in Pipeline

```
User Input → POST /api/clarify → Claude Call 1 (multi-turn) 
          → Conflict Severity Analyser → Confirmed intent 
          → POST /api/generate → Claude Call 2
```

---

## Component 1: Claude Call 1 — Clarification Mode

### Multi-Turn Architecture
Clarification is not a single API call. It is N sequential calls — one per
question-response round.

**State management:**
- Conversation state lives in React state (in-memory, client-side)
- On each user response, the full message array is rebuilt and sent to /api/clarify
- No server-side session required
- State is lost on page refresh — acceptable in v1. User restarts clarification.
- Full message array is stored in `clarification_chat` jsonb column on run completion

**Call sequence:**
```
Round 1: [system prompt + feature input] → Claude returns Question 1 (JSON)
Round 2: [system prompt + feature input + Q1 + A1] → Claude returns Question 2 (JSON)
Round 3: [system prompt + feature input + Q1 + A1 + Q2 + A2] → Claude returns Question 3 (JSON)
Final:   [full history] → Claude returns conflict analysis JSON + clarified_intent
```

### Question Format — Structured JSON (Mandatory)
Claude Call 1 must return structured JSON per question — not free text.
This is required for the UI to render clickable multiple-choice options.
The system prompt enforces this format explicitly.

```json
{
  "type": "question",
  "question": "Who is the primary user of this feature?",
  "options": [
    { "key": "A", "text": "End customer / consumer" },
    { "key": "B", "text": "Internal team / operations" },
    { "key": "C", "text": "Both" },
    { "key": "D", "text": "Other — I'll describe" }
  ],
  "allows_freetext": true
}
```

`allows_freetext: true` enables a text input when user selects the last option.
All other options are clickable only — no typing required.

### Question Generation Rules
Questions must target genuine ambiguities in the specific input.
Claude must not ask generic PM template questions.

Priority order for what to question:
1. Missing user persona (who is this for?)
2. Undefined success metric (how will we know it worked?)
3. Ambiguous scope (what is explicitly in vs out?)
4. Feature complexity / scale (used to estimate SP range for Advisory conflict check)
5. External dependencies with no context

Maximum 3 questions. If fewer genuine ambiguities exist, ask fewer.

### System Prompt — Call 1

The full system prompt is assembled at runtime from three parts (see persona.md):
```
[persona.md] + [Call 1 instructions below] + [run variables]
```

**Call 1 specific instructions (appended after persona):**
```
Your task for this call: ask 2–3 targeted clarifying questions before any
sprint plan is generated. Ask only what is genuinely unclear from this
specific feature idea. Do not ask generic questions that apply to any feature.

Present one question at a time. Wait for a response before proceeding.

CRITICAL: Every question must be returned as valid JSON in this exact format:
{
  "type": "question",
  "question": "Your question here",
  "options": [
    { "key": "A", "text": "Option text" },
    { "key": "B", "text": "Option text" },
    { "key": "C", "text": "Option text" },
    { "key": "D", "text": "Other — I'll describe" }
  ],
  "allows_freetext": true
}

One of your questions must assess feature complexity / scale so you can
estimate whether the total scope is Small (< 20 SP), Medium (20–40 SP),
Large (40–80 SP), or Very Large (> 80 SP).

After all questions are answered, return a final JSON object:
{
  "type": "analysis",
  "complexity_estimate": "Small | Medium | Large | Very Large",
  "category": "Auth | Payments | Dashboard | Notifications | Other",
  "conflicts": [
    {
      "type": "scope | persona | urgency | dependency",
      "description": "plain language description",
      "impact": "what degrades in the output if unresolved"
    }
  ],
  "clarified_intent": "One paragraph. Confirmed, unambiguous feature brief."
}

category: identify the single best category for this feature based on its
primary engineering concern. This is used for admin analytics — be consistent.

Do not include severity in the conflict objects — severity is assigned by a
separate rule-based analyser. Do not self-assess severity.

Feature idea: {{feature_input}}
Sprint capacity: {{sprint_capacity}} SP
Team size: {{team_size}}
```

### Output of Call 1
- Per-round: structured JSON question (rendered as clickable multiple choice in UI)
- Final: analysis JSON containing `complexity_estimate`, `category`, `conflicts[]`, `clarified_intent`

---

## Component 2: Conflict Severity Analyser

### What It Does
Receives Call 1's analysis JSON. Classifies each conflict as Critical or Advisory
using deterministic rules — overriding any implicit severity in Claude's output.
Also runs the complexity-to-SP overflow check using `complexity_estimate`.

### Why Rule-Based (Not AI)
Severity must be predictable and auditable. Claude's self-assessment of severity
is inconsistent across runs. The rule set below produces the same classification
for the same conflict type every time.

---

### SP Overflow Check (Complexity Signal)
SP is unknown at this stage — Effort Estimator runs after Call 2.
Overflow risk is estimated using Claude's `complexity_estimate`.

```
Complexity → Rough SP Range
Small      → < 20 SP
Medium     → 20–40 SP
Large      → 40–80 SP
Very Large → > 80 SP

If rough SP midpoint > 2 × sprint_capacity:
  → Advisory conflict: "This feature may span more sprints than typical.
    Consider scoping it down or increasing sprint capacity."
  → NOT Critical. User can proceed.

Hard SP enforcement happens in Sprint Allocator post-generation.
```

### Critical Conflict Rules
Blocks generation until resolved or explicitly overridden.

| Conflict Type | Rule | Why Critical |
|---|---|---|
| No user persona | No identifiable user in feature description or any clarification answer | User stories cannot be generated — core output breaks |
| Unknown external system | Third-party system referenced with zero context across all clarification answers | Integration tasks cannot be estimated or ordered |
| Urgency-priority mismatch | "ASAP" / "urgent" / "deadline" signals present AND complexity is Large or Very Large | Output priority would contradict stated urgency |

### Advisory Conflict Rules
Surfaced with impact explanation. User can ignore.

| Conflict Type | Rule | Why Advisory |
|---|---|---|
| No success metric | No measurable outcome mentioned anywhere | PRD quality drops but generation remains valid |
| Feature bundling | Multiple distinct features identified in clarification | Sprint plan may be inflated but not broken |
| SP overflow risk | Complexity estimate suggests > 2× sprint capacity | Plan may span many sprints — user should know |
| Third-party tool without specs | Tool named but no API / version / integration detail | Effort estimate will be approximate |

### Conflict Resolution Exit Condition
Maximum 2 resolution rounds per Critical conflict.

```
Round 1: User resolves in chat → Conflict re-evaluated
  → Resolved: generation proceeds
  → Unresolved: Round 2

Round 2: User resolves in chat → Conflict re-evaluated
  → Resolved: generation proceeds
  → Unresolved: Force choice

Force choice (after 2 failed rounds):
  → "Override all remaining conflicts and proceed" (flagged in output + clarification_conflicts)
  → "Start Over" (returns to input screen, feature idea pre-filled)

No infinite loops. No third attempt.
```

### User-Facing Resolution Options

**Critical conflicts:**
- **Resolve** → User answers in chat. Re-evaluated. Max 2 rounds.
- **Override** → Proceeds despite unresolved conflict. Flagged in output and clarification_conflicts.

**Advisory conflicts:**
- **Note Taken** → Stored in clarification_conflicts with status "noted". Shown as caveat in output.
- **Ignore** → Stored in clarification_conflicts with status "ignored". Complete audit trail preserved.

---

### Output of Conflict Severity Analyser

```json
{
  "clarification_conflicts": [
    {
      "type": "persona",
      "description": "No identifiable user persona found.",
      "impact": "User stories cannot be generated without a defined user.",
      "severity": "critical",
      "status": "resolved | overridden | noted | ignored",
      "resolution_rounds": 1
    },
    {
      "type": "sp_overflow",
      "description": "Feature estimated as Large (40–80 SP). Sprint capacity is 40 SP.",
      "impact": "Plan will likely span 2+ sprints.",
      "severity": "advisory",
      "status": "ignored"
    }
  ],
  "cleared_to_generate": true,
  "category": "Auth",
  "clarified_intent": "Stored here and passed to Claude Call 2 as primary context."
}
```

All resolution choices are stored — including "ignored." Status field carries
the complete audit trail: resolved / overridden / noted / ignored.

`clarified_intent` and `category` are written to Supabase immediately —
making them available to subsequent pipeline stages and Refresh.

---

## Implementation Notes
- Claude Call 1 API route: `src/app/api/clarify/route.js`
- Conflict Severity Analyser: `src/logic/conflictAnalyser.js`
- Multi-turn message array built in: `src/hooks/useClarificationChat.js`
- Conflict rules and complexity thresholds: `src/logic/constants.js`
- Full message array written to `clarification_chat` on run save
- `clarified_intent` and `category` written to Supabase before generation begins
- `clarification_conflicts` written to Supabase on run completion
