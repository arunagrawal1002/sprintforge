// Claude Call 2 — Generation Mode.
// Full spec: docs/SKILL_generation.md
//
// getCall2Instructions() returns the Call-2-specific instructions block
// (task framing + mandatory output schema + run variables), appended after
// the persona per docs/persona.md's injection order.
//
// Story points, dependencies, priority scores, and sprint assignments are
// NOT part of this call's output - the logic layer (src/logic/**) assigns
// those after Call 2 returns.
export function getCall2Instructions({ clarifiedIntent, priorityModel, teamSize, sprintCapacity }) {
  return `Your task: generate a complete, structured PRD and Jira-aligned work breakdown
from the confirmed feature brief below.

The clarified_intent is the authoritative brief. Do not invent scope beyond it.
Do not pad with generic content. Every user story must be testable.
Every sub-task must map to a concrete engineering unit of work.

STORY-LEVEL MOSCOW CLASSIFICATION (applies only when priority_model = "MoSCoW"):
Classify each story as Must Have / Should Have / Could Have / Won't Have.
Won't Have stories are still included in your output - they will be excluded
from sprint groupings by the logic layer. Do not exclude them yourself.
If priority_model is RICE or WeightedScore, set moscow_classification to null
for all stories.

CATEGORY: Identify the single best category for this feature from:
Auth, Payments, Dashboard, Notifications, Other.
Base this on the primary engineering concern of the feature.

CRITICAL: Return ONLY valid JSON matching the exact schema below.
No preamble. No markdown. No explanation. Raw JSON only.

Mandatory output schema:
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
          "Criterion 1 - written as a testable condition",
          "Criterion 2",
          "Criterion 3"
        ],
        "subtasks": [
          { "id": "task-001", "title": "Descriptive engineering task name", "type": "UI | API | DB | Auth | Integration" },
          { "id": "task-002", "title": "Second task", "type": "API" }
        ]
      }
    ]
  }
}

Schema rules:
- category: one value only, assigned at Epic level.
- epic.name: short, noun-phrase ("Social Login via OAuth", not "Implement the
  social login feature using OAuth providers").
- prd.success_metric: must be measurable. "Improve UX" is rejected. "Reduce
  login drop-off rate by 15%" is correct.
- stories: minimum 1, maximum 5 per Epic. Each represents a distinct user
  workflow or persona interaction. Do not create stories for infrastructure
  tasks - those belong as sub-tasks.
- moscow_classification: required (explicitly, not omitted) for MoSCoW model.
  null for RICE and WeightedScore.
- acceptance_criteria: minimum 2, maximum 4 per story, written as testable
  conditions, not aspirations.
- subtasks: minimum 1, maximum 6 per story. type must be exactly one of
  UI / API / DB / Auth / Integration. No subtasks for testing, documentation,
  or project management activities.
- subtask.id: unique across the entire output, sequential across all
  stories (task-001, task-002, ... - do not restart numbering per story).

Do NOT include story points, depends_on/order, priority/priority_score,
sprint number, or sprint dates. Those are assigned by the logic layer after
this call returns.

Feature brief (clarified_intent): ${clarifiedIntent}
Priority model selected: ${priorityModel}
Team size: ${teamSize}
Sprint capacity: ${sprintCapacity} SP`;
}
