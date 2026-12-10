# Project Map

## 1. Work Tree, Role Branches & Partition Status
> Inherited projects use partition-first onboarding: map top-level branches first, only deep-read the active branch (`unexplored | mapped | deep-read`), and consolidate notes before planning refactors.

- **Root Mission**: Bounded, cross-host (`antigravity`, `claude`, `codex`, `generic`) AgentLogic governance, autonomous role/skill routing, universal `@cmap/1` machine-native kernel (`scripts/cmap.js` + `dist/kernel/*.cmap`), and verifiable engineering lifecycle infrastructure (`V7.0.0`).
- **Active Lead Role**: `[1] Principal Systems Architect & Full-Stack Lead` | **Upcoming / Supporting Roles**: `[2]` (Frontend/UI-UX), `[7]` (Diagrams), `[8]` (AppSec), `[10]` (Web Games), `[12]` (Career & Resume Ops)
- **Branch Tree**:
  - `[core-logic] Core Governance & Modules` (`00_START_HERE.md`, `AGENTS.md`, `versions/AgentLogic_V7_0_0.md`, `modules/`) | Role: `[1]` | Read State: `deep-read` | Notes: Master rules, SDD/SRA, Project Knowledge Sync (Module 46), Role/Skill Routing (Module 54), Machine-Native `@cmap/1` Kernel (Module 55)
  - `[contracts] Role Personas & Routing Contracts` (`contracts/`) | Role: `[1]` | Read State: `deep-read` | Notes: 12-role matrix (`role-personas.json`), skill registry/routing/graph contracts, host parity capabilities
  - `[skills] Portable First-Party & Curated Skills` (`skills/`) | Role: `[2]`/`[4]`/`[5]`/`[6]`/`[8]`/`[9]`/`[10]`/`[11]`/`[12]` | Read State: `mapped` | Notes: 165 registered skills including 18 auto-deployed first-party skills
  - `[adapters-install] Host Adapters, Installers & Dist` (`adapters/`, `install.ps1`, `install.sh`, `scripts/install*.ps1`, `scripts/install.js`, `dist/`) | Role: `[1]` | Read State: `deep-read` | Notes: Bounded host hooks (`install-hook.ps1` / `install.js` byte parity), `dist/` bundles, Antigravity `SessionStart` hook
  - `[validation] Integrity, Skill Eval & Regression Tests` (`scripts/`, `.github/workflows/`) | Role: `[1]`/`[8]` | Read State: `deep-read` | Notes: `maintainer-check.ps1`, `check-logic-entry.js`, `eval-skills.ps1`, `validate-package.ps1`

## 2. Cross-Branch Intersections
| From Branch | To Branch | Shared Surface (API / State / Schema / Asset) | Usage / Contract |
| --- | --- | --- | --- |
| `[core-logic]` | `[adapters-install]` | `manifest.json` + `scripts/build-profile.ps1` -> `dist/` | Compiles profiles and injects cross-host Gates 1–4 into adapters and hooks |
| `[contracts]` | `[skills]` | `contracts/role-personas.json`, `skill-registry.json`, `skill-routing.json` | Maps Turn 1 Lead Roles & 26 capabilities to deployed `skills/**/SKILL.md` |
| `[skills]` | `[adapters-install]` | `contracts/host-skill-capabilities.json` + `scripts/deploy-first-party-skill.ps1` | Deploys all 17 first-party skills in lockstep to `antigravity`, `claude`, `codex`, `generic` |
| `[adapters-install]` | `[validation]` | `scripts/install-hook.ps1` == `scripts/install.js` (`renderHook()`) | `validate-package.ps1` enforces byte-for-byte hook parity and `< 24 KB` Antigravity cap |
| `[core-logic]` | `[validation]` | `PROJECT_MAP.md` + `CODE_MAP.md` + `.agentlogic/skill-usage.json` | `skill-enforcement.ps1` validates `CODE_MAP.md` `## Skill Usage` against `.agentlogic/` |

## 3. Pre-Work Reminders & Role / Change Ledger
- **Next-Session Reminders**:
  - [ ] Keep `scripts/install-hook.ps1` pure ASCII without BOM and byte-for-byte identical to `scripts/install.js` (`renderHook()`).
  - [ ] Never edit `CODE_MAP.md` `## Skill Usage` rows without updating `.agentlogic/skill-usage.json`.
  - [ ] After rule/hook/skill changes, run `scripts/maintainer-check.ps1` and re-run `install.ps1` for `antigravity`, `claude`, and `codex`.
- **Recent Changes (Keep latest 5–10 entries)**:
  | Date / Commit | Role | Branch | Touched Files / Tools | Change & Reason |
  | --- | --- | --- | --- | --- |
  | `2026-12-11` | `[1]` | `[core-logic]`, `[adapters-install]`, `[validation]` | `scripts/cmap.js`, `scripts/test-cmap.js`, `dist/kernel/*.cmap`, `modules/55_*`, `install-hook.ps1`, `install.js`, `validate-package.ps1` | Promoted `V7.0.0`: universal `@cmap/1` paged kernel (513 KB -> 37 KB), section-paged skills/modules, ~5.5 KB machine-native host hooks, unidirectional `render-md` |
  | `2026-12-05` | `[1]`/`[12]` | `[contracts]`, `[skills]`, `[adapters-install]`, `[core-logic]` | `role-personas.json`, `career-job-search`, `skill-*.json`, `install*.ps1`, `install.js`, `README*.md` | Added Lead Role `[12] Career Strategist & Job-Search Operator` and 18th first-party skill `career-job-search` |
  | `2026-12-05` | `[1]` | `[core-logic]`, `[adapters-install]`, `[skills]` | `templates/PROJECT_MAP.md`, `modules/46_*`, `role-persona-router`, `install-hook.ps1`, `install.js`, `PROJECT_MAP.md`, `CODE_MAP.md` | Integrated Tree-First Work/Role Branches, Partition-First Onboarding, Change/Role Ledger, and Quick-Recall Tool Index |
  | `946097e` | `[1]`/`[2]`/`[10]` | `[contracts]`, `[skills]`, `[adapters-install]` | `role-personas.json`, `ui-ux-pro-max`, `modern-web-guidance`, `web-game-studio` | Added `DESIGN.md`/taste craft, `a11y-debugging`, and Role `[10]` game production references |
  | `2b1eea2` | `[1]`/`[8]` | `[adapters-install]`, `[validation]` | `adapters/antigravity/session-start-hook.js`, `install*.ps1`, `install.js`, `validate-package.ps1` | Added Antigravity `SessionStart` hook, fail-loud backup, PS/Node hook parity check, CI matrix |

## 4. Quick-Recall Tool Index
| Need / Scenario | Tool / Skill / Command | Access / Invocation | Gotcha / Verified Outcome |
| --- | --- | --- | --- |
| Full release & package validation | `maintainer-check.ps1` | `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\maintainer-check.ps1` | Covers entry links, CP1252 ASCII, skill eval, parity, and regression tests |
| Sync all 3 local host hooks & skills | `install.ps1` | `powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1 -TargetHost <antigravity\|claude\|codex>` | Verifies `< 24 KB` Antigravity cap and `%20` file URI links |
| Entry & active-profile link/ASCII check | `check-logic-entry.js` | `node scripts/check-logic-entry.js` | Fails on BOM, non-ASCII in `.ps1`, broken links, or machine paths |
| Check skill budget & frontmatter | `eval-skills.ps1` | `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\eval-skills.ps1` | Warns at 16 KB, fails at 32 KB; checks YAML `name:` |
| Verify `.agentlogic` vs `CODE_MAP.md` | `skill-enforcement.ps1` | `scripts/skill-enforcement.ps1 -Mode validate-project-usage` | Requires exact flow match in `CODE_MAP.md` `## Skill Usage` |
| Compile & query `@cmap/1` kernel | `cmap.js` | `node scripts/cmap.js <compile-agentlogic\|route\|locate\|page\|render-md>` | Self-describing Base-36 + decimal `line+len` paged reading & on-demand MD compiler |

## 5. L1–L4 System Anchors

### L1 — Entry & Surface
- Entrypoints: `00_START_HERE.md`, `AGENTS.md`, `MAIN.md`, and `README.md`.
- User/API/CLI surfaces: host adapters (`codex`, `claude`, `antigravity`, `generic`), `install.ps1`, `install.sh`, `scripts/install.js` (pure Node.js cross-platform installer), `scripts/install-hook.ps1` (~12 KB bounded non-destructive host hooks), and generated `dist/` bundles (`V7.0.0`).

### L2 — Flow & Lifecycle
- Core flows: Turn 1 entry + autonomous role recommendation gate (`role-persona-router`) → task classification → partition-first `PROJECT_MAP.md` / `CODE_MAP.md` consultation or refresh → applicable SDD / domain auto-skill execution / verification → profile build.
- State and task lifecycle: `.specify/` contains scoped specification, plan, tasks, and ship records.
- Key modules: `modules/01_MasterLogic.md`, Modules 29–31, 35, 38–39, 41, 44–54.

### L3 — Control & Verification
- Controls: permissions, tool-permission risk gates, extension trust, Turn 1 autonomous role selection, pure UI/UX design (`ui-ux-pro-max`) coupled with mandatory text-to-image mockup preview, encounter-driven auto-use routes (`decompile-reconstruction`, `code-simplifier`, `office-pro-suite`, `multimodal-media-director`, `novel-story-architect`, `diagram-flowchart-architect`), graph-derived route dependencies, artifact-path/hash integrity checks, guided catalog query, workflow enforcement, package validation, and entry-gate checks.
- Validation commands: `node scripts/check-logic-entry.js`; `scripts/eval-skills.ps1`; `scripts/audit-skill-duplicates.ps1`; `scripts/validate-skill-registry.ps1`; `scripts/test-skill-registry.ps1`; `scripts/validate-skill-routing.ps1`; `scripts/validate-skill-workflow-graph.ps1`; `scripts/test-skill-workflow-graph.ps1`; `scripts/test-skill-enforcement.ps1`; `scripts/validate-package.ps1`; and
  `scripts/maintainer-check.ps1` for release-level changes.

### L4 — Base & Dependencies
- Base assets: `skills/` (165 registered portable skills including 18 first-party auto-deployed skills), `contracts/role-personas.json` (12 orthogonal Lead Roles + 2 universal Subagent functional roles), `spec-kit/`, `manifest.json`, scripts, generated `dist/` bundles, and standard Codex plugin output (`dist/codex-plugin/` via `scripts/build-codex-plugin.ps1`).
- External comparison sources are policy-only unless explicitly installed and trusted. Requested
  `.docx`, `.xlsx`, `.pptx`, and `.pdf` processing routes through `office-pro-suite` (and `OfficeCLI` when installed).
- `img2threejs` is a review-required optional source candidate for approved reference-image
  reconstruction in interactive 3D webpages; it is not an installed host skill.

### Unconfirmed Points
- [ ] No host-local availability of optional browser, screenshot, security, or profiling skills is
  implied by this repository map.

- Autonomous routing: contracts/skill-routing.json and Modules 49 & 54 define 27 canonical capabilities, the Skill-First Reflex Habit, strict gaps, software-candidate reporting, and a single scoped consent bundle for disclosed installation prerequisites without waiving audits or host permissions.

- Product/UI discovery & pure design coupling: `skills/productivity/product-requirements-grilling/` produces a user-approved requirements brief; `skills/design/ui-ux-pro-max/` derives a pure UI/UX design specification (palettes, typography, spatial grid), couples directly with text-to-image mockup generation before UI implementation, and closes with side-by-side Design QA.

- Cross-host parity & 18 first-party skills deployment: `contracts/host-skill-capabilities.json` and `scripts/deploy-first-party-skill.ps1` require every adapter (`codex`, `claude`, `antigravity`, `generic`) to deploy `product-requirements-grilling`, `role-persona-router`, `ui-ux-pro-max`, `multimodal-media-director`, `office-pro-suite`, `novel-story-architect`, `screenplay-manga-director`, `career-job-search`, `diagram-flowchart-architect`, `code-simplifier`, `decompile-reconstruction`, `modern-web-guidance`, `chrome-extensions`, `appsec-review`, `web-data-visualization`, `gh-pr-ci-triage`, `skill-evaluator`, and `web-game-studio`, and embed identical Gates 1–4 (12-role menu + dual-axis Subagent squads + Skill-First Reflex) in every host bundle and global entry hook.
