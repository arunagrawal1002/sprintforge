# SprintForge — Project Documentation

---

## 0. Why We Built This

### The Assignment Reason
Airtribe Track 1 — PRD → Sprint Planner. Requires a full-stack AI-powered workflow
system demonstrating frontend, backend, logic layer, database, admin dashboard, and
staged version control. SprintForge fulfils every criterion.

### What It Demonstrates
The rubric evaluates system thinking, not just coding ability. SprintForge is
deliberately structured to show:
- AI as one component inside a larger decision pipeline — not the whole product
- A rule-based logic layer that visibly and demonstrably changes output
- A thought-partner interaction model — not a form-submit-and-hope experience
- End-to-end data flow: input → clarification → conflict detection → generation →
  storage → monitoring
- Version-controlled, staged development discipline across 7 commits

### Why This Track
Building a PRD and sprint planning tool is not an arbitrary choice. It signals
understanding of the problem being automated — a credibility signal for anyone
positioning as an AI Product Manager.

### The Genuine Product Belief
PM bandwidth spent on formatting and structuring is PM bandwidth not spent on
thinking and deciding. A junior PM and a senior PM should not produce structurally
different outputs from the same feature idea. The structure should be consistent
and systematic. The thinking should be the differentiator, not the template.

SprintForge makes the structure free so the thinking can be the focus.

---

## 1. Product

**Name:** SprintForge
**Type:** AI-powered PRD and sprint planning tool
**Framing:** Personal / indie project

**Problem:**
Product teams waste 2–4 hours per feature converting raw ideas into structured
sprint-ready plans. Output quality varies by person. Effort estimation is
inconsistent. Sprint grouping ignores dependencies. No systematic logic —
just experience and intuition.

**Solution:**
Plain-language feature idea goes in. A structured, sprint-ready Jira-aligned
plan comes out — in seconds. Before generating, SprintForge acts as a thought
partner: it asks clarifying questions, detects conflicts, and surfaces them with
severity and impact context before proceeding. AI generates the content.
A rule-based logic layer makes the decisions.

**Target User:**
PMs, founders, early-stage startup teams (2–5 devs), scrum teams needing fast
structured planning without heavyweight tooling.

---

## 2. User Input

| Field                | Type           | Default | Notes                           |
|----------------------|----------------|---------|---------------------------------|
| Feature idea         | Text area       | —       | Required. Plain language.       |
| Team size            | Number          | 2       | Configurable                    |
| Sprint duration      | Number (weeks)  | 2       | Configurable                    |
| Sprint capacity      | Number (SP)     | 40      | 2 people × 2 weeks ≈ 40 SP     |
| Prioritisation model | Dropdown        | RICE    | RICE / MoSCoW / Weighted Score  |

---

## 3. System Flow

```
LANDING PAGE (/)
        ↓ (CTA: Start Planning → /plan)
User types feature idea + selects config + selects priority model (/plan)
        ↓
POST /api/clarify
        ↓
Claude Call 1 — Clarification Mode
  Generates 2–3 targeted questions based on feature idea
  User responds conversationally (chat interface)
  Claude identifies conflicts across: scope, capacity, persona, urgency
  Returns: complexity_estimate, category, conflicts[], clarified_intent
        ↓
Conflict Severity Analyser (rule-based, automatic)
  Critical → blocks generation until resolved or explicitly overridden
  Advisory → shown with impact explanation, user can ignore
  All resolutions stored in clarification_conflicts
        ↓
Confirmed, clarified intent (original input + full chat history as context)
        ↓
POST /api/generate
        ↓
Claude Call 2 — Generation Mode
  Full clarified context passed in
  Returns PRD + Epic / Story / Sub-task structure + category
        ↓
Logic Layer (sequential):
  1. Effort Estimator      → story points per sub-task
  2. Dependency Detector   → task ordering by prerequisite
  3. Priority Scorer       → selected model → P1 / P2 / P3
  4. Sprint Allocator      → sprint groupings with projected dates
        ↓
Supabase — stores full run
        ↓
Structured Output (Jira-style UI at /plan)
  Action bar: Copy (Markdown) | 👍 | 👎 | Refresh
        ↓
/admin/runs    ← Sprint Runs (localhost only)
/admin/monitor ← System Monitor (localhost only)
```

---

## 4. Logic Layer — All Components

Each component has its own SKILL file in /docs.

| # | Component                  | SKILL File                  | Runs When                          |
|---|----------------------------|-----------------------------|------------------------------------|
| — | Claude Call 2 Generation   | SKILL_generation.md         | After conflicts cleared, before logic layer |
| 1 | Conflict Severity Analyser | SKILL_clarification.md      | After Claude Call 1                |
| 2 | Effort Estimator           | SKILL_effort.md             | First, after Claude Call 2         |
| 3 | Dependency Detector        | SKILL_dependency.md         | Second, after Effort Estimator     |
| 4 | Priority Scorer            | SKILL_priority.md           | Third, after Dependency Detector   |
| 5 | Sprint Allocator           | SKILL_sprint.md             | Last, after Priority Scorer        |

---

## 5. Output Structure — Jira-Aligned

```
EPIC
├── Name
├── Priority (P1 / P2 / P3) ← single source of truth for entire feature
├── Priority Model Used
├── Priority Score + Reasoning
├── Total Story Points
├── Sprint Count
└── Category (Auth / Payments / Dashboard / Notifications / Other)

  STORY (per user workflow / persona)
  ├── "As a [user], I want [capability] so that [outcome]"
  ├── MoSCoW tag (Must Have / Should Have / Could Have) — MoSCoW model only
  ├── Story Points | Sprint | Sprint Dates
  ├── Status: To Do
  └── Acceptance Criteria (2–3 bullets)

    SUB-TASK (per engineering unit of work)
    ├── Title
    ├── Type: UI / API / DB / Auth / Integration
    ├── Story Points
    ├── Sprint
    ├── Depends on: [Sub-task name or None]
    └── Status: To Do

  NOT IN SCOPE (MoSCoW only — Won't Have stories)
  └── Story titles listed with rationale. No sub-tasks shown.
```

Priority cascade rule: Epic priority is the single source of truth.
Stories and sub-tasks inherit it. No independent priority shown at lower levels.
MoSCoW model additionally shows per-story classification tags.
No raw JSON visible to the user at any point.

---

## 6. Output Actions

Available on every generated output screen. One action bar, four controls.

| Action | What it does |
|---|---|
| **Copy** | Copies full sprint plan as Markdown to clipboard. Markdown chosen for LLM compatibility, Jira/Notion paste-ability, and universal readability. |
| **👍** | Marks run as positive feedback. Stored in `feedback` column. One vote per run — subsequent vote overwrites. |
| **👎** | Marks run as negative feedback. Same storage behaviour as 👍. |
| **Refresh** | Regenerates from stored `clarified_intent`. Skips clarification loop entirely. Runs Claude Call 2 + full logic layer again with same confirmed brief. Creates a new run record. Previous run preserved. |

**Markdown Export Structure:**
```markdown
# Epic: [Feature Name]
Priority: P1 | Model: RICE | Total: 34 SP | Sprints: 2

## Story 1: As a [user], I want [capability] so that [outcome]
**Acceptance Criteria:**
- Criteria 1
- Criteria 2

### Sub-tasks
| Task | Type | SP | Sprint | Depends On |
|------|------|----|--------|------------|
| Design user schema | DB | 8 | 1 | — |
| Build login API | Auth | 13 | 1 | Design user schema |
| Build login UI | UI | 3 | 2 | Build login API |
```

---

## 7. Admin

Routes: `/admin` → `/admin/runs` → `/admin/monitor`
Access: **localhost only.** Blocked entirely in production via Next.js middleware.
Shared layout (`src/app/admin/layout.js`) provides nav between routes.
`/admin` redirects to `/admin/runs` by default.

**`/admin/runs` — Sprint Runs**
- All generated runs in sortable table
- Columns: timestamp, feature idea (truncated), model used, priority, SP total, sprint count
- View button → expands full run detail: clarification chat history, clarification
  conflicts, sprint warnings, full Jira output, sprint plan with projected dates
- Feedback (👍 / 👎) visible inside expanded run detail — not as a table column
- Filter by: priority / model / category

**`/admin/monitor` — System Monitor**
- Total runs, runs this week
- Average SP per run, average sprints per run
- Priority distribution: P1 / P2 / P3 counts (categorical — safe to aggregate across models)
- Prioritisation model usage: RICE / MoSCoW / Weighted Score breakdown
- Feature category breakdown: bar chart
- Feedback distribution: 👍 / 👎 / No feedback counts
- **Critical constraint:** Numeric priority scores are never aggregated across models.
  RICE (0–100+), MoSCoW (pseudo 33/66/100), and Weighted Score (0–10) are
  incompatible scales. Score-based stats are filtered per model only.

**Admin middleware redirect:**
`/admin` blocked in production via Next.js middleware.
Redirect target: `/` (homepage) with 403 status in response headers.
No custom error page required for v1.

---

## 8. Stack

| Layer              | Tool                           |
|--------------------|--------------------------------|
| Frontend + Backend | Next.js (React + API routes)   |
| AI                 | Claude API — claude-sonnet-4-6 |
| Database           | Supabase (PostgreSQL)          |
| Hosting            | Vercel                         |
| Version Control    | GitHub                         |

---

## 9. Database Schema

**Table: `runs`**

| Column             | Type      | Notes                                        |
|--------------------|-----------|----------------------------------------------|
| id                 | uuid      | Primary key, auto-generated                       |
| created_at         | timestamp | Auto                                              |
| user_id            | uuid      | Nullable in v1. Populated in v2 (Supabase Auth)   |
| feature_input      | text      | Raw user input                                    |
| clarified_intent   | text      | Confirmed brief after clarification. Used by Refresh to skip Call 1. |
| clarification_chat      | jsonb     | Full multi-turn chat history from Call 1. Shown in admin full run view. |
| clarification_conflicts | jsonb     | Conflicts from Call 1 with severity and resolution status (resolved/overridden/noted/ignored). Written by Conflict Severity Analyser. |
| sprint_warnings         | jsonb     | SP overflow warnings from Sprint Allocator. Separate concern from clarification conflicts. |
| team_size          | integer   | Default 2                                         |
| sprint_capacity    | integer   | Default 40                                        |
| sprint_duration    | integer   | Default 2 (weeks). Used by Sprint Allocator to project sprint start/end dates. |
| priority_model     | text      | RICE / MoSCoW / WeightedScore                     |
| priority           | text      | P1 / P2 / P3                                      |
| priority_score     | float     | Numeric score from selected model. Never aggregated cross-model. |
| priority_reason    | text      | Human-readable reasoning                          |
| total_story_points | integer   | Sum across all sub-tasks                          |
| sprint_count       | integer   | Number of sprints generated                       |
| category           | text      | Auth / Payments / Dashboard / Other               |
| feedback           | text      | positive / negative / null. One vote per run.     |
| refreshed_from     | uuid      | References parent run id if this is a Refresh run. Null for original runs. |
| prd_output         | jsonb     | Full PRD from Claude                              |
| tasks_output       | jsonb     | Epic → Story → Sub-task structure                 |
| sprint_plan        | jsonb     | Sprint groupings with SP totals                   |

**Indexes:** Deferred for v1 (table volume acceptable for assignment scope).
Required before v2: index on `priority`, `priority_model`, `category`, `created_at`, `feedback`.

---

## 10. User Journey — Screens and States

```
1. LANDING PAGE (/)
   Value proposition + CTA → "Start Planning" → /plan

2. INPUT STATE (/plan)
   Feature idea text area + config fields + model selector
   Submit → triggers clarification flow

3. CLARIFICATION CHAT STATE (/plan)
   Claude asks 2–3 targeted questions (clickable multiple choice)
   User responds — types only when selecting "Other"
   Claude analyses for conflicts, returns category + clarified_intent

4. CONFLICT STATE (/plan — conditional)
   ├── None detected → skip to state 5
   ├── Advisory only → shown with impact, user: Note Taken | Ignore → state 5
   └── Critical → shown with severity, user: Resolve in chat | Override → state 5
       Max 2 resolution rounds. After 2 failures: Override or Start Over.

5. GENERATING STATE (/plan)
   Loading indicator
   Context message: what's being built

6. OUTPUT STATE (/plan)
   Jira-aligned Epic → Story → Sub-task with sprint dates
   Priority badge + model + reasoning at Epic level
   Sprint groupings with projected start/end dates
   Action bar: Copy (Markdown) | 👍 | 👎 | Refresh

7. ADMIN — localhost only, blocked in production
   /admin          → redirects to /admin/runs
   /admin/runs     → Sprint Runs: sortable table + expanded run detail
   /admin/monitor  → System Monitor: stats cards + charts + feedback distribution
   Shared layout: admin nav between routes
```

---

## 11. Build Stages — 7 Commits

| #  | Commit                              | Folders Primarily Touched | What Gets Built |
|----|--------------------------------------|---------------------------|-----------------|
| 1  | `init: project scaffold`             | root, `src/lib/`, `src/prompts/`, `src/middleware.js` | Next.js setup, Vercel config, Supabase + Anthropic clients, prompt modules, `.env.example`, middleware skeleton |
| 2  | `feat: landing page + input UI`      | `src/app/page.js`, `src/app/plan/`, `src/components/landing/`, `src/components/tool/InputForm.jsx` | Landing page (/), input form at /plan, config fields, model selector, chat shell |
| 3  | `feat: clarification + conflict`     | `src/app/api/clarify/`, `src/logic/conflictAnalyser.js`, `src/components/tool/ClarificationChat.jsx`, `src/components/tool/ConflictPanel.jsx`, `src/hooks/` | Claude Call 1, multi-turn state, conflict severity analyser, resolution UX, max 2 rounds exit |
| 4  | `feat: AI generation layer`          | `src/app/api/generate/`, `src/app/api/refresh/`, `src/components/tool/OutputPanel.jsx`, `src/components/output/` | Claude Call 2, full output components, Refresh route, action bar |
| 5  | `feat: smart logic layer`            | `src/logic/` (all files + `src/logic/scorers/`) | Effort → Dependency → Priority (3 models + scorers) → Sprint Allocator with date projection |
| 6  | `feat: database integration`         | `src/lib/supabase.js`, `src/app/api/feedback/` | Supabase schema, store every run, retrieve for admin, feedback PATCH route |
| 7  | `feat: admin dashboard`              | `src/app/admin/` (layout + runs + monitor), `src/components/admin/` | /admin/runs, /admin/monitor, shared layout, middleware enforcement, full run detail with chat history |

---

## 12. Project Structure

```
sprintforge/
│
├── .env.example                          ← ANTHROPIC_API_KEY, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY
├── .gitignore
├── next.config.js
├── package.json
├── tailwind.config.js
│
├── PROJECT.md                            ← This file
├── docs/                                 ← Human-readable reference only. Not read at runtime.
│   ├── persona.md
│   ├── SKILL_clarification.md
│   ├── SKILL_generation.md
│   ├── SKILL_effort.md
│   ├── SKILL_dependency.md
│   ├── SKILL_priority.md
│   └── SKILL_sprint.md
│
└── src/
    │
    ├── middleware.js                      ← Blocks /admin in production → redirects to / with 403
    │
    ├── app/                              ← Next.js App Router
    │   ├── layout.js                     ← Root layout, global styles
    │   ├── page.js                       ← Landing page (/)
    │   │
    │   ├── plan/
    │   │   └── page.js                   ← Main tool (/plan)
    │   │
    │   ├── admin/
    │   │   ├── layout.js                 ← Shared admin layout + nav between tabs
    │   │   ├── page.js                   ← Redirects to /admin/runs
    │   │   ├── runs/
    │   │   │   └── page.js               ← Sprint Runs (/admin/runs)
    │   │   └── monitor/
    │   │       └── page.js               ← System Monitor (/admin/monitor)
    │   │
    │   └── api/
    │       ├── clarify/
    │       │   └── route.js              ← POST: Claude Call 1 (multi-turn clarification)
    │       ├── generate/
    │       │   └── route.js              ← POST: Claude Call 2 (generation)
    │       ├── refresh/
    │       │   └── route.js              ← POST: Call 2 with stored clarified_intent
    │       └── feedback/
    │           └── route.js              ← PATCH: 👍 / 👎 on run record
    │
    ├── components/
    │   ├── landing/
    │   │   └── Hero.jsx                  ← Value proposition + CTA → /plan
    │   │
    │   ├── tool/
    │   │   ├── InputForm.jsx             ← Feature idea + config fields + model selector
    │   │   ├── ClarificationChat.jsx     ← Multi-turn chat, clickable multiple choice
    │   │   ├── ConflictPanel.jsx         ← Severity, impact, resolve/override/ignore UX
    │   │   ├── GeneratingState.jsx       ← Loading indicator + context message
    │   │   └── OutputPanel.jsx           ← Orchestrates all output components
    │   │
    │   ├── output/                       ← Reused in tool (/plan) and admin RunDetail
    │   │   ├── EpicCard.jsx              ← Epic: name, priority badge, SP, category, model
    │   │   ├── StoryCard.jsx             ← Story: user story, MoSCoW tag, AC, SP, sprint dates
    │   │   ├── SubTaskCard.jsx           ← Sub-task: type badge, SP, sprint, depends_on
    │   │   ├── SprintGroup.jsx           ← Sprint header (dates + capacity) + task list
    │   │   ├── NotInScope.jsx            ← Won't Have stories (MoSCoW model only)
    │   │   └── ActionBar.jsx             ← Copy | 👍 | 👎 | Refresh
    │   │
    │   ├── admin/
    │   │   ├── RunsTable.jsx             ← Sortable table: timestamp, idea, model, priority, SP, sprints
    │   │   ├── RunDetail.jsx             ← Expanded: chat history, conflicts, warnings, output, feedback
    │   │   └── MonitorStats.jsx          ← Stats cards + charts + feedback distribution
    │   │
    │   └── ui/                           ← Shared primitives — no business logic
    │       ├── Badge.jsx                 ← P1/P2/P3, MoSCoW, category, task type tags
    │       ├── Button.jsx
    │       └── Card.jsx
    │
    ├── hooks/
    │   ├── useClarificationChat.js       ← Multi-turn message array, round tracking
    │   └── useRunState.js                ← Screen state machine: input→chat→conflict→generating→output
    │
    ├── logic/                            ← Rule-based only. No AI. No external dependencies.
    │   ├── constants.js                  ← SP values, thresholds, keyword lists, dependency rules
    │   ├── conflictAnalyser.js
    │   ├── effortEstimator.js
    │   ├── dependencyDetector.js
    │   ├── priorityScorer.js             ← Routes to scorer sub-module based on selected model
    │   ├── scorers/
    │   │   ├── riceScorer.js
    │   │   ├── moscowScorer.js
    │   │   └── weightedScorer.js
    │   └── sprintAllocator.js
    │
    ├── prompts/                          ← Runtime prompt source. docs/ is reference only.
    │   ├── persona.js                    ← Exports persona string
    │   ├── call1.js                      ← Exports Call 1 task instructions
    │   ├── call2.js                      ← Exports Call 2 task instructions + JSON schema
    │   └── index.js                      ← assemblePrompt(callType, variables) → full system prompt
    │
    └── lib/                              ← External service clients only
        ├── supabase.js                   ← Supabase client singleton
        └── anthropic.js                  ← Anthropic client singleton
```

**Structural principles:**
- `logic/` — rule-based decisions only. No external calls. Independently testable without mocks.
- `prompts/` — AI prompt assembly only. No business logic. docs/ is the human reference.
- `lib/` — external service clients only. No business logic.
- `components/output/` — reused across `/plan` and admin RunDetail. No state management.
- State lives in exactly one place: `useRunState.js` owns screen state, `useClarificationChat.js` owns message array.

---



**v1 (This Build)**
- Landing page with direct CTA — no login gate
- Admin on localhost only
- Full logic layer and thought-partner interaction model
- PDF export → replaced with Markdown export (simpler, LLM-compatible, Vercel-safe)

**v2 (Planned — This Week)**
- Supabase Auth (email + password or magic link)
- Protected routes for tool and admin
- Runs tied to user accounts (user_id column already in schema)
- Admin accessible in production for authenticated admin user

---

## 13. Out of Scope — v1

- User authentication (deferred to v2)
- Jira / Linear / Notion direct integration
- Real-time collaboration
- Custom velocity tracking over time
- Mobile-responsive design

---

## 14. Discarded — Do Not Resurface

- Express as separate backend → replaced by Next.js API routes
- ICE scoring model → dropped
- 20 SP sprint capacity → revised to 40 SP
- Single combined admin view → split into two tabs
- Static form submit model → replaced by chat-based clarification flow
- Manual conflict severity classification → replaced by automatic rule-based model
- Public admin access → admin is localhost only in v1
- Interview-prep prioritisation framework → not relevant to this product
