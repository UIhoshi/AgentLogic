# All-Scenario UI Playbook (Surface Modes, Stack Matrix, Motion Physics & Hardening)

This progressive-disclosure reference distills cross-scenario frontend engineering patterns for `ui-ux-pro-max`, complementing AgentLogic's `@rule_boundary` (`@hard` guardrails vs `@catalyst` freedom) and Role `[2]` built-in experience packs (`ui-visual-concept`, `ui-motion-interaction`, `ui-stack-components`, `ui-craft-hardening`).

Sources synthesized: `pbakaus/impeccable` (Apache-2.0), `emilkowalski/skills` (MIT), and AgentLogic's 17-project all-scenario UI stack.

---

## Part 1: 3 Universal Surface Modes & Refinement-vs-Redesign

Classify every UI surface before choosing layout, density, or motion. Never apply a marketing-landing aesthetic template to a working dashboard or reading surface.

| Surface Mode | Typical Scenarios | Core Design Contract | Motion Posture |
| :--- | :--- | :--- | :--- |
| **`Persuade / Experience`** | Brand websites, landing pages, product launches, storefronts, portfolios, event/MV/character showcases | Visual world owns the page. Opening viewport makes the offer intelligible and exposes a working primary action (search, booking, add-to-cart, demo). | Two explicit postures: **`Editorial Restrained`** (calm photography, restrained motion) vs **`Kinetic Stage / Expressive Showcase`** (unlocks `@kinetic_stage` 2.5D motion graphics, optical matte wipes, procedural bursts, print shaders, Z-space match-cuts & `living-ui --preset kinetic`). |
| **`Operate`** | SaaS apps, admin dashboards, KPI consoles, weather/media/finance tools, AI workspaces, Electron desktop apps, Chrome extensions | Product shell & familiar platform controls come FIRST. Visual world lends **type, palette, density, and 1 signature move** — never costumes or obscures controls. | Default-ON `living-ui` spatial continuity (View Transitions, Auto-FLIP, RK4 springs). **Zero animation on `100+/day` keyboard shortcuts & `Cmd+K`.** |
| **`Read`** | Documentation sites, blogs, technical guides, changelogs, knowledge bases, articles | Expressive frame (masthead, rail, ground, callouts, code blocks) surrounding a calm, high-contrast reading column (`65–75ch`). | Reading column stays calm — zero distracting motion behind body text. Subtle hover/state feedback only. |

### Refinement vs. Redesign (Exact Steering Verbs)

- **Refinement (`polish` / `harden` / `distill` / `clarify` / `adapt` / `optimize`)**: Preserves the incumbent visual identity, factual copy, behavior, and everything outside the requested scope (`@hard` zero collateral damage). Ask before replacing factual copy or adding claims.
- **Redesign / Net-New (`bolder` / `quieter` / net-new screens)**: Treats the old look as anti-reference, enters Gate 2 (`product-requirements-grilling` $\rightarrow$ `ui-ux-pro-max` $\rightarrow$ `.specify/mockups/` approval), and replaces `DESIGN.md` cleanly rather than half-patching a discarded look.
- **Evaluation (`critique` / `audit`)**: Deliver actionable code-level reviews as a single `Before | After | Why` table so every finding maps to one concrete fix.

---

## Part 2: All-Scenario UI Stack & Component Selection Matrix

> **`@hard` No-Churn Rule**: Always inspect `package.json` BEFORE proposing or installing any UI library. Reuse the project's existing stack; never swap out a working competitor without explicit user consent.

| Layer / Concern | React / Next.js Stack | Zero-Dep Vanilla / Static / Chrome Extension | Selection Notes |
| :--- | :--- | :--- | :--- |
| **Styling & Tokens** | `Tailwind CSS` + `DESIGN.md` | CSS Custom Properties + `DESIGN.md` | Fluid spacing/padding; no fixed button widths (`w-24`). |
| **Base Primitives** | `shadcn/ui` (Radix or `Base UI`) | Native `<dialog>`, `popover`, Anchor Positioning | Never hand-roll focus traps or accessible portals. |
| **Icons** | `Lucide` (`lucide-react`) | Inline `Lucide` SVGs (`width`/`height` set) | Never use raw Emoji characters as UI control icons. |
| **Typography** | `Fontsource` / `next/font` | Local `.woff2` + metric-matched fallback | Prefer self-hosted fonts over unpinned remote CDNs. |
| **Hero / Atmospheric Effects** | `Magic UI` / `reactbits` / `motion-primitives` | `living-ui` (`BorderBeam`, `PointerRipple`, `LiquidOrb`, `GlossParallaxCard`) | Reserve showcase glow for `Persuade` or focal accents. |
| **Springs, Scroll & Transitions** | `Motion` (`14.2+`) | `living-ui` RK4 springs + View Transitions + Auto-FLIP | GPU-composited properties only; respect reduced motion. |
| **Carousels & Gestures** | `Embla Carousel` | CSS Scroll Snap + pointer physics | Smooth touch/wheel swiping for galleries & storefronts. |
| **Drag & Drop / Kanban** | `dnd-kit` | Pointer drag spring (`living-ui`) | Accessible keyboard sorting + drag overlay. |
| **Command Palette (`Cmd+K`)** | `cmdk` | Native `<dialog>` command modal | **Zero open/close animation** (`100+/day` tool). |
| **Toasts / Notifications** | `Sonner` | ARIA `role="status"` toast stack | `400ms ease` documented exception. |
| **Animated Numbers** | `NumberFlow` (React/Vue/Svelte) · `pqina/flip` (split-flap) · `number-flow-react-native` (RN/Expo) | `NumberFlow` Web Component / `tabular-nums` + odometer pulse | Skip archived `react-countup` & unlicensed `react-slot-counter`. |
| **Data Charts** | `Recharts` (KPI/admin) · `Lightweight Charts`/`KLineChart` (OHLCV) · `uPlot` (100k+ ticks) · `ECharts` (heatmaps) | `web-data-visualization` (`D3` / `Vega-Lite` / `Plotly` / `3d-force-graph`) | Match renderer to data frequency & topology; one library per surface. |
| **Isolated State Preview** | `Storybook` | Dedicated multi-state fixture page | Cover `default | loading | empty | error | disabled`. |
| **Automated A11y Audit** | `axe-core` (`@axe-core/playwright`) | `@axe-core/playwright` / Chrome DevTools `a11y-debugging` | Catch contrast, ARIA, labels & keyboard traps early. |
| **E2E & Visual QA** | `Playwright` | `Playwright` / `agent-browser` | Desktop + `390x844` mobile + `?t=` & interruption tests. |

### Expressive & Designer Typography Library Routing (`@expressive_type`)

Inspect `package.json` first and choose **at most 1 focal display medium** per cover/hero/poster moment. Always keep semantic DOM text or an `aria-label` behind Canvas/WebGL/ASCII/path-warped lettering, and render a clean static fallback under `prefers-reduced-motion`.

| Library | Best-Fit Scenario | Notes / Guardrails |
| :--- | :--- | :--- |
| `fontsource/fontsource` | Baseline self-hosted webfonts (`@fontsource/*`) | Zero-CLS metric-matched fallback; no unpinned remote CDNs. |
| `danielpetho/fancy` | Kinetic & interactive UI display headlines | Pair with real DOM headings; respect `prefers-reduced-motion`. |
| `basementstudio/shader-lab` | GLSL/WebGL shader typography & liquid/distortion covers | Pause off-screen via `IntersectionObserver`; keep DOM fallback text. |
| `rough-stuff/rough` (`rough.js`) | Hand-drawn sketchy underlines, frames & editorial accents | Keep crisp body text readable; limit sketch strokes to focal callouts. |
| `patorjk/figlet.js` | Retro / CLI / dev-tool ASCII banner display | Wrap in `aria-hidden` with an accessible plain-text heading for SR/SEO. |
| `opentypejs/opentype.js` | OpenType glyph Bezier contour decomposition & morphing | Ideal for custom SVG title animations and variable-path effects. |
| `paperjs/paper.js` | Vector path warping, boolean lettering & generative Canvas posters | Render crisp Retina DPR scaling + static reduced-motion snapshot. |
| `protectwise/troika` (`troika-three-text`) | Resolution-independent 3D/WebGL SDF typography | Pair with `Three.js`/`R3F` stages; expose semantic DOM label/overlay. |

---

## Part 3: Micro-Interaction, Frequency & Interruptible UI Standards

### 0. 6-Medium Motion Decision Ladder
| Level | Need / Surface | Preferred Medium | Notes |
| :--- | :--- | :--- | :--- |
| **1. UI State & Tactile Feedback** | Buttons, tabs, modals, drawers, Auto-FLIP reflow, drag springs | CSS/WAAPI · `Motion` (`14.2+`) · `living-ui` | Interruptible, `<300ms` (exceptions below), `0ms` on `100+/day` keyboard/`Cmd+K`. |
| **2. 2.5D Kinetic Graphic Stage & Optical Mattes** | Showcase intros, matte wipes, sunburst bursts, halftone/risograph freezes, Z-space panel fly-throughs & match-cuts | CSS `clip-path` · SVG/GLSL print filters · CSS 3D `perspective` · GSAP/WAAPI speed-ramp · `living-ui --preset kinetic` | Real-time 60fps browser motion graphics; interruptible, zero `>3Hz` strobing, static poster hold on reduced motion. |
| **3. Scroll Storytelling & Timelines** | Multi-stage pinned scroll scenes, choreographed intros | `GSAP` (`ScrollTrigger`) · `Anime.js` | Use when timeline sync exceeds simple state-to-state springs. |
| **4. Pre-Baked Vector & 2D Canvas** | Designer onboarding/empty-state art, interactive node/board editors | `Lottie` · `Konva` / `Two.js` | Never hand-code complex SVG keyframes when a Lottie asset fits. |
| **5. 3D & Shader Stage** | Immersive product stages, WebGL/WebGPU hero skies, particles | `Three.js` (`WebGPURenderer`+TSL) · `react-postprocessing` · `three.quarks` | Attach a **dev-only `Tweakpane` / `Leva` panel** to dial springs/bloom/grain live (strip/hide in prod). |
| **6. Code-Video & GIF Export** | Launch promos, math/architecture explainers, shareable demos | `Remotion` / `HyperFrames` · `Motion Canvas` / `Manim` · `gifenc` / `FFmpeg` | Author deterministically from code rather than manual screen recording. |

### 1. Frequency Gate ("Should it animate?")
| Daily Frequency | Decision | Examples |
| :--- | :--- | :--- |
| **`100+` times/day** | **Zero animation. Ever.** | Keyboard shortcuts, `Cmd+K` command palette toggle (Raycast principle). |
| **`10s` of times/day** | Minimal or instant | Hover state changes, list selection navigation, subsequent toolbar tooltips. |
| **Occasional** | Standard crisp motion | Modals, drawers, dropdowns, toasts, tab transitions. |
| **Rare / First-time** | Thoughtful delight | Onboarding, empty-state reveal, completion confirmations. |

### 2. Easing, Duration & Physicality
- **Enter / Exit**: Strong `ease-out` — `cubic-bezier(0.23, 1, 0.32, 1)`. **Never `ease-in` on UI.**
- **On-screen move / morph**: `ease-in-out` — `cubic-bezier(0.77, 0, 0.175, 1)`.
- **Drawers / bottom sheets**: `cubic-bezier(0.32, 0.72, 0, 1)`.
- **Durations**: Press feedback `100–160ms`; tooltips/small popovers `125–200ms`; dropdowns/selects `150–250ms` (**stay `<300ms`**). Documented exceptions: modals/drawers `200–500ms`; Sonner toasts `400ms`. *Note*: The `<300ms` cap governs **`Operate` & UI control micro-interactions**, whereas `Kinetic Stage` opening/scroll/match-cut choreography uses contrasting Speed-Ramp + Hold pacing while remaining 100% interruptible.
- **Scale & Origin**: Never animate from `scale(0)` — start from `scale(0.9–0.97)` + `opacity: 0`. Anchor popovers' `transform-origin` at their trigger (keep modals centered). Tactile buttons apply `:active { transform: scale(0.97) }`. Skip tooltip delay & animation after the first open tooltip in a toolbar.

### 3. Interruptible UI (`@hard`) & Performance
- Always animate from the element's **current live position**, never from where the previous animation would have ended.
- Flip **state immediately on click** — never defer state to `onAnimationEnd` or lock input with an `isAnimating` flag.
- **Never `transition: all`**; list exact compositor properties (`transform`, `opacity`, `clip-path`, bounded `blur() <= 20px`).
- Never write per-frame animation updates to React state (use `ref.current.style` or `motion` `14.2+` GPU transforms).
- **`prefers-reduced-motion`**: Provide an intentional fallback that preserves state changes and hierarchy (do not blindly apply a global `0.01ms` wipe that erases useful feedback).

### 4. Numeric Motion Guardrails (Zero-CLS, Interruptible & Accessible)
- Match surface mode: `Operate` uses `NumberFlow` / Delta badges / Stepper / Gauge; `Persuade` may use 1-shot Count-Up, Price Drop strike, or `pqina/flip` countdown/scoreboard; `Read` keeps prose numbers static (`tabular-nums`).
- **Zero-CLS width**: enforce `font-variant-numeric: tabular-nums` (or `NumberFlow` width interpolation) so `$99 -> $100` never shifts neighboring controls.
- **Interruptible catch-up**: rapid stepper taps (`+` clicked 5×) update state immediately and retarget live — never queue 5 back-to-back animations.
- **Screen-reader clarity**: mark split animated digit reels `aria-hidden="true"` and expose a single `sr-only` / `aria-live="polite"` node with the whole formatted value.
- **Reduced motion**: swap straight to the new value while preserving color/Delta semantic feedback.

### 5. AI Streaming, Cross-View Choreography, Touch Physics & Frame Budget
- **AI Streaming & Agentic UI**: Use **Smart Auto-Scroll** (follow bottom while pinned, yield immediately on manual upward scroll and float a Jump-to-Bottom pill); animate generative cards with subtle `opacity + 6px` reveal while keeping unclosed code/table blocks stable; auto-collapse completed thinking/tool traces smoothly into a 1-line summary; keep Stop/Regenerate at `0ms`.
- **Shared-Element & Directional Views**: Assign `view-transition-name` dynamically **only** to the active clicked item and clear it on finish (never duplicate across list items); match transition direction to navigation order (forward/back/tab index).
- **Mobile Gestures & Viewport Stability**: Support velocity + threshold dismissal with edge damping and `overscroll-behavior: contain` on bottom sheets/swipes; use `100dvh` + `env(safe-area-inset-bottom)` (never raw `100vh`) for pinned mobile inputs/bars; set `scrollbar-gutter: stable` so desktop scroll-locked modals never shift the page horizontally.
- **Frame Budget & Off-Screen Sleep**: Limit stacked `backdrop-filter: blur()` surface area; pause off-screen Canvas/WebGL/video loops via `IntersectionObserver` + `document.visibilitychange` and clamp `Math.min(dt, 0.05)` on resume to prevent time-jump bursts.

### 6. Kinetic Stage & Code-Native Motion Graphics (`@kinetic_stage`)
For `Kinetic Stage / Expressive Showcase` surfaces (launches, portfolios, character/product stages, interactive storyboards, MV/event/ACG showcases), move beyond subtle micro-interactions by composing 6 real-time 60fps browser primitives (`living-ui --preset kinetic`):

| Primitive | Browser Code Implementation | When to Use | Safety / Fallback |
| :--- | :--- | :--- | :--- |
| **1. Optical Mattes & Wipes** | Diagonal slit `clip-path: polygon(...)`, SVG `<mask>`, foreground wipe | Stage openings, dramatic card/section reveals | Update state immediately; cancel in-flight wipe on re-trigger |
| **2. Procedural Graphic Stage** | `repeating-conic-gradient` / SVG Art-Deco sunbursts, diagonal two-tone split backgrounds, color shutters, corner frames | Hero reveals, interactive accent peaks, theme switches | Pure CSS/SVG GPU layers; static crisp poster on reduced motion |
| **3. Graphic Freeze & Print Shaders** | CSS/SVG/GLSL halftone dot-screen, dual-color risograph offset silhouette echoes, subtle 35mm film grain | Impact holds, editorial/noir accent frames | Enforce `>=400ms` anti-strobe cooldown (`<2.5Hz`, strictly `<3Hz`) |
| **4. 3D Z-Space Camera & Match-Cut** | CSS `perspective` + `translate3d(x,y,z)` floating panel stacks + click/scroll zoom bridges | Multi-card galleries, drill-in detail transitions | Sleep via `IntersectionObserver` + `visibilitychange`; clear active markers |
| **5. Kinetic Pacing** | Explosive acceleration (`Speed-Ramp`) $\rightarrow$ sharp `Impact` $\rightarrow$ calm `Poster Hold` (optional beat/scroll sync) | Opening sequences, chapter transitions, interactive climaxes | Never block clicks with `isAnimating`; skip straight to Poster Hold on reduced motion |
| **6. Subject-Driven Graphic Palette** | Extract active subject's primary/secondary/accent hexes into `--lu-ks-*` vars | Multi-character/product showcases (bold hard-edged counterpart to soft `@scene_to_gradient`) | Maintain `>=4.5:1` ink contrast on text overlays |

- **Real-Time Code vs. Art-Asset Boundary**: ~85–90% of video-like energy (camera motion, matte wipes, radial bursts, print shaders, Z-space floating panels, color shutters, speed-ramp timing) belongs in real-time browser code. Only ~10–15% organic multi-angle subject deformation requires art assets (layered cutouts, 2.5D depth-map displacement shaders, Live2D/Spine, or keyframe pose swaps).
- **4-Beat Gate 2 Motion Beat Sheet** (pair alongside the Resting-State Visual Anchor mockup on `Kinetic Stage` projects):
  1. *Opening Aperture* — how the stage opens (`slit / matte / shutter`).
  2. *Match-Cut Transition* — visual anchor & Z-space camera bridge between views/items.
  3. *Burst / Impact Frame* — signature interactive or scroll climax (`sunburst / offset silhouette / graphic freeze`, `<=2.5Hz`).
  4. *Static Poster Hold* — composed resting frame and `prefers-reduced-motion` poster fallback.
- **`@hard` Safety Floor**: Interruptible live state, zero rapid full-screen strobing (`>3Hz` photosensitivity safety), `IntersectionObserver` off-screen sleep, and a crisp intentional poster frame under `prefers-reduced-motion`.

---

## Part 4: Zero-CLS, Worst-Case Data/i18n Hardening & 5-Dimension Audit

### 1. Zero-CLS Layout Stability
- Reserve final size before late content arrives: set intrinsic `width`/`height` + `height: auto; max-width: 100%` on all images/videos/embeds.
- Use `Fontsource` / `next/font`, preload 1–2 above-the-fold `.woff2` (or variable) fonts, and pair with metric-matched fallback `@font-face` (`size-adjust`, `ascent-override`, `descent-override` generated from font files — never guessed).
- Replace icon fonts with sized inline SVGs (`width`/`height`).
- Match skeleton heights directly to final rendered content.

### 2. Worst-Case Data & i18n Resilience
Test real surfaces against ugly inputs rather than idealized short English strings:
- **Names & Graphemes**: Long hyphenated/diacritic names (`Aleksandra Wiśniewska-Kowalczyk`, `Đặng Thị Ngọc Hân`), CJK (`王秀英`), RTL (`dir="auto"`), ZWJ emoji (use `Intl.Segmenter` — never `.charAt(0)` or `.length` slicing for initials).
- **Unbreakable Strings**: Long emails/URLs need `overflow-wrap: anywhere`.
- **Flex/Grid Containment**: Set `min-width: 0` (`min-height: 0` for vertical stacks) on flex/grid children; add `flex-shrink: 0` on avatars.
- **Numbers, Dates & Pluralization**: Use `font-variant-numeric: tabular-nums`, `Intl.PluralRules`, and switch relative timestamps (`"340 days ago"`) to absolute dates after a week.
- **Mobile & Translation**: Reserve 30–40% width expansion (fluid padding on buttons, no fixed widths). Set **mobile form inputs to `>=16px`** to prevent iOS Safari forced focus zoom.

### 3. 5-Dimension Verification Loop (Closing Gate 2)
1. **Accessibility (`@axe-core/playwright` + manual)**: Contrast `>=4.5:1` body/placeholder (`>=3:1` large text), hue-tinted secondary ink on colored surfaces (not flat gray), semantic landmarks, labels, keyboard Tab/focus traps, zero critical/serious axe violations.
2. **Performance**: No layout thrash, no broad `will-change` at rest, virtualized long lists, bounded `blur() <= 20px`.
3. **States & Interruption**: Verify `default | loading | empty | error | disabled` (via Storybook/fixtures for multi-component systems) PLUS **30%/70% mid-flight interruption and 5× rapid toggling** on every animated overlay/tab/drawer.
4. **Browser Surfaces**: Theme selection, caret, scrollbars, focus rings, underline offset, and `tabular-nums` from the palette.
5. **Cognitive Load**: `<=4` items per chunk/decision point, clear hierarchy, progressive disclosure, action-naming controls, and recovery-oriented error messages.

### 4. OKLCH Color, Optical Finish & Product-Shot Stagecraft
- **OKLCH Perceptual Palettes**: Define new scales in `oklch(L C H / alpha)` (avoid HSL hue drift). Adjust contrast using **`L` only** (light bg `L>0.85` $\rightarrow$ ink `L<0.45`; dark bg `L<0.25` $\rightarrow$ ink `L>0.75`), wrap P3 accents in `@media (color-gamut: p3)`, and derive Dark Mode by inverting the `L` ramp rather than hand-picking grays.
- **Optical Polish & Hygiene**: Enforce concentric corner radius (`R_outer = R_inner + padding`), optical icon alignment with `>=44px` hit areas, stable button widths during state swaps (`Save` $\rightarrow$ `Saving...` never shifts `Cancel`), zero spinner flash on `<150ms` ops, `@media (hover: hover)` (no sticky mobile tap hover), `inert`/unmount on closed panels (prevent `Tab` leaks), and photo-edge separation in both light and dark modes.
- **Real Wiring Only**: Never ship stub forms that flash `"Thanks!"` without validating/updating state, and never hide essential actions behind hover-only triggers unreachable by keyboard or touch.
- **Product-Shot Stagecraft (Heroes / Bento Cards)**: When showing a miniature product UI preview, crop intentionally onto **one focal story** (avoid dense fake rows, bare wireframes, and boxed equal-margin screenshots), use real copy only on the focal element (quiet lines for context), and overlap a small satellite element (toast/popover/phone) across the frame edge for depth.
- **Micro-Viz Glyphs & Monochrome Spotlight Bento**: In Bento feature grids or KPI cards, replace generic static icons with stripped-down `1px` live silhouettes (`~120×70px` sparklines, depth curves, heatmaps, network graphs, gauges — zero axes/gridlines/legend clutter, max 1 readout + 1 label). Keep ~90% of tiles quiet monochrome on matte surfaces and spotlight only the hovered/active tile or category in one accent hue; gate loops via `IntersectionObserver`/hover on shared `rAF`/Canvas2D/CSS (never N× `setInterval` React renders), bind `Operate` dashboards strictly to real data (illustrative only on `Persuade` cards), and freeze to a representative frame under `prefers-reduced-motion`.
- **Executive/User Animated Widget Cards & Web-PPT Data Reveals**: For consumer dashboards, admin consoles, and interactive HTML/Web-PPT slide decks (light-mode counterpart to Monochrome Spotlight Bento), follow `1 card = 1 KPI + 1 bespoke micro-encoding + 1 delta/goal cue` (arc gauge, dashed goal-line bars, pill-tip horizontal bars, dot-matrix grid, color-graded status track, stacked category strip, or smooth SVG `stroke-dashoffset` sparkline) on soft-tint ground + crisp elevated cards. Synchronize `NumberFlow`/`tabular-nums` counter roll with mark fill (`~600–900ms` strong `ease-out`, light stagger) as a **one-shot reveal** on viewport or slide entry (retarget smoothly on live filter/data updates — never loop back to `0` infinitely in production). On Web-PPT decks, keep rapid arrow-key slide navigation 100% interruptible, render **100% final values/marks under `@media print` / PDF export** (never frozen at `0` or `opacity: 0`), and render final state immediately under `prefers-reduced-motion`.

- **Scene-to-Gradient 4-Stop Atmospheric Backdrops (`@scene_to_gradient`)**: For hero covers, photo-backed showcases, and atmospheric UI grounds, sample **4 optical light stops** from the project's own photography first (or choose a starter anchor below) instead of sterile `#000`/`#FFF` or flat 2-stop linear gradients:
  1. **Tinted Highlight / Ink** (`L ~92–96%`, never raw `#FFF`) — serves both mist glow and primary light text.
  2. **Off-Center Key Mid-Light** — directional diffused warmth or focal hue.
  3. **Diagonal Counter-Tone Mid-Shadow** — warm-cool or complementary tension for spatial depth.
  4. **Hue-Tinted Shadow Floor** (`L ~4–12%`, never sterile `#000`) — anchors bottom copy and controls at `>= 4.5:1` / `>= 7:1` contrast.
  Blend stops as a multi-anchor radial/mesh dissolve plus subtle 35mm anti-banding grain. Match Surface Mode: **`Persuade`** = full photo-to-gradient dissolve; **`Operate`** = Stop-4 tinted shell + restrained `6–14%` ambient wash; **`Read`** = opening masthead/cover only.

  | Starter Palette | Stop 1 (Highlight/Ink) | Stop 2 (Key Light) | Stop 3 (Counter-Tone) | Stop 4 (Shadow Floor) |
  | :--- | :--- | :--- | :--- | :--- |
  | `Tokyo Midnight` | `#F4E6D2` | `#E59654` | `#1F6E6A` | `#0A1114` |
  | `California Haze` | `#FCE3C4` | `#E08266` | `#6A587B` | `#181722` |
  | `Hong Kong 1962` | `#F7DFC2` | `#B23532` | `#265952` | `#120A0A` |
  | `Parisian Dawn` | `#F8F2EC` | `#D6A4A8` | `#5E758E` | `#171C24` |
  | `Arrakis Gold` | `#FAF0DC` | `#E2AF6F` | `#9E5B34` | `#1A130F` |
  | `Seoul Afterglow` | `#F2EDF6` | `#D47B9E` | `#3A589C` | `#0C1020` |
  | `Nordic Winter` | `#EFF4F6` | `#9CB8C6` | `#335B5E` | `#0D171C` |
  | `Roman Afternoon` | `#FAF1E1` | `#D97B54` | `#5E6B47` | `#1C1612` |
  | `Ocean Solitude` | `#EAF3F5` | `#78B0BE` | `#244A73` | `#07111F` |
  | `Silver Gelatin` | `#F4F3EE` | `#BAB8B1` | `#545558` | `#0D0E10` |

### 5. Spatial Rhythm & Canonical Responsive Layouts
- **4px Base Rhythm & Proximity**: Snap spacing to `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64px` (`2px` only inside tight icon/chip clusters). Keep inner group padding `<= 0.5×` outer gap, and give headings **more space above than below** so ownership reads instantaneously.
- **3 Canonical Pane Topologies**: Switch layout structure rather than shrinking uniformly — **`List–Detail`** (single-column drill-down $\rightarrow$ split pane), **`Supporting-Pane`** (main canvas + `280–360px` inspector collapsing to a bottom sheet on `<600px`), and **`Feed / Bento`** (responsive min-width grid with bounded ultrawide `max-width`).
- **Viewport-Adapted Navigation & Safe Areas**: `<600px` thumb-reachable bottom bar/drawer with `env(safe-area-inset-*)` $\rightarrow$ tablet rail $\rightarrow$ desktop sidebar or single-line top bar. Never crush a desktop sidebar into `390px`.
- **Container-Driven Components**: Prefer CSS `@container` queries on reusable cards/widgets; reserve strict `12/24`-column grids for dense enterprise forms and dashboards.
