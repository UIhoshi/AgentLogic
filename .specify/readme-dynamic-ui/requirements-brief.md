# Requirements Brief

## Status
- Task classification: ui_visual
- User approval: approved
- Mockup decision: requested

## Goal and users
Showcase AgentLogic `V7.1.6`'s live 4-Gate autonomous runtime mode directly inside GitHub `README.md` for developers evaluating the repository on desktop and mobile GitHub across both Dark and Light themes.

## Core flow
Embed two auto-playing, pure-SVG animated visual modules via GitHub-compatible `<picture>` elements:
1. **Module 1 — Hero Live Runtime Console (`assets/agentlogic-hero-{dark,light}.svg`)**: Replaces the stale static `V7.1.5` `assets/agentlogic-hero.png` with a live 4-Gate telemetry pipeline pulsing across Gates 1–4 with verified `V7.1.6` metrics.
2. **Module 2 — Live Runtime Execution Simulator (`assets/agentlogic-runtime-sim-{dark,light}.svg`)**: Loops an end-to-end sample prompt (`"Build a live weather telemetry dashboard"`) through Gate 1 (Context-Reset + 12-Role Matrix `[2] #1 LEAD` / `[9] SQUAD`) -> Gate 2 (Grilling, `ui-ux-pro-max`, `HARD BLOCK · UI CODE LOCKED` flipping to `APPROVED · UNLOCKED`) -> Gate 3 (`cmap.js route` + `19 Exp Packs` + `10 CLI Tool Cards`) -> Gate 4 (`.cmap/causal.jsonl` & `.cmap/errors.jsonl` append-only closure).

## Scope and non-goals
- **In scope**:
  - Dual-theme (`dark` + `light`) pure-SVG animated assets (`4` SVG files total in `assets/`).
  - `<picture>` theme-adaptive integration inside `README.md`.
  - Multi-frame Chromium visual verification in Phase 2 at desktop (`1200px`) and GitHub README column (`830px`) widths.
  - Project-local resting-state mockups in `.specify/mockups/` for Gate 2 approval before SVG implementation.
- **Non-goals**:
  - No JavaScript or `<iframe>` elements (stripped by GitHub README CSP).
  - No external webfont URLs or CDN image imports inside SVGs.
  - No GitHub Pages showcase site in this task.
  - No edits to `kernel/`, `contracts/`, or `dist/`.

## Content, brand, and assets
English copy aligned with `README.md`. Display **verified `V7.1.6` metrics only** (zero stale `V7.1.5` figures):
- Version & license: `V7.1.6`, `MITNC-1.0`
- Hosts: `Antigravity | OpenAI Codex | Generic`
- Kernel & hook footprint: `40.1 KB` routing kernel (`-92.4%`), `~9.3 KB` host hook
- Governance & routing: `12 Roles` + Dual-Axis Squads, `27 Auto-Routes`, `19 Exp Packs`, `10 CLI Tool Cards`, `15 @ref`, `18 Frozen V7.x Shims` (`165` portable registry)
- Memory & ledgers: `.cmap/root.cmap` (`3,028` files / `16,195` blocks / `15` shards), `.cmap/causal.jsonl`, `.cmap/errors.jsonl`

## Integrations, data, and permissions
Pure static repository assets rendered through GitHub Camo and Markdown `<picture>` (`prefers-color-scheme: dark` / `light`). Zero runtime network calls, zero third-party CDNs, zero extra permissions or secrets.

## Responsive, accessibility, and performance constraints
- Crisp vector scaling: `viewBox="0 0 1200 560"` (Module 1 Hero) and `viewBox="0 0 1200 620"` (Module 2 Simulator).
- Legible text down to ~830px GitHub README column width with safe padding and zero text overflow/clipping.
- WCAG AA contrast (`>= 4.5:1` for primary and secondary body copy) in both Dark Obsidian and Light Porcelain themes.
- `@media (prefers-reduced-motion: reduce)` intentional resting-state fallback showing all 4 gates cleanly at full opacity with motion paused.
- Compact file budget: `< 60 KB` per SVG file.

## Acceptance criteria
1. Resting-state text-to-image mockups are stored strictly inside `.specify/mockups/` and approved by the user before production SVG coding begins.
2. All 4 production SVGs (`hero-dark`, `hero-light`, `runtime-sim-dark`, `runtime-sim-light`) contain zero `<script>` tags, zero external URLs, and render cleanly in real Chromium at `1200px` and `830px` across key animation timestamps with zero overlap or clipping.
3. Every displayed version number and metric matches verified `V7.1.6` repository truth.
4. `scripts/maintainer-check.ps1` passes after Phase 2 `README.md` integration.

## Existing-layout change brief
- Current screenshot path (required only for dissatisfied existing layouts): assets/agentlogic-hero.png
- User dissatisfaction and requested changes: Replace static stale V7.1.5 hero PNG with dual-theme V7.1.6 animated SVG runtime console and add a live end-to-end runtime simulator animated SVG.

## Decision log
- Decision: Showcase scope — Dual-module animated SVG (Module 1 Hero Console replacing stale V7.1.5 hero PNG + Module 2 Live Runtime Execution Simulator) directly inside GitHub `README.md`.
  - Status: user-confirmed
  - Rationale: Gives immediate above-the-fold runtime identity plus a concrete step-by-step visualization of Gate 1->4 blocking, approval unlock, auto-routing, and causal ledger closure without needing an external site.
- Decision: Theme & copy strategy — Dual-theme adaptive via `<picture>` (Dark **Obsidian Telemetry** + Light **Porcelain Engineering Lab**), English copy matching `README.md`.
  - Status: user-confirmed
  - Rationale: Respects visitor GitHub Dark/Light theme automatically while staying visually consistent with the English `README.md`.
