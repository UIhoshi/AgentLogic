# UI Design Spec — 3-Act Live Co-Design & Sign-Off SVG (`V7.1.6`)

## Surface Mode & Visual World
- **Surface Mode**: `Persuade / Experience` framed inside a familiar AI IDE split-window collaboration canvas.
- **Dual-Theme Tokens**: Identical to [design-spec.md](../readme-dynamic-ui/design-spec.md) (`Obsidian Telemetry` dark `#070B14`/`#0F172A` + `Porcelain Engineering Lab` light `#F8FAFC`/`#FFFFFF`), with higher-contrast crimson lock (`#F43F5E` dark / `#BE123C` light) and vivid emerald sign-off (`#10B981` dark / `#047857` light) so the Act 3 flip pops unmistakably even in a quick scroll.

## Canvas & Layout (`viewBox="0 0 1200 660"`)
- **Outer Frame**: Sleek IDE window with `rx="18"`, macOS traffic-light dots, centered title `AgentLogic V7.1.6 · Live Co-Design Session`, right badge `Dark / Light Auto · 18s Loop`.
- **Top 3-Act Progress Strip (`y=56..98`)**:
  - `01 Pick Role` (`0–5s`, cobalt)
  - `02 Grill & Align` (`5–11s`, violet/amber)
  - `03 Mockup Sign-Off` (`11–18s`, crimson -> emerald)
- **Left Pane (`Live Session Thread`, `x=32..596`, `y=114..628`)**:
  - User prompt bubble: `"Build a client booking dashboard"`
  - Compact 4-row role picker strip with animated glowing scanner locking `[2] UI/UX Creative Director` (`#1 LEAD`) + `[9] Data Viz` (`SQUAD`); unselected rows fade subtly.
  - 1-Question Decision Card: `Q1 · Which layout fits your client's workflow?`
    - Option A: `(Recommended) Split Calendar + Live Slot Drawer` (animated click halo + emerald check fill)
    - Option B: `Multi-step full-page wizard`
  - User confirmation reply bubble: `✓ Option A — show me the mockup before coding`
- **Right Pane (`Gate 2 · Design Sign-Off & Code Stage`, `x=616..1168`, `y=114..628`)**:
  - Bold full-width status bar dramatically flipping:
    - `0–13.5s`: Crimson/amber **`UI CODE LOCKED · WAITING FOR SIGN-OFF`**
    - `13.5–18s`: Vivid emerald **`DESIGN SIGNED OFF → WRITING UI CODE`**
  - Center Stage (`y=198..480`): High-craft vector miniature booking app mockup labeled `.specify/mockups/booking-v1.png` (sidebar navigation, 3 KPI pills, 5-day calendar grid with colored booking blocks, right-side live slot drawer) revealing cleanly during Act 3.
  - Prominent action button (`y=496..540`): **`Approve Design ✓`** with animated click ripple at `13.0s`.
  - Bottom code-gate strip (`y=554..614`): Switches from muted `Editor locked until client/user approves mockup` to illuminated lines:
    - `✓ BookingGrid.tsx & SlotDrawer.tsx`
    - `✓ Browser QA PASS · .cmap/causal.jsonl`

## `18s` Motion Timeline & Reduced Motion
- `0–5s (0–28%)`: Act 1 active — prompt appears, scanner sweeps & locks Role `[2]` + `[9]`.
- `5–11s (28–61%)`: Act 2 active — `Q1` card appears, pulse ring selects Option A, user reply bubble pops in.
- `11–13.5s (61–75%)`: Act 3a active — miniature booking mockup materializes under vivid red lock, `Approve Design ✓` pulses and triggers click ring.
- `13.5–18s (75–100%)`: Act 3b active — full crimson-to-emerald flip to `DESIGN SIGNED OFF → WRITING UI CODE` + code output + `Browser QA PASS`.
- `@media (prefers-reduced-motion: reduce)`: Shows the complete, crisp resting story (Roles locked, Option A checked, mini mockup visible, `DESIGN SIGNED OFF`, `Browser QA PASS`).
