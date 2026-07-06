# SKILL: Sprint Allocator

## Purpose
Groups sub-tasks into numbered sprints. Respects dependency order,
sprint capacity, and priority — producing a physically executable,
capacity-aware sprint plan.

---

## Position in Pipeline
Last component in the logic layer. Runs after Priority Scorer.
Its output drives the final structured output rendered in the UI.

```
Priority Scorer → Sprint Allocator → Structured Output
```

---

## Inputs

| Input | Source |
|---|---|
| Ordered task list with `order` and `depends_on` | Dependency Detector |
| Story points per task | Effort Estimator |
| Sprint capacity (SP) | User input (default: 40) |
| Priority (P1 / P2 / P3) per task | Priority Scorer |

---

## Allocation Rules

Applied in this sequence:

**Step 1 — Build dependency chains**
Traverse the task list from Dependency Detector and group tasks into
dependency chains. A chain is a sequence of tasks where each depends on
the previous (A → B → C). Tasks with no dependencies form single-task chains.

```
Example input:
  task-001 (DB, no dependency)
  task-002 (Auth, depends on task-001)
  task-003 (UI, depends on task-002)
  task-004 (API, no dependency)
  task-005 (UI, depends on task-004)

Chains produced:
  Chain 1: task-001 → task-002 → task-003
  Chain 2: task-004 → task-005
```

**Step 2 — Sort chains by lead task priority**
Order chains by the priority of their first available (unblocked) task.
P1 chains allocated before P2 chains, P2 before P3.
Within the same priority tier, chains are ordered by total SP descending
(heavier work earlier).

**Step 3 — Allocate tasks to sprints**
Process tasks chain by chain, in chain order:
- Maintain dependency order within each chain (task-001 before task-002)
- Fill current sprint to capacity before opening a new sprint
- Never place a task in the same sprint as an unresolved dependency
- Move to next chain when current chain's next task would overflow sprint capacity

**Step 4 — Respect sprint capacity**
No sprint may exceed configured capacity (default: 40 SP).
If a task does not fit, open a new sprint. Tasks are never split.

**Step 5 — Won't Have exclusion (MoSCoW only)**
Stories and sub-tasks with `excluded: true` (Won't Have) are placed in a
separate "Not in Scope" section. Never allocated to any sprint.

---

## Sprint Capacity Check

Before allocation begins, the allocator runs a post-generation capacity check.
This is not a blocker — generation has already completed. This check produces
warnings shown on the output screen, not gates that stop generation.

```
If total_story_points > 2 × sprint_capacity:
  → Output warning: "This feature requires [N] sprints at your current capacity.
    Consider splitting the feature or increasing sprint capacity."
  → Allocation proceeds across as many sprints as needed.
  → Warning stored in sprint_warnings column with severity: advisory.

If total_story_points > sprint_capacity but ≤ 2 × sprint_capacity:
  → Informational note: "This feature spans [N] sprints."
  → No warning. Normal behaviour.
```

Note: Advisory overflow risk is surfaced earlier via complexity estimate during
Call 1 (see SKILL_clarification.md). By the time Sprint Allocator runs, the
user has already been informed. This check is a final confirmation, not a surprise.

---

## Sprint Date Projection

Sprint Allocator projects start and end dates for each sprint using
`sprint_duration` from user input and today's date as the anchor.

```
sprint_duration_days = sprint_duration × 7

Sprint 1:
  start_date = today
  end_date   = today + sprint_duration_days - 1

Sprint 2:
  start_date = Sprint 1 end_date + 1
  end_date   = Sprint 2 start_date + sprint_duration_days - 1

Sprint N:
  start_date = Sprint (N-1) end_date + 1
  end_date   = Sprint N start_date + sprint_duration_days - 1
```

Displayed on each sprint header in the output UI:
```
Sprint 1 — 34 / 40 SP  |  14 Jul – 27 Jul
```

Dates are projections only. A caveat is shown on the output:
*"Sprint dates projected from today. Adjust to your actual sprint calendar."*

`sprint_start_date` and `sprint_end_date` are stored per sprint inside
the `sprint_plan` jsonb column — not as separate schema columns.

---

## Output

```json
{
  "sprint_count": 2,
  "sprints": [
    {
      "sprint_number": 1,
      "capacity": 40,
      "allocated_sp": 34,
      "remaining_sp": 6,
      "start_date": "2026-07-06",
      "end_date": "2026-07-19",
      "tasks": [
        {
          "id": "task-001",
          "title": "Design user schema",
          "type": "DB",
          "story_points": 8,
          "depends_on": null,
          "sprint": 1
        },
        {
          "id": "task-002",
          "title": "Build login API endpoint",
          "type": "Auth",
          "story_points": 13,
          "depends_on": "task-001",
          "sprint": 1
        },
        {
          "id": "task-003",
          "title": "Build login UI form",
          "type": "UI",
          "story_points": 3,
          "depends_on": "task-002",
          "sprint": 1
        }
      ]
    },
    {
      "sprint_number": 2,
      "capacity": 40,
      "allocated_sp": 21,
      "remaining_sp": 19,
      "start_date": "2026-07-20",
      "end_date": "2026-08-02",
      "tasks": [...]
    }
  ],
  "not_in_scope": []
}
```

`sprint_count` is stored in Supabase runs table.
`sprint_plan` jsonb column receives the full sprints array.

---

## Display in Output UI

Each sprint renders as a labelled group with projected dates:

```
Sprint 1 — 34 / 40 SP  |  6 Jul – 19 Jul
┌─────────────────────────────────────────┐
│ Design user schema              DB  8SP │
│ Build login API               Auth 13SP │
│ Build login UI form             UI  3SP │
└─────────────────────────────────────────┘

Sprint 2 — 21 / 40 SP  |  20 Jul – 2 Aug
┌─────────────────────────────────────────┐
│ ...                                     │
└─────────────────────────────────────────┘

⚠ Sprint dates projected from today. Adjust to your actual sprint calendar.
```

Note: Priority is shown at Epic level only (badge on Epic header).
Sub-tasks do not display priority badges — they inherit from the Epic.
Sprint ordering already reflects priority via chain sorting in Step 2.

---

## Implementation Notes
- Lives at: `src/logic/sprintAllocator.js`
- Receives full task array sorted by `order` field
- Sprint capacity read from run config, not hardcoded
- `sprint_count` and `sprint_plan` written to Supabase on run completion
- Capacity constants (default values) in `src/logic/constants.js`
