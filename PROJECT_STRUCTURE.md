# SprintForge — Project Structure

```
sprintforge/
│
├── .env.example
├── .gitignore
├── next.config.js
├── package.json
├── tailwind.config.js
│
├── PROJECT.md
├── docs/                                 ← Human-readable reference only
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
    ├── middleware.js                      ← Blocks /admin in production → redirects to /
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
    │   │   │   └── page.js               ← Sprint Runs tab (/admin/runs)
    │   │   └── monitor/
    │   │       └── page.js               ← System Monitor tab (/admin/monitor)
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
    │   │
    │   ├── landing/
    │   │   └── Hero.jsx                  ← Value proposition + CTA → /plan
    │   │
    │   ├── tool/
    │   │   ├── InputForm.jsx             ← Feature idea + config fields + model selector
    │   │   ├── ClarificationChat.jsx     ← Multi-turn chat, clickable multiple choice
    │   │   ├── ConflictPanel.jsx         ← Conflict display: severity, impact, resolve/override/ignore
    │   │   ├── GeneratingState.jsx       ← Loading indicator + context message
    │   │   └── OutputPanel.jsx           ← Orchestrates all output components
    │   │
    │   ├── output/                       ← Reused in tool and admin RunDetail
    │   │   ├── EpicCard.jsx              ← Epic: name, priority badge, SP, category, model
    │   │   ├── StoryCard.jsx             ← Story: user story, MoSCoW tag, AC, SP, sprint
    │   │   ├── SubTaskCard.jsx           ← Sub-task: type badge, SP, sprint, depends_on
    │   │   ├── SprintGroup.jsx           ← Sprint header (dates + capacity) + task list
    │   │   ├── NotInScope.jsx            ← Won't Have stories (MoSCoW model only)
    │   │   └── ActionBar.jsx             ← Copy | 👍 | 👎 | Refresh
    │   │
    │   ├── admin/
    │   │   ├── RunsTable.jsx             ← Sortable table: timestamp, idea, model, priority, SP, sprints
    │   │   ├── RunDetail.jsx             ← Expanded: chat history, conflicts, warnings, output + feedback
    │   │   └── MonitorStats.jsx          ← Stats cards + charts + feedback distribution
    │   │
    │   └── ui/                           ← Shared primitives — no business logic
    │       ├── Badge.jsx                 ← P1/P2/P3, MoSCoW, category, task type tags
    │       ├── Button.jsx
    │       └── Card.jsx
    │
    ├── hooks/
    │   ├── useClarificationChat.js       ← Multi-turn message array, round tracking, question rendering
    │   └── useRunState.js                ← Screen state machine: input→chat→conflict→generating→output
    │
    ├── logic/                            ← Rule-based only. No AI calls. No external dependencies.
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
    ├── prompts/                          ← Runtime prompt source. Docs/ is reference only.
    │   ├── persona.js                    ← Exports persona string (built from persona.md)
    │   ├── call1.js                      ← Exports Call 1 task instructions
    │   ├── call2.js                      ← Exports Call 2 task instructions + JSON schema
    │   └── index.js                      ← assemblePrompt(callType, variables) → full system prompt
    │
    └── lib/                             ← External service clients only
        ├── supabase.js                   ← Supabase client singleton
        └── anthropic.js                  ← Anthropic client singleton
```
