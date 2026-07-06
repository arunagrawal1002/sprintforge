# SKILL: Priority Scorer

## Purpose
Assigns a priority tier (P1 / P2 / P3) to each sprint plan run using
one of three selectable models. The model is chosen by the user at input.
All three models normalise to the same output format for consistency
across the admin dashboard and output UI.

---

## Position in Pipeline
Third component in the logic layer. Runs after Dependency Detector.

```
Dependency Detector → Priority Scorer → Sprint Allocator
```

---

## Shared Output Format (All Three Models)

```json
{
  "priority": "P1 | P2 | P3",
  "priority_score": 72.5,
  "priority_model": "RICE | MoSCoW | WeightedScore",
  "priority_reason": "Human-readable explanation of the score and driving factors."
}
```

Priority labels:
- **P1 — Critical:** Must-do this sprint. High impact, time-sensitive, or blocking.
- **P2 — High Value:** Important, schedule within 2 sprints.
- **P3 — Nice to Have:** Low urgency, backlog unless capacity allows.

---

## Model 1: RICE

**Best for:** Data-informed teams. Quantitative. Requires estimating reach.

### Formula
```
RICE Score = (Reach × Impact × Confidence) ÷ Effort
```

### Input Values

| Factor      | Scale | Description |
|-------------|-------|-------------|
| Reach       | 1–10  | How many users affected per sprint period |
| Impact      | 0.25 / 0.5 / 1 / 2 / 3 | Degree of impact on those users |
| Confidence  | 0.5 / 0.8 / 1.0 | Certainty in Reach and Impact estimates |
| Effort      | Total SP from Effort Estimator | Direct input, no estimation needed |

Reach, Impact, and Confidence are derived from the clarified intent and
feature description using keyword detection + Claude Call 2 signal extraction.

### Thresholds

| RICE Score | Priority |
|------------|----------|
| ≥ 40       | P1 Critical |
| 15 – 39    | P2 High Value |
| < 15       | P3 Nice to Have |

---

## Model 2: MoSCoW

**Best for:** Stakeholder alignment. Categorical. Wider org communication.

### Classification Level
MoSCoW classifies at **story level** — each story receives one classification.
Sub-tasks follow their parent story's classification automatically.
Epic priority is derived as the majority classification across all stories.

```
Story level:
  Must Have   → Story is P1 Critical
  Should Have → Story is P2 High Value
  Could Have  → Story is P3 Nice to Have
  Won't Have  → Story and its sub-tasks excluded from sprint groupings

Epic level (derived):
  Majority of stories are Must Have → Epic is P1
  Majority of stories are Should Have → Epic is P2
  Majority of stories are Could Have → Epic is P3
  All stories are Won't Have → Epic excluded entirely (rare edge case)
```

### How Classification Works
Claude Call 2 returns `moscow_classification` per story (see SKILL_generation.md).
Priority Scorer reads this field directly — no additional keyword detection needed
at this stage. The classification is already done.

Priority Scorer maps Claude's classification to the priority tier:

| Claude Output | Priority Tier |
|---|---|
| Must Have | P1 Critical |
| Should Have | P2 High Value |
| Could Have | P3 Nice to Have |
| Won't Have | Excluded |

### Won't Have Handling
Won't Have stories and their sub-tasks are passed to Sprint Allocator with
`excluded: true`. Sprint Allocator places them in the "Not in Scope" section
of the output — visible to the user but not part of any sprint grouping.
The plan is always generated in full. Exclusion happens at the display layer.

### Score Field
MoSCoW does not produce a numeric score. `priority_score` is set to:
- P1 → 100
- P2 → 66
- P3 → 33
For admin consistency only. Not displayed to user.
Never aggregated with RICE or Weighted Score values in System Monitor.

---

## Model 3: Weighted Score

**Best for:** Large organisations, multi-stakeholder prioritisation,
structured decision-making. Most aligned to enterprise practice.

### Formula
```
Final Score = (User Impact × 0.30) + (Business Value × 0.30)
            + (Delivery Risk × 0.25) + (Effort-to-Value × 0.15)
```

### Dimensions

| Dimension        | Weight | Scored 0–10 | Description |
|------------------|--------|-------------|-------------|
| User Impact      | 30%    | 0–10        | Directly affects end-user experience? |
| Business Value   | 30%    | 0–10        | Revenue / retention / compliance signal? |
| Delivery Risk    | 25%    | 0–10        | Is this a blocker for other work? |
| Effort-to-Value  | 15%    | 0–10        | Value extracted per SP (relational — calculated after Effort Estimator runs) |

### Effort-to-Value Calculation
Effort-to-Value is the only relational dimension — it cannot be scored
without Effort Estimator output.

```
Raw ratio = Estimated Business Value score ÷ Total Story Points
Normalised to 0–10 against a reference scale:
  Ratio > 0.5  → 8–10
  Ratio 0.2–0.5 → 4–7
  Ratio < 0.2  → 0–3
```

### Keyword Detection — Per Dimension

**User Impact:**
High (8–10): `login`, `checkout`, `onboarding`, `core`, `primary flow`, `blocking`, `crash`
Medium (4–7): `dashboard`, `notification`, `profile`, `settings`
Low (0–3): `internal`, `backend only`, `admin`, `developer tooling`

**Business Value:**
High (8–10): `revenue`, `payment`, `subscription`, `compliance`, `regulatory`, `churn`, `conversion`
Medium (4–7): `retention`, `engagement`, `referral`, `growth`, `acquisition`
Low (0–3): `minor`, `cosmetic`, `nice to have`, `low demand`

**Delivery Risk:**
High (8–10): `blocks`, `required for`, `foundation`, `all other features depend`, `critical path`
Medium (4–7): `related to`, `enables`, `improves`, `needed before`
Low (0–3): `standalone`, `independent`, `isolated`, `no dependencies`

### Thresholds

| Final Score | Priority |
|-------------|----------|
| 7.0 – 10.0  | P1 Critical |
| 4.0 – 6.9   | P2 High Value |
| 0.0 – 3.9   | P3 Nice to Have |

---

## Implementation Notes
- Lives at: `src/logic/priorityScorer.js`
- Three sub-modules: `riceScorer.js`, `moscowScorer.js`, `weightedScorer.js`
- Model selected by user passed in as parameter — scorer routes to correct module
- All keyword lists defined in `src/logic/constants.js`
- Output passed to Sprint Allocator and stored in Supabase runs table
