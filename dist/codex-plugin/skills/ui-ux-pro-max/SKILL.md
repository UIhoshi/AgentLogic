---
name: ui-ux-pro-max
description: Pure UI/UX design-system reasoning, DESIGN.md token recording, living-UI direction, and Gate 2 mockup-before-code workflow. Triggered automatically before UI mockup generation or net-new frontend implementation.
---

# UI/UX Pro Max Design System Architect (`ui-ux-pro-max`)

Guides UI/UX direction before frontend code is written: **protect Gate 2 mockup approval, accessibility, real-world reference grounding, and real browser QA (`@hard`), while keeping aesthetic archetypes, typography scales, copy lengths, and visual motifs completely free (`@catalyst`).**

> For the optional `DESIGN.md` schema and reverse extraction from source/URL (with prompt-injection defense), read [references/design-md-and-anti-slop.md](references/design-md-and-anti-slop.md). For all-scenario surface modes, stack selection, interruptible motion physics, and zero-CLS/i18n hardening, read [references/all-scenario-ui-playbook.md](references/all-scenario-ui-playbook.md).

## 1. `@hard` Guardrails (Non-Negotiable)

1. **Gate 2 Mockup-Before-Code (Net-New UI / Major Refactors)**:
   - Clarify unresolved high-impact decisions (`product-requirements-grilling`) -> formulate a concrete visual direction & lightweight token record (`DESIGN.md` or inline spec) -> generate a **visual text-to-image mockup** (`image-generator` / `multimodal-media-director` / `nano-banana-pro`) saved **strictly inside project-local `.specify/mockups/`** (NEVER left in host conversation/brain history dirs; move + SHA-256 verify + delete source copy immediately if a tool writes there) -> pause for explicit user approval (or opt-out) before writing production UI code.
   - If requirements change after mockup approval, treat approval as stale and reopen per `product-requirements-grilling`.
2. **Accessibility & Resilient Layout Floors**:
   - Maintain readable contrast (WCAG AA `>= 4.5:1` for body text), mobile tap targets `>= 44x44px` (`48x48px` for strict a11y audits), zero horizontal overflow at `320px`/`390px`, and `prefers-reduced-motion` fallbacks.
3. **Real-World Visual & Motion Reference Grounding**:
   - For real-world existing subjects (animals, landmarks, anatomy, vehicles/mechanisms), inspect downloaded photos/GIFs/videos via `read_file` before coding SVG/Canvas/3D/animation—never draw from text priors alone.
4. **Interruptible Motion & Zero-CLS Resilience**:
   - Never use `transition: all`, `ease-in` on UI enter/exit, `scale(0)` entrances, or `onAnimationEnd` / `isAnimating` click locks. Animate compositor properties from current live state, update state immediately on click, keep `<300ms` duration caps on UI controls/`Operate` micro-interactions (not as a ceiling on choreographed `Kinetic Stage` sequences) and `100+/day` keyboard/`Cmd+K` actions at `0ms`, ban rapid full-screen strobing (`>3Hz`), and provide intentional `prefers-reduced-motion` poster-frame fallbacks.
   - Reserve final dimensions before load (intrinsic `width`/`height` on media, `Fontsource`/metric-matched fallback fonts, inline SVGs instead of icon fonts), handle worst-case CJK/RTL/emoji (`dir="auto"`, `Intl.Segmenter`, `overflow-wrap: anywhere`, `min-width: 0`, `>=16px` mobile inputs), and keep `default | loading | empty | error | disabled` states covered.
5. **Post-Implementation Static + Interactive Design QA**:
   - Inspect desktop, scrolled sections, `390x844` mobile, key interactive states, **30%/70% mid-flight animation interruptions + 5× rapid toggles**, and automated **`@axe-core/playwright`** (or DevTools `a11y-debugging`) scans via real browser captures. Classify defects as `P0`/`P1`/`P2` (present UI code reviews as `Before | After | Why`) and fix actionable issues before claiming done.

---

## 2. `@catalyst` Freedom & All-Scenario Routing (Zero Aesthetic Straitjackets)

- **3 Universal Surface Modes**: Match ambition to the task — **`Persuade / Experience`** (brand/landing/portfolio: world owns the page + clear above-the-fold action; split into `Editorial Restrained` vs **`Kinetic Stage / Expressive Showcase`**, which unlocks `@kinetic_stage` motion graphics + a lightweight 4-beat Motion Beat Sheet alongside the Resting-State Mockup), **`Operate`** (SaaS/dashboard/tools/extensions: working shell & familiar controls first, world lends type/palette/density + 1 signature move), **`Read`** (docs/blogs/articles: expressive frame around a calm `65–75ch` reading column).
- **Refinement vs. Redesign**: Refinement verbs (`polish`, `harden`, `distill`, `clarify`, `adapt`, `optimize`) preserve incumbent identity, copy, and out-of-scope components; Redesign (`bolder`, `quieter`, net-new) reopens Gate 2 and replaces `DESIGN.md` cleanly.
- **Scenario Stack Selection (`package.json`-first)**: Check existing dependencies first (never churn working libraries unasked). Pair React apps with `Tailwind` / `shadcn/ui` (or `Base UI`) / `Lucide` / `Fontsource` / `Magic UI` / `Motion 14.2+` / `Embla Carousel` / `dnd-kit` / `cmdk` / `Sonner` / `NumberFlow` / `Recharts` / `Storybook` / `axe-core` / `Playwright`; keep vanilla apps & Chrome extensions lean with CSS custom properties + `living-ui` + native `<dialog>`/`popover`/Anchor Positioning.
- **No Rigid Template Cages**: Choose whatever aesthetic archetype, layout composition, font pairing, color palette, numbering, section eyebrow, badge, or copy length best serves the product and user taste. Do NOT enforce blanket bans on `.eyebrow`, `01`/`02` labels, chips/badges, word counts, or fixed archetype lists.
- **5-Layer UI Experience Blueprint (`@ui_blueprint` — ~15-Line Creative Plan Before Mockup & Code)**:
  1. *Visual World & Art Direction*: Pick Surface Mode (`Persuade/Experience | Operate | Read`) and an authentic material/atmosphere world; extract structural grammar from references without copying.
  2. *Viewport Storyboard & Pacing*: Design the `y=0` focal anchor and varied below-the-fold rhythm (full-bleed stage, asymmetric split, live interactive demo, focused CTA — avoid monotonous repeated card rows).
  3. *Materiality, Backdrop & Asset Plan*: Decide backdrop texture/depth (paper, grain gradient, WebGL/CSS shader, domain atmosphere) and real visual assets upfront (generated art, vector icons, procedural SVG/Canvas, or 3D/WebGPU — zero cheap placeholders).
  4. *Motion Medium & Single Focal Moment*: Choose the fitting medium (`CSS/WAAPI`, **`2.5D Kinetic Stage` (`clip-path` / SVG-GLSL print filters / CSS 3D Z-space / `living-ui --preset kinetic`)**, spring/scroll physics, SVG/Canvas2D, Shader/3D) and commit to **1 memorable signature moment** (keeping `100+/day` keyboard/`Cmd+K` at `0ms`).
  5. *Interactive States & Resilience Map*: Pre-plan `default | hover/press | loading | empty | error | mobile 390px | reduced-motion` + live interruption & zero-CLS checks.
- **Tactile Opportunity Radar (Scan 5 Moments — Pick Only 1–2 That Fit, Never Force All 5)**:
  1. *Numbers / KPIs / Prices / Steppers*: consider digit roll (`NumberFlow` + `tabular-nums` + Delta badge), price-drop strike, or mechanical flip (`pqina/flip`) instead of abrupt static swaps (keep prose numbers in `Read` mode static).
  2. *Tabs / Filters / Lists / Overlays*: consider spatial continuity (Auto-FLIP / `layoutId` / trigger `transform-origin` / `dnd-kit`), while deliberately keeping `100+/day` keyboard/`Cmd+K` tools at **0ms zero animation**.
  3. *Buttons / Forms / Feedback*: give crisp physical confirmation (`:active scale(0.97)`, morphing submit states, stacked undo/promise toasts via `Sonner`, skip tooltip delay after first open).
  4. *First Viewport & Browsing*: commit to **1 authored focal moment** (scroll choreography, `Embla` gesture carousel, or domain atmosphere) and keep surrounding regions calm instead of scattering effects everywhere.
  5. *Non-Ideal States*: make `empty | loading | error | mobile | i18n` states feel just as intentional (height-matched skeletons, live interruptible state flips, real-data resilience).
- **Default-ON Living UI (Track B Interactive Apps & Utilities)**:
  - Treat interactive apps, dashboards, weather/media/finance tools, AI workspaces, and Chrome extensions as living physical interfaces (exempt from static-brochure motion bans). Check `../living-ui/catalog.json` or `$LIVING_UI_ROOT/catalog.json` when available, and treat the approved mockup as a **Resting-State Visual Anchor** rather than a static ceiling.
  - Pair spatial continuity (`View Transitions` / Auto-FLIP), tactile springs/drag, pointer rim light / domain atmospheric backgrounds, and live data pulses with GPU-composited properties (`transform`, `opacity`, `clip-path`).
- **Lightweight `DESIGN.md`**: Record chosen colors, fonts, spacing, and motion intent concisely in project-root `DESIGN.md` (with multi-page overrides under `design-system/<project>/pages/<page>.md` only when actually needed).
- **Mockup Prompt Synthesis**: Feed the product context, palette/hex tokens, typography intent, spatial layout, lighting/atmosphere, and aspect ratio (`16:9` desktop / `9:16` mobile) into the image generator so the preview looks crisp and intentional rather than generic.
