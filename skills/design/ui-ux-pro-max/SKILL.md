---
name: ui-ux-pro-max
description: Pure UI/UX design-system reasoning, DESIGN.md token recording, living-UI direction, and Gate 2 mockup-before-code workflow. Triggered automatically before UI mockup generation or net-new frontend implementation.
---

# UI/UX Pro Max Design System Architect (`ui-ux-pro-max`)

Guides UI/UX direction before frontend code is written: **protect Gate 2 mockup approval, accessibility, real-world reference grounding, and real browser QA (`@hard`), while keeping aesthetic archetypes, typography scales, copy lengths, and visual motifs completely free (`@catalyst`).**

> For the optional `DESIGN.md` schema and reverse extraction from source/URL (with prompt-injection defense), read [references/design-md-and-anti-slop.md](references/design-md-and-anti-slop.md).

## 1. `@hard` Guardrails (Non-Negotiable)

1. **Gate 2 Mockup-Before-Code (Net-New UI / Major Refactors)**:
   - Clarify unresolved high-impact decisions (`product-requirements-grilling`) -> formulate a concrete visual direction & lightweight token record (`DESIGN.md` or inline spec) -> generate a **visual text-to-image mockup** (`image-generator` / `multimodal-media-director` / `nano-banana-pro`) saved **strictly inside project-local `.specify/mockups/`** (NEVER left in host conversation/brain history dirs; move + SHA-256 verify + delete source copy immediately if a tool writes there) -> pause for explicit user approval (or opt-out) before writing production UI code.
   - If requirements change after mockup approval, treat approval as stale and reopen per `product-requirements-grilling`.
2. **Accessibility & Resilient Layout Floors**:
   - Maintain readable contrast (WCAG AA `>= 4.5:1` for body text), mobile tap targets `>= 44x44px` (`48x48px` for strict a11y audits), zero horizontal overflow at `320px`/`390px`, and `prefers-reduced-motion` fallbacks.
3. **Real-World Visual & Motion Reference Grounding**:
   - For real-world existing subjects (animals, landmarks, anatomy, vehicles/mechanisms), inspect downloaded photos/GIFs/videos via `read_file` before coding SVG/Canvas/3D/animation—never draw from text priors alone.
4. **Post-Implementation Static + Interactive Design QA**:
   - Inspect desktop, scrolled sections, `390x844` mobile, and key interactive states via real browser captures. Classify defects as `P0`/`P1`/`P2` and fix actionable issues before claiming done.

---

## 2. `@catalyst` Freedom (Zero Aesthetic Straitjackets)

- **No Rigid Template Cages**: Choose whatever aesthetic archetype, layout composition, font pairing, color palette, numbering, section eyebrow, badge, or copy length best serves the product and user taste. Do NOT enforce blanket bans on `.eyebrow`, `01`/`02` labels, chips/badges, word counts, or fixed archetype lists.
- **Default-ON Living UI (Track B Interactive Apps & Utilities)**:
  - Treat interactive apps, dashboards, weather/media/finance tools, AI workspaces, and Chrome extensions as living physical interfaces (exempt from static-brochure motion bans). Check `../living-ui/catalog.json` or `$LIVING_UI_ROOT/catalog.json` when available, and treat the approved mockup as a **Resting-State Visual Anchor** rather than a static ceiling.
  - Pair spatial continuity (`View Transitions` / Auto-FLIP), tactile springs/drag, pointer rim light / domain atmospheric backgrounds, and live data pulses with GPU-composited properties (`transform`, `opacity`, `clip-path`).
- **Lightweight `DESIGN.md`**: Record chosen colors, fonts, spacing, and motion intent concisely in project-root `DESIGN.md` (with multi-page overrides under `design-system/<project>/pages/<page>.md` only when actually needed).
- **Mockup Prompt Synthesis**: Feed the product context, palette/hex tokens, typography intent, spatial layout, lighting/atmosphere, and aspect ratio (`16:9` desktop / `9:16` mobile) into the image generator so the preview looks crisp and intentional rather than generic.
