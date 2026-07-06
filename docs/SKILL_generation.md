# SKILL: Generation

## Purpose
Defines Claude Call 2 — the generation mode call. Receives confirmed, clarified
intent and produces a complete, structured Jira-aligned work breakdown.
This is the most consequential prompt in the system.

Story points, dependencies, priority scores, and sprint assignments are NOT
part of Call 2's output — these are assigned by the logic layer after generation.
Call 2's job is content and structure. The logic layer's job is decisions.

---

## Position in Pipeline

```
Conflict Severity Analyser (cleared_to_generate: true)
        ↓
POST /api/generate
        ↓
Claude Call 2 — Generation Mode
        ↓
Logic Layer (Effort → Dependency → Priority → Sprint)
```

**Refresh flow:** Refresh bypasses Call 1 and the Conflict Severity Analyser.
It reads `clarified_intent` from React state (stored after original generation)
and invokes Call 2 directly via POST /api/refresh.

---

## System Prompt Structure

Assembled at runtime from three parts (see persona.md):
```
[persona.md content]
---
[Call 2 specific instructions below]
---
[Run-specific variables]
```

---

## Call 2 Specific Instructions

```
Your task: generate a complete, structured PRD and Jira-aligned work breakdown
from the confirmed feature brief below.

The clarified_intent is the authoritative brief. Do not invent scope beyond it.
Do not pad with generic content. Every user story must be testable.
Every sub-task must map to a concrete engineering unit of work.

STORY-LEVEL MOSCOW CLASSIFICATION (applies only when priority_model = "MoSCoW"):
Classify each story as Must Have / Should Have / Could Have / Won't Have.
Won't Have stories are still included in your output — they will be excluded
from sprint groupings by the logic layer. Do not exclude them yourself.
If priority_model is RICE or WeightedScore, set moscow_classification to null
for all stories.

CATEGORY: Identify the single best category for this feature from:
Auth, Payments, Dashboard, Notifications, Other.
Base this on the primary engineering concern of the feature.

CRITICAL: Return ONLY valid JSON matching the exact schema below.
No preamble. No markdown. No explanation. Raw JSON only.

Feature brief (clarified_intent): {{clarified_intent}}
Priority model selected: {{priority_model}}
Team size: {{team_size}}
Sprint capacity: {{sprint_capacity}} SP
```

---

## Mandatory Output Schema

```json
{
  "category": "Auth | Payments | Dashboard | Notifications | Other",
  "epic": {
    "name": "Short descriptive name for this feature",
    "prd": {
      "problem_statement": "One sentence. What problem does this solve?",
      "goal": "One sentence. What is the desired outcome?",
      "success_metric": "One concrete, measurable metric.",
      "in_scope": ["Item 1", "Item 2"],
      "out_of_scope": ["Item 1", "Item 2"]
    },
    "stories": [
      {
        "id": "story-001",
        "title": "As a [user], I want [capability] so that [outcome]",
        "moscow_classification": "Must Have | Should Have | Could Have | Won't Have | null",
        "acceptance_criteria": [
          "Criterion 1 — written as a testable condition",
          "Criterion 2",
          "Criterion 3"
        ],
        "subtasks": [
          {
            "id": "task-001",
            "title": "Descriptive engineering task name",
            "type": "UI | API | DB | Auth | Integration"
          },
          {
            "id": "task-002",
            "title": "Second task",
            "type": "API"
          }
        ]
      }
    ]
  }
}
```

### Schema Rules

**category** — one value only. Assigned at Epic level. Identifies the primary
engineering domain of the feature.

**epic.name** — short, noun-phrase. "Social Login via OAuth" not
"Implement the social login feature using OAuth providers."

**prd.success_metric** — must be measurable. "Improve UX" is rejected.
"Reduce login drop-off rate by 15%" is correct.

**stories** — minimum 1, maximum 5 per Epic. Each story represents a distinct
user workflow or persona interaction. Do not create stories for infrastructure
tasks — those belong as sub-tasks.

**moscow_classification** — required for MoSCoW model. null for RICE and
WeightedScore. Do not omit the field — set it to null explicitly.

**acceptance_criteria** — minimum 2, maximum 4 per story. Written as
testable conditions, not aspirations. "User can log in with Google account
and is redirected to dashboard within 3 seconds" — not "login works."

**subtasks** — minimum 1, maximum 6 per story. Each subtask is a discrete
engineering unit of work. type must be exactly one of: UI / API / DB / Auth
/ Integration. Do not create subtasks for testing, documentation, or
project management activities.

**subtask.id** — unique across the entire output. Format: task-001, task-002.
Sequential across all stories — do not restart numbering per story.

---

## What Call 2 Does NOT Assign

The following are assigned by the logic layer after Call 2 returns.
Do not include them in the output JSON:

- Story points (assigned by Effort Estimator)
- depends_on / order (assigned by Dependency Detector)
- priority / priority_score (assigned by Priority Scorer)
- sprint number (assigned by Sprint Allocator)
- sprint_start_date / sprint_end_date (assigned by Sprint Allocator)

---

## Refresh Invocation

Refresh calls Call 2 with the same clarified_intent from the original run.
The API route differs (`/api/refresh` vs `/api/generate`) but the Claude
call itself is identical.

Refresh creates a new run record with:
- `refreshed_from` = original run ID (from React state)
- `clarified_intent` = same value as original
- All other fields regenerated fresh

---

## Implementation Notes
- API route (original): `src/app/api/generate/route.js`
- API route (refresh): `src/app/api/refresh/route.js`
- clarified_intent source: React state (both original and refresh in v1)
- response.epic stored in `prd_output` (prd object) and `tasks_output` (stories + subtasks)
- response.category stored in `category` column
- response parsed and validated before passing to logic layer
- If JSON parse fails: return error to UI, do not proceed to logic layer
