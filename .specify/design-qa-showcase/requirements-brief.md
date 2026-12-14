# Requirements Brief

## Status
- Task classification: net_new static GitHub Pages UI showcase (AgentLogic Gate 2 Design QA real-world proof)
- User approval: approved
- Mockup decision: explicitly opted out

## Goal and users
- **Goal**: Answer community requests (on text-only/link-only forums where images cannot be uploaded directly) with a single high-credibility URL showing what AgentLogic's Gate 2 (Approved Mockup → Side-by-Side Design QA → Shipped Fix) actually catches on a real production website (`https://toolsguides.fyi/`), tracing its homepage from the earliest UI concept to today's shipped version.
- **Primary users**: Developers, AI-coding skeptics, and technical readers clicking the link from Reddit/HN/X/GitHub Discussions (English-first), plus Chinese-speaking readers via a one-click `EN / 中文` language toggle.

## Core flow
1. Visitor opens `https://uihoshi.github.io/AgentLogic/` (or unfurls the link via its OpenGraph comparison preview image).
2. Above the fold (within 3 seconds): sees the **3-Way Side-by-Side Check** of the `toolsguides.fyi` homepage — **Approved Mockup** (`nav-3d-tactile-tray-v2a`) | **First Build — QA Caught (`P0`/`P1`)** (`ceramic-3d-desktop`, with toggleable red-box callout annotations) | **Current Shipped UI** (live production capture) — plus a mode switch to an **Interactive Before/After Split Slider** to inspect pixel-level text sharpness, porcelain glaze, and layout fixes.
3. Below the fold: explores the **L3 Drill-Down QA Catch** (`verify-ceramic-v7-l3-3d-detail-ai` clipped pill bar `GPU 算...` & soft 3D plaque → `verify-ceramic-v9-l3-sharp-ai` sharp edge-anchored plaque) and the **4-Stage Homepage Evolution Timeline** (Stage 1: Early Dark SaaS & Dark Kinetic Puzzle concepts → Stage 2: Warm Paper 2D SVG Jigsaw → Stage 3: 3D Ceramic Mockup, CSS 2.5D, First WebGL Build & L3 QA Catches → Stage 4: Current Live Production Homepage), with click-to-zoom lightbox inspection on every screenshot.
4. Bottom section: inspects the **Real QA Findings & Fix Log** (mapping concrete `P0`/`P1` catches to real root causes and commits `b4a7084`, `d63fdfc`, `312e8bc`, `e40fcaf`, `c681996`, `f6c208a`, `8c3abc9`) and clicks **"Open Live Site (toolsguides.fyi) →"** or **"View AgentLogic on GitHub →"** to verify authenticity firsthand.

## Scope and non-goals
- **In scope**: Pure static HTML/CSS/vanilla JS showcase page in `UIhoshi/AgentLogic` (`docs/index.html` + `docs/assets/showcase/` + `.nojekyll`, ready for GitHub Pages at `https://uihoshi.github.io/AgentLogic/`); compressed real screenshots copied from `server-mytool/.specify/` plus a fresh desktop capture of current live `https://toolsguides.fyi/`; interactive 3-way view + Before/After split slider + toggleable `P0`/`P1` callout pins + lightbox modal + `EN / 中文` switcher + generated OpenGraph preview image (`og:image`, `twitter:card`) + concise ready-to-paste English forum reply text.
- **Non-goals**: Zero edits or additions to `server-mytool` (`toolsguides.fyi`); no other sub-pages (`/tools/*`, `/dashboard`, `/workspace`); no backend, no analytics cookies/tracking, no heavy JS framework bundler.

## Content, brand, and assets
- **Brand**: AgentLogic V7.1 Design QA Proof using real production artifacts from `toolsguides.fyi`.
- **Verified source assets** (read-only from `C:\Users\XU RONG\Documents\workspace\server-mytool\.specify\`):
  - `mockups/frontend-redesign-scheme-a.jpg` (Early dark directory concept)
  - `mockups/frontend-kinetic-puzzle.jpg` (Early dark kinetic puzzle concept)
  - `mockups/nav-warm-paper-jigsaw-desktop.jpg` (Approved Warm Paper 2D Jigsaw mockup)
  - `verify-nav-3d-light-desktop.png` (2D SVG Warm Paper build)
  - `mockups/nav-3d-tactile-tray-v2a.jpg` (Primary Approved 3D Ceramic Tray mockup)
  - `mockups/ceramic-v2-desktop.png` (CSS 2.5D build)
  - `mockups/ceramic-3d-desktop.png` (First WebGL 3D build — L1 QA catches)
  - `verify-ceramic-v7-l3-3d-detail-ai.png` (L3 QA catches: clipped right-edge bar & blurry plaque)
  - `verify-ceramic-v8-l1-clean.png` (Post-QA clean L1 ceramic build)
  - `verify-ceramic-v9-l3-sharp-ai.png` (Post-QA sharp L3 ceramic plaque build)
  - Fresh capture of live `https://toolsguides.fyi/` (Current shipped homepage with Top-10 Websites + Top-5 Tools strip)

## Integrations, data, and permissions
- Static GitHub Pages hosting on `UIhoshi/AgentLogic` (`main` branch `/docs` or GitHub Actions Pages workflow); external outbound links only (`https://toolsguides.fyi/`, `https://github.com/UIhoshi/AgentLogic`); zero user data collection, zero auth, zero third-party trackers.

## Responsive, accessibility, and performance constraints
- Responsive across desktop (`1440px+`), tablet, and mobile (`390×844` with zero horizontal overflow and `>= 44×44px` tap targets).
- Accessibility: semantic landmarks, keyboard-operable split slider (`aria-valuenow`/`ArrowLeft`/`ArrowRight`), native `<dialog>` lightbox with `Esc` close, WCAG AA contrast, `prefers-reduced-motion` respected, descriptive `alt` text in EN & ZH.
- Performance: WebP-compressed showcase images (with crisp full-res lightbox), lazy-loading below the fold, `fetchpriority="high"` on above-the-fold hero comparison, zero external JS CDN dependencies.

## Acceptance criteria
1. Single shareable URL `https://uihoshi.github.io/AgentLogic/` loads cleanly over HTTPS with working OpenGraph preview metadata (`og:image` showing the side-by-side comparison).
2. Above-the-fold view immediately demonstrates Approved Mockup vs First Build (with toggleable P0/P1 callouts) vs Current Shipped UI, plus working Before/After drag slider.
3. Full homepage evolution from earliest dark concept to current live production is inspectable with zero broken images and working lightbox zoom.
4. `EN / 中文` toggle translates 100% of UI chrome, P0/P1 annotations, and timeline captions without layout overflow.
5. `server-mytool` repository has zero modified or untracked files (`git status` unchanged).
6. Passes side-by-side Design QA on both desktop (`1440×900`) and mobile (`390×844`) viewports against the approved mockup.

## Existing-layout change brief
- Current screenshot path (required only for dissatisfied existing layouts): N/A (net-new static showcase page)
- User dissatisfaction and requested changes: N/A

## Decision log
- Decision 1: Host as a pure static GitHub Pages showcase inside `UIhoshi/AgentLogic` rather than `server-mytool`.
  - Status: user-confirmed
  - Rationale: Keeps personal site `toolsguides.fyi` completely clean and focused on regular tool users while building a permanent AgentLogic case-study asset.
- Decision 2: Focus exclusively on the `toolsguides.fyi` homepage (`/`) evolution from earliest UI to current shipped UI.
  - Status: user-confirmed
  - Rationale: Single clear narrative arc with the strongest real visual contrast and documented P0/P1 Design QA catches.
- Decision 3: Scheme A — Above-the-fold 3-way Side-by-Side Check + Before/After split slider + toggleable P0/P1 callouts + 4-stage homepage evolution timeline + English default with `EN / 中文` toggle + OpenGraph preview image.
  - Status: user-confirmed
  - Rationale: Answers link-only forum readers within 3 seconds while offering interactive pixel-level verification and live-site proof.
