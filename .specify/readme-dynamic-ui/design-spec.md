# UI Design Spec — AgentLogic V7.1.6 README Dynamic UI

## Surface Mode & Visual World
- **Module 1 (Hero Console)**: `Persuade / Experience` — Precision telemetry hero panel communicating AgentLogic `V7.1.6`'s 4-Gate operating architecture within the first second.
- **Module 2 (Live Runtime Simulator)**: `Operate` — Split-pane developer execution monitor simulating a live prompt traversing Gate 1 through Gate 4.
- **Theme Pair**: Adaptive `<picture>` switching between **Obsidian Telemetry** (`prefers-color-scheme: dark`) and **Porcelain Engineering Lab** (`prefers-color-scheme: light`).

## Dual-Theme Design Tokens

| Token | Dark (`Obsidian Telemetry`) | Light (`Porcelain Engineering Lab`) |
| :--- | :--- | :--- |
| Canvas Base | `#070B14` -> `#0D1424` radial vignette | `#F8FAFC` with subtle `#E2E8F0` dot-grid |
| Surface Card | `#0F172A` (`stroke: #1E293B`, top rim `#334155`) | `#FFFFFF` (`stroke: #CBD5E1`, soft elevation shadow) |
| Inset Panel / Terminal | `#090F1D` (`stroke: #1E293B`) | `#F1F5F9` (`stroke: #CBD5E1`) |
| Primary Text | `#F8FAFC` | `#0F172A` |
| Secondary Text | `#94A3B8` | `#475569` |
| Muted Text / Metadata | `#64748B` | `#64748B` |
| Gate 1 Accent (Cobalt) | `#38BDF8` | `#0284C7` |
| Gate 2 Lock Accent (Amber / Rose) | `#F59E0B` / `#FB7185` | `#D97706` / `#E11D48` |
| Gate 2 Unlock Accent (Emerald) | `#10B981` | `#059669` |
| Gate 3 Accent (Indigo) | `#818CF8` | `#4F46E5` |
| Gate 4 Accent (Teal / Emerald) | `#34D399` | `#0D9488` |

## Typography & Layout Grid
- **UI Sans**: `system-ui, -apple-system, 'Segoe UI', Inter, Roboto, sans-serif` (zero external font imports).
- **Mono Code / Telemetry**: `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`.
- **Module 1 Canvas**: `viewBox="0 0 1200 560"` — Header bar (`~135px`), 4-column Gate pipeline cards (`~255px`), 4-KPI footer strip (`~95px`), safe outer padding (`48px`).
- **Module 2 Canvas**: `viewBox="0 0 1200 620"` — Header + 4-stage timeline stepper (`~115px`), split pane (`48%` Left Prompt + 12-Role Matrix + CLI Dispatch / `52%` Right Gate 2 Hard-Blocked UI Pipeline, `~390px`), Ledger footer bar (`~65px`), safe outer padding (`40px`).
- **Contrast Floor**: Body and secondary labels keep WCAG AA `>= 4.5:1` on both Dark and Light surfaces.

## 5-Layer Experience Blueprint & Motion Choreography
1. **Visual World**: Dual-theme precision engineering console (`Obsidian Telemetry` / `Porcelain Engineering Lab`).
2. **Viewport Storyboard**: Module 1 anchors the repo header with a clean horizontal 4-Gate pipeline; Module 2 anchors `Live Runtime Visuals (V7.1.6)` with an asymmetric split execution monitor.
3. **Materiality & Backdrop**: Subtle radial glow / dot-grid field, crisp `1px` specular top-edge rims, pill telemetry indicators, zero noisy raster textures.
4. **Motion Medium & Single Focal Moment**: Pure SVG + CSS `@keyframes` (zero `<script>`, GitHub CSP-safe):
   - **Module 1 (`12s` loop)**: Signal packet travels sequentially across `Gate 1 -> Gate 2 -> Gate 3 -> Gate 4` connectors, illuminating each card's active border halo and pulsing the live runtime status indicator.
   - **Module 2 (`16s` loop — signature moment)**:
     - `0–4s`: Gate 1 activates; Context-Reset flips `PASS`; Role `[2] #1 LEAD` and `[9] SQUAD` highlight.
     - `4–9s`: Gate 2 locks (`HARD BLOCK · UI CODE LOCKED`), holds briefly on Step 03 `.specify/mockups/weather-v1.png`, then transitions cleanly to `APPROVED · UNLOCKED`.
     - `9–13s`: Gate 3 highlights CLI dispatch (`cmap.js route` -> `exp-manager.js assign`) and lights up `19 Exp Packs` + `10 CLI Tool Cards`.
     - `13–16s`: Gate 4 writes `.cmap/causal.jsonl (+1 node · 0 errors)` and `.cmap/errors.jsonl (0 unresolved)` -> `VERIFIED DELIVERY`.
5. **Reduced Motion & Resilience**: `@media (prefers-reduced-motion: reduce)` pauses travelling packets and keyframes cleanly, presenting the full 4-Gate resting-state architecture with Gate 2 showing its clear `APPROVED · UNLOCKED` state at full legibility.

## Verified V7.1.6 Telemetry Copy Inventory
- Version: `V7.1.6`
- License: `MITNC-1.0`
- Hosts: `Antigravity · OpenAI Codex · Generic`
- Routing Kernel: `40.1 KB (-92.4%)`
- Host Hook: `~9.3 KB`
- Roles: `12 Roles + Dual-Axis`
- Auto-Routes: `27 Auto-Routes`
- Experience Packs: `19 Exp Packs`
- CLI Tool Cards: `10 CLI Tool Cards`
- Provenance Refs: `15 @ref`
- Compatibility Shims: `18 Compat Shims (165 portable)`
- Working-Set Index: `3,028 files · 16,195 blocks · 15 shards`
- Ledgers: `.cmap/causal.jsonl` · `.cmap/errors.jsonl`
