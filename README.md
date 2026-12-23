<!--
MANDATORY LOGIC GATE

Before making changes here, read `AGENTS.md` and `README.md` first.
Then follow the repository-declared logic entry chain, including `kernel/01_entry_and_gates.cmap`,
`kernel/00_version_v7_1_6.cmap`, and `dist/kernel/agentlogic.cmap` when applicable.

Before every new coding round, explicitly decide whether the current task extends
the previous coding round.
If it does not, explicitly ask whether to forget/compress context before continuing.

Treat this flow as a blocking gate, not as guidance, documentation, or a reminder.
Do not infer continuation by yourself.
Do not skip the context-reset question for efficiency.

Do not continue deeper reading, modify files, delete files, perform write actions,
or begin implementation before the logic-entry loop above has been completed.
-->

# 🌌 AgentLogic (`V7.1.6`)

**Stop AI coding agents from blindly dumping UI code before sign-off — AgentLogic enforces mockup-before-code approval gates, Turn-1 role routing, and machine-native `@cmap/1` governance across Antigravity & OpenAI Codex.**

[![Version](https://img.shields.io/badge/Version-V7.1.6_Machine_Native-emerald?style=flat-square)](./kernel/00_version_v7_1_6.cmap)
[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg?style=flat-square)](./LICENSE)
[![UI Gate](https://img.shields.io/badge/UI_Gate-Mockup_Before_Code-indigo?style=flat-square)](#what-changes-the-moment-you-install-it)
[![Roles](https://img.shields.io/badge/Roles-12_Lead_%2B_Dual--Axis_Subagents-blueviolet?style=flat-square)](./contracts/role-personas.json)
[![Hosts](https://img.shields.io/badge/Hosts-Antigravity_%7C_Codex-slate?style=flat-square)](#-30-second-zero-friction-install)
[![CI](https://github.com/UIhoshi/AgentLogic/actions/workflows/validate-package.yml/badge.svg)](https://github.com/UIhoshi/AgentLogic/actions/workflows/validate-package.yml)

[Agent Entry (`AGENTS.md`)](./AGENTS.md) · [Rule Kernel (`kernel/`)](./kernel/01_entry_and_gates.cmap) · [V8 De-Skillification ADR](./docs/adr/0001-de-skillification-kernel-exp-tools.md) · [Changelog](./CHANGELOG.md) · [Security Policy](./SECURITY.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/agentlogic-hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./assets/agentlogic-hero-light.svg">
  <img alt="AgentLogic V7.1.6 Cross-Host Autonomous Operating Mind — Live 4-Gate Runtime Console" src="./assets/agentlogic-hero-dark.svg" width="100%">
</picture>

### What Changes the Moment You Install It
1. **Stops Blind UI Code-Dumping & Costly Redos (Mockup-Before-Code Gate)**: Net-new UI and major refactors are **hard-blocked** until your agent finishes 1-question-at-a-time requirements grilling $\rightarrow$ classifies one of **3 universal Surface Modes** (`Persuade / Experience`, `Operate`, `Read`) & **`Refinement vs Redesign`** scope (`ui-ux-pro-max`) $\rightarrow$ derives an explicit palette/typography/grid spec $\rightarrow$ generates a **visual text-to-image mockup** stored strictly in project-local `.specify/mockups/` (never left in host conversation/brain history, runtime-enforced by `skill-enforcement.ps1`) as a Resting-State Visual Anchor for explicit sign-off (backed by SHA-256 artifact integrity checks, paired with Default-ON Whole-UI Interactive & Atmospheric Living UI via `living-ui` v1.1.0 — incl. `BorderBeam`, `PointerRipple`, `LiquidOrb`, `GlossParallaxCard` — and on-demand motion references such as `magicui.design`, `reactbits.dev`, `motion-primitives.com`, `ui.aceternity.com`, `cult-ui.com`, `animate-ui.com`, and `libraries.dev`) $\rightarrow$ enforces interruptible motion (`30%/70%` mid-flight checks + `5×` rapid toggle), zero-CLS / worst-case i18n hardening, real-world visual/motion references, and **side-by-side Design QA (`P0`/`P1`/`P2`) + `@axe-core/playwright` / Storybook** state matrices. Built for solo builders, teams, and small agencies who want visual sign-off before a single line of frontend code is written.
2. **One Single Source of Truth Across OpenAI Codex & Antigravity**: Compiles into **OpenAI Codex** (plus native `.codex-plugin`), **Antigravity** (respecting its 24 KB rule limit with a ~9.3 KB hook), and **Generic**, while indexing business repos with sharded `.cmap/` page tables, append-only Project Causal Ledgers (`.cmap/causal.jsonl`), Machine-Native Error Ledgers (`.cmap/errors.jsonl`), symbol-anchored invariants (`@pin`), and rewrite-safe `@cap` capability anchors (with [`role-persona-router`](./skills/productivity/role-persona-router/SKILL.md) cross-session inheritance).
3. **Machine-Native `@cmap/1` Kernel & Zero Prose Bloat (`92.4%` Smaller)**: Replaces 56 redundant `modules/*.md` files and 11 process/template `.md` files with 8 compact lossless `@cmap/1` rule kernels (`57.1 KB`, [`kernel/`](./kernel/01_entry_and_gates.cmap), incl. `@rule_boundary` Rule-vs-Freedom charter & All-Scenario UI governance), a `40.1 KB` compiled routing kernel ([`dist/kernel/agentlogic.cmap`](./dist/kernel/agentlogic.cmap)), [`dist/kernel/rules.cmap`](./dist/kernel/rules.cmap), and `~129.4 KB` host runtime bundles (`< 150 KB`)—retaining 100% of `M01`–`M55`, Gates 1–4, `@proto backend`/`@proto refine`/`@proto appsec`, 12 roles, 27 deterministic routes, 18 frozen V7.x compatibility shims, `19` built-in `@hard`/`@catalyst` sub-role experience packs ([`exp/builtin/`](./exp/builtin/backend-db-migrations.cmap)), `10` declarative CLI tools ([`contracts/tool-registry.json`](./contracts/tool-registry.json)), and `15` vendored/tracked upstream attributions. Generate a full human Markdown doc library anytime on demand via `node scripts/cmap.js render-md --kernel --out docs-md`.
4. **De-Skillified Architecture & Zero Over-Micromanagement (`@skill_freeze` Active)**: Instead of piling up bloated prompt skills, new capabilities ship directly as compact **`kernel/*.cmap` protocols**, **19 `@hard`/`@catalyst` sub-role experience packs** (`builtin < ~/.agentlogic/exp/ < .cmap/exp/`), and **10 declarative CLI tool cards** (`contracts/tool-registry.json`). Strict `@hard` truthfulness/trap/verification guardrails pair with full `@catalyst` creative freedom (incl. Role `[2]`'s 5-Moment Tactile Opportunity Radar and All-Scenario UI packs), while the legacy 18 first-party `SKILL.md` directories remain **frozen V7.x compatibility shims** slated for V8 thin-slot cutover per [`ADR-0001`](./docs/adr/0001-de-skillification-kernel-exp-tools.md).

| V7.1.6 Artifact | Role | Measured Footprint |
| :--- | :--- | :--- |
| [`kernel/*.cmap`](./kernel/01_entry_and_gates.cmap) (8 shards) | Lossless machine-native rule kernels (`M01`–`M55`, `@rule_boundary`, `@surface_modes`, `@refinement_vs_redesign`, `@motion_interrupt_hard`, `@proto backend`/`refine`/`appsec`) | `57.1 KB` |
| [`dist/kernel/agentlogic.cmap`](./dist/kernel/agentlogic.cmap) · [`skills.cmap`](./dist/kernel/skills.cmap) · [`rules.cmap`](./dist/kernel/rules.cmap) | Compiled routing (`92.4%` smaller), skill (`1,768` pages) & rule (`34` pages) kernels | `40.1 KB` · `234.7 KB` · `4.9 KB` |
| [`.cmap/root.cmap`](./.cmap/root.cmap) + `shards/` + `causal.jsonl` + `errors.jsonl` | Project working-set index (`3,028` files, `16,195` blocks, `15` shards, `0` orphans) & ledgers | `1.4 KB` root |
| `dist/` Host Bundles | `antigravity`, `codex`, `generic` (`core-enhanced` < `150 KB` cap) | `~129.4 KB` each |
| [`node scripts/cmap.js render-md --kernel --out docs-md`](./scripts/cmap.js) | On-demand unidirectional 8-doc human Markdown generator (incl. `CAUSAL_TREE.md`, `EXPERIENCE_CATALOG.md`) | `0 KB` tracked |

---

## 🚀 30-Second Zero-Friction Install

You don't need to manually wire rules or copy skill folders. Give your coding agent (**Antigravity** or **OpenAI Codex**) this repository and ask:

> **Copy-Paste Prompt for Your Agent**:  
> `Read AGENTS.md and kernel/01_entry_and_gates.cmap in this repository, install AgentLogic for my local host non-destructively, and verify with scripts/doctor.ps1.`

> [!NOTE]
> **Safe, Lean & Non-Destructive by Design**: The installer backs up existing user rules before updating, injects a compact **~9.3 KB machine-native bounded hook** (`<!-- BEGIN AGENTLOGIC HOOK --> ... <!-- END AGENTLOGIC HOOK -->`) pointing to [`dist/kernel/agentlogic.cmap`](./dist/kernel/agentlogic.cmap), [`scripts/cmap.js`](./scripts/cmap.js), and compact kernel bundles (never bloating prompts, and strictly respecting Antigravity's 24 KB limit), and for Antigravity registers a lightweight `SessionStart` hook (`agentlogic-startup` in `~/.gemini/config/hooks.json` with an inline `user_markdown` banner) plus a non-destructive CLI `statusLine` indicator (`stack_with_default: true` in `~/.gemini/antigravity-cli/settings.json`). First-time installs and upgrades also surface [`scripts/history-hygiene.js`](./scripts/history-hygiene.js) (with `7d / 15d / 30d / 90d / custom` retention options and safe `mockups/` rescue for old design artifacts before cleanup).

<details>
<summary><strong>Manual CLI Install (Windows PowerShell &amp; macOS / Linux Bash + Node.js) + Verification Commands</strong></summary>

#### Windows (PowerShell 5.1+ / `pwsh`)
```powershell
# 1. Inspect host targets & current layout
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\doctor.ps1

# 2. Install for your host: antigravity | codex | generic
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1 -TargetHost antigravity
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1 -TargetHost codex

# 3. Verify links, 165 skills, 27 routes, 12 roles & compiled bundles
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\maintainer-check.ps1
```

#### macOS / Linux (`bash` with Node.js or `pwsh` — zero PowerShell setup needed)
```bash
# Install for your host: antigravity | codex | generic
./install.sh --host codex
./install.sh --host antigravity

# Or invoke the zero-dependency Node.js installer directly on any OS:
node ./scripts/install.js --host codex
```
*(Uses `pwsh` when present and automatically falls back to pure `node` ([`scripts/install.js`](./scripts/install.js)); generate offline human docs anytime with `node scripts/cmap.js render-md --kernel --out docs-md`.)*

</details>

---

## 📸 Live Runtime Visuals (V7.1.6)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/agentlogic-runtime-sim-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./assets/agentlogic-runtime-sim-light.svg">
  <img alt="AgentLogic V7.1.6 End-to-End 4-Gate Live Runtime Execution Loop" src="./assets/agentlogic-runtime-sim-dark.svg" width="100%">
</picture>

*Live animated simulation of a task traversing Turn-1 Context-Reset & 12-Role routing, Gate 2 Mockup-Before-Code (`HARD BLOCK` -> `APPROVED`), Gate 3 `cmap.js` + `19 Exp Packs` / `10 CLI Tools` dispatch, and Gate 4 `.cmap/causal.jsonl` closure (auto-adapts to GitHub Dark & Light themes).*

| Live CLI Skill & Role Dispatch (`cmap.js route`) | Cross-Host `doctor.ps1` Check & `>92%` `@cmap/1` Compression |
| :---: | :---: |
| ![AgentLogic Live Skill Router](./assets/agentlogic-live-skill-router.png) | ![Cross-Host Parity and @cmap/1 Compression Benchmark](./assets/agentlogic-cross-host-doctor.png) |

---

## ⚡ Why AgentLogic? (vs. Vanilla AI & Ad-hoc Skills)

| Dimension | Vanilla AI (Raw Prompting) | Ad-hoc Skill Users | AgentLogic (`V7.1.6`) |
| :--- | :--- | :--- | :--- |
| **Capability Dispatch** | Relies on ad-hoc prompting; resets every new session | Piles up overlapping prose skills; manual invocation | **De-Skillified Kernel + Experience Architecture**: Turn 1 **12-role squad router** + **27 deterministic auto-routes** $\rightarrow$ **19 `@hard`/`@catalyst` experience packs** & **10 CLI tool cards** (`@skill_freeze` active; 18 frozen V7.x shims) |
| **Blocking Gates** | AI often skips planning and dumps boilerplate code | Soft suggestions only; skills can be bypassed | **Hard Blocking Gates**: 1-question requirements brief $\rightarrow$ `ui-ux-pro-max` spec $\rightarrow$ text-to-image mockup approval before UI code |
| **Real-World Visuals & Motion** | Hallucinates anatomy/geometry for SVGs & animations | No visual/motion reference enforcement | **Real-World Reference Grounding**: Requires real downloaded photos/GIFs/videos (`read_file`) + Z-depth + `?t=` audit before coding SVGs, Canvas, or animations |
| **Modern Web & Extensions** | Frequently defaults to legacy CSS/JS workarounds | Fragmented or outdated frontend guidance | **GoogleChrome/modern-web-guidance** (209 Baseline guides + `legacy-scan`) & **Chrome Extensions MV3** built into auto-routes |
| **Cross-Host Parity** | Rules diverge across Codex and Antigravity | Separate configs per tool | **Single Source of Truth**: Compiles to Antigravity, Codex (`.codex-plugin`), and Generic + `.cmap/` paged memory & on-demand `render-md` |
| **Inherited Repos & Project Memory** | Blindly scans huge repos; forgets past roles, touched files & tools every session | Ad-hoc notes without branch states, intersection contracts, or handoff logs | **Machine-Native `@cmap/1`, Causal Ledger & Partition-First Onboarding**: Sharded `.cmap/` page tables (`0-tok` cold build, `@pin` invariants, rewrite-safe `@cap` anchors), append-only `.cmap/causal.jsonl` Project Causal Ledgers (3-state legacy onboarding), branch state mapping (`unexplored` / `mapped` / `deep-read`), and on-demand Markdown export |

---

## 🧠 Machine-Native Core: 19 Experience Packs, 10 CLI Tool Cards & Kernel Protocols

Following [`ADR-0001`](./docs/adr/0001-de-skillification-kernel-exp-tools.md) and `@skill_freeze`, AgentLogic **stops expanding prompt-skill directories**. All new engineering and design wisdom ships as paged **`@cmap/1` Experience Packs** (`builtin < ~/.agentlogic/exp/ < .cmap/exp/`), **Kernel Protocols**, and **Declarative CLI Tool Cards**:

| Domain | Built-In Experience Packs (`exp/builtin/`, **19 Total**) | What They Enforce (`@hard` Guardrails + `@catalyst` Freedom) |
| :--- | :--- | :--- |
| **Backend & Core Engineering (`[1]`)** | [`backend-db-migrations`](./exp/builtin/backend-db-migrations.cmap) · [`backend-concurrency-idempotency`](./exp/builtin/backend-concurrency-idempotency.cmap) · [`backend-auth-boundaries`](./exp/builtin/backend-auth-boundaries.cmap) · [`backend-reliability-testing`](./exp/builtin/backend-reliability-testing.cmap) · [`backend-devops-deploy`](./exp/builtin/backend-devops-deploy.cmap) · [`code-refinement-core`](./exp/builtin/code-refinement-core.cmap) | `@proto backend` & `@proto refine`: expand-and-contract migrations, idempotency keys/outbox, multi-tenant auth boundaries, container/secret safety, SRE test loops, and AST-verified refactors |
| **All-Scenario UI & Frontend (`[2]`)** | [`ui-visual-concept`](./exp/builtin/ui-visual-concept.cmap) · [`ui-motion-interaction`](./exp/builtin/ui-motion-interaction.cmap) · [`ui-stack-components`](./exp/builtin/ui-stack-components.cmap) · [`ui-craft-hardening`](./exp/builtin/ui-craft-hardening.cmap) · [`chrome-mv3-pitfalls`](./exp/builtin/chrome-mv3-pitfalls.cmap) | Complete 5/5 Role `[2]` coverage: 3 Surface Modes (`Persuade/Operate/Read`), Refinement-vs-Redesign, **5-Moment Tactile Opportunity Radar**, interruptible motion & numeric guardrails (`NumberFlow`/`pqina/flip`), 17-project `package.json`-first stack matrix, zero-CLS/i18n/Storybook/`axe-core` QA, and 20 Chrome MV3 API traps |
| **Security & GitHub CI (`[8]`)** | [`appsec-review-core`](./exp/builtin/appsec-review-core.cmap) · [`gh-pr-ci-sop`](./exp/builtin/gh-pr-ci-sop.cmap) | `@proto appsec`: diff-scoped STRIDE, Self-Refute tri-state verdicts (`confirmed`/`not_actionable`/`needs_review`), and `gh` CLI CI/PR review triage |
| **Office, Career & Diagrams (`[4]`, `[7]`, `[12]`)** | [`office-doc-qa`](./exp/builtin/office-doc-qa.cmap) · [`career-resume-craft`](./exp/builtin/career-resume-craft.cmap) · [`diagram-clarity-core`](./exp/builtin/diagram-clarity-core.cmap) | Live Excel formulas + tie-out & rendered PDF/PPT visual QA; zero-fabrication JP `履歴書`/`職務経歴書` & Global ATS resumes; orthogonal `.drawio` / `.excalidraw` & Mermaid quoting rules |
| **Media, Fiction & Games (`[5]`, `[6]`, `[10]`, `[11]`)** | [`media-storyboard-core`](./exp/builtin/media-storyboard-core.cmap) · [`novel-story-craft`](./exp/builtin/novel-story-craft.cmap) · [`game-gameplay-feel`](./exp/builtin/game-gameplay-feel.cmap) | Tier-1 root character anchors & visual shot tables; `.story-bible/` canon & epistemic isolation; `Three.js WebGPURenderer + TSL` / PCG instancing & deterministic browser playtest QA |

- **10 Declarative CLI Tool Cards ([`contracts/tool-registry.json`](./contracts/tool-registry.json), [`scripts/tool-runtime.js`](./scripts/tool-runtime.js))**: `rg` · `sg` (ast-grep) · `gh` · `gitleaks` · `jq` · `sqlfluff` · `playwright` · `semgrep` · `ffmpeg` · `pdftoppm` — argv-only official install recipes, ask-first approval, compact Tool Cards, and explicit fallbacks.
- **Role-Bound Assignment & Promotion**: `exp-manager.js assign` binds Top 1–3 Lead packs + pruned `@hard`/`@catalyst` subagent packs on Turn 1; recurring lessons from `.cmap/errors.jsonl` promote cleanly into `.cmap/exp/` or `~/.agentlogic/exp/` (and `exp/builtin/` only with explicit approval).

<details>
<summary><strong>📦 Frozen V7.x Compatibility Shims (18 Legacy First-Party Skills — Scheduled for V8 Thin-Slot Cutover)</strong></summary>

During the `V7.x` transition ([`ADR-0001`](./docs/adr/0001-de-skillification-kernel-exp-tools.md)), these **18 frozen first-party `SKILL.md` directories** remain deployed for backward compatibility with hosts expecting `skills/` entrypoints. **No new first-party skills are added** (`@skill_freeze`):

- **Core Primitives**: `role-persona-router` · `product-requirements-grilling` · `code-simplifier` · `skill-evaluator`
- **UI, Web & Games**: `ui-ux-pro-max` *(incl. [All-Scenario UI Playbook](./skills/design/ui-ux-pro-max/references/all-scenario-ui-playbook.md))* · `modern-web-guidance` *(local-first on-demand)* · `chrome-extensions` *(lean 20-trap MV3 card)* · `web-data-visualization` · `web-game-studio`
- **Security, CI & Reversing**: `appsec-review` · `gh-pr-ci-triage` · `decompile-reconstruction` · `diagram-flowchart-architect`
- **Office, Career & Creative**: `office-pro-suite` · `career-job-search` · `multimodal-media-director` · `novel-story-architect` · `screenplay-manga-director`

</details>

---

## 🏛️ 4-Layer Architecture & V7.1.6 Autonomous Execution Flow

Rules, blocking gates, and auto-triggered capabilities are organized into a **4-layer progressive abstraction model** so every host executes the same deterministic workflow:

```mermaid
flowchart TD
    subgraph L1 ["L1: Strategy, Entry & Role Gate (Turn 1 Blocking)"]
        Entry["AGENTS.md / kernel/01_entry_and_gates.cmap / Host Hook"] --> Gate1{"Gate 1: Startup & Context Gate"}
        Gate1 -->|"Ask forget/compress context"| RoleRouter["role-persona-router (12-Role Orthogonal Matrix + Dual-Axis Subagent Squads)"]
        RoleRouter --> Check["dist/kernel/agentlogic.cmap & .cmap/ Paged Memory"]
    end

    subgraph L2 ["L2: Session, SDD & Automatic Task Router (27 Routes)"]
        Check --> Router{"Gate 3: Skill-First Reflex -> Auto-Route"}
        Router -->|"UI / Frontend Task"| Grilling["product-requirements-grilling (1-Question-at-a-Time Brief)"]
        Router -->|"Small Fix / Modernization"| WebMod["web-platform-modernization (modern-web-guidance / legacy-scan)"]
        Router -->|"Chrome Extension"| ExtRoute["chrome-extension-development (chrome-extensions MV3)"]
        Router -->|"Data Viz / Browser Game"| VizGame["web-data-visualization & web-game-studio"]
        Router -->|"Feature / Refactor"| SDD["kernel/02_loop_sdd_sra.cmap (Spec -> Red-Team -> Plan -> Tasks)"]
        Router -->|"AppSec / PR CI / Skill Eval / Creative"| DomainDispatch["Zero-Manual-Selection Domain Dispatch"]
    end

    subgraph L3 ["L3: Design, Reference Grounding & Verification Gates"]
        Grilling --> UIProMax["Gate 2: ui-ux-pro-max (Pure Palette / Typography / Grid Spec)"]
        UIProMax --> MockupGate["Mandatory Text-to-Image UI Mockup + User Approval Gate"]
        MockupGate --> RefGate["Real-World Visual & Motion Reference Grounding + Side-by-Side Design QA"]
        RefGate --> UIImpl["modern-web-guidance + Frontend Implementation & Multi-State Visual Audit"]
        SDD --> CodeSimp["code-simplifier (Post-Implementation AST & Guard-Clause Polish)"]
        CodeSimp --> Verify["kernel/03_tools_safety_verify.cmap & SRA Audit"]
    end

    subgraph L4 ["L4: Machine-Native Experience Packs, CLI Tool Cards & Frozen V7.x Shims"]
        UIImpl --> ExpPacks["19 Built-In @hard/@catalyst Packs (exp/builtin/ -> user -> .cmap/exp/)"]
        DomainDispatch --> ExpPacks
        DomainDispatch --> ToolCards["10 Declarative CLI Tool Cards (contracts/tool-registry.json & tool-runtime.js)"]
        ExpPacks --> Ledgers["Append-Only .cmap/causal.jsonl & .cmap/errors.jsonl (error-ledger.js)"]
        ToolCards --> CompatShims["18 Frozen V7.x Compatibility Shims (skills/, V8 Thin-Slot Cutover) + 165 Portable Registry"]
    end

    classDef l1 fill:#dbeafe,stroke:#1d4ed8,color:#1e3a8a,stroke-width:2px
    classDef l2 fill:#fef3c7,stroke:#b45309,color:#78350f,stroke-width:2px
    classDef l3 fill:#fce7f3,stroke:#be185d,color:#831843,stroke-width:2px
    classDef l4 fill:#dcfce7,stroke:#15803d,color:#14532d,stroke-width:2px

    class Entry,Gate1,RoleRouter,Check l1
    class Router,Grilling,WebMod,ExtRoute,VizGame,SDD,DomainDispatch l2
    class UIProMax,MockupGate,RefGate,UIImpl,CodeSimp,Verify l3
    class ExpPacks,ToolCards,Ledgers,CompatShims l4
```

<details>
<summary><strong>🔍 Expand Full End-to-End Execution &amp; 27-Route Blocking Gate Flowchart</strong></summary>

```mermaid
flowchart TD
    Start(["User Request"]) --> ContextCheck["Gate 1a: Context-Reset Check (Continue or Forget/Compress?)"]
    ContextCheck --> RoleGate["Gate 1b: role-persona-router (Recommend #1 Lead Role + 12-Role Menu & Dual-Axis Subagent Squads)"]
    RoleGate --> SyncCheck["Knowledge Sync (git fetch + .cmap/root.cmap + AGENTS.md / .learnings/)"]
    SyncCheck --> Classify{"Skill-First Reflex & Deterministic Classification (27 Auto-Routes)"}

    %% Frontend Net-New UI Path
    Classify -->|"Net-New UI / Substantial Refactor"| ReqGrill["product-requirements-grilling (1 Question at a Time -> requirements-brief.md)"]
    ReqGrill --> DesignSpec["ui-ux-pro-max (Industry Palette, Typography, Grid Spec)"]
    DesignSpec --> MockupGen["Text-to-Image Mockup (image-generator / multimodal-media-director / nano-banana-pro)"]
    MockupGen --> MockupApprove{"User Approved or Explicit Opt-Out?"}
    MockupApprove -->|"Revise"| DesignSpec
    MockupApprove -->|"Approved"| RefCheck{"Real-World Object or Motion (SVG / Canvas / 3D / Anim)?"}
    RefCheck -->|"Real-World Subject"| FetchRef["Inspect Real Photos (Static) & GIFs / Video (Motion Keyframes)"]
    RefCheck -->|"Abstract / Fictional"| DirectCreate["Proceed to Creative Composition"]
    FetchRef --> WebGuide["modern-web-guidance (Baseline APIs, Fallbacks, CWV, A11y)"]
    DirectCreate --> WebGuide
    WebGuide --> VisualVerify["Side-by-Side Design QA (P0/P1/P2) & Multi-State ?t= Visual Audit"]

    %% Frontend Small Fix & Chrome Extension Paths
    Classify -->|"Small Frontend Fix / Legacy Modernization"| WebModRoute["web-platform-modernization (modern-web-guidance / legacy-scan)"]
    WebModRoute --> RefCheck
    Classify -->|"Chrome Extension (MV3)"| ExtDev["chrome-extension-development (chrome-extensions MV3, CSP Sandbox, Store Checklist)"]
    ExtDev --> VisualVerify

    %% Engineering & SDD Path
    Classify -->|"Feature / Refactor / Multi-File"| SDDGate["SDD Lifecycle (Spec -> Red-Team Gate -> Plan -> Tasks -> Implement)"]
    SDDGate --> Simplifier["code-simplifier (Lock Green -> Guard Clauses / ast-grep -> Re-Verify)"]
    Simplifier --> FinalVerify["Verification Matrix & Fresh Command Output"]

    %% Specialized Domain Auto-Dispatch
    Classify -->|"Binary / Bytecode / Obfuscated JS"| Decomp["decompile-reconstruction (IDA / Ghidra / jadx / ilspycmd / pycdc / webcrack)"]
    Classify -->|"Word / Excel / PPT / PDF"| Office["office-pro-suite (Tie-Out & Visual QA)"]
    Classify -->|"Job Search / Resume / Interview"| Career["career-job-search (JP/Global/CN Playbooks, 1-5 Fit & Truthfulness Guard)"]
    Classify -->|"Image / Video / Code Video / Music"| Media["multimodal-media-director (Imagen / Veo / Remotion & HyperFrames / Lyria)"]
    Classify -->|"Long-Form Novel"| Novel["novel-story-architect (.story-bible/)"]
    Classify -->|"Manga / Short-Video / Screenplay"| Screenplay["screenplay-manga-director (5-Doc Spine, Anchors, Blocking & REV-xxx)"]
    Classify -->|"Flowchart / Architecture Diagram"| Diagram["diagram-flowchart-architect"]
    Classify -->|"Security Audit / Threat Model"| AppSec["appsec-review (Diff-Scoped Verdicts & STRIDE)"]
    Classify -->|"Charts / Dashboards / Maps"| DataViz["web-data-visualization (D3 / Vega / Canvas2D & Dual-Viewport QA)"]
    Classify -->|"2D / 3D Browser Game"| WebGame["web-game-studio (Phaser / Three.js / R3F & Playtest)"]
    Classify -->|"PR CI Failure / Review Threads"| GHPR["gh-pr-ci-triage (gh CLI Logs & Comment Plan)"]
    Classify -->|"Skill Audit / Token Budget"| SkillEval["skill-evaluator (eval-skills.ps1 & Trigger Precision)"]

    Decomp --> FinalVerify
    Office --> FinalVerify
    Career --> FinalVerify
    Media --> FinalVerify
    Novel --> FinalVerify
    Screenplay --> FinalVerify
    Diagram --> FinalVerify
    AppSec --> FinalVerify
    DataViz --> FinalVerify
    WebGame --> FinalVerify
    GHPR --> FinalVerify
    SkillEval --> FinalVerify
    VisualVerify --> FinalVerify

    FinalVerify --> MapSync["Sync .cmap/ Overlay & Pins (+ on-demand render-md / .learnings/)"]
    MapSync --> Done(["Verified Delivery"])

    classDef gate fill:#fee2e2,stroke:#b91c1c,color:#7f1d1d,stroke-width:2px
    classDef ui fill:#fce7f3,stroke:#be185d,color:#831843,stroke-width:1.5px
    classDef eng fill:#dbeafe,stroke:#1d4ed8,color:#1e3a8a,stroke-width:1.5px
    classDef domain fill:#dcfce7,stroke:#15803d,color:#14532d,stroke-width:1.5px

    class ContextCheck,RoleGate,MockupApprove,RefCheck gate
    class ReqGrill,DesignSpec,MockupGen,FetchRef,DirectCreate,WebGuide,WebModRoute,ExtDev,VisualVerify ui
    class SDDGate,Simplifier,FinalVerify,MapSync eng
    class Decomp,Office,Career,Media,Novel,Screenplay,Diagram,AppSec,DataViz,WebGame,GHPR,SkillEval domain
```

</details>

### Detailed Module Mapping

| Abstraction Layer | Primary Core Responsibility | Included Files / Directories |
| :--- | :--- | :--- |
| **L1: Strategy & Entry** | Defines entrypoints, Turn 1 context-reset confirmation, autonomous `#1` 12-role recommendation & dual-axis Subagent squads (`role-persona-router`), and project-native knowledge sync. | - [AGENTS.md](./AGENTS.md) (Machine-Native Agent Entry Shell)<br>- [01_entry_and_gates.cmap](./kernel/01_entry_and_gates.cmap) (Master Gates, Startup, Checklist & Boundaries)<br>- [00_version_v7_1_6.cmap](./kernel/00_version_v7_1_6.cmap) (`V7.1.6` Version Kernel & 15 Upstream `@ref` Attributions)<br>- [06_memory_and_maps.cmap](./kernel/06_memory_and_maps.cmap) (`@cmap/1` Paged Memory & Knowledge Sync)<br>- [role-personas.json](./contracts/role-personas.json) (12-Role + Subagent Contract) |
| **L2: Session & Loop** | Manages the single-turn execution cycle, single-question requirements grilling, SDD lifecycle, and 27-route Skill-First Reflex zero-manual-selection dispatch. | - [02_loop_sdd_sra.cmap](./kernel/02_loop_sdd_sra.cmap) (Agentic Loop, SDD, Red-Team, SRA & Ponytail)<br>- [04_skills_and_roles.cmap](./kernel/04_skills_and_roles.cmap) (Skill Routing, Enforcement & 12-Role Dispatch)<br>- [agentlogic.cmap](./dist/kernel/agentlogic.cmap) (40.1 KB Compiled Routing & Skill Kernel) |
| **L3: Control & Auditing** | Establishes pure UI/UX design-first + mandatory text-to-image mockup gating, side-by-side Design QA, post-implementation code simplification, `skill-evaluator` / `scripts/eval-skills.ps1` auditing, and verification matrices. | - [03_tools_safety_verify.cmap](./kernel/03_tools_safety_verify.cmap) (Permissions, Verification, Question-Boundary & GrokBuild)<br>- [05_frontend_visual_3d.cmap](./kernel/05_frontend_visual_3d.cmap) (3 Surface Modes, Refinement-vs-Redesign, Interruptible Motion, Mockup Gate, Real-World Refs, Zero-CLS & Design QA)<br>- [07_publishing_and_release.cmap](./kernel/07_publishing_and_release.cmap) (Publishing & Release Redlines) |
| **L4: Base & Drivers** | Machine-native experience packs, declarative CLI tool cards, append-only ledgers, original UI templates, and frozen V7.x compatibility shims (`@skill_freeze`). | - [`exp/builtin/`](./exp/builtin/) (`19` Built-In `@hard`/`@catalyst` Sub-Role Experience Packs)<br>- [`contracts/tool-registry.json`](./contracts/tool-registry.json) & [`scripts/tool-runtime.js`](./scripts/tool-runtime.js) (`10` Declarative CLI Tool Cards)<br>- [`templates/frontend/`](./templates/frontend/) (Original, unbranded HTML/CSS baselines)<br>- [`skills/`](./skills/) (`18` frozen V7.x compatibility shims slated for V8 cutover per [`ADR-0001`](./docs/adr/0001-de-skillification-kernel-exp-tools.md) + `165` registered portable skills) |

---

## 🛠️ Self-Improvement & Learning Feed

This rule package supports **automated self-evolution** and developer logging:

```mermaid
flowchart LR
    A["Unexpected Error / User Correction / Best Practice"] -->|"1. Log & Match"| B[".cmap/errors.jsonl (error-ledger.js match | resolve | promote)"]
    B -->|"2. Recurring Lesson"| C["Promote Sanitized Rule into exp/ Packs (ERRORS.md compiled on demand via cmap.js render-md)"]
```
*(Legacy `.learnings/LEARNINGS.md` & `ERRORS.md` files remain readable for backward compatibility.)*

> [!TIP]
> **Pure Design + Project-Local Text-to-Image Mockup Gate (`ui-ux-pro-max`)**: Net-new UI and substantial UI refactors MUST first complete single-question requirements grilling, classify the **Surface Mode** (`Persuade / Experience`, `Operate`, or `Read`), derive a pure `ui-ux-pro-max` visual design specification (industry palette, font pairing, spatial grid), and generate a **text-to-image mockup** saved/moved strictly inside project-local `.specify/mockups/` (never left in host conversation/brain history, runtime-enforced by `skill-enforcement.ps1`) for user approval before any frontend code is written. `Operate` & interactive surfaces apply Default-ON Whole-UI Living UI (`living-ui`) with the mockup as a Resting-State Visual Anchor.

## 🎨 Original Frontend Template Library

[`templates/frontend/`](./templates/frontend/) contains a small, dependency-free set of original, unbranded HTML/CSS starting points: an editorial landing page, an analytics dashboard, and a settings surface. They complement `ui-ux-pro-max` and Taste governance rather than replacing them: `ui-ux-pro-max` governs pure visual design specification and mandatory text-to-image mockup synthesis, while the templates provide reusable structural baselines. They contain no third-party images, fonts, logos, remote assets, or copied Open Design code.

---

## 📚 Upstream Attributions (Vendored & Provenance-Tracked)

AgentLogic lists **only** open-source repositories with vendored files, guides, scripts, or direct upstream provenance (**15** CI-verified attributions in [`kernel/00_version_v7_1_6.cmap`](./kernel/00_version_v7_1_6.cmap)). Clean-room patterns distilled into `kernel/*.cmap` and `exp/builtin/` do **not** add external skill bloat or inflate this list (`@ref_boundary`).

<details>
<summary><strong>View 15 Vendored &amp; Tracked Upstream Attributions</strong></summary>

| Repository | Source | What Is Vendored / Tracked |
| :--- | :--- | :--- |
| **Spec Kit** | [github/spec-kit](https://github.com/github/spec-kit) | Vendored `spec-kit/` (`MIT`) — SDD phases & task workflow |
| **Agent Browser** | [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser) | Vendored `skills/agent-browser/` (`Apache-2.0`) — ref-based headless browser CLI |
| **Taste Skill** | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Vendored `skills/taste-skill/` (`MIT`) — editorial motion & typography scripts |
| **Reverse Skill** | [zhaoxuya520/reverse-skill](https://github.com/zhaoxuya520/reverse-skill) | Vendored `skills/reverse-skill/` — authorized security/reversing router |
| **Self-Improvement Agent** | [peterskoett/self-improving-agent](https://github.com/peterskoett/self-improving-agent) | Vendored `skills/self-improvement/` (`MIT`) — structured learning capture |
| **Ponytail** | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | Vendored `skills/ponytail/` — 7-rung minimal-code discipline |
| **Matt Pocock Skills** | [mattpocock/skills](https://github.com/mattpocock/skills) | Vendored grilling/PRD shims (`MIT`) — `product-requirements-grilling` provenance |
| **Nano Banana Pro** | [google-gemini/imagen](https://ai.google.dev/) | Vendored `skills/nano-banana-pro/` — Gemini image mockup wrapper |
| **Modern Web Guidance** | [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) | Adapted 209 `guides/` + MV3 extension provenance (`Apache-2.0`) |
| **UI/UX Pro Max Skill** | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Provenance for `ui-ux-pro-max` (`MIT`) |
| **OpenAI Plugins** | [openai/plugins](https://github.com/openai/plugins) | Provenance for `web-data-visualization`, `skill-evaluator`, `web-game-studio` & Codex plugin layout (`MIT`) |
| **OpenAI Skills** | [openai/skills](https://github.com/openai/skills) | Provenance for `appsec-review` & `gh-pr-ci-triage` (`Apache-2.0`) |
| **Agents365 Draw.io Skill** | [Agents365-ai/drawio-skill](https://github.com/Agents365-ai/drawio-skill) | Provenance for `diagram-flowchart-architect` (`MIT`) |
| **Google Labs `DESIGN.md`** | [google-labs-code/design.md](https://github.com/google-labs-code/design.md) | Token schema in `skills/design/ui-ux-pro-max/references/design-md-and-anti-slop.md` (`Apache-2.0`) |
| **Chrome DevTools MCP (`a11y-debugging`)** | [ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) | 8-step a11y workflow in `skills/frontend/modern-web-guidance/references/a11y-debugging-workflow.md` (`Apache-2.0`) |

</details>

---

## ⚖️ Maintenance Constraints & Governance

> [!IMPORTANT]
> **Repository Gating Warning**: This repository is core logic infrastructure, not a generic business workspace. Before modifying rules or running host installations, AI agents **MUST** anchor to [`AGENTS.md`](./AGENTS.md) and [`kernel/01_entry_and_gates.cmap`](./kernel/01_entry_and_gates.cmap) and complete the mandatory startup logic-entry check.

1. **Keep it Pure**: No business logic or project-specific implementations should be written into `AgentLogic` rule kernels.
2. **Specify Before Writing**: For non-trivial features or refactors, compile technical blueprints under `.specify/` (`spec.md` / `plan.md`) before touching code.
3. **Compile via Kernel & Bundle**: Never edit `dist/` or `dist/kernel/` by hand. Edit `kernel/*.cmap`, then run `node scripts/cmap.js compile-agentlogic` and `build-profile.ps1`; generate human Markdown docs on demand via `node scripts/cmap.js render-md --kernel`.

<details>
<summary><strong>Mandatory Version Update &amp; Pitfall Checklist</strong></summary>

Whenever promoting a version or updating core rules/skills, verify all items below (see [`kernel/07_publishing_and_release.cmap`](./kernel/07_publishing_and_release.cmap)):
1. **Lockstep Sync**: Synchronize `manifest.json`, `kernel/00_version_<VER>.cmap`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `.agentlogic/skill-usage.json`, `.cmap/`, `dist/kernel/*.cmap`, and `dist/`.
2. **CP1252, UTF-8 & POSIX `pwsh` Redlines**: Keep all operational `.ps1` scripts 100% pure ASCII without BOM (use `\uXXXX` escapes instead of literal `—` or CJK text), POSIX `pwsh`-compatible (`[IO.Path]::Combine(...)`, Core `pwsh` dispatch, `$HOME` fallback), passing both Windows and Ubuntu CI; always pass `-Encoding UTF8` to `Get-Content`; always write JSON/JS/MD using `[System.Text.UTF8Encoding]::new($false)` (no BOM, no `\u9225` CP936 mojibake).
3. **PowerShell & Antigravity Pitfalls**: Never use `$host` or `$PSHOME` as local variables; never use double-quoted `@"..."@` for Markdown containing backticks (`` `f `` becomes `\x0C`); always inline Gates 1–4 in `~/.gemini/GEMINI.md` (24 KB cap) and register `~/.gemini/skills`.
4. **Skill YAML & Defender Defanging**: Every `SKILL.md` must have YAML front-matter `name:`; security reference docs must defang raw `<script>` / `onerror=` strings to prevent Windows Defender false-positive quarantine.
5. **3-Host Rebuild, Local Sync & Tag Alignment**: Run `scripts/maintainer-check.ps1` (which automatically executes `check-logic-entry.js`, `cmap.js compile-agentlogic`, `cmap.js build`, `eval-skills.ps1`, `audit-skill-duplicates.ps1 -FailOnCandidates`, `build-codex-plugin.ps1`, `validate-package.ps1` including `validate-role-personas.ps1` `default_skills` cross-validation, and all 10 regression suites: `test-skill-registry`, `test-skill-workflow-graph`, `test-skill-enforcement`, `test-cmap.js`, `test-causal-ledger.js`, `test-skill-radar.js`, `test-history-hygiene.js`, `test-exp-manager.js`, `test-error-ledger.js`, `test-tool-runtime.js`), run `install.ps1` across `antigravity` / `codex`, and align the Git release tag with the final `main` commit.

</details>

### V7.1.6 Machine-Native Kernel & Cross-Host Governance

The default `core-enhanced` profile assembles compact `@cmap/1` rule kernels ([`kernel/00_version_v7_1_6.cmap`](./kernel/00_version_v7_1_6.cmap) through [`kernel/06_memory_and_maps.cmap`](./kernel/06_memory_and_maps.cmap)) alongside [`dist/kernel/agentlogic.cmap`](./dist/kernel/agentlogic.cmap) (`kernel/07_publishing_and_release.cmap` available in `github-publishing` / `governance-reference`):

- **Gate 1 (Turn 1 Context, 12-Role Squad & Experience Assignment Gate)**: Every new project or non-continuation task triggers context-reset confirmation and [`role-persona-router`](./skills/productivity/role-persona-router/SKILL.md) (`contracts/role-personas.json`) to recommend the `#1` best-fit Lead Role (+ optional Subagent Squad for complex tasks) & present the 12-role selection menu, followed by post-role `exp-manager.js assign` and the Pre-Dev Experience Gap Gate (`compare-table` / `record-decision` when `gap.needed=true` on non-exempt tasks).
- **Gate 2 (All-Scenario UI, Project-Local Mockup Gate, Interruptible Motion & Living UI)**: Every net-new or substantially refactored UI runs [`product-requirements-grilling`](./skills/productivity/product-requirements-grilling/SKILL.md) $\rightarrow$ [`ui-ux-pro-max`](./skills/design/ui-ux-pro-max/SKILL.md) (**3 Surface Modes**: `Persuade / Experience`, `Operate`, `Read`; **`Refinement vs Redesign`** discipline) $\rightarrow$ [`multimodal-media-director`](./skills/creative/multimodal-media-director/SKILL.md) (`image-generator` / `nano-banana-pro`) saved/moved strictly into project-local `.specify/mockups/` (never left in host conversation/brain history; enforced at runtime by `scripts/skill-enforcement.ps1`), pausing for user approval before writing frontend code. `Operate` & interactive surfaces enable Default-ON Whole-UI Living UI (`living-ui`), treating the mockup as a Resting-State Visual Anchor, and close with interruptible motion checks (`30%/70%` mid-flight + `5×` rapid toggle), zero-CLS / worst-case i18n hardening, and `@axe-core/playwright` + Storybook state-matrix QA.
- **Gate 3 (4-State Readiness Preflight, `@skill_freeze` & Kernel / Experience / Tool Dispatch)**: Before execution, run the mandatory 4-state Tool & Skill Readiness Preflight (`broken` | `missing` | `outdated` | `superseded` via `scripts/skill-radar.js`, supporting GitHub + `skills.sh` precision gap discovery, Tree-SHA freshness, and `@consent_bundle` replace-and-uninstall for obsolete skills). `@skill_freeze` freezes prompt skill proliferation in favor of reusable local code kits (`living-ui`), **19 built-in `@hard`/`@catalyst` sub-role experience packs (`exp/builtin/`)**, and **10 declarative CLI tools (`scripts/tool-runtime.js`, `contracts/tool-registry.json`)** dispatched via `cmap.js route` & `exp-manager.js assign`. Existing domain routes remain auto-triggered seamlessly across the 18 frozen V7.x compatibility shims until V8 thin-slot cutover ([`ADR-0001`](./docs/adr/0001-de-skillification-kernel-exp-tools.md)).
- **Gate 4 (Machine-Native `@cmap/1` Memory, Causal & Error Ledgers, On-Demand Markdown)**: Defaults AI project memory to sharded `.cmap/` page tables (`cmap.js build` 0-token cold scan, `locate`, `page`, `impact`, `pin`, `cap`), records append-only project causality in `.cmap/causal.jsonl` via [`scripts/causal-ledger.js`](./scripts/causal-ledger.js) (with 3-state onboarding for `non_agentlogic` / `legacy_agentlogic` repos) and structured failure/lesson history in `.cmap/errors.jsonl` via [`scripts/error-ledger.js`](./scripts/error-ledger.js) (`match | record | resolve | promote`), preserves partition-first onboarding (`unexplored | mapped | deep-read`) and legacy `PROJECT_MAP.md`/`CODE_MAP.md`/`.learnings/ERRORS.md` compatibility, and compiles human Markdown documentation (including `CAUSAL_TREE.md`, `ERRORS.md`, and `EXPERIENCE_CATALOG.md`) unidirectionally on demand via `node scripts/cmap.js render-md` (`--kernel` for AgentLogic). See [`06_memory_and_maps.cmap`](./kernel/06_memory_and_maps.cmap) and [`CHANGELOG.md`](./CHANGELOG.md).

---

## 🛡️ Security, Clean-Room & Third-Party Attribution Disclaimer

1. **Authorized Security & Clean-Room Research Only**: The reverse-engineering, binary triage (`decompile-reconstruction`), and security auditing routing rules (`skills/reverse-skill/`) included in this repository are strictly intended for **authorized security assessments, malware defense analysis, CTF competitions, educational research, and lawful clean-room interoperability reconstruction**. Users must obtain explicit legal authorization before analyzing any target binary, application, or system.
2. **Third-Party Open-Source Acknowledgments**: AgentLogic is a curated meta-governance framework that keeps upstream attributions strictly for vendored files, guides, scripts, and provenance-tracked components (listed in [Upstream Attributions](#-upstream-attributions-vendored--provenance-tracked) above). All vendored or adapted packages retain their original open-source licenses (`MIT` / `Apache-2.0`) and copyright notices within their respective subdirectories.
3. **No Proprietary Runtime Bundling**: This repository contains only plain-text `@cmap/1` rule kernels, Markdown skill definitions, JSON routing contracts, and PowerShell/Node validation scripts. It does not bundle any proprietary commercial CLI binaries or closed-source source code.
