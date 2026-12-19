# ADR-0001: De-Skillification — Core Protocols, Hybrid Experience Packs & CLI Tool Runtime

- **Status**: Accepted
- **Date**: 2026-12-20
- **Applies To**: `V7.1.4` (additive transition & 3 pilots) -> `V8.0` (full cutover)
- **Related Code**: `scripts/exp-manager.js`, `scripts/error-ledger.js`, `scripts/tool-runtime.js`, `contracts/tool-registry.json`, `exp/builtin/`

## Context

In AgentLogic `V7.x`, three distinct concerns are bundled together inside `SKILL.md` directories deployed across multiple host `skills/` zones:

1. **Core decision mechanisms** (role routing, requirements grilling, design-before-code gating, post-implementation refinement, Self-Refute-First triage).
2. **Domain experience & tacit judgment** (production backend scar tissue, modern web APIs, security pitfalls, financial tie-outs, anti-cliche narrative craft).
3. **CLI tool operating procedures & scripts** (invocation flags, OS quoting traps, fallback paths, validation scripts).

Bundling all three as host-copied `SKILL.md` folders creates unnecessary cross-host sync overhead, fragile partial-copy failures, missed routing triggers, and uneven real-world project depth (notably thin production backend experience for Role `[1]`).

## Decision

Transition AgentLogic from a skill-centric layout to a **4-layer machine-native architecture** without losing any positive decision-quality feedback:

1. **Kernel Core Protocols (`kernel/*.cmap`)**: Keep the decision "skeleton" (`@proto <domain>`) always reachable directly inside the compact kernel — pre-code brakes, non-negotiable invariants, and verification closure loops.
2. **3-Layer Hybrid Experience Packs (`exp/`)**: Store domain "flesh" under `builtin` (`exp/builtin/`) < `user` (`~/.agentlogic/exp/`) < `project` (`.cmap/exp/`).
   - **L2 Distilled Packs**: `@rule` (`symptom | cause | fix | guard`), `@heuristic` (dense senior judgments), and `@anchor` (`BAD || GOOD || WHY`) samples for high-frequency domains.
   - **L1 Verbatim Paged Packs**: Zero-loss `.raw.md` with `@S` section-span indexing for nuanced natural-language guides that lose fidelity when forced into rigid schemas.
   - **Controlled Import**: `exp-manager.js import` supports local files/legacy skill dirs and HTTPS/`gh:` read-only remote files with mandatory security scanning before disk write.
3. **Machine-Native Error Ledger (`.cmap/errors.jsonl`)**: Replace prose-first error logs with append-only structured events (`error | recur | resolve | promote`), fingerprint recall (`match`), and sanitized promotion directly into experience packs (`promote`). Human Markdown (`ERRORS.md`) is compiled strictly on demand via `cmap.js render-md`.
4. **Declarative CLI Tool Runtime (`contracts/tool-registry.json`, `scripts/tool-runtime.js`)**: Separate executable "weapons" from prose prompts with argv-only install recipes, ask-first approval (`~/.agentlogic/tool-policy.json`), compact Tool Cards, and explicit fallbacks.
5. **Thin Host `skills/` Slot (V8 Target)**: Reserve host-local `skills/` strictly for third-party/host-native plugins.

## Complete 18 First-Party Skill Migration Map

| Current First-Party Skill | Bucket | Target Kernel Protocol / Mechanism | Target Experience Pack / Tool Card | V7.1.4 Status |
| :--- | :--- | :--- | :--- | :--- |
| `role-persona-router` | A — Core Primitive | Gate 1 Turn-1 Role & Squad Router (`kernel/04`) | `contracts/role-personas.json` | Dual-track (unchanged) |
| `product-requirements-grilling` | A — Core Primitive | `@grilling` Pre-Spec Convergence (`kernel/02`) | Gate 2 brief validator | Dual-track (unchanged) |
| `code-simplifier` | A — Core Primitive | `@proto refine` (`kernel/02`) | `exp/builtin/code-refinement-core.cmap` + `sg` | **Pilot #1 live** |
| `skill-evaluator` | A — Core Primitive | Kernel/Pack/Registry Self-Audit (`eval-skills.ps1`) | `exp-manager.js check` + `tool-runtime.js check` | Planned (V8) |
| `ui-ux-pro-max` | B — Domain Protocol | Gate 2 Pure UI Design (`kernel/05`) | `exp/builtin/ui-ux-design-core.cmap` (L2+L1) | Planned (V8) |
| `modern-web-guidance` | B — Domain Protocol | Modern Web Gate (`kernel/05`) | L1 verbatim paged web guides | Planned (V8) |
| `chrome-extensions` | B — Domain Protocol | MV3 Protocol (`kernel/05`) | L2 MV3 security/service-worker pack | Planned (V8) |
| `web-data-visualization` | B — Domain Protocol | Truthful Viz Rubric (`kernel/05`) | L2 chart/map QA pack | Planned (V8) |
| `web-game-studio` | B — Domain Protocol | Game Brief + Playtest Loop (`kernel/05`) | L2 game feel/loop pack + `playwright` | Planned (V8) |
| `appsec-review` | B — Domain Protocol | `@proto appsec` (`kernel/03`) | `exp/builtin/appsec-review-core.cmap` + `gitleaks`/`semgrep` | **Pilot #2 live** |
| `office-pro-suite` | B — Domain Protocol | Tie-out & Visual Render QA (`kernel/04`) | L2 docx/xlsx/pptx/pdf pack + `pdftoppm` | Planned (V8) |
| `diagram-flowchart-architect` | B — Domain Protocol | Zero-Overlap Diagram Spec (`kernel/04`) | L2 drawio/excalidraw/mermaid pack | Planned (V8) |
| `decompile-reconstruction` | B — Domain Protocol | Clean-Room Evidence Gate (`kernel/04`) | L2 binary/bundle triage pack | Planned (V8) |
| `multimodal-media-director` | B — Domain Protocol | Media Prompt & Grounding Gate (`kernel/05`) | L2 image/video/music pack + `ffmpeg` | Planned (V8) |
| `novel-story-architect` | B — Domain Protocol | `.story-bible/` Continuity Gate (`kernel/04`) | L2 anti-cliche + L1 prose craft pack | Planned (V8) |
| `screenplay-manga-director` | B — Domain Protocol | Panel/Hook Shooting Table (`kernel/04`) | L2 storyboard/short-video pack + `ffmpeg` | Planned (V8) |
| `career-job-search` | B — Domain Protocol | Truthfulness-Locked Packet Gate (`kernel/04`) | L2 multi-region resume/STAR pack | Planned (V8) |
| `gh-pr-ci-triage` | C — Tool SOP | Gate 3 / Tool Runtime (`kernel/03`) | `exp/builtin/gh-pr-ci-sop.cmap` + `gh` Tool Card | **Pilot #3 live** |

*(Additional new `V7.1.4` non-skill domain addition: Role `[1]` receives `@proto backend` + 4 built-in backend packs: `backend-db-migrations`, `backend-concurrency-idempotency`, `backend-auth-boundaries`, `backend-reliability-testing`.)*

## V8 Cutover Zero-Regression Criteria

Before removing any legacy first-party `SKILL.md` directory in `V8.0`, all five conditions must hold:

1. **Hook & Bundle Reachability**: Every migrated domain protocol and experience pack is reachable directly from `dist/kernel/agentlogic.cmap` (`@E` + `cmap.js route`) and the bounded host hook (`<= 12 KB` Antigravity cap, `< 150 KB` host bundle cap).
2. **Validator Decoupling Complete**: `install.ps1`, `build-codex-plugin.ps1`, `eval-skills.ps1`, `validate-role-personas.ps1`, and `validate-package.ps1` no longer assume `product-requirements-grilling/SKILL.md` or 18 `SKILL.md` directories must exist inside host `skills/`.
3. **Behavioral Parity Checks**: Prompt-to-route regression tests confirm equal or better activation precision on English and CJK queries across all 18 legacy domains plus Role `[1]` backend queries.
4. **Safety & Provenance Parity**: Security-block scanning covers 100% of `exp/` imports and `tool-registry.json` recipes, with zero silent installs and zero unredacted secrets in promoted lessons.
5. **Cross-Host Smoke Verification**: `antigravity`, `claude`, and `codex` install cleanly from an external working directory and pass `doctor.ps1`.

## Consequences & Rollback

- **Positive**: Eliminates cross-host drift on internal governance logic; enables incremental real-world experience accumulation (starting with production backend packs) with zero base-prompt bloat; preserves prose nuance via L1 verbatim paging.
- **Trade-off**: During `V7.1.4`, legacy `SKILL.md` entrypoints and the 3 new pilot packs coexist (small payload growth, still well under budget).
- **Rollback**: Because `V7.1.4` is strictly additive and preserves all 18 first-party `SKILL.md` files, rolling back to `V7.1.3` requires no host `skills/` reconstruction.
