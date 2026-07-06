# SKILL: Dependency Detector

## Purpose
Orders sub-tasks by technical prerequisite. Ensures the Sprint Allocator
groups work in a sequence that is technically executable — not just capacity-optimal.

---

## Position in Pipeline
Second component in the logic layer. Runs after Effort Estimator.

```
Effort Estimator → Dependency Detector → Priority Scorer → Sprint Allocator
```

---

## Logic

### Dependency Rules

Rules are applied in order. First matching rule wins.

| Rule | Prerequisite | Dependent |
|---|---|---|
| 1 | DB (schema / migration) | API (any endpoint touching that schema) |
| 2 | Auth config | OAuth / SSO callbacks, protected routes |
| 3 | API endpoint | UI component consuming that endpoint |
| 4 | Infrastructure / environment setup | All other tasks |
| 5 | Integration (third-party connection) | Any task consuming that integration |

### How Dependencies Are Detected
The Dependency Detector compares task types and titles across the full
sub-task list using rule matching. It does not use AI inference — rules
are deterministic.

Matching logic:
- Type-level: a task of type `API` always depends on any task of type `DB`
  in the same feature scope
- Title-level: keyword matching for terms like `callback`, `protected`,
  `authenticated`, `consume`, `connect`, `send to`, `fetch from`

### Circular Dependency Handling
If a circular dependency is detected (A depends on B, B depends on A),
the Dependency Detector:
1. Logs the conflict
2. Breaks the cycle by keeping the dependency with the higher SP task
   as the prerequisite
3. Flags the affected tasks with `dependency_note: "cycle resolved"`

---

## Output

```json
{
  "tasks": [
    {
      "id": "task-001",
      "title": "Design user schema",
      "type": "DB",
      "story_points": 8,
      "depends_on": null,
      "order": 1
    },
    {
      "id": "task-002",
      "title": "Build login API endpoint",
      "type": "Auth",
      "story_points": 13,
      "depends_on": "task-001",
      "order": 2
    },
    {
      "id": "task-003",
      "title": "Build login UI form",
      "type": "UI",
      "story_points": 3,
      "depends_on": "task-002",
      "order": 3
    }
  ]
}
```

`order` field drives Sprint Allocator sequencing.
`depends_on` field is displayed on each sub-task card in the output UI.

---

## Implementation Notes
- Lives at: `src/logic/dependencyDetector.js`
- Input: tasks array with story_points from Effort Estimator
- Output: same tasks array with `depends_on`, `order`, and optional
  `dependency_note` fields added
- Ordered task array passed to Sprint Allocator
- Priority Scorer receives the tasks array independently — it does not
  consume dependency graph data. Delivery Risk dimension uses keyword
  detection only (see SKILL_priority.md)
- Dependency rules defined in `src/logic/constants.js`
