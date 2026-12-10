# Code Map

This text-first map is the default navigation index for this repository. Confirm active facts with
current source and matching verification before making a strong claim.

## Key flows

| Flow | Owner / path | Change-impact route | Validation |
| --- | --- | --- | --- |
| Profile compilation | `manifest.json` -> `scripts/build-profile.ps1` -> `dist/` | profile file list, adapters, generated bundles (with cross-host Gates 1–3 header) | `scripts/validate-package.ps1` |
| Entry & Role Selection Gate | `00_START_HERE.md`, `AGENTS.md`, `README.md`, Module 15, Module 54, `contracts/role-personas.json`, `skills/productivity/role-persona-router/SKILL.md` | Turn 1 context-reset check + 12-role Lead recommendation & dual-axis Subagent squad assignment across Antigravity, Claude, Codex, and Generic | `node scripts/check-logic-entry.js`, `scripts/validate-role-personas.ps1`, `scripts/test-skill-enforcement.ps1` |
| Map-first code navigation | Modules 46 and 51 -> `PROJECT_MAP.md` / `CODE_MAP.md` | partition-first `PROJECT_MAP.md` (work tree, intersections, role/change ledger, quick-recall tool index) -> owner -> callers/callees/config -> targeted reads; search only for a map gap | source reads plus the matching evidence route |
| Tool and skill routing | Modules 27, 29-31, 48-49, 53-54; `contracts/skill-*.json` | classify -> preflight -> recorded invocation -> closure -> project handover | registry, routing, workflow-gate, and package validation |
| Pure UI Design + Text-to-Image Coupling | `skills/design/ui-ux-pro-max/SKILL.md` -> `skills/creative/multimodal-media-director/SKILL.md` -> `contracts/skill-routing.json` | `requirements-grilling` -> `ui-ux-pro-max` (`DESIGN.md` + anti-slop craft) -> mandatory text-to-image mockup preview -> user approval -> `ui-implementation` (+ `modern-web-guidance` browser a11y debugging) | state-machine regression test, full-page + `390x844` visual containment, and a11y checks |
| Multimodal, Office/PDF, Novel, Script & Diagram Auto-Routes | Module 54; `skills/creative/*`, `skills/productivity/office-pro-suite/*`, `skills/engineering/diagram-flowchart-architect/*` | `multimodal_media` -> `multimodal-media-director` (+ Remotion/HyperFrames); `office_document` -> `office-pro-suite` (`.docx`/`.xlsx`/`.pptx`/`.pdf`); `novel_writing` -> `novel-story-architect`; `screenplay_manga_video` -> `screenplay-manga-director`; `diagram_flowchart` -> `diagram-flowchart-architect` | `scripts/validate-skill-routing.ps1`, `scripts/test-skill-enforcement.ps1` |
| AppSec, Data Viz, Browser Games, GH PR/CI & Skill Eval | `skills/engineering/appsec-review/*`, `skills/frontend/web-data-visualization/*`, `skills/frontend/web-game-studio/*`, `skills/engineering/gh-pr-ci-triage/*`, `skills/engineering/skill-evaluator/*` | `security_review` -> `appsec-review`; `data_visualization` -> `web-data-visualization`; `web_game` -> `web-game-studio`; `gh_ci_or_pr_triage` -> `gh-pr-ci-triage`; `skill_evaluation` -> `skill-evaluator` | `scripts/validate-skill-routing.ps1`, `scripts/eval-skills.ps1`, `scripts/test-skill-enforcement.ps1` |
| Automatic decompilation & code refinement | `skills/engineering/decompile-reconstruction/SKILL.md`, `skills/engineering/code-simplifier/SKILL.md`, `contracts/skill-routing.json` | `decompile_or_reconstruct` -> `decompile-reconstruction`; `refactor` or `code_refinement` -> `code-refinement` (`code-simplifier` + `ast-grep` + `ponytail`) | `scripts/validate-skill-routing.ps1`, `scripts/test-skill-enforcement.ps1` |
| Portable-skill inventory, catalog & evaluation | `contracts/skill-registry.json` -> `scripts/audit-skill-duplicates.ps1` -> `scripts/eval-skills.ps1` -> registry validator -> `scripts/skill-catalog.ps1` | discover `SKILL.md` -> activation metadata + token-budget audit -> deterministic catalog/query | duplicate audit, skill evaluator, registry validator, catalog query |
| Host installation (All Hosts + Codex Plugin) | `install.ps1`, `install.sh`, `scripts/install.js`, `scripts/install-hook.ps1`, `adapters/*/install.ps1`, `adapters/antigravity/session-start-hook.js`, `scripts/build-codex-plugin.ps1` | target host -> generated V7.0.0 reference bundle + ~5.5 KB machine-native bounded hook + `scripts/cmap.js` + `dist/kernel/*.cmap` + Antigravity native `SessionStart` hook (`hooks.json`) + resolved-path `skills.json` + Codex plugin -> deploy all 18 first-party skills -> deploy & verify enforcement payload | `scripts/maintainer-check.ps1`, `node scripts/install.js --host generic`, and installed-path size checks |
| Machine-native `@cmap/1` kernel & paged memory | `scripts/cmap.js`, `scripts/test-cmap.js`, `modules/55_V7_0_MachineNativeKernelAndPagedMemory.md`, `dist/kernel/*.cmap` | `compile-agentlogic` (513 KB contracts -> 37 KB `agentlogic.cmap` + `skills.cmap` + `modules.cmap`) / business `build` -> `route` / `locate` -> bounded `page` + `pin` / `cap` -> unidirectional `render-md` | `node scripts/test-cmap.js`, `scripts/validate-package.ps1` |

## Interfaces and state

- `manifest.json`: current version (`V7.0.0`), profile membership (omits 338 KB `skill-registry.json` from inline prompt bundles; kept on disk in `skill-enforcement/`), host output contract.
- `versions/AgentLogic_V7_0_0.md`: stable version-source narrative.
- `contracts/role-personas.json`: 11 orthogonal Lead Roles + 2 universal Subagent functional roles + dual-axis Subagent dispatch guardrails.
- `contracts/skill-registry.json`: explicit lifecycle record for every portable `SKILL.md` (164 skills).
- `contracts/skill-routing.json`: 26 ordered capability routes, dependencies, closure evidence, and required durable artifact kinds.
- `contracts/skill-enforcement.json`: classification and workflow-gate state contract.
- `contracts/skill-workflow-graph.json`: 22 workflow nodes, 15 default pipelines, artifacts, blocked transitions, and verification contract.
- `scripts/skill-enforcement.ps1`: preflight, invocation, closure (`[IO.Path]`-resolved artifact paths), optional `-NewSession` startup `role-selection` binding, full-route completeness `validate` gate (optional `-AllowIncomplete`), and project Skill Usage validator.
- `scripts/cmap.js`: zero-dependency universal `@cmap/1` chunker, sharded page-table builder, `compile-agentlogic` kernel compiler, `route`/`locate`/`page`/`impact`/`pin`/`cap` engine, and unidirectional `render-md` Markdown library compiler.
- `dist/kernel/{agentlogic,skills,modules}.cmap`: compiled V7.0.0 machine-native routing kernel and read-only section page tables for `SKILL.md` / `modules/*.md`.
- `scripts/install-hook.ps1`: shared ~5.5 KB machine-native bounded (`<!-- BEGIN AGENTLOGIC HOOK -->`) non-destructive host hook writer with automatic backup, RFC-3986 `%20`/`%23` file URI encoding, and `cmap.js` kernel pointers.
- `adapters/antigravity/session-start-hook.js`: cross-platform Antigravity native `SessionStart` hook script deployed to the host `AgentLogic/hooks/` directory and registered in `~/.gemini/config/hooks.json` alongside resolved-path `~/.gemini/config/skills.json` (fail-loud + backup on corrupt JSON; global configs untouched on custom `-TargetPath`).
- `scripts/install.js`: zero-`pwsh` cross-platform Node.js installer used as `install.sh` fallback on macOS/Linux with byte-identical bounded hook rendering to `scripts/install-hook.ps1`.
- `scripts/validate-role-personas.ps1`: validates `contracts/role-personas.json`.
- `scripts/eval-skills.ps1`: `SKILL.md` frontmatter (including YAML block scalars & unquoted `#` detection), skill-dir link containment, trigger, and token-budget evaluator.
- `scripts/build-codex-plugin.ps1`: standard `.codex-plugin/plugin.json` + `.agents/plugins/marketplace.json` generator (`dist/codex-plugin/`).
- `contracts/host-skill-capabilities.json`: first-party skill (17 skills) and workflow-enforcement payload deployment locations across Codex, Claude, Antigravity, and Generic.
- `.specify/`: scoped specification, plan, task, and ship records for non-trivial work.
- `PROJECT_MAP.md`: repository L1-L4 map and validation boundary index.
- `.learnings/ERRORS.md`: redacted material-error records only.


## Skill Usage

| Durable flow | Capability / skill | Trigger | Source of truth | Reviewed commit |
| --- | --- | --- | --- | --- |
| Turn 1 startup role recommendation and Subagent squad selection | `role-persona-router` | `role_selection` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| Major feature and UI requirements specification | `product-requirements-grilling` | `major_feature` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| Pure UI/UX design specification coupled with text-to-image mockup | `ui-ux-pro-max` | `net_new_ui` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| Baseline modern web platform guidance and legacy scan | `modern-web-guidance` | `frontend_fix_or_modernization` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| Manifest V3 browser extension engineering and Web Store compliance | `chrome-extensions` | `chrome_extension` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| Truthful web charts, KPI dashboards, and geospatial maps | `web-data-visualization` | `data_visualization` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| 2D Phaser/Canvas2D and 3D Three.js/R3F browser games and playtest | `web-game-studio` | `web_game` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| Text-to-image, video storyboards, Remotion/HyperFrames, and music direction | `multimodal-media-director` | `multimodal_media` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| Executive Word, dynamic Excel tie-out, PowerPoint, and PDF visual QA | `office-pro-suite` | `office_document` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| Story Bible continuity compilation and anti-AI-cliche novel drafting | `novel-story-architect` | `novel_writing` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| Manga panels, 0-3s hook micro-drama shooting tables, and screenplays | `screenplay-manga-director` | `screenplay_manga_video` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| Multi-region job screening, truthfulness-locked resume tailoring, and interview prep | `career-job-search` | `career_job_search` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| Draw.io, Excalidraw, and themed Mermaid architecture diagram generation | `diagram-flowchart-architect` | `diagram_flowchart` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| Diff-scoped AppSec triage, tri-state verdicts, and STRIDE threat modeling | `appsec-review` | `security_review` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| GitHub Actions CI failure log inspection and PR comment resolution | `gh-pr-ci-triage` | `gh_ci_or_pr_triage` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| SKILL.md quality, trigger precision, link containment, and token-budget audit | `skill-evaluator` | `skill_evaluation` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| Behavior-change validation | `tdd-guide` | `behavior_change` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| Automatic code refinement and AST refactoring | `code-simplifier` | `code_refinement` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| Automatic binary/bundle decompilation and clean-room reconstruction | `decompile-reconstruction` | `decompile_reconstruction` | `.agentlogic/skill-usage.json` | `V7.0.0` |
| V7.0.0 release review | `code-review` | `release_review` | `.agentlogic/skill-usage.json` | `V7.0.0` |
> This summary is intentionally concise. Per-task invocation evidence for the programming-level
> enforcement upgrade is stored in `.specify/skill-enforcement-hardening/skill-execution.json`.

## Map maintenance

- When inheriting a project, refresh the maps and reconcile them with the working tree before broad discovery.
- When owning a project, add each new key flow at its first implementation and update affected owner, interface, state, and validation rows in the same change.
- A map is a navigation aid, not runtime or remote-state proof.
