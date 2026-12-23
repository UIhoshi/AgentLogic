<!--
MANDATORY LOGIC GATE

Before making changes here, read `AGENTS.md` and `README.md` first.
Then follow the repository-declared logic entry chain (`kernel/01_entry_and_gates.cmap`, `kernel/00_version_v7_1_6.cmap`, `dist/kernel/agentlogic.cmap`).

Before every new coding round, explicitly decide whether the current task extends
the previous coding round.
If it does not, explicitly ask whether to forget/compress context before continuing.

Treat this flow as a blocking gate, not as guidance, documentation, or a reminder.
Do not infer continuation by yourself.
Do not skip the context-reset question for efficiency.

Do not continue deeper reading, modify files, delete files, perform write actions,
or begin implementation before the logic-entry loop above has been completed.
-->

# AGENTS.md (`AgentLogic V7.1.6` — Machine-Native Entry Shell)

`@agentlogic/7.1` prio=highest type=method-layer-infra version=V7.1.6

## Machine Entry Chain (Read Before Modifying Repo)
- `entry_gates`: `kernel/01_entry_and_gates.cmap` (Startup Gate, Priority, Task Applicability, Entry Checklist)
- `version_kernel`: `kernel/00_version_v7_1_6.cmap` (`V7.1.6` mandate + 15 upstream `@ref` attributions)
- `compiled_kernel`: `dist/kernel/agentlogic.cmap` + `dist/kernel/rules.cmap` + `dist/kernel/skills.cmap`
- `repo_memory`: `.cmap/root.cmap` (query via `node scripts/cmap.js locate|page|impact`)
- `fast_dispatch`: `node scripts/cmap.js route "<intent>"` -> `node scripts/cmap.js page <bid>`
- `human_docs_on_demand`: `node scripts/cmap.js render-md --kernel --out docs-md` (read-only Markdown projection; NEVER edit generated `.md` files)
- `install_doctor`: `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\doctor.ps1`
- `validate_all`: `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\maintainer-check.ps1`

## Repository Boundary
- This repository is logic infrastructure (`kernel/*.cmap`, `contracts/*.json`, `skills/`, `scripts/`, `adapters/`), NOT a business-project workspace.
- Never commit business code, secrets, personal paths, raw logs, `.cmap/index.json`, or `reference/` archives.
- Never hand-edit `dist/`; regenerate via `node scripts/cmap.js compile-agentlogic` and `scripts/build-profile.ps1`.
