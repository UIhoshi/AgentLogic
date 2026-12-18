---
name: ui-ux-pro-max
description: Pure UI/UX design-system intelligence, industry palette & typography reasoning, layout architecture, and mandatory text-to-image mockup prompt synthesis. Triggered automatically before any UI mockup generation or frontend code implementation.
---

# UI/UX Pro Max Design System Architect (`ui-ux-pro-max`)

This skill synthesizes the pure design intelligence of `nextlevelbuilder/ui-ux-pro-max-skill` (v2.5+: 192 industry reasoning rules, 80 searchable UI styles [51 active, 29 supplemental], 192 color palettes, 74 font pairings, 119 UX guidelines, RTL compatibility, and Resilient Text & Compact UI rules), Google's open `DESIGN.md` specification + `extract-design-md` / `enhance-prompt` (`google-labs-code/design.md`, `google-labs-code/stitch-skills`), and `gemini-frontend-design` anti-AI-slop craft (`google-gemini/demolab`) alongside AgentLogic's `taste-skill` 2.5.1 (Module 39). **It focuses strictly on UI/UX design reasoning and visual specification—NOT writing frontend code—and MUST be combined with text-to-image mockup generation before any UI code is written.**

> For the full `DESIGN.md` YAML/Markdown schema, source/URL reverse extraction (with prompt-injection defense), and anti-AI-slop pre-delivery checklist, read [references/design-md-and-anti-slop.md](references/design-md-and-anti-slop.md).

## 1. Mandatory Activation & Hard Block Rule

Whenever the user requests a new website/app/page/component or a substantial UI redesign:
1. **Never jump to HTML/CSS/React/Vue code.**
2. **Never send a vague, generic 1-sentence prompt to the image generator.**
3. **Check for an existing `DESIGN.md` first** (or extract one from existing source code / a permitted live URL per [references/design-md-and-anti-slop.md](references/design-md-and-anti-slop.md) when redesigning or matching an established brand).
4. You MUST run this `ui-ux-pro-max` design reasoning pass immediately after requirements clarification (`product-requirements-grilling`) to produce a **Structured Visual Design Specification**, persist it in project-root `DESIGN.md` (with `design-system/<project>/MASTER.md` + optional `pages/<page>.md` supported for multi-page overrides), and feed that exact specification into the text-to-image mockup generator (`image-generator` / `nano-banana-pro` / `multimodal-media-director`).

## 2. Step-by-Step Pure Design Reasoning Protocol

### Step 1: Domain Business-Kind, Opening Format Fit & Aesthetic Archetype Selection
First classify the **Business Kind** (`software` / `gaming` / `tech` vs. `product` / `service` / `place` / `institutional`) and **Opening Format Fit** (news, blogs, dashboards, analytics consoles, docs, directories, utility tools, and resumes MUST open directly into live content/workspace with zero `100vh` marketing hero; hero-led brand/product/portfolio/event pages MUST abandon the `50/50` split + bottom KPI strip template in favor of full-width centered, full-bleed `y = 0` behind a borderless header, layered occlusion, or poster choreography with `<= 25` words supporting copy). Then select the primary archetype across the 192 industry reasoning rules and 80 UI styles (never default to generic SaaS purple/blue gradient cards, default warm beige/terracotta, or dark slate neon-purple):
- **Precision Swiss Editorial**: High-contrast serif/sans pairing, exposed 1px hairline grids (`#E5E5E0`), generous warm paper whitespace (`#FAF8F5`).
- **Tactile Industrial / Linear Craft**: Deep obsidian surfaces (`#0B0C0E`), subtle 1px inner specular borders (`rgba(255,255,255,0.08)`), monospace telemetry accents, crisp micro-charts.
- **Warm Organic / Hospitality Luxury**: Earthy muted clay/sage/sand HSL palettes, real editorial photography framing, asymmetric Bento rhythm, fluid kinetic typography.
- **High-Density Institutional / FinTech Terminal**: Tabular-nums alignment, semantic status color coding, zero decorative fluff, split-pane workspace hierarchy.
- **Neo-Brutalist / Creative Studio**: Bold geometric blocks, high-saturation accent bursts, intentional structural tension, custom Neo-grotesque display headers.
- *Domain Media & Living Atmosphere Rule*: On Track A static marketing/brochure pages (`product`, `service`, `place`), keep grounded photography and disciplined surfaces free of arbitrary SaaS/shader slop. On interactive Track B apps and expressive utilities (including weather, media, telemetry, productivity, desktop, and AI tools), actively design **domain-responsive living atmospheric backgrounds** (e.g., smoothly switching animated weather skies for sun/rain/night/snow, ambient lighting tied to state, interactive visual surfaces) whenever they pull the eye and reinforce live status while preserving readable foreground contrast.

### Step 2: Color System & HSL Token Matrix (192 Industry Palettes)
Define exact HSL/Hex values before generating the mockup:
- **Canvas Background (Primary / Secondary / Elevated Surface)**
- **Text Hierarchy (Primary Ink / Muted Secondary / Subtle Caption)**
- **Accent & Semantic Tokens (Primary Brand Action / Secondary Highlight / Border Hairline / Success-Warn-Danger)**
- *Rule*: Avoid pure `#000000` on `#FFFFFF` harshness or muddy mid-gray text; enforce WCAG AA/AAA contrast ratios.

### Step 3: Typography Pairing, 3-Size Body Discipline & Resilient Text Rules (74 Font Pairings)
Specify exact font roles, scale ratios, and resilient text behavior:
- **Max 2 Font Families**: Pair at most 2 intentional families (or 1 versatile sans across weights). Use `font-variant-numeric: tabular-nums` on the body font for prices, counters, and tables instead of adding a 3rd monospace font unless building a code, documentation, or terminal tool.
- **3-Size Body Lock & Consistent Scale**: Lock at most **3** distinct body font-size steps below the hero (`4` only for dense dashboards/tables; above-the-fold `<h1>` and navbar brand wordmark exempt), differentiating subheadings/labels via weight, family, and color; keep paragraphs and lists at the same body scale, prose `<= 65ch`, sentence-case UI labels, and **zero `< 13px` (`0.8125rem`) text above the fold**.
- **Display / Headline Font**: Characterful serif, editorial display, or geometric/neo-grotesk sans with tight tracking (`-0.02em` to `-0.04em`), benefit-led phrasing (no `<br><em>` italic splits), and progressive-enhancement `text-wrap: balance` (headings `<= 6` lines).
- **UI Body Font**: High-legibility neutral sans (`15px–16px`, line-height `1.55–1.65`) with `text-wrap: pretty` and `overflow-wrap: break-word` for user-generated or dynamic strings.
- **RTL & BiDi Readiness**: When targeting multilingual or Arabic/Hebrew/Persian audiences, evaluate style RTL compatibility (`full`, `partial`, or `caveats`) and enforce logical CSS properties (`margin-inline`, `padding-inline`, `inset-inline`).

### Step 4: Spatial Grid, Zero-Clutter Craft & `DESIGN.md` Persistence
Define the spatial layout architecture and anti-slop guardrails:
- **Viewport & Grid**: e.g., 12-column asymmetric editorial grid, 3-zone workspace (collapsible rail + primary stage + inspector), or asymmetric Bento grid (`2fr 1fr` / `1fr 1fr 1.5fr`), enforcing equal container edges, single-line compact desktop navigation with clean scrolled header separation, and sustained visual pacing all the way to the footer.
- **Zero Decorative UI Clutter**: Start sections directly with `<h1>`/`<h2>` (zero `.eyebrow`/`.kicker` labels); omit decorative non-interactive chips/badges/category tags of any shape, `01`/`02`/Roman heading prefixes, fake `"LIVE"`/`"SCROLL"` cues, nested card-in-card cages, and button walls (max 1 primary CTA per content section; use segmented toggles/tabs/radios/switches/`<select>` for options).
- **Default-ON Whole-UI Interactive & Atmospheric Choreography**: Treat Track B interactive apps, tools, utilities, and dashboards as **living physical interfaces** (explicitly exempt from `taste-skill/motion.md` static-brochure bans on springs, height transitions, specular glow, or living backgrounds). Unless the user requests static-only UI, automatically inspect `../living-ui/catalog.json` or `$LIVING_UI_ROOT/catalog.json` and specify Whole-UI living motion in `DESIGN.md`:
  1. **Spatial Continuity**: `livingTransition` (`startViewTransition`) + `runFlipLayout` (Auto-FLIP reflow on filter/sort/add/remove).
  2. **Direct Manipulation & RK4 Springs**: `attachDragSpring` / `animateSpring` for switches, drawers, sliders, and collapsible panels (click + drag-and-throw where natural).
  3. **Specular Surfaces & Domain Atmospheres**: `attachSpecularSurface` 1px pointer rim light and live animated domain backgrounds (e.g., dynamic weather skies, reactive ambient lighting) with guaranteed WCAG AA foreground contrast (`>= 4.5:1`) and `prefers-reduced-motion` static fallback.
  4. **Living Data Closure**: Odometer numbers, morphing buttons, synchronized shimmer, GPU FLIP tab pills — GPU-composited `transform`/`opacity`/`clip-path` only (never `transition: all`).
- **Whitespace & Compact UI**: Minimum 25%–35% open canvas ratio; explicit padding hierarchy (`24px` / `32px` / `48px` / `64px`); `>= 44x44px` (`48x48px` preferred) mobile tap targets at `320px` and `390px` viewports.
- **`DESIGN.md` & Master + Overrides Persistence**: Record canonical Markdown rationale + YAML design tokens in project-root `DESIGN.md` (see [references/design-md-and-anti-slop.md](references/design-md-and-anti-slop.md)) and optional multi-page overrides in `design-system/<project>/pages/<page>.md`.

### Step 5: Mandatory Synthesis into Text-to-Image Mockup Prompt (Resting-State Visual Anchor)
Compile Steps 1–4 (and the active `DESIGN.md`, injected as a structured `DESIGN SYSTEM (REQUIRED)` block with `Descriptive Name (#hex) for role` entries) into a **Master Visual Mockup Prompt** and immediately invoke the image generation capability (`image-generator` subagent, `imagegen`, or `nano-banana-pro`) to establish the **Resting-State Visual Anchor** (remember: a static image cannot show drag inertia, Auto-FLIP reflow, or atmospheric sky transitions—never treat the static mockup as an excuse to strip living behavior in implementation):
- Include: **Device frame & aspect ratio (16:9 desktop or 9:16 mobile) + Business kind & aesthetic archetype + Exact Hex/HSL color palette + Typography hierarchy + Section-by-section spatial layout + Lighting/atmosphere details + Explicit negative constraints (no generic AI robot icons, no gibberish text, no neon purple/cyan slop, no 3-equal-card SaaS clichés, no eyebrow/badge clutter)**.
- **Project-Local Mockup Storage (Mandatory)**: Save the generated mockup image ONLY inside the target project folder at `.specify/mockups/` (NEVER leave mockups in host conversation/brain/artifact history directories such as `~/.gemini/antigravity-cli/brain/`, `~/.claude/projects/`, or `~/.codex/sessions/`). If the image tool (`image-generator` / `nano-banana-pro`) initially writes to a conversation or temp directory, immediately move it (copy into `.specify/mockups/`, verify SHA-256, and delete the conversation-directory copy) BEFORE presenting both the **Design Specification** and the **Visual Mockup Image** to the user and waiting for approval before writing any UI code.

### Step 6: Post-Implementation Static Composition & Dynamic Interactive Design QA Closure
After implementation, inspect **desktop opening viewport, scrolled below-the-fold sections, AND `390x844` mobile** alongside live interactive state transitions (toggling themes/weather/atmospheres, switching tabs, filtering/shuffling lists, opening drawers, dragging controls) via browser captures. Audit against [references/design-md-and-anti-slop.md](references/design-md-and-anti-slop.md) without penalizing intentional living motion or ambient backgrounds, classify defects as `P0`/`P1`/`P2`, and block handoff until actionable issues are fixed and re-verified.
