# SprintForge — Design System

---

## 0. Design Philosophy

Three decisions drove everything in this system:

**Theme: Light.** Users spend sustained time reading sprint plans, PRDs, and acceptance
criteria. White surfaces with dark text maximise legibility for dense structured content.
Easier to screenshot and share.

**Personality: Confident product.** Bold typography, generous spacing, strong brand moments.
The product has a point of view. It challenges you before it helps you. The design
should feel like it earns that authority — not borrowed from a SaaS template.

**Accent: Near-monochrome.** No colour. Emphasis is expressed through typographic weight,
scale contrast, and inversion. The information is the product, not the chrome around it.
Priority is communicated through visual weight, not red/yellow/green.

**The constraint this creates:**
Without colour as a tool, the design earns every hierarchy signal through type scale,
weight contrast, spacing, and structure. This is harder to execute and more distinctive
when done well.

---

## 1. Colour Tokens

All colours are defined as CSS custom properties in `src/app/globals.css`.

```css
:root {
  /* Surfaces */
  --sf-bg:        #FAFAFA;   /* Page background — very slightly off-white */
  --sf-surface:   #FFFFFF;   /* Card, panel, input surfaces */
  --sf-raised:    #F4F4F5;   /* Elevated surface within a surface (story within epic) */

  /* Borders */
  --bd:           #E4E4E7;   /* Default border — most dividers, card outlines */
  --bd-strong:    #D4D4D8;   /* Stronger border — epic card, active inputs */

  /* Text */
  --tx-primary:   #09090B;   /* Near-black. Primary text, headings, labels */
  --tx-secondary: #52525B;   /* Secondary text — body copy, descriptions */
  --tx-tertiary:  #A1A1AA;   /* Tertiary — timestamps, units, footnotes, ghost type */

  /* Accent — monochrome inversion */
  --accent:       #09090B;   /* Same as tx-primary. Accent IS the inverted surface. */
  --accent-text:  #FFFFFF;   /* Text on accent background */
}
```

**No colour accent exists.** CTAs, active states, and primary actions use `--accent`
(near-black on white). This is the intentional constraint — weight and inversion replace hue.

**What this means in practice:**
- Primary button: `--accent` background, `--accent-text` foreground
- Focus rings: 2px solid `--accent`
- Active nav: `--accent` text, `--bd-strong` underline
- Hover states: `--sf-raised` background, `--bd-strong` border

---

## 2. Typography

### Font Families

```css
:root {
  --font-display: 'Bricolage Grotesque', system-ui, sans-serif;
  --font-body:    'DM Sans', system-ui, sans-serif;
  --font-mono:    'JetBrains Mono', monospace;
}
```

**Bricolage Grotesque** — Display and headings. Variable font, runs 400–800.
Slight geometric irregularity at heavy weights gives it personality without decoration.
Used for epic titles, sprint headers, landing hero, step numbers, the wordmark.
Never used for body text.

**DM Sans** — Body and UI. Warm geometric. More readable than Inter for sustained
reading of PRDs and acceptance criteria. Used for all prose, labels, buttons,
form elements, story text.

**JetBrains Mono** — Data and metadata. Used for story point values, sprint dates,
task IDs, capacity counts, eyebrow labels, badge text, footnotes.
Never used for prose.

### Google Fonts Import

```css
/* In src/app/globals.css */
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,700;12..96,800&family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
```

Or via `next/font/google` in `src/app/layout.js`:
```js
import { Bricolage_Grotesque, DM_Sans, JetBrains_Mono } from 'next/font/google'
```

### Type Scale

| Role | Family | Size | Weight | Tracking | Line Height | Used For |
|---|---|---|---|---|---|---|
| Display | Bricolage | 60px | 800 | -0.04em | 1.0 | Landing hero H1 |
| H1 | Bricolage | 30px | 700 | -0.02em | 1.15 | Page titles, Epic titles |
| H2 | Bricolage | 20px | 700 | -0.01em | 1.2 | Section headers |
| H3 | Bricolage | 17px | 700 | -0.01em | 1.3 | Sprint titles, card titles |
| Body Large | DM Sans | 15px | 400 | 0 | 1.7 | Hero subtitle, intro copy |
| Body | DM Sans | 14px | 400 | 0 | 1.5 | Story text, descriptions |
| Body Small | DM Sans | 13px | 400 | 0 | 1.5 | Task names, secondary content |
| Label | DM Sans | 12px | 500 | 0 | 1.4 | Form labels, sub-headings |
| Eyebrow | JetBrains | 11px | 500 | 0.1em | 1 | Section eyebrows, screen labels |
| Data | JetBrains | 12px | 500 | 0.04em | 1 | SP counts, dates, scores |
| Caption | JetBrains | 10px | 400 | 0.04em | 1.4 | Units, dependencies, footnotes |
| Ghost | Bricolage | 110px | 800 | -0.04em | 1 | Sprint ghost number (signature) |
| Wordmark | Bricolage | 18px | 800 | -0.04em | 1 | SprintForge nav logo |

---

## 3. Spacing System

Base unit: **4px**

```css
:root {
  --space-1:  4px;
  --space-2:  8px;
  --space-3:  12px;
  --space-4:  16px;
  --space-5:  20px;
  --space-6:  24px;
  --space-8:  32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;
  --space-24: 96px;
}
```

**Content container max-widths:**
- Tool (/plan): `max-width: 700px`
- Epic output: `max-width: 760px`
- Landing content: `max-width: 880px`
- Hero: `max-width: 760px`
- Admin: `max-width: 960px`

All containers: `margin: 0 auto; padding: 0 32px;`

---

## 4. Border Radius

```css
:root {
  --r-xs: 3px;   /* Badge text */
  --r-sm: 4px;   /* Badges, small tags */
  --r-md: 6px;   /* Buttons, inputs, model selector buttons */
  --r-lg: 8px;   /* Story cards, sprint groups, action bar */
  --r-xl: 10px;  /* Step cards, feature cards */
  --r-2xl: 12px; /* Epic card */
}
```

---

## 5. Shadow System

Shadows are intentionally subtle on a light background. They create depth without drama.

```css
:root {
  --shadow-xs: 0 1px 2px rgba(0,0,0,0.04);
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
  --shadow-md: 0 2px 6px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04);
}
```

**Usage:**
- Step cards, story cards: `--shadow-sm`
- Epic card: `--shadow-md`
- Nav bar: `border-bottom: 1px solid var(--bd)` (no shadow — structural device instead)
- Action bar: `--shadow-xs`

---

## 6. Priority System

Priority is expressed through **visual weight**, not colour.
This is the most critical design decision in the system — it must be applied consistently.

| Tier | Background | Text | Border | Weight signal |
|---|---|---|---|---|
| P1 Critical | `#09090B` | `#FFFFFF` | none | Inverted. Maximum contrast. Commands attention. |
| P2 High Value | `#FFFFFF` | `#09090B` | `1.5px solid #09090B` | Outlined. Present but not dominant. |
| P3 Nice to Have | `#F4F4F5` | `#52525B` | none | Recessed. Lowest visual weight. |

```css
.badge-p1 { background: var(--tx-primary); color: var(--accent-text); }
.badge-p2 { background: var(--sf-surface); color: var(--tx-primary); border: 1.5px solid var(--tx-primary); }
.badge-p3 { background: var(--sf-raised); color: var(--tx-secondary); }
```

**Rule:** P1/P2/P3 badges appear only on the Epic card. Stories and sub-tasks do not
display individual priority badges — they inherit from the Epic. Sprint ordering already
reflects priority via dependency chain sorting. Redundant labelling creates noise.

---

## 7. Badge System

All badges use: `font-family: var(--font-mono); font-size: 10px; font-weight: 500;
padding: 2px 8px; border-radius: var(--r-sm); letter-spacing: 0.04em;`

| Badge type | Background | Text | Border | Usage |
|---|---|---|---|---|
| P1 | `--tx-primary` | `--accent-text` | none | Priority |
| P2 | `--sf-surface` | `--tx-primary` | `1.5px solid --tx-primary` | Priority |
| P3 | `--sf-raised` | `--tx-secondary` | none | Priority |
| Tag | `--sf-raised` | `--tx-secondary` | `1px solid --bd` | Task type, model, category |
| MoSCoW | `--sf-surface` | `--tx-primary` | `1.5px solid --bd-strong` | Story classification |

---

## 8. Buttons

```css
/* Primary — inverted accent */
.btn-primary {
  background: var(--accent);
  color: var(--accent-text);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 600;
  padding: 8px 16px;
  border: none;
  border-radius: var(--r-md);
  cursor: pointer;
  letter-spacing: -0.01em;
}

/* Ghost — no background */
.btn-ghost {
  background: none;
  border: none;
  color: var(--tx-secondary);
  font-family: var(--font-body);
  font-size: 13px;
  cursor: pointer;
  padding: 6px 10px;
}

/* Action bar button */
.btn-action {
  background: var(--sf-raised);
  border: 1px solid var(--bd);
  color: var(--tx-secondary);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 500;
  padding: 6px 12px;
  border-radius: var(--r-sm);
  cursor: pointer;
}

/* Model selector — toggled state */
.btn-model-active { background: var(--accent); color: #fff; border: 1.5px solid var(--accent); font-weight: 600; }
.btn-model-inactive { background: var(--sf-surface); color: var(--tx-secondary); border: 1.5px solid var(--bd); }
```

---

## 9. Form Elements

```css
.input {
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--tx-primary);
  padding: 10px 13px;
  border: 1.5px solid var(--bd);
  border-radius: var(--r-md);
  background: var(--sf-surface);
  outline: none;
  width: 100%;
  line-height: 1.5;
}

.input:focus { border-color: var(--accent); }
```

Labels: `font-family: var(--font-body); font-size: 12px; font-weight: 500; color: var(--tx-secondary);`

Unit hints (below inputs): `font-family: var(--font-mono); font-size: 10px; color: var(--tx-tertiary); margin-top: 3px;`

---

## 10. Card System

### Step Card (Landing page — How it works)
```css
.card-step {
  background: var(--sf-surface);
  border: 1px solid var(--bd);
  border-radius: var(--r-xl);
  padding: 24px;
  box-shadow: var(--shadow-sm);
}
```
Step number: Bricolage 800 / 34px / `--bd` (ghost-coloured — intentionally faint)

### Story Card
```css
.card-story {
  background: var(--sf-raised);
  border: 1px solid var(--bd);
  border-radius: var(--r-lg);
  padding: 14px 16px;
  margin-bottom: 8px;
}
```

### Epic Card
```css
.card-epic {
  background: var(--sf-surface);
  border: 1.5px solid var(--bd-strong);
  border-radius: var(--r-2xl);
  padding: 26px;
  margin-bottom: 18px;
  box-shadow: var(--shadow-md);
}
```

---

## 11. Sprint Group — Signature Element

The ghost sprint number is the single distinctive element this design will be
remembered by. Every other component is disciplined and quiet. This is where
the boldness is spent.

```css
.sprint-group {
  position: relative;
  background: var(--sf-surface);
  border: 1px solid var(--bd);
  border-top: 3px solid var(--tx-primary); /* Heavy top accent — the only thick border in the system */
  border-radius: 0 0 var(--r-lg) var(--r-lg);
  padding: 18px 18px 12px;
  margin-bottom: 12px;
  overflow: hidden;
}

/* Ghost number — signature element */
.sprint-ghost-number {
  position: absolute;
  right: -4px;
  top: -24px;
  font-family: var(--font-display);
  font-size: 110px;
  font-weight: 800;
  color: var(--bd);          /* Uses border colour — barely visible against white */
  line-height: 1;
  pointer-events: none;
  user-select: none;
  letter-spacing: -0.04em;
}
```

**Rules for the ghost number:**
- Never change the colour beyond `--bd`. Darker = too heavy. Lighter = invisible.
- Always `overflow: hidden` on the sprint group container.
- Never add a ghost number anywhere outside sprint groups.
- The 3px top border is the structural signal that a sprint is starting. Do not remove it.
- No equivalent ghost element exists on any other card type.

### Capacity Bar

```css
.capacity-bar-bg {
  height: 3px;
  background: var(--bd);
  border-radius: 2px;
  margin-bottom: 12px;
}
.capacity-bar-fill {
  height: 3px;
  background: var(--tx-primary);
  border-radius: 2px;
  transition: width 0.4s ease;
}
```

Width = `(allocated_sp / sprint_capacity) * 100` percent.

---

## 12. Navigation Bar

```css
.nav {
  background: var(--sf-surface);
  border-bottom: 1px solid var(--bd);
  padding: 0 40px;
  height: 54px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 100;
}
```

Wordmark: Bricolage Grotesque 800 / 18px / -0.04em letter-spacing.
Right side: ghost button (Home) + primary button (Start Planning →).

---

## 13. Action Bar

The output screen action bar sits at the bottom of the sprint plan.

```css
.action-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 14px;
  background: var(--sf-surface);
  border: 1px solid var(--bd);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-xs);
  margin-top: 16px;
}
```

Controls (left to right): Copy MD · 👍 · 👎 · [flex spacer] · ↺ Refresh

---

## 14. Landing Page Direction

**Eyebrow:** JetBrains Mono 11px / `--tx-tertiary` / uppercase / 0.1em tracking.
"AI-powered sprint planning"

**H1:** Bricolage Grotesque 800 / 60px / -0.04em / line-height 1.0.
"Stop writing / sprint plans. / Start shipping."
The phrase "sprint plans." is set in `--tx-tertiary` — it fades, creating a visual crossing-out effect. The word being replaced is visually dimmed.

**Sub:** DM Sans 15px / `--tx-secondary` / max-width 420px / line-height 1.7.

**CTA:** Primary button, 15px, 13px top/bottom padding, 30px left/right.

**Divider:** 1px solid `--bd` — full content width, separates hero from How it works.

**How it works section:**
Three-column grid. Step number is Bricolage 800 / 34px / `--bd` (ghost-coloured).
Title is Bricolage 700 / 16px. Description is DM Sans 12px / `--tx-secondary`.

**Step numbers are structural, not decorative.** They appear in ghost colour because
the process flow is real — steps must happen in order. The number carries information.

---

## 15. Motion

Minimal. No decorative animation. No page transitions in v1.

**Permitted transitions:**
```css
/* Interactive state changes only */
border-color: 0.15s ease;
background: 0.15s ease;
opacity: 0.15s ease;
color: 0.15s ease;
width: 0.4s ease;   /* Capacity bar fill only */
```

**Prohibited:**
- Entrance animations on page load
- Scroll-triggered reveals
- Hover scale transforms
- Loading spinners (use a text-based loading state instead)

**Loading state:** When generating, show a text message in DM Sans 14px / `--tx-secondary`.
Example: "Analysing your feature brief..." — not a spinner, not a skeleton. Words.

---

## 16. Implementation Notes

### CSS Custom Properties
All tokens live in `src/app/globals.css` under `:root`.
Do not hardcode hex values anywhere in component files — always reference tokens.

### Tailwind Config
Extend `tailwind.config.js` with the token system:
```js
theme: {
  extend: {
    fontFamily: {
      display: ['Bricolage Grotesque', 'system-ui', 'sans-serif'],
      body: ['DM Sans', 'system-ui', 'sans-serif'],
      mono: ['JetBrains Mono', 'monospace'],
    },
    colors: {
      sf: { bg: '#FAFAFA', surface: '#FFFFFF', raised: '#F4F4F5' },
      bd: { DEFAULT: '#E4E4E7', strong: '#D4D4D8' },
      tx: { primary: '#09090B', secondary: '#52525B', tertiary: '#A1A1AA' },
    },
    borderRadius: {
      xs: '3px', sm: '4px', md: '6px', lg: '8px', xl: '10px', '2xl': '12px',
    },
    boxShadow: {
      xs: '0 1px 2px rgba(0,0,0,0.04)',
      sm: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
      md: '0 2px 6px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)',
    },
  }
}
```

### Component File Mapping

| Design component | Source file |
|---|---|
| Wordmark, Nav | `src/components/ui/` |
| Priority badges, task type badges | `src/components/ui/Badge.jsx` |
| Buttons | `src/components/ui/Button.jsx` |
| Cards | `src/components/ui/Card.jsx` |
| Epic card | `src/components/output/EpicCard.jsx` |
| Story card | `src/components/output/StoryCard.jsx` |
| Sprint group + ghost number | `src/components/output/SprintGroup.jsx` |
| Capacity bar | Inside `SprintGroup.jsx` |
| Action bar | `src/components/output/ActionBar.jsx` |
| Landing hero | `src/components/landing/Hero.jsx` |

### Browser Compatibility
All CSS used is baseline 2022 or earlier. No polyfills required.
CSS custom properties: all modern browsers.
Sticky nav: all modern browsers.
Variable fonts (Bricolage Grotesque): all modern browsers.
