# Design Specification — AgentLogic Side-by-Side Design QA Showcase

## 1. Archetype & Opening Format
- **Business Kind**: `software` / developer-tool proof showcase
- **Aesthetic Archetype**: **Precision Swiss Editorial — Warm Archival Proof Sheet**
- **Opening Format**: Direct live-proof workbench at `y = 0` (no `100vh` marketing hero, no decorative eyebrow/kicker labels, no nested card-in-card cages, no fake badges). Immediately presents the **3-Way Side-by-Side Check** (`Approved Mockup` | `First WebGL Build — QA Caught` | `Current Live Production`) above the fold.

## 2. Color System & Token Matrix
```yaml
palette:
  bg_canvas: "#F6F4EF"        # Warm archival paper
  bg_plate: "#FFFFFF"         # Crisp proof plate surface
  bg_inset: "#ECE8DF"         # Stone recessed track / table header
  ink_primary: "#17191C"      # Deep charcoal ink (WCAG AAA on #F6F4EF & #FFFFFF)
  ink_secondary: "#4C525C"    # Secondary editorial copy
  ink_muted: "#666D78"        # Captions & metadata
  border_hairline: "#DDD7CA"  # 1px structural Swiss grid hairline
  accent_teal: "#144C52"      # Ceramic teal primary action & active control
  accent_teal_hover: "#0F3A3F"
  qa_alert: "#C93B2B"         # Vermilion P0/P1 QA callout stroke & pin
  qa_alert_fill: "rgba(201, 59, 43, 0.12)"
  qa_pass: "#1B6E4A"          # Verified fix accent
```

## 3. Typography & 3-Size Body Lock
- **Primary Sans**: `"Inter"`, `"Noto Sans SC"`, system-ui, `-apple-system`, sans-serif
- **Monospace (strictly scoped to commit SHAs, coordinates, & P0/P1 tags)**: `"JetBrains Mono"`, ui-monospace, SFMono-Regular, Menlo, monospace
- **Scale**:
  - `h1`: `clamp(1.65rem, 2.4vw, 2.15rem)`, weight `700`, tracking `-0.025em`, `text-wrap: balance`
  - `h2`: `1.25rem`, weight `650`, tracking `-0.015em`, `text-wrap: balance`
  - **Locked 3 Body Sizes**:
    - Lead / table lead (`18px` / `1.125rem`)
    - Standard UI & prose (`15px` / `0.9375rem`, line-height `1.58`, `text-wrap: pretty`, prose `<= 65ch`)
    - Technical metadata / captions (`13px` / `0.8125rem`, `font-variant-numeric: tabular-nums`) — zero `< 13px` text above the fold.

## 4. Spatial Grid & Interactive Guardrails
- **Container**: `max-width: 1360px`, centered, horizontal padding `clamp(16px, 3vw, 36px)`.
- **Above-the-Fold Stage**:
  - Compact single-row sticky header (`56px`): Brand mark + `EN / 中文` segmented toggle + `Live Site ↗` (`https://toolsguides.fyi/`) + `GitHub ↗` (`https://github.com/UIhoshi/AgentLogic`).
  - Control bar: Segmented mode tabs (`3-Way Side-by-Side` | `Before / After Split Slider`), `Show QA Callouts` switch, and pair selector (active in Slider mode).
  - 3-column desktop proof grid (`repeat(3, minmax(0, 1fr))`, `gap: 18px`) collapsing to 1 column on `<= 960px`.
  - Numbered callout legend (`[1]`, `[2]`, `[3]`) directly below the 3-way plates.
- **Below-the-Fold Sections**:
  - **Level-3 Drill-Down QA Catch**: 2-column side-by-side (`stage3-l3-qa-caught` with Boxes `[4]` & `[5]` vs `stage4-l3-fixed`).
  - **Homepage Evolution Timeline (4 Stages)**: Earliest Dark Concepts → Warm Paper 2D Jigsaw → 3D Ceramic & QA Catches → Current Shipped Homepage.
  - **Real QA Findings & Commit Evidence Table**: Semantic table on desktop, stacked key-value cards on `<= 720px` mobile.
- **Accessibility & Motion**:
  - Native `<dialog id="lightbox" closedby="any">` opened with `showModal()`, `overscroll-behavior: contain` on `dialog:modal` and `overflow: hidden; overscroll-behavior: contain` on `dialog::backdrop`, plus JS `closedBy` fallback for Safari.
  - All interactive controls `>= 44×44px` on touch/mobile viewports; explicit CSS transition properties (`160ms ease-out`); full `prefers-reduced-motion` support.
