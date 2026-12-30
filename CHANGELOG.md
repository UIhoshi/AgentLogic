# Changelog

## V7.1.6 — 2026-12-23

### Changed — Default-Path Slimming, Lazy Loading & Single-Entry Dispatch (`@default_short_loop`, `@single_entry_rule`)
- **Default Short Loop ([`kernel/01_entry_and_gates.cmap`](./kernel/01_entry_and_gates.cmap), [`kernel/00_version_v7_1_6.cmap`](./kernel/00_version_v7_1_6.cmap))**: Added `@default_short_loop` (0 scripts on greetings/pure Q&A, 5-step short loop on trivial fixes/small features, lazy-load heavy gates on demand) and `@single_entry_rule` (one-domain-one-entry pilot dispatch), preserving all 3 hard gates (Gate 2 UI mockup-before-code, claim-vs-verified evidence closure, and consent before install/update + `@hard` safety).
- **Slimmed Bounded Hooks & Executive Headers ([`scripts/install-hook.ps1`](./scripts/install-hook.ps1), [`scripts/install.js`](./scripts/install.js), [`scripts/build-profile.ps1`](./scripts/build-profile.ps1), [`adapters/antigravity/session-start-hook.js`](./adapters/antigravity/session-start-hook.js))**: Removed the unconditional `skill-radar --online` directive and static 15-item skill wall from the bounded hook and executive bundle header while maintaining exact byte-for-byte PS/Node parity.
- **Scoped `skill-radar.js` Preflight ([`scripts/skill-radar.js`](./scripts/skill-radar.js), [`scripts/test-skill-radar.js`](./scripts/test-skill-radar.js))**: Added `assessProjectScope` to skip stack fingerprinting and `--online` network calls on user home directories, filesystem roots, non-project directories (no `.git`/manifest marker), and greeting/chitchat intents (`7/7` test suites passing).
- **Tightened `cmap.js route` Precision & Single-Entry Pilots ([`scripts/cmap.js`](./scripts/cmap.js), [`scripts/test-cmap.js`](./scripts/test-cmap.js))**: Added `GENERIC_STOPWORDS`, contextual `evaluate` -> `skill_evaluation`, target-only `@R` scoring (`routeId + trigger + pri`), stricter `@E` tag thresholds, and `SINGLE_ENTRY_PILOTS` (`code-simplifier`, `appsec-review`, `gh-pr-ci-triage`) suppressing duplicate `SKILL.md` paging, plus negative & pilot regression tests.
- **Doctor Version Parity & Deprecated Host Cleanup ([`scripts/doctor.ps1`](./scripts/doctor.ps1))**: Added installed-host entry version-parity reporting, short-loop hook content verification, `~/.claude` residual detection, and opt-in `-CleanDeprecatedHosts` cleanup.
- **Re-Audit Reconciliation**: Aligned [`kernel/04_skills_and_roles.cmap`](./kernel/04_skills_and_roles.cmap) (`@readiness_policy`, `@exp_assignment_gate`, `@skill_reflex`) and [`kernel/00_version_v7_1_6.cmap`](./kernel/00_version_v7_1_6.cmap) (`@parity_rules`) with the Default Short Loop; locked `small_feature` vs `feature` boundary at `<=3 files` with no schema/public-API/cross-module architecture change; broadened natural CJK greeting matching (`你好啊`, `在吗`, `嗨呀`); stopped splitting `substantial_ui_refactor` into bare `refactor` during `@R` scoring; expanded `SINGLE_ENTRY_PILOTS` from 3 to 8 mature L2-pack domains; and slimmed user-home `AGENTS.md`.

### Added — Kinetic Stage & Code-Native Motion Graphics (`@kinetic_stage`, Companion `living-ui` v1.2.0)
- **Kernel & Surface Mode Upgrade ([`kernel/05_frontend_visual_3d.cmap`](./kernel/05_frontend_visual_3d.cmap), [`kernel/00_version_v7_1_6.cmap`](./kernel/00_version_v7_1_6.cmap))**:
  - Split `Persuade / Experience` into two explicit postures: **`Editorial Restrained`** vs **`Kinetic Stage / Expressive Showcase`**, unlocking real-time 60fps browser motion graphics without weakening `Operate` / `Read` restraint.
  - Upgraded the Motion Decision Ladder (`5 -> 6` mediums) by inserting **`[2] 2.5D Kinetic Graphic Stage & Optical Mattes`** between UI state/springs and scroll storytelling timelines.
  - Added `@kinetic_stage` documenting the 6 code-native primitives (`Optical Mattes & Wipes`, `Procedural Graphic Stage`, `Graphic Freeze & Print Shaders`, `3D Z-Space Camera & Match-Cut`, `Kinetic Pacing: Speed-Ramp -> Impact -> Hold`, `Subject-Driven Graphic Palette`), the real-time code vs. art-asset boundary, and the `@hard` safety floor (interruptible live state, zero rapid full-screen strobing `>3Hz`, `IntersectionObserver` sleep, static poster hold under `prefers-reduced-motion`).
  - Clarified `<300ms` duration caps apply to UI controls & `Operate` micro-interactions (not choreographed `Kinetic Stage` timelines) and paired Gate 2 mockups on `Kinetic Stage` surfaces with a lightweight **4-beat Motion Beat Sheet** (`Opening Aperture | Match-Cut Transition | Burst/Impact Frame | Static Poster Hold`).
- **Role `[2]` Experience Packs, Skill Playbook & Routing**:
  - Enriched [`exp/builtin/ui-motion-interaction.cmap`](./exp/builtin/ui-motion-interaction.cmap) (`CAT02`, `CAT03`, `MO08`, `HARD01`, kinetic tags) and [`exp/builtin/ui-visual-concept.cmap`](./exp/builtin/ui-visual-concept.cmap) (`CAT04`, `CAT09`, poster/storyboard tags).
  - Updated [`skills/design/ui-ux-pro-max/SKILL.md`](./skills/design/ui-ux-pro-max/SKILL.md) and [`skills/design/ui-ux-pro-max/references/all-scenario-ui-playbook.md`](./skills/design/ui-ux-pro-max/references/all-scenario-ui-playbook.md) (Part 3.6) with the 6-primitive table, code-vs-asset boundary, and 4-beat Motion Beat Sheet.
  - Wired CJK/EN precision routing in [`scripts/exp-manager.js`](./scripts/exp-manager.js) and [`scripts/cmap.js`](./scripts/cmap.js), plus 3 new assertions in [`scripts/test-exp-manager.js`](./scripts/test-exp-manager.js).
- **Companion `living-ui` v1.2.0 (`kinetic` preset)**: Added `core/kinetic-stage.css`, 5 ESM/global JS controllers (`applySubjectPalette`, `triggerApertureWipe`, `triggerGraphicFreeze` with `>=400ms` anti-strobe cooldown, `attachZSpaceCamera`, `triggerMatchCutZoom`), `react/kinetic-stage.tsx`, `catalog.json` `kinetic` preset, and `scripts/test-living-ui.js` (`5/5 PASS`).

### Added — On-Demand Creative Experience Packs (`21 -> 26`), `@expressive_type` Thinking Chain & CJK/Word-Boundary Precision Routing
- **5 New Built-In On-Demand Experience Packs (`exp/builtin/`, `21 -> 26`)**:
  - [`exp/builtin/avatar-3d-vrm-charakuru.cmap`](./exp/builtin/avatar-3d-vrm-charakuru.cmap) (`role=5,10`, `subrole=3d-threejs-r3f`): `nanocle/Charakuru` 2D-to-VRM 1.0 anime/VTuber avatar pipeline — Release ZIP & short unsynced path guard, Node 22+/Blender 5.2+/VRM Add-on/Tripo MCP prerequisite & license disclosure, and 7-step human-checked workflow with pupil bones, swaying physics, expressions, and partial redos.
  - [`exp/builtin/illustration-color-design.cmap`](./exp/builtin/illustration-color-design.cmap) (`role=5,2,11`, `subrole=image-art-director`): distilled *THE ART OF COLOR* workbook — `60:30:10` ratio (`70:20:10` soft), character-background value/saturation separation, depth atmospheric attenuation, 6 harmony schemes, 6 worldview hex palettes, 5-part character color mapping, 5-slot prompt formula, and 6-area/3-checkpoint final audit.
  - [`exp/builtin/character-ref-workbench-mcp.cmap`](./exp/builtin/character-ref-workbench-mcp.cmap) (`role=5,11,10`, `subrole=image-art-director`): `anhao/ai-pose-gallery-zh` 7,162-asset reference workbench — prefer consented zero-install Remote MCP (`https://ai-pose-gallery.anhao.app/mcp`) over cloning 6.8 GB, SFW default & provenance guard, `include_preview: true` inspection, 8 read-only MCP tools, Free-Mix vs Character-Card anti-grid framing, `use_depth: true`, and ComfyUI `custom_nodes` bridge.
  - [`exp/builtin/illustration-expression-prompts.cmap`](./exp/builtin/illustration-expression-prompts.cmap) (`role=5,11,10`, `subrole=image-art-director`): distilled *AIイラスト初心者向け｜表情表現プロンプト30選* — 30 expressions across core/subtle/narrative tiers, 4-part eyes/eyebrows/mouth/cheeks modifier lexicon, `Character + Emotion + Facial Features` formula, and non-contradiction incremental layering guard.
  - [`exp/builtin/illustration-environment-effects.cmap`](./exp/builtin/illustration-environment-effects.cmap) (`role=5,11,10`, `subrole=image-art-director`): distilled *AIイラスト表現研究｜初心者のためのエフェクト図鑑36選* — 36 effects across 6 families (light, particles, air/nature, motion, optical/film, fantasy/refraction), `[Intensity] + [Color] + [Effect] + [Placement]` syntax, `<=2`-effect starter pairings, and fixed-seed baseline-first iteration.
- **CJK & Word-Boundary Precision Routing (`scripts/exp-manager.js`, `scripts/cmap.js`)**:
  - Added Chinese/Japanese intent-to-tag `CJK_QUERY_RULES` across creative, UI, backend, AppSec, office, career, diagram, novel, and game domains, plus `textHasToken()` word-boundary matching for short (`<=4` char) ASCII tokens (preventing substring false positives like `elf` matching `self-hosted`).
  - Added English synonyms (`facial`/`expressions`, `palette`, `font`/`fonts`) and 6 creative CJK routing rules in `cmap.js routeFromKernel`.
- **Expressive Typography Thinking-Chain Integration (`@expressive_type`)**:
  - Added `@expressive_type` to [`kernel/05_frontend_visual_3d.cmap`](./kernel/05_frontend_visual_3d.cmap) (referenced from `@ui_blueprint` Layer 3), `@rule ST06` + typography tags in [`exp/builtin/ui-stack-components.cmap`](./exp/builtin/ui-stack-components.cmap), and the routing table in [`skills/design/ui-ux-pro-max/references/all-scenario-ui-playbook.md`](./skills/design/ui-ux-pro-max/references/all-scenario-ui-playbook.md) covering `fontsource/fontsource`, `danielpetho/fancy`, `basementstudio/shader-lab`, `rough-stuff/rough`, `patorjk/figlet.js`, `opentypejs/opentype.js`, `paperjs/paper.js`, and `protectwise/troika` with semantic DOM/`aria-label` and `prefers-reduced-motion` guardrails.
- **Scene-to-Gradient 4-Stop Atmospheric Backdrops (`@scene_to_gradient`)**:
  - Added `@scene_to_gradient` to [`kernel/05_frontend_visual_3d.cmap`](./kernel/05_frontend_visual_3d.cmap) (referenced from `@ui_blueprint` Layer 3), `@catalyst CAT08` + backdrop/gradient tags in [`exp/builtin/ui-visual-concept.cmap`](./exp/builtin/ui-visual-concept.cmap) (10 cinema-light starter palettes / 40 hexes with Surface-Mode restraint and anti-banding grain), and matching guidance in [`skills/design/ui-ux-pro-max/references/all-scenario-ui-playbook.md`](./skills/design/ui-ux-pro-max/references/all-scenario-ui-playbook.md) — no 27th experience pack needed.
- **Routing, Contracts, Tests & Docs**: Added `character-art-vrm-ref` to `kernel/04_skills_and_roles.cmap` `@matrix`; updated `kernel/00_version_v7_1_6.cmap`, `contracts/host-skill-capabilities.json`, `contracts/role-personas.json` (Roles `[5]`, `[10]`, `[11]`), `scripts/validate-package.ps1`, `scripts/test-exp-manager.js` (`>=26`, 6 new English routing assertions + 6 pure-CJK routing assertions), `README.md`, and live README SVGs (`21 -> 26`).

### Changed — License Upgraded to `MITNC-1.1`
- Upgraded [`LICENSE`](./LICENSE), [`README.md`](./README.md) badge, [`kernel/07_publishing_and_release.cmap`](./kernel/07_publishing_and_release.cmap) (`@default_license`), and [`kernel/00_version_v7_1_6.cmap`](./kernel/00_version_v7_1_6.cmap) from `MITNC-1.0` to **`MITNC-1.1`** (`MIT + No Capture License`, `SPDX-License-Identifier: LicenseRef-MITNC-1.1`).

### Added — Scenario-to-Tool Decision Chain & 3D/Motion Studio Routing (`exp/builtin/`, `20 -> 21`)
- **Core Thinking-Chain Upgrades (`kernel/04_skills_and_roles.cmap`, `kernel/03_tools_safety_verify.cmap`, `kernel/06_memory_and_maps.cmap`)**:
  - Added `@tool_decision_chain` (pre-coding "when to use what" gate: classify output & runtime -> lock primary engine before line 1 -> probe host env & pick minimal 1–4 tool combo -> reuse existing blocks & Tool Cards -> tier effort & split builder vs verifier) and `motion-3d-anime-engine` routing in `@matrix`.
  - Added `@instrumental_qa_and_ab` (deterministic probe scripts + fresh blind A/B comparison via `verify:independent-verifier` so late fixes never regress earlier wins), `@checking_budget` (risk-matched audit depth & machine-provable stop conditions), and `add-and-prune` hygiene in `@exp_packs`.
- **New Built-In Pack [`exp/builtin/motion-3d-studio-routing.cmap`](./exp/builtin/motion-3d-studio-routing.cmap) (`role=5,10,11`, `subrole=code-video-remotion`)**:
  - Encodes One-Engine-Per-Shot pre-code routing (CAD/STEP, Three.js/WebGPU, Blender headless/MCP, HyperFrames/Remotion, Unreal MCP), single deterministic `timing.json` clock + Frame 1 cover check, headless Blender/FFmpeg trap guards (`--python-exit-code 1`, Cycles GPU flags, material vs key-light color, origin motion-blur streak, `-nostdin`, `bt709`), and instrumental QA + blind A/B anti-regression.
- **Anime Pipeline & FFmpeg Tool Card Hardening**:
  - Enriched [`exp/builtin/anime-drama-pipeline.cmap`](./exp/builtin/anime-drama-pipeline.cmap) with 6 additional OSS tools (`LayerDiffuse`, `LangCore Live2D Studio`, `OpenToonz`, `Kalidokit`, `p5.js`, `Anime4K`), expanded scenario recipes (`4 -> 6`), and added `@rule AD04` (`timing.json` + `-nostdin`/`bt709`).
  - Updated `ffmpeg` in [`contracts/tool-registry.json`](./contracts/tool-registry.json) with `-nostdin` and `bt709` examples & Windows/PowerShell gotchas; wired `motion-3d-studio-routing` into `contracts/role-personas.json`, `contracts/host-skill-capabilities.json`, `scripts/validate-package.ps1`, `scripts/test-exp-manager.js`, `kernel/00_version_v7_1_6.cmap`, `README.md`, and README SVGs (`20 -> 21`).

### Added — AI Anime / Short-Drama Production Linkage (`exp/builtin/`, `19 -> 20`)
- Added [`exp/builtin/anime-drama-pipeline.cmap`](./exp/builtin/anime-drama-pipeline.cmap) (`role=5,11`, `subrole=cinema-video`), pairing 4 `@hard` production gates (hardware/VRAM & rights/voice-consent preflight, tri-modal `CHAR-xx` cross-episode asset library locking visual+rig+voiceprint, 30s two-character dialogue pilot gate, and 4-dim AV quality closure) with a 5-stage open-source radar and 4 minimal scenario recipes (`@catalyst`).
- Wired into `contracts/role-personas.json` (Role `[5]` & `[11]`), `contracts/host-skill-capabilities.json`, `scripts/validate-package.ps1`, `scripts/test-exp-manager.js`, and `skills/creative/screenplay-manga-director/references/production-checklists.md` (Section 7); synced pack count (`19 -> 20`) in `kernel/00_version_v7_1_6.cmap`, `README.md`, and live README SVGs without adding new `SKILL.md` directories or inflating the `15` vendored `@refs`.

### Added — All-Scenario UI Integration (17 OSS Projects + Impeccable + Emil Kowalski)
- **Kernel UI Governance (`kernel/05_frontend_visual_3d.cmap`)**:
  - Added `@surface_modes` upgrading the narrow Track A/B binary into **3 universal Surface Modes**: `Persuade / Experience` (brand/landing/portfolio showcases), `Operate` (SaaS/dashboards/utilities/AI workspaces/extensions — product shell & familiar controls first, Default-ON `living-ui`, zero animation on `100+/day` keyboard/`Cmd+K` actions), and `Read` (docs/blogs/changelogs — expressive frame around a calm `65–75ch` reading column).
  - Added `@refinement_vs_redesign` separating zero-collateral-damage refinement verbs (`polish`, `harden`, `distill`, `clarify`, `adapt`, `optimize`) from Gate 2 full redesigns (`bolder`, `quieter`, net-new screens).
  - Added `@motion_interrupt_hard` enforcing compositor-only animation, no `transition: all`, no `ease-in` on UI enter/exit, `<300ms` standard UI transitions, no `scale(0)`, trigger `transform-origin`, `:active scale(0.97)`, immediate click-driven state updates, live interruptibility, and intentional `prefers-reduced-motion` fallbacks.
  - Extended `@visual_qa` with 30%/70% mid-flight interruption + 5× rapid toggle checks, worst-case data/i18n/CLS hardening, automated `@axe-core/playwright` scans, and `Storybook` isolated state matrix guidance.
- **Completed All 5 Role `[2]` Sub-Role Built-In Experience Packs (`exp/builtin/`, `16 -> 19`)**:
  - Upgraded `ui-visual-concept.cmap` (`subrole=visual-concept`) with `Magic UI`, `@rule UI04` (3 Surface Modes), `@rule UI05` (`Refinement vs Redesign`), and steering verbs / `Before | After | Why` critique table format.
  - Added `ui-motion-interaction.cmap` (`subrole=motion-living-ui`), `ui-stack-components.cmap` (`subrole=design-tokens` — 17-project React/Tailwind + zero-dep Vanilla/`living-ui` stack matrix with `package.json`-first no-churn rule), and `ui-craft-hardening.cmap` (`subrole=modern-web-a11y` — zero-CLS, CJK/RTL/ZWJ-emoji/i18n hardening, 5-dimension technical audit, Storybook + `@axe-core/playwright`).
  - Wired all 3 new packs into `contracts/role-personas.json`, `contracts/host-skill-capabilities.json`, `scripts/validate-package.ps1`, and `scripts/test-exp-manager.js` (with 3 new routing regression checks).
- **Skill Playbook & External References (`51 -> 53`)**:
  - Added progressive-disclosure [`skills/design/ui-ux-pro-max/references/all-scenario-ui-playbook.md`](./skills/design/ui-ux-pro-max/references/all-scenario-ui-playbook.md) and updated `skills/design/ui-ux-pro-max/SKILL.md`.
  - Registered `@ref pbakaus/impeccable` (`Apache-2.0`) and `@ref emilkowalski/skills` (`MIT`) in `kernel/00_version_v7_1_6.cmap`, `AGENTS.md`, `kernel/07_publishing_and_release.cmap`, and `README.md`.

## V7.1.5 — 2026-12-22

### Changed — Anti-Micromanagement & Rule-vs-Freedom Refactor
- **Codified `@rule_boundary` Charter (`kernel/01_entry_and_gates.cmap`)**: Rules govern only truthfulness/correctness invariants, counter-intuitive platform/engineering traps, and concrete verification closure—explicitly barring micromanagement of aesthetics, visual templates, fonts/type scales, latest design trends, prose word/punctuation bans, shot-cut timers, fast-churning model names, universal coding common sense, and small-task folder ceremony.
- **De-Micromanaged 10 First-Party Skills (`skills/`)**:
  - `career-job-search`, `office-pro-suite`, `ui-ux-pro-max`, `novel-story-architect`, `screenplay-manga-director`, `multimodal-media-director`, `diagram-flowchart-architect`, and `product-requirements-grilling`: kept every `@hard` floor (zero fabrication, JP `履歴書`/`職務経歴書` & Global ATS parseability, live Excel formulas & tie-outs, rendered PDF/PPT/DOCX visual QA, Gate 2 project-local mockup sign-off, `.story-bible/` canon & epistemic isolation, Tier-1 root character anchors, Mermaid quoting, orthogonal `.drawio` routing) while stripping rigid template/style/word-count/timer cages and adding clear-brief fast paths.
  - `modern-web-guidance`: switched from mandatory `npx` on every HTML/CSS/JS edit to **on-demand local-first lookup** (`guides/` before `npx`) for evolving Web Platform APIs, Baseline checks, `legacy-scan`, and `a11y-debugging` (updated `kernel/05_frontend_visual_3d.cmap`, `contracts/skill-routing.json`, `scripts/build-profile.ps1`, and `scripts/install.js`).
  - `chrome-extensions`: distilled from **530 lines (~21 KB)** down to a **62-line (~4.5 KB)** 20-trap MV3 pitfall card while keeping all `references/` intact and making `CHROMEWEBSTORE.md` strictly on-demand for publishing.
- **Streamlined External References (`56 -> 51`)**: Removed 5 superseded Anthropic/Claude `@ref` attributions (`anthropics/claude-plugins-official`, `anthropics/skills`, `guinacio/claude-image-gen`, `zenstory-ai/oh-story-claudecode`, `Donchitos/Claude-Code-Game-Studios`) and updated `contracts/skill-provenance.json`, `AGENTS.md`, `kernel/00_version_v7_1_5.cmap`, `kernel/07_publishing_and_release.cmap`, and `README.md`.

### Added
- **Role-Bound Experience Assignment, Pre-Dev Gap Gate & Project-vs-Logic Promotion Boundary (`scripts/exp-manager.js`, `scripts/skill-enforcement.ps1`, `contracts/skill-enforcement.json`, `kernel/04_skills_and_roles.cmap`, `kernel/06_memory_and_maps.cmap`, `skills/productivity/role-persona-router/SKILL.md`, cross-host hooks)**: Added `exp-manager.js` `assign` (Lead Top 1–3 + pruned `@hard`/`@catalyst` subagent packs + stack gap detection with `read_only`/`trivial_fix` exemption), `compare-table` (6-column security/dedup/license Top 5 comparison table), `record-decision` (`.cmap/exp/assignment-state.json` skip memory), and `promote` (`.cmap/exp/` default with explicit `--approve-logic-write` guard for `exp/builtin/`), plus optional workflow-enforced `-Mode record-exp-assignment` / `-RequireExpGate` in `skill-enforcement.ps1` and expanded regression tests (`test-exp-manager.js` 16/16, `test-skill-enforcement.ps1`).
- **5 New Built-In `@hard`/`@catalyst` Experience Packs (`exp/builtin/`, `11 -> 16`)**: Added `career-resume-craft`, `office-doc-qa`, `chrome-mv3-pitfalls`, `diagram-clarity-core`, and `media-storyboard-core`, wired into `contracts/role-personas.json`, `contracts/host-skill-capabilities.json`, `scripts/validate-package.ps1`, and `scripts/test-exp-manager.js`.
- **Modern UI Motion Reference Catalog, `WebGPURenderer + TSL` & PCG Factory Rule (`ui-visual-concept.cmap`, `game-gameplay-feel.cmap`, `web-game-studio`, `living-ui` v1.1.0)**: Added on-demand modern motion/component library pointers (`reactbits.dev`, `ui.aceternity.com`, `motion-primitives.com`, `cult-ui.com`, `animate-ui.com`, `libraries.dev`), high-fidelity browser 3D guidance (`Three.js WebGPURenderer` + `TSL` with WebGL2 fallback), and parameterized PCG / GPU `InstancedMesh` / headless asset pipeline heuristics — paired with 4 new zero-dep primitives in companion `living-ui` v1.1.0 (`BorderBeam`, `PointerRipple`, `LiquidOrb`, `GlossParallaxCard`).

## V7.1.4 — 2026-12-20

### Added
- **Sub-Role Hierarchical Experience Packs & `@hard`/`@catalyst` Governance Split (`scripts/exp-manager.js`, `scripts/cmap.js`, `contracts/role-personas.json`, `exp/builtin/`)**:
  - Extended `@cmap/1` experience packs with `subrole=` taxonomy plus distinct `@hard` (mandatory engineering/safety/continuity/scope guardrails) and `@catalyst` (unshackled creative/aesthetic/motion/gameplay/narrative inspiration) directives, `--subrole` filtering across `list`/`route`, and `sr=` indexing in `dist/kernel/agentlogic.cmap`.
  - Upgraded all 7 existing built-in packs with `subrole=` + `@hard`/`@catalyst` and added 4 new packs (`backend-devops-deploy`, `ui-visual-concept`, `game-gameplay-feel`, `novel-story-craft`) for **11 built-in sub-role packs** total.
  - Added `sub_roles` across all 12 Lead Roles in `contracts/role-personas.json` with validator support in `scripts/validate-role-personas.ps1`.
- **Bidirectional Subagent Coordination Protocol (`kernel/04_skills_and_roles.cmap`, `contracts/role-personas.json`, `scripts/install-hook.ps1`, `scripts/install.js`)**:
  - Added 5-line downward Dispatch Packet (`Identity`, `WriteScope`, `HardRules` with `SkipTurn1UserGate=true`, `ContextPack`, `DoneContract`), 3 upward feedback channels (`[BLOCKER]`, `[PROPOSAL]`, `[RISK]`), and 2-tier Lead arbitration.
- **Default `MITNC-1.0` License Standard (`LICENSE`, `kernel/07_publishing_and_release.cmap`, `README.md`)**:
  - Relicensed AgentLogic under **`MITNC-1.0`** (`MIT + NO CLAUDE License`, `SPDX-License-Identifier: LicenseRef-MITNC-1.0`, `Copyright (c) 2026 UIhoshi`) and recorded `MITNC-1.0` as the default license for new/published repositories (tracking upstream updates without stripping third-party notices).
- **Removed Claude Code Host Support**:
  - Removed `adapters/claude/`, `dist/claude/`, and `claude` host wiring across manifests, contracts, installers, validators, CI, kernel shards, and docs. Supported hosts are now `antigravity`, `codex`, and `generic`.
- **Machine-Native Error Ledger (`scripts/error-ledger.js`, `scripts/test-error-ledger.js`, `kernel/06_memory_and_maps.cmap`)**:
  - Added append-only `.cmap/errors.jsonl` (`error | recur | resolve | promote`) with automatic `sig` deduplication/folding, fingerprint/scope/env `match`, promotion candidate listing, and sanitized rule promotion directly into experience packs. `cmap.js render-md` compiles `ERRORS.md` on demand.
- **3-Layer Hybrid Experience Pack Engine & Production Backend Packs (`scripts/exp-manager.js`, `scripts/test-exp-manager.js`, `exp/builtin/`)**:
  - Implemented `builtin < ~/.agentlogic/exp/ < .cmap/exp/` overlay precedence supporting both L2 distilled packs (`@rule`/`@heuristic`/`@anchor`) and L1 verbatim section-indexed packs (`.raw.md` + `@S` spans), plus security-gated local and controlled HTTPS/`gh:` remote read-only import.
  - Added 4 built-in production backend packs for Role `[1]` (`backend-db-migrations`, `backend-concurrency-idempotency`, `backend-auth-boundaries`, `backend-reliability-testing`) and `@proto backend` in `kernel/02_loop_sdd_sra.cmap`.
- **Declarative CLI Tool Runtime (`contracts/tool-registry.json`, `scripts/tool-runtime.js`, `scripts/test-tool-runtime.js`, `kernel/03_tools_safety_verify.cmap`)**:
  - Added 10 curated official-source CLI tools (`rg`, `sg`, `gh`, `gitleaks`, `jq`, `sqlfluff`, `playwright`, `semgrep`, `ffmpeg`, `pdftoppm`) with argv-only cross-platform install recipes, ask-first approval (`~/.agentlogic/tool-policy.json`), Tool Cards, and explicit fallbacks.
- **De-Skillification Transition: 3 Dual-Track Pilots & `ADR-0001` (`docs/adr/0001-de-skillification-kernel-exp-tools.md`)**:
  - Added 3 dual-track pilot packs (`code-refinement-core`, `appsec-review-core`, `gh-pr-ci-sop`) plus `@proto refine` and `@proto appsec` while preserving all 18 first-party `SKILL.md` entrypoints for backward compatibility.
  - Decoupled `scripts/validate-role-personas.ps1` (supports `default_protocols` + `default_experience_packs`) and `scripts/validate-package.ps1` (dynamic first-party count & external-CWD checks for `exp-manager.js`/`tool-runtime.js`/`error-ledger.js`).
- **Last-Mile Wiring & Cross-Platform LF Lock (`.gitattributes`, `scripts/cmap.js`, `scripts/install-hook.ps1`, `scripts/install.js`, `scripts/doctor.ps1`)**:
  - Locked `*.cmap`, `*.jsonl`, and `*.sh` to LF in `.gitattributes`, wired `@E` experience pack routing and backend EN/CJK synonyms into `cmap.js route`, exposed `exp-manager.js` / `error-ledger.js` / `tool-runtime.js` in the cross-host bounded hook with exact PS/Node parity, and added additive module summaries to `scripts/doctor.ps1`.

## V7.1.3 — 2026-12-18

### Added
- **Project Causal Ledger & Legacy Onboarding (`scripts/causal-ledger.js`, `scripts/test-causal-ledger.js`, `adapters/antigravity/session-start-hook.js`)**:
  - Introduced append-only project causality tracking (`.cmap/causal.jsonl`) with `detect | init | record | prune | supersede | trace | tree | check`, 3-state onboarding (`non_agentlogic` / `legacy_agentlogic` / `current_logic`), and `CAUSAL_TREE.md` projection in `cmap.js render-md`.
- **Default-ON Whole-UI Interactive & Atmospheric Living UI + `@skill_freeze` (`kernel/04_skills_and_roles.cmap`, `kernel/05_frontend_visual_3d.cmap`, `skills/design/ui-ux-pro-max/`)**:
  - Froze prompt skill proliferation by default (`@skill_freeze`) in favor of reusable local code kits (`../living-ui/catalog.json` / `$LIVING_UI_ROOT`).
  - Split Track A static editorial/brochure motion bans from Track B interactive apps/tools/dashboards/weather/media/extension UIs, reframed Gate 2 mockups as resting-state visual anchors, and wired dynamic Whole-UI Living UI pointers directly into cross-host hooks (`scripts/install-hook.ps1`, `scripts/install.js`).

### Security & Reliability Hardening
- **Full Audit Remediation Across Kernel, Contracts, Validators, and CI**:
  - Unified the 24-file enforcement payload across `contracts/host-skill-capabilities.json`, `scripts/deploy-skill-enforcement.ps1`, and `scripts/install.js`; closed security/parsing gaps in `scripts/skill-radar.js` (fail-closed scan, owner/subpath guards, Tree-SHA & superseded safety), `scripts/causal-ledger.js` (forward-only root/orphan validation), `scripts/skill-enforcement.ps1` & `scripts/validate-requirements-brief.ps1`, `scripts/cmap.js` (bilingual routing & `@O` multi-candidate preservation), cross-host installers, and CI workflows.
- **Project-Local Mockup Storage Rule & Runtime Enforcement (`kernel/05_frontend_visual_3d.cmap`, `skills/design/ui-ux-pro-max/SKILL.md`, `skills/creative/multimodal-media-director/SKILL.md`, `contracts/skill-routing.json`, `scripts/install-hook.ps1`, `scripts/build-profile.ps1`, `scripts/install.js`, `scripts/skill-enforcement.ps1`, `scripts/test-skill-enforcement.ps1`)**:
  - Mandated storing UI mockups strictly inside project-local `.specify/mockups/` (never leaving them in host conversation/brain history) and added runtime rejection (`Assert-ProjectLocalMockupPath`) blocking `mockup_or_opt_out_record` paths inside host conversation/brain history directories.
- **Cross-Platform Deterministic Builds & Node 24 CI (`scripts/cmap.js`, `scripts/build-profile.ps1`, `scripts/build-codex-plugin.ps1`, `scripts/maintainer-check.ps1`, `scripts/test-cmap.js`, `.github/workflows/validate-package.yml`)**:
  - Eliminated Windows PowerShell 5.1 vs Ubuntu `pwsh` drift across `dist/` and `.cmap/` and upgraded GitHub Actions to Node 24.
- **Repository & Storefront Sync**:
  - Removed showcase pages migrated to standalone `agentlogic-page` (`docs/index.html`, `docs/how-it-works.html`, `docs/assets/showcase/*`, `.specify/design-qa-showcase/*`) and aligned `README.md` metrics and capabilities with `V7.1.3`.

## V7.1.1 — 2026-12-13

### Added
- **Mandatory 4-State Tool & Skill Readiness Preflight (`scripts/skill-radar.js`, `contracts/skill-provenance.json`, `scripts/test-skill-radar.js`)**:
  - Embedded a mandatory Tool & Skill Readiness Preflight policy into `@startup_seq` (`kernel/01_entry_and_gates.cmap`) and Gate 3 (`kernel/04_skills_and_roles.cmap`), checking 4 states before domain work: `broken` (missing `SKILL.md`/frontmatter, broken relative links, unsafe patterns), `missing` (project stack fingerprinting minus AgentLogic coverage + dual read-only `github_api` & `skills.sh/api/search` discovery filtered by 4 precision dimensions and capped at Top 1–3 `@consent_bundle` cards), `outdated` (GitHub Tree-SHA `folder_tree_sha` freshness check with 7-day TTL cache and `mirrored` vs `adapted` controlled-merge protection), and `superseded` (obsolete/archived `host-local` skill replacement proposing `replace-and-uninstall` with automatic backup).
  - Registered `vercel-labs/skills` as external reference `@ref` #56 in `kernel/00_version_v7_1_1.cmap` and `README.md`.
- **Antigravity CLI `statusLine` Indicator & `SessionStart` Inline Banner (`adapters/antigravity/status-line.js`, `adapters/antigravity/session-start-hook.js`, `adapters/antigravity/install.ps1`, `scripts/install.js`)**:
  - Added a non-destructive Antigravity CLI `statusLine` indicator (`stack_with_default: true` in `~/.gemini/antigravity-cli/settings.json`) and inline `user_markdown` banner on `SessionStart` (`~/.gemini/config/hooks.json`), covered by `scripts/validate-package.ps1` and `scripts/check-logic-entry.js`.
- **Multi-Preset History Cleanup & Design-Artifact Rescue (`scripts/history-hygiene.js`, `scripts/test-history-hygiene.js`, `adapters/antigravity/session-start-hook.js`, `install.ps1`, `scripts/install.js`, `scripts/doctor.ps1`)**:
  - Added `scripts/history-hygiene.js` with `7d / 15d / 30d / 90d / custom` retention presets and automatic rescue of old design artifacts into `mockups/` before cleanup, surfaced across first-time installs, upgrades, `SessionStart`, and `scripts/doctor.ps1`.

### Changed
- **Gate 2, `.cmap/` Filtering & Cross-Host Readiness Sync**:
  - Bound Gate 2 UI mockup approvals to brief revisions with reopen invalidation and 2-path delta confirmation (`scripts/skill-enforcement.ps1`, `scripts/test-skill-enforcement.ps1`, `kernel/05_frontend_visual_3d.cmap`), and updated `.cmap/` scanning to skip framework build caches, lockfiles, and minified assets (`scripts/cmap.js`).
  - Synchronized `V7.1.1` hooks, bundles, and `skill-radar` enforcement payloads across `antigravity`, `claude`, `codex`, and `generic` (`scripts/install-hook.ps1`, `scripts/install.js`, `scripts/build-profile.ps1`, `scripts/deploy-skill-enforcement.ps1`, `adapters/antigravity/session-start-hook.js`), refreshed README live runtime visuals, and updated `scripts/check-logic-entry.js`, `scripts/validate-package.ps1`, `scripts/maintainer-check.ps1`, and `scripts/doctor.ps1`.

## V7.1.0 — 2026-12-11

### Changed
- **Full Machine-Native De-Markdownization (`kernel/*.cmap` + `.cmap/`, Zero Logic Loss)**:
  - Replaced all 56 redundant `modules/*.md` prose files (379 KB) and 11 redundant process/template `.md` files (`PROJECT_MAP.md`, `CODE_MAP.md`, `00_START_HERE.md`, `MAIN.md`, `AGENT_INSTALL.md`, `INSTALL.md`, `00_README.md`, `docs/software-candidates.md`, `templates/{PROJECT_MAP,CODE_MAP,ERRORS}.md`) with 8 lossless `@cmap/1` rule kernel files under `kernel/` covering 100% of `M01`–`M55` and all 55 external reference registrations.
  - Slimmed `AGENTS.md` to a ~1.5 KB `@agentlogic/7.1` discovery shell and shrunk compiled `dist/{antigravity,claude,codex,generic}` bundles from ~358 KB to `< 130 KB` while preserving all 4 blocking gates, 12 Lead Roles, Dual-Axis Subagent Squads, 27 auto-routes, and 18 first-party / 165 registered skills.
  - Replaced `dist/kernel/modules.cmap` with `dist/kernel/rules.cmap` (section-paged index over `kernel/*.cmap`), upgraded `scripts/cmap.js render-md --kernel` to compile a complete human Markdown documentation library (`PROJECT_MAP.md`, `CODE_MAP.md`, `ERRORS.md`, `ARCHITECTURE.md`, `RULES_REFERENCE.md`, `INSTALL_GUIDE.md`) unidirectionally on demand, and indexed AgentLogic itself under `.cmap/`.
  - Updated `scripts/skill-enforcement.ps1` (`validate-project-usage` supporting `.cmap/root.cmap` alongside legacy `CODE_MAP.md`), `scripts/validate-skill-routing.ps1`, `scripts/validate-package.ps1`, `scripts/check-logic-entry.js`, `scripts/doctor.ps1`, `scripts/release-version.ps1` (skipping `skills/` to prevent Defender quarantine), `scripts/install-hook.ps1`, `scripts/install.js`, `scripts/deploy-skill-enforcement.ps1`, and `contracts/host-skill-capabilities.json`.

## V7.0.0 — 2026-12-11

### Added
- **Universal Machine-Native `@cmap/1` Kernel & 4-Tier Virtual-Memory Paging (`scripts/cmap.js`, `scripts/test-cmap.js`, `modules/55_V7_0_MachineNativeKernelAndPagedMemory.md`)**:
  - Inspired by `MiniMax-AI/MFlashKV` page-aligned storage I/O and lookahead prefetching, introduced the open, self-describing `@cmap/1` protocol (`Base-36` IDs, decimal `line+len` spans, single-char flags, `>` static / `~>` contract / `!>` overlay edges, `@cap` implementation-agnostic capability anchors, and `@pin` symbol-anchored invariants).
  - Semantic soft-chunking (`500–1,200 tok` target, `<200 tok` coalescing, `>1,600 tok` sub-paging with `#hdr=` stubs), deterministic cross-OS LF-normalized sharded page tables (`ShardID:LocalID` at `>=300` blocks), 0-token brownfield cold scanning with Git hotspots (`H`), 3-tier Overlay re-attachment with explicit `@O` orphan tracking, and unidirectional `cmap render-md` human Markdown library compilation (`PROJECT_MAP.md`, `CODE_MAP.md`, `ERRORS.md`, `ARCHITECTURE.md`).
- **AgentLogic Self-Compilation (`dist/kernel/agentlogic.cmap`, `skills.cmap`, `modules.cmap`)**:
  - Compressed 513 KB of `contracts/*.json` into `dist/kernel/agentlogic.cmap` (~37 KB, 92.7% reduction) while preserving all 12 Lead Roles, 27 auto-routes, 16 pipelines, and 165 registered skills.
  - Added read-only section page tables (`skills.cmap`, `modules.cmap`) so skills and modules can be paged section-by-section via `cmap route` / `cmap page` without altering any `SKILL.md` source files.

### Changed
- **Slimmed Machine-Native Cross-Host Executive Hooks (`scripts/install-hook.ps1`, `scripts/install.js`)**:
  - Refactored host hooks from ~12.5 KB prose into compact ~5.5 KB `@agentlogic/7` machine-native directives with exact PS/Node byte parity while retaining 100% of Gates 1–4, all 12 role titles, all 18 first-party skills, and `cmap.js` fast-dispatch pointers.
  - Deployed `scripts/cmap.js` and `dist/kernel/*.cmap` inside every host's `skill-enforcement` payload (`contracts/host-skill-capabilities.json`, `scripts/deploy-skill-enforcement.ps1`, `scripts/install.js`), and updated `modules/46_V6_8_ProjectKnowledgeSync.md`, `scripts/maintainer-check.ps1`, `scripts/validate-package.ps1`, and `scripts/check-logic-entry.js` for `V7.0.0`.

## V6.9.3 — 2026-11-24

### Security & Reliability Fixes (Full Logic Audit)
- **Eliminated 774 KB Inline Context Bomb on Claude Code & Codex (`P0-1`, `P0-4`)**:
  - Removed 338 KB `contracts/skill-registry.json` from `minimal` and `core-enhanced` prompt bundles (retained on disk in `skill-enforcement/`) and compacted embedded JSON contracts in `scripts/build-profile.ps1`.
  - Replaced full-bundle overwrites in `adapters/claude/install.ps1` and `adapters/codex/install.ps1` with shared bounded ~11 KB non-destructive executive hooks (`scripts/install-hook.ps1` using `<!-- BEGIN AGENTLOGIC HOOK --> ... <!-- END AGENTLOGIC HOOK -->` + `IndexOf`/`Substring` span replacement + automatic timestamped `.agentlogic-backup/` snapshots), preserving existing user rules across Antigravity, Claude Code, and Codex (~180K tokens saved on Turn 1).
  - Updated `adapters/codex/install.ps1` to write double-quoted forward-slash TOML paths via a `$`-safe `MatchEvaluator`.
- **Closed `skill-enforcement.ps1` State-Machine & Routing Bypass Gaps (`P0-2`, `P0-3`, `P1-4`)**:
  - Removed stale hardcoded `[ValidateSet(...)]` on `-TaskClass` in `scripts/skill-enforcement.ps1` so all 21 V6.9.2+ `task_class` values validate directly against `contracts/skill-enforcement.json`.
  - Updated `-Mode validate` to require all `matched_route_ids` to be `closed` by default (added explicit `-AllowIncomplete` for partial mid-task hash checks).
  - Removed text-only skills (`ui-ux-pro-max`, `taste-skill`) from `ui-design` `conditional_host_skill_aliases` (and `ui-design` from their `route_ids` in `contracts/skill-registry.json`) so mockup generation cannot be bypassed when no image generator is available.
  - Changed `web-platform-modernization` fallback to `allow_native_local_modern_web_guides` and closure evidence to `downloaded_media_visually_inspected_if_applicable`, and added all 26 routes to `scripts/validate-skill-routing.ps1`.
- **Validator, Packaging & CI Hardening (`P1-1`, `P1-2`, `P1-3`, `P1-5`)**:
  - Fixed misplaced closing brace in `scripts/check-logic-entry.js` (`checkOperationalPowerShellAsciiSafety`) so all `.ps1` files under `install.ps1`, `scripts/`, and `adapters/` are audited for UTF-8 BOM, non-ASCII CP1252 bytes, and `Get-Content -Encoding UTF8`.
  - Added `contracts/role-personas.json` to `scripts/deploy-skill-enforcement.ps1` and `contracts/host-skill-capabilities.json`.
  - Synchronized `dist/generic/` (via `adapters/generic/install.ps1` in `scripts/maintainer-check.ps1`) and `.agentlogic/skill-usage.json` with `CODE_MAP.md`, and enforced `validate-project-usage` inside `scripts/validate-package.ps1`.
  - Hardened `scripts/maintainer-check.ps1` and `.github/workflows/validate-package.yml` to execute `audit-skill-duplicates.ps1 -FailOnCandidates`, `test-skill-registry.ps1`, `test-skill-workflow-graph.ps1`, `test-skill-enforcement.ps1`, and Node.js installer smoke checks.
- **Cross-Platform & Skill Hygiene (`P2-1`–`P2-4`)**:
  - Added zero-`pwsh` cross-platform Node.js installer `scripts/install.js` and automatic fallback inside `install.sh` for macOS/Linux users; replaced backslash joins in core enforcement/validation scripts with `[IO.Path]::Combine`.
  - Quoted `role-persona-router` YAML `description:` (preventing `#1` comment truncation) and removed its escaping relative link; upgraded `scripts/eval-skills.ps1` to support YAML block scalars (`|` / `>`), flag unquoted `#` truncation, and reject relative links escaping the skill directory.
  - Added explicit single-turn read-only Q&A scope note in Gate 1 hooks (`install-hook.ps1`, `build-profile.ps1`, `role-persona-router`) to eliminate unnecessary friction on trivial lookup questions.
  - Registered `GoogleChrome/modern-web-guidance` in `versions/AgentLogic_V6_9_3.md` Section 4 and `00_README.md` (42 verified external references total), updated `README.md` to 3-layer progressive disclosure with evergreen `assets/agentlogic-hero.png`, and promoted the repository to **`V6.9.3`**.
  - Completed full POSIX `pwsh` compatibility across all 27 `.ps1` scripts (dynamic `$psExe` discovery, `[IO.Path]::Combine`, `$HOME` fallbacks, normalized `file:///` URIs, and `CodePagesEncodingProvider`), closed forged `state: closed` validation and `blocked` preflight deadlock paths in `scripts/skill-enforcement.ps1`, added `default_skills` cross-validation in `scripts/validate-role-personas.ps1`, aligned Node `install.js` byte parity and Codex backup behavior, and added `ubuntu-latest` CI matrix coverage.

## V6.9.2 — 2026-11-24

### Added
- **11 Orthogonal Lead Roles + Dual-Axis Subagent Squad Contract (`contracts/role-personas.json` + `scripts/validate-role-personas.ps1`)**:
  - Expanded Turn 1 Lead Role matrix from 7 to **11 orthogonal roles**: added **`[8]` AppSec & DevSecOps Security Guardian**, **`[9]` Data Analytics & Visualization Architect**, **`[10]` Interactive Game & Creative Graphics Lead**, and **`[11]` Screenwriter, Manga-Script & Short-Video Showrunner**.
  - Added **Dual-Axis Subagent Squad Assignment** (`explore|plan|implement|review|verify` × `[1]`–`[11]` or universal sub-roles `codebase-explorer` / `independent-verifier`) with mandatory `Bound Skills` propagation, disjoint write ownership, and `max_depth = 1` guardrails across `role-persona-router`, Module 44, Module 54, and cross-host adapters.
- **Habitual Skill-First Reflex & 6 New First-Party Auto-Triggered Skills (158 $\rightarrow$ 164 Registered Skills; 11 $\rightarrow$ 17 Auto-Deployed First-Party Skills; 21 $\rightarrow$ 26 Auto-Routes)**:
  - **`screenplay-manga-director`** (`skills/creative/screenplay-manga-director/SKILL.md` + `references/production-checklists.md`): Panel-by-panel manga/webtoon scripting, 0–3s hook short-video/micro-drama multi-track tables, and `INT./EXT.` screenplays, enriched with verified MIT/Apache-2.0/MIT-0 workflows from `zenstory-ai/drama-skills` (5-doc spine & `REV-xxx` cross-shot review), `eternityspring/shuohao-skills` (single-root `character-refs` & `novel-staging` blocking), `LuoJiangYong/muse-video-skill` (six-role virtual film-crew Subagents, asset-ID chain & 6-part video prompts), `mengxiujie/ManjuForge` (identity invariants vs state variables & Foreshadow Engine), and `kaomei/hand-drawn-video-prompts` (9:16 vertical comic framing).
  - **`appsec-review`** (`skills/engineering/appsec-review/SKILL.md`): Synthesizes Apache-2.0 `openai/skills` security workflows (`security-best-practices`, `security-threat-model`, `security-ownership-map`) with clean-room diff-scoped reachability, `SECURITY.md` policy resolution, and tri-state verdicts (`confirmed` / `not_actionable` / `needs_review`).
  - **`web-data-visualization`** (`skills/frontend/web-data-visualization/SKILL.md`): Synthesizes MIT `openai/plugins/plugins/build-web-data-visualization` as a single progressive-disclosure orchestrator for charts, dashboards, maps, Gantt, D3/Vega-Lite/Canvas2D, URL state, and dual desktop/mobile views.
  - **`gh-pr-ci-triage`** (`skills/engineering/gh-pr-ci-triage/SKILL.md`): Synthesizes Apache-2.0 `openai/skills` `gh-fix-ci` & `gh-address-comments` via `gh` CLI.
  - **`skill-evaluator`** (`skills/engineering/skill-evaluator/SKILL.md` + `scripts/eval-skills.ps1`): Synthesizes MIT `openai/plugins/plugins/plugin-eval` to audit frontmatter, trigger precision, progressive disclosure, broken links, and token budgets.
  - **`web-game-studio`** (`skills/frontend/web-game-studio/SKILL.md`): Synthesizes MIT `openai/plugins/plugins/game-studio` for 2D Phaser/Canvas2D and 3D Three.js/R3F browser games and deterministic playtesting.
- **Standard Codex Plugin Packaging (`scripts/build-codex-plugin.ps1`)**: Generates `.codex-plugin/plugin.json` + `.agents/plugins/marketplace.json` + all 17 first-party skills under `dist/codex-plugin/` and deploys it during Codex installation.

### Changed
- **Gate 2 Real-World Visual/Motion Grounding & Animation Audit (`36c4acd`, `b711c25`)**: Enforced local media download + `read_file` visual inspection for real-world subjects, anti-stick-puppet continuous silhouette geometry, Z-depth interleaving, multi-state `?t=` animation screenshot auditing, and a scoped creative animation verification path.
- **Skill-First Reflex Protocol ("Encounter -> Auto-Use Habit")**: Baked the mandatory 3-second Scenario -> Skill scan, `[Skill Activated: <name>]` announcement, and multi-skill chaining discipline into Gate 3 across `scripts/build-profile.ps1`, `adapters/antigravity/install.ps1`, `modules/54_V6_9_RoleAndMultimodalCreativeGovernance.md`, and `modules/48_V6_8_SkillAndToolRouting.md`.
- **Upgraded Existing First-Party Skills & Visual QA**:
  - `office-pro-suite`: Added PDF (`.pdf`) visual-render QA (`pdftoppm` + `read_file`, Apache-2.0 `openai/skills` `pdf`) and clean-room Excel three-statement tie-out / PPT deck QC checklists.
  - `multimodal-media-director`: Added programmatic video composition guidance (`Remotion` MIT / `HyperFrames` Apache-2.0).
  - `modules/39_V6_6_TasteFrontendDesign.md` & `ui-ux-pro-max`: Added clean-room side-by-side Design QA & `P0`/`P1`/`P2` blocking remediation loop.
- Upgraded `manifest.json`, `versions/AgentLogic_V6_9_2.md`, entry documents, contracts (`skill-registry.json`, `skill-routing.json`, `skill-enforcement.json`, `skill-workflow-graph.json`, `host-skill-capabilities.json`), and compiled `dist/` host bundles to **`V6.9.2`**.

## V6.9.1 — 2026-11-11

### Added
- **Expanded Portable Skill Ecosystem (124 $\rightarrow$ 157 Registered Skills)**:
  - **Matt Pocock Engineering & Productivity Suite (18 new skills)**: Added `code-review`, `codebase-design`, `diagnosing-bugs`, `domain-modeling`, `implement`, `implement-spec`, `improve-codebase-architecture`, `pr`, `retro`, `tdd`, `to-Prompt`, `to-questionnaire`, `to-spec`, `to-tickets`, `ubiquitous-language`, `wait-what`, `wizard`, and `writing-for-agents`.
  - **Taste Skill 2.5.1 Suite (5 new skills + UI asset fragments)**: Added `minimalist-skill`, `redesign-skill`, `soft-skill`, `stitch-skill`, and `taste-Tokens` alongside modular HTML/CSS/JS UI component fragments and lint scripts.
  - **Reverse Engineering & Security Expansion (10 new skills)**: Added `ghidra-reverse`, `binary-ninja-reverse`, `go-rust-reverse`, `protocol-reverse`, `vulnerability-validation`, and CTF Sandbox Orchestrator modules (`competition-ad-certificate-abuse`, `competition-agent-cloud`, `competition-android-hooking`, `competition-browser-persistence`, `competition-container-escape`).

### Changed
- Upgraded `manifest.json`, `versions/AgentLogic_V6_9_1.md`, entry documents, and compiled `dist/` host bundles to **`V6.9.1`**.
- Synchronized all vendored & referenced upstream GitHub repositories (`agent-browser` v0.41.2, `spec-kit` v1.3.3.dev0, `taste-skill` 2.5.1, `ponytail`, `mattpocock/skills`, `self-improving-agent`, `reverse-skill`, `ui-ux-pro-max` v2.5+, `morluto/rea`, `oh-story-claudecode` v0.10.2, `Agents365-ai/drawio-skill` v3.4.4, `jgraph/drawio-mcp` v1.7.0, `obra/superpowers` v7.0.2, `anthropics/skills` Apache 2.0).
- Enhanced first-party skills (`ui-ux-pro-max`, `novel-story-architect`, `diagram-flowchart-architect`, `decompile-reconstruction`, `code-simplifier`, `office-pro-suite`) and governance modules (`modules/37`–`39`, `42`–`43`, `54`) with upstream capabilities.

## V6.9.0 — 2026-10-31

### Added
- **Turn 1 Autonomous Role Recommendation & Selection Gate (`role-persona-router`)**: Automatically recommends the `#1` best-fit Lead Role with a 1-sentence rationale and presents a 7-role menu at the start of every new project or non-continuation task across Antigravity, Claude Code, and OpenAI Codex/GPT.
- **Pure UI/UX Design + Mandatory Text-to-Image Coupling (`ui-ux-pro-max`)**: Synthesizes industry color palettes, typography pairings, and spatial grids (based on `nextlevelbuilder/ui-ux-pro-max-skill` + `taste-skill`, excluding Anthropic's `frontend-design`) and mandatorily couples with text-to-image mockup generation before any UI code is written.
- **Autonomous Multimodal Media Director (`multimodal-media-director`)**: Zero-manual-selection orchestration for Text-to-Image, Text-to-Video camera storyboards, and Text-to-Music arrangement sheets.
- **Professional Office Design & Standardization Suite (`office-pro-suite`)**: Executive typography and table standards for Word (`.docx`), dynamic-formula and blue/black/green financial modeling standards for Excel (`.xlsx`), and 16:9 action-title slide architecture for PowerPoint (`.pptx`).
- **Long-Form Novel & Script Creation Engine (`novel-story-architect`)**: `.story-bible/` continuity compiler, scene beat sheets, and strict anti-AI-cliché prose filtering.
- **Enterprise Flowchart & Architecture Diagramming (`diagram-flowchart-architect`)**: Native `.drawio` XML, color-zoned `.excalidraw` JSON, and syntax-validated themed `Mermaid` generation.
- **Autonomous Decompilation (`decompile-reconstruction`) & Code Refinement (`code-simplifier`)**: Clean-room source reconstruction from binaries/bundles and post-implementation AST/guard-clause simplification.

### Changed
- Upgraded `manifest.json`, `versions/AgentLogic_V6_9_0.md`, and `modules/54_V6_9_RoleAndMultimodalCreativeGovernance.md` to `V6.9.0`.
- Expanded portable skill registry to **124 skills**, workflow graph to **15 nodes / 8 default pipelines**, and autonomous routing to **19 routes**.
- Embedded V6.9 mandatory blocking gates (Gates 1–4) and all **9 first-party skills** directly into the cross-host bundles and installers for Antigravity (`~/.gemini/`), Claude Code (`~/.claude/`), and Codex (`~/.codex/`).

## V6.8.7 — 2026-08-27

### Added
- Product-first automatic skill workflow for substantial website/UI work: requirements, design direction, mockup approval or opt-out, implementation, behavior testing, browser and visual verification, review, and handover.
- Workflow-graph contract, complete portable-skill catalog (116 skills), route-state validation, and durable artifact hash evidence.

### Changed
- Mandatory routes choose a verified available primary or conditional capability and validate prerequisite closure before invocation and completion.
- The host deployment payload now carries routing, registry, graph, and enforcement contracts consistently across supported hosts.

### Removed
- No global Codex Hook is installed or configured; project workflows remain stateful, explicit, and host-agnostic.

## V6.8.6 — 2026-08-23

### Added
- Programming-level skill enforcement: portable-skill registry, explicit lifecycle states, schema-v3 routing, recorded invocation/closure evidence, and validation scripts.
- Cross-host enforcement deployment for Codex, Claude, Antigravity, and generic installations.
- Project `.agentlogic/skill-usage.json` and `CODE_MAP.md` Skill Usage summaries for future skill replacement and upgrade planning.

### Changed
- Mandatory skill routes now select an available primary capability deterministically and block unsupported verified claims instead of silently degrading.
- Added the portable `code-review` skill as an approved conditional code-review route when installed.
- Release/package flows retain native local artifact-validation fallback with explicit disclosure; remote releases still require exact-target and post-result evidence.
