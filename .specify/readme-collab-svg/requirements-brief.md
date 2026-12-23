# Requirements Brief

## Status
- Task classification: ui_visual
- User approval: approved
- Mockup decision: requested

## Goal and users
Replace the second-screen technical dashboard SVG in `README.md` with a high-contrast, immediately understandable **3-Act Live Agent-User Collaboration Demo SVG** (`18s` continuous loop, GitHub Dark & Light `<picture>` adaptive) so first-time visitors grasp within 10–20 seconds how AgentLogic picks the right expert role, grills the user with 1 focused question at a time, displays a visual mockup before coding, and only unlocks code generation after explicit sign-off.

## Core flow
1. **Act 1 (`0–5s`) — Role Routing & Intercept**: User sends `"Build a client booking dashboard"` -> bright cobalt `GATE 1 · ROLE LOCKED` strip appears -> animated scanner sweeps a compact role picker and locks onto `[2] UI/UX Creative Director` (`#1 LEAD`) + `[9] Data Viz` (`SQUAD`), dimming unselected roles.
2. **Act 2 (`5–11s`) — 1-Question Grilling & Co-Design**: Agent displays a focused single-question decision card (`Q1 · Which layout fits your client's workflow?`) with Option A `(Recommended) Split Calendar + Live Slot Drawer` and Option B `Multi-step full-page wizard`. An animated selection pulse highlights and clicks Option A, followed by the user confirmation bubble `✓ Option A — show me the mockup before coding`.
3. **Act 3 (`11–18s`) — Visual Lock, Mini Mockup Reveal & Sign-Off Unlock**: Right-hand code stage begins under a bold crimson/amber lock (`UI CODE LOCKED · WAITING FOR SIGN-OFF`) -> crisp vector miniature booking dashboard mockup (`.specify/mockups/booking-v1.png`) fades/slides in -> `Approve Design ✓` button receives a click pulse -> banner flips to vivid emerald (`DESIGN SIGNED OFF → WRITING UI CODE`) and lights up `BookingGrid.tsx & SlotDrawer.tsx`, `Browser QA PASS`, and `.cmap/causal.jsonl`.

## Scope and non-goals
- **In scope**: Dual-theme pure-SVG animated files (`assets/agentlogic-collab-flow-dark.svg` & `assets/agentlogic-collab-flow-light.svg`, `viewBox="0 0 1200 660"`), replacing the second-screen visual in `README.md`, moving the earlier technical 4-Gate simulator (`agentlogic-runtime-sim-{dark,light}.svg`) into a collapsed `Under the Hood` `<details>` drawer, project-local Gate 2 mockup in `.specify/mockups/`.
- **Non-goals**: No JavaScript / `<foreignObject>` / external URLs inside SVGs; no changes to `kernel/` or `dist/`; no deletion of the existing runtime simulator SVGs.

## Content, brand, and assets
English copy aligned with `README.md` (`V7.1.6`). Zero internal bloat or jargon in the collaboration flow; keep only crisp verified labels (`GATE 1`, `GATE 2`, `.specify/mockups/booking-v1.png`, `.cmap/causal.jsonl`, `Browser QA PASS`).

## Integrations, data, and permissions
Pure static repository SVG assets embedded via GitHub `<picture>` (`prefers-color-scheme: dark` / `light`). Zero external network calls, zero third-party CDNs, zero extra permissions.

## Responsive, accessibility, and performance constraints
- `viewBox="0 0 1200 660"`, legible down to `830px` GitHub README column width with generous padding.
- WCAG AA contrast (`>= 4.5:1`) in both Obsidian Dark and Porcelain Light modes.
- `@media (prefers-reduced-motion: reduce)` clean resting state displaying `[2] #1 LEAD` / `[9] SQUAD`, Option A checked, mini mockup visible, `DESIGN SIGNED OFF → WRITING UI CODE`, and `Browser QA PASS`.
- Compact size budget: `< 60 KB` per SVG.

## Acceptance criteria
1. Project-local resting-state mockup saved strictly in `.specify/mockups/` and approved by the user before production SVG coding.
2. Both Dark and Light SVGs contain zero `<script>`, zero `<foreignObject>`, zero external URLs, and pass multi-frame headless Chrome visual QA (Act 1, Act 2, Act 3 locked, Act 3 unlocked, and Light mode).
3. `README.md` second screen features the new 3-Act Collaboration Demo SVG while the prior 4-Gate dashboard simulator moves cleanly into `Under the Hood`.
4. `scripts/maintainer-check.ps1` passes after Phase 2.

## Existing-layout change brief
- Current screenshot path (required only for dissatisfied existing layouts): assets/agentlogic-runtime-sim-dark.svg
- User dissatisfaction and requested changes: Make the second-screen SVG much more eye-catching and immediately intuitive by visualizing role selection, 1-question grilling/co-design with the user, miniature mockup reveal, and red-to-green design sign-off unlock.

## Decision log
- Decision: Placement — Replace the second-screen 4-Gate dashboard simulator with the new high-impact 3-Act Collaboration Demo SVG and tuck the technical dashboard simulator into the collapsed `Under the Hood` drawer so the top of `README.md` stays focused on 2 flagship visuals.
  - Status: user-confirmed
  - Rationale: Keeps above-the-fold clarity maximal while showing first-time visitors the exact interactive co-design workflow in 18 seconds.
