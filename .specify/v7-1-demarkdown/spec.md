# Specification: AgentLogic V7.1.0 — Full Machine-Native De-Markdownization (Zero Logic Loss)

- **Task**: `v7-1-demarkdown`
- **Version Target**: `V7.1.0` (following verified `V7.0.0` at `a32147b`)
- **Lead Role**: `[1] Principal Systems Architect & Full-Stack Lead`
- **Core Objective**: Eliminate redundant human-prose Markdown from AgentLogic's active governance, memory, template, and bundle layers (`56` `modules/*.md` files + `11` redundant process/template `.md` files + `357 KB` prose `dist/` bloat) by compiling them into 8 lossless `@cmap/1` rule kernels (`kernel/*.cmap`) + repo `.cmap/` + unidirectional `cmap.js render-md --kernel`.

---

## 1. Module-to-Kernel Mapping (`M01`–`M55` Zero-Loss Inventory)

| Kernel File | Covered Module IDs (`@mod`) | Retained Logic & Anchors |
| :--- | :--- | :--- |
| `kernel/00_version_v7_1_0.cmap` | `M00` (Version Source) | V7.1.0 Mandate, cross-host parity (`antigravity`, `claude`, `codex`, `generic`), ALL 55 `@ref` external source registrations. |
| `kernel/01_entry_and_gates.cmap` | `M01,M12,M13,M15,M28,M32,M33` | Mandatory Logic Gate header contract, Turn-1 Context-Reset & Role Gate, Continuous Execution Override, Task Applicability Gate, Logic Entry Checklist, Context Assembly & Consolidation, Repository Boundary. |
| `kernel/02_loop_sdd_sra.cmap` | `M03,M20,M22,M38,M41,M42,M43` | Agentic Loop, Runtime Modes, Hook Lifecycle, full SDD (`Constitution -> Specify -> Plan -> Red-Team Gate -> Tasks -> Implement -> Converge -> Ship`), SRA 5 core + 4 conditional artifacts + Self-Refute First + Trust Boundaries, Ponytail 7-rung ladder, Matt Pocock Grilling/CONTEXT/ADRs. |
| `kernel/03_tools_safety_verify.cmap` | `M05,M21,M23,M24,M25,M27,M29,M30,M31,M44,M51` | Permissions (`deny > ask > allow`, Plan Mode, Denial Tracking), Tool Risk Matrix, Mandatory Verification Matrix, Question-Boundary Matrix, Tool Misuse Anti-Patterns & safe labels, all 7 GrokBuild operational contracts (`xai-org/grok-build`), Affordance-First Tool Use. |
| `kernel/04_skills_and_roles.cmap` | `M35,M36,M37,M48,M49,M50,M53,M54` | Skill Governance & 4-part dedup test, Skill Zone Separation, Cybersecurity Skills Router (`reverse-skill` / `decompile-reconstruction`), Problem-to-Path Routing Matrix (`Skill available != tool permitted`), Autonomous Skill Enforcement (`Strict missing-capability policy`, `Software candidate reporting` + 15 candidates, `invocation evidence`, batched single-consent bundle), External Artifacts (`OfficeCLI`, `PixelRAG`, `Firecrawl`), Programming-Level State Machine (`skill-enforcement.ps1`), 12 Lead Roles + Dual-Axis Subagent Squads (`max_depth=1`), 18 First-Party Skill-First Reflex. |
| `kernel/05_frontend_visual_3d.cmap` | `M39,M47,M52` | Taste Frontend Design (`DESIGN_VARIANCE`/`MOTION_INTENSITY`/`VISUAL_DENSITY`, `DESIGN.md`, anti-slop), Gate 2 (`product-requirements-grilling` -> `ui-ux-pro-max` -> text-to-image mockup -> approval/opt-out), Real-World Visual & Motion Reference Grounding (local photo + GIF/video + `read_file`), Multi-state `?t=` & Side-by-Side Design QA (`P0/P1/P2`), Reference-to-Interface (`MengTo/Skills`, `UI Preview Gate`, `does not import`), `img2threejs` 3D web policy. |
| `kernel/06_memory_and_maps.cmap` | `M11,M26,M34,M40,M45,M46,M55` | Cross-Directory & 4-Layer System Maps, Project Fact Map, Graphify Opt-In Graph Preview Gate, Project Knowledge Sync (`git fetch --prune`, Partition-First Onboarding, `AGENTS.md`/`PROJECT_MAP.md`/`CODE_MAP.md`/`.learnings/ERRORS.md` compatibility, privacy boundaries, `modification_history` optional), `@cmap/1` 4-Tier Virtual Memory Paging, 0-token brownfield cold scan, 3-tier Overlay (`@O`), `@cap` rewrite inheritance, tiny-repo skip, unidirectional `cmap render-md`. |
| `kernel/07_publishing_and_release.cmap` | `M16,M17,M18,M19` | GitHub README structure/style/review rules, V7.1.0 lockstep release checklist, CP1252 pure-ASCII `.ps1` without BOM, `-Encoding UTF8` `Get-Content`, BOM-free UTF-8 writes, `$host`/`$PSHOME` avoidance, single-quoted `@'...'@`, Antigravity 24 KB hook cap + PS/Node parity, Defender defanging, 4-host rebuild & tag alignment. |

*(Note: historical/index files `M02`, `M04`, `M06`, `M07`, `M08`, `M09`, `M10`, `M14`, `M26` are also explicitly mapped in `@mod` lines inside `kernel/01`, `kernel/03`, `kernel/04`, `kernel/06` so all `M01`–`M55` are 100% accounted for.)*

---

## 2. Red-Team Gate

| Failure Mode ("Fails if...") | Impact | Mitigation |
| :--- | :--- | :--- |
| Fails if any rule anchor (`Strict missing-capability policy`, `Instruction and project-rule discovery contract`, `MengTo/Skills`, `git fetch --prune`, etc.) is dropped when deleting `modules/*.md`. | Breaks `validate-package.ps1` / `validate-skill-routing.ps1` or loses governance. | Explicitly encode every anchor in `kernel/*.cmap` and verify programmatically in `validate-package.ps1` & `validate-skill-routing.ps1`. |
| Fails if `skill-enforcement.ps1 -Mode validate-project-usage` rejects V7.1.0 repos without `CODE_MAP.md`, OR breaks `test-skill-enforcement.ps1` legacy fixtures that expect `CODE_MAP.md` validation. | Breaks either AgentLogic CI or existing test suites. | Dual-mode check in `skill-enforcement.ps1`: if `CODE_MAP.md` exists, enforce legacy table parity; if absent and `.cmap/root.cmap` exists, enforce `.agentlogic/skill-usage.json` + `.cmap/root.cmap` parity. |
| Fails if deleting `PROJECT_MAP.md` / `00_START_HERE.md` / `MAIN.md` / `INSTALL.md` / `AGENT_INSTALL.md` leaves broken links in `README.md`, `AGENTS.md`, `check-logic-entry.js`, `validate-package.ps1`, or `doctor.ps1`. | Fails `check-logic-entry.js` or CI. | Update `README.md`, `AGENTS.md`, `manifest.json`, `doctor.ps1`, `check-logic-entry.js`, and `validate-package.ps1` in lockstep; run `maintainer-check.ps1` + isolated Node CI smoke tests. |
| Fails if `release-version.ps1` scans `skills/` in future releases and hits Windows Defender quarantine. | Aborts future version bumps. | Restrict `release-version.ps1` scan to root entry files + `kernel/*.cmap` + `manifest.json`, skipping `skills/`. |
