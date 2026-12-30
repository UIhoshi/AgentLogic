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

**Get design sign-off before your AI writes a single line of UI code — AgentLogic hard-blocks blind code-dumping with a mockup-before-code approval gate, Turn-1 role routing, and cross-host governance for Antigravity & OpenAI Codex.**

[![Version](https://img.shields.io/badge/Version-V7.1.6-emerald?style=flat-square)](./kernel/00_version_v7_1_6.cmap)
[![UI Gate](https://img.shields.io/badge/UI_Gate-Mockup_Before_Code-indigo?style=flat-square)](#why-mockup-before-code-changes-everything)
[![Hosts](https://img.shields.io/badge/Hosts-Antigravity_%7C_Codex-slate?style=flat-square)](#-30-second-install)
[![License: MITNC-1.1](https://img.shields.io/badge/License-MITNC--1.1-red.svg?style=flat-square)](./LICENSE)
[![CI](https://github.com/UIhoshi/AgentLogic/actions/workflows/validate-package.yml/badge.svg)](https://github.com/UIhoshi/AgentLogic/actions/workflows/validate-package.yml)

[Why Mockup-Before-Code](#why-mockup-before-code-changes-everything) · [Watch It Run](#-how-it-works-in-18-seconds) · [30s Install](#-30-second-install) · [Under the Hood](#-under-the-hood) · [Changelog](./CHANGELOG.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/agentlogic-hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./assets/agentlogic-hero-light.svg">
  <img alt="AgentLogic V7.1.6 Cross-Host Autonomous Operating Mind — Live 4-Gate Runtime Console" src="./assets/agentlogic-hero-dark.svg" width="100%">
</picture>

---

## Why Mockup-Before-Code Changes Everything

*Built for solo builders, teams, and small agencies who want client or team sign-off on the design before anything gets built — saving painful redo conversations later.*

| Moment | Without AgentLogic | With AgentLogic (`V7.1.6`) |
| :--- | :--- | :--- |
| **New UI / Redesign** | AI dumps 500 lines of guessed UI; client dislikes it → costly redos | **Hard-blocks UI code** until 1-question brief → design spec → **visual mockup sign-off** saved in `.specify/mockups/` |
| **Every New Session** | AI forgets context, picks generic defaults, and edits blind | **Gate 1 intercepts Turn 1**: confirms context boundary and assigns the right Lead Role + Squad |
| **Cross-Host Teams** | Rules drift across Codex & Antigravity and bloat prompts | **One single source of truth** compiled into a `~9.3 KB` hook + `40.1 KB` kernel (`-92.4%` bloat) |

---

## ⚡ How It Works in 18 Seconds

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/agentlogic-collab-flow-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./assets/agentlogic-collab-flow-light.svg">
  <img alt="AgentLogic V7.1.6 Live Co-Design Session — Pick Role, 1-Question Grilling & Mockup Sign-Off" src="./assets/agentlogic-collab-flow-dark.svg" width="100%">
</picture>

*Watch a real session unfold: **01 Pick Role** locks `[2] UI/UX Creative Director` + `[9] Data Viz` → **02 Grill & Align** asks 1 focused question and captures your choice → **03 Mockup Sign-Off** keeps UI code **HARD BLOCKED** until you approve `.specify/mockups/booking-v1.png`, then unlocks code & Browser QA.*

---

## 🚀 30-Second Install

Point your coding agent (**Antigravity** or **OpenAI Codex**) at this repo and paste one line:

> **Copy-Paste Prompt for Your Agent**:  
> `Read AGENTS.md and kernel/01_entry_and_gates.cmap in this repository, install AgentLogic for my local host non-destructively, and verify with scripts/doctor.ps1.`

<details>
<summary><strong>Manual CLI Install (Windows PowerShell &amp; macOS / Linux Bash + Node.js)</strong></summary>

#### Windows (PowerShell 5.1+ / `pwsh`)
```powershell
# 1. Inspect host targets & current layout
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\doctor.ps1

# 2. Install for your host: antigravity | codex | generic
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1 -TargetHost antigravity
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1 -TargetHost codex

# 3. Verify links, rules, roles & compiled bundles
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

<details>
<summary><strong>How the Installer Stays Safe &amp; Non-Destructive (~9.3 KB Hook, Backups &amp; History Hygiene)</strong></summary>

The installer backs up existing user rules before updating, injects a compact **~9.3 KB machine-native bounded hook** (`<!-- BEGIN AGENTLOGIC HOOK --> ... <!-- END AGENTLOGIC HOOK -->`) pointing to [`dist/kernel/agentlogic.cmap`](./dist/kernel/agentlogic.cmap), [`scripts/cmap.js`](./scripts/cmap.js), and compact kernel bundles (strictly respecting Antigravity's 24 KB limit). For Antigravity it registers a lightweight `SessionStart` hook (`agentlogic-startup` in `~/.gemini/config/hooks.json` with an inline `user_markdown` banner) plus a non-destructive CLI `statusLine` indicator (`stack_with_default: true` in `~/.gemini/antigravity-cli/settings.json`). First-time installs and upgrades also surface [`scripts/history-hygiene.js`](./scripts/history-hygiene.js) (with `7d / 15d / 30d / 90d / custom` retention options and safe `mockups/` rescue before cleanup).

</details>

---

## 🔍 Under the Hood

Ready for the engineering internals? Every technical specification, runtime benchmark, flowchart, and attribution lives below in 1-click drawers.

Entry points: [`AGENTS.md`](./AGENTS.md) · [`kernel/01_entry_and_gates.cmap`](./kernel/01_entry_and_gates.cmap) · [`kernel/00_version_v7_1_6.cmap`](./kernel/00_version_v7_1_6.cmap) · [`dist/kernel/agentlogic.cmap`](./dist/kernel/agentlogic.cmap) · [`ADR-0001`](./docs/adr/0001-de-skillification-kernel-exp-tools.md) · [`SECURITY.md`](./SECURITY.md)

<details>
<summary><strong>📊 Measured V7.1.6 Footprints &amp; Technical Runtime Visuals</strong></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/agentlogic-runtime-sim-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./assets/agentlogic-runtime-sim-light.svg">
  <img alt="AgentLogic V7.1.6 End-to-End 4-Gate Technical Runtime Simulator" src="./assets/agentlogic-runtime-sim-dark.svg" width="100%">
</picture>

*Full technical 4-Gate telemetry simulator (`16s` loop): Context-Reset, 12-Role matrix, `cmap.js route` CLI dispatch, Gate 2 approval flip, and `.cmap/causal.jsonl` closure.*

| V7.1.6 Artifact | Role | Measured Footprint |
| :--- | :--- | :--- |
| [`kernel/*.cmap`](./kernel/01_entry_and_gates.cmap) (8 shards) | Lossless machine-native rule kernels (`M01`–`M55`, `@rule_boundary`, `@surface_modes`, `@refinement_vs_redesign`, `@motion_interrupt_hard`, `@proto backend`/`refine`/`appsec`) | `57.1 KB` |
| [`dist/kernel/agentlogic.cmap`](./dist/kernel/agentlogic.cmap) · [`skills.cmap`](./dist/kernel/skills.cmap) · [`rules.cmap`](./dist/kernel/rules.cmap) | Compiled routing (`92.4%` smaller), skill (`1,768` pages) & rule (`34` pages) kernels | `40.1 KB` · `234.7 KB` · `4.9 KB` |
| [`.cmap/root.cmap`](./.cmap/root.cmap) + `shards/` + `causal.jsonl` + `errors.jsonl` | Project working-set index (`3,028` files, `16,195` blocks, `15` shards, `0` orphans) & ledgers | `1.4 KB` root |
| `dist/` Host Bundles | `antigravity`, `codex`, `generic` (`core-enhanced` < `150 KB` cap) | `~129.4 KB` each |
| [`node scripts/cmap.js render-md --kernel --out docs-md`](./scripts/cmap.js) | On-demand unidirectional 8-doc human Markdown generator (incl. `CAUSAL_TREE.md`, `EXPERIENCE_CATALOG.md`) | `0 KB` tracked |

| Live CLI Skill & Role Dispatch (`cmap.js route`) | Cross-Host `doctor.ps1` Check & `>92%` `@cmap/1` Compression |
| :---: | :---: |
| ![AgentLogic Live Skill Router](./assets/agentlogic-live-skill-router.png) | ![Cross-Host Parity and @cmap/1 Compression Benchmark](./assets/agentlogic-cross-host-doctor.png) |

</details>

<details>
<summary><strong>🧠 Machine-Native Core: 26 Experience Packs, 10 CLI Tool Cards &amp; Frozen V7.x Shims</strong></summary>

Following [`ADR-0001`](./docs/adr/0001-de-skillification-kernel-exp-tools.md) and `@skill_freeze`, AgentLogic **stops expanding prompt-skill directories**. New engineering and design wisdom ships as paged **`@cmap/1` Experience Packs** (`builtin < ~/.agentlogic/exp/ < .cmap/exp/`), **Kernel Protocols**, and **Declarative CLI Tool Cards**:

| Domain | Built-In Experience Packs (`exp/builtin/`, **26 Total**) | What They Enforce (`@hard` Guardrails + `@catalyst` Freedom) |
| :--- | :--- | :--- |
| **Backend & Core Engineering (`[1]`)** | [`backend-db-migrations`](./exp/builtin/backend-db-migrations.cmap) · [`backend-concurrency-idempotency`](./exp/builtin/backend-concurrency-idempotency.cmap) · [`backend-auth-boundaries`](./exp/builtin/backend-auth-boundaries.cmap) · [`backend-reliability-testing`](./exp/builtin/backend-reliability-testing.cmap) · [`backend-devops-deploy`](./exp/builtin/backend-devops-deploy.cmap) · [`code-refinement-core`](./exp/builtin/code-refinement-core.cmap) | `@proto backend` & `@proto refine`: expand-and-contract migrations, idempotency keys/outbox, multi-tenant auth boundaries, container/secret safety, SRE test loops, and AST-verified refactors |
| **All-Scenario UI & Frontend (`[2]`)** | [`ui-visual-concept`](./exp/builtin/ui-visual-concept.cmap) · [`ui-motion-interaction`](./exp/builtin/ui-motion-interaction.cmap) · [`ui-stack-components`](./exp/builtin/ui-stack-components.cmap) · [`ui-craft-hardening`](./exp/builtin/ui-craft-hardening.cmap) · [`chrome-mv3-pitfalls`](./exp/builtin/chrome-mv3-pitfalls.cmap) | Complete 5/5 Role `[2]` coverage: 3 Surface Modes (`Persuade/Operate/Read`), Refinement-vs-Redesign, **5-Moment Tactile Opportunity Radar**, interruptible motion & numeric guardrails (`NumberFlow`/`pqina/flip`), 17-project `package.json`-first stack matrix, zero-CLS/i18n/Storybook/`axe-core` QA, and 20 Chrome MV3 API traps |
| **Security & GitHub CI (`[8]`)** | [`appsec-review-core`](./exp/builtin/appsec-review-core.cmap) · [`gh-pr-ci-sop`](./exp/builtin/gh-pr-ci-sop.cmap) | `@proto appsec`: diff-scoped STRIDE, Self-Refute tri-state verdicts (`confirmed`/`not_actionable`/`needs_review`), and `gh` CLI CI/PR review triage |
| **Office, Career & Diagrams (`[4]`, `[7]`, `[12]`)** | [`office-doc-qa`](./exp/builtin/office-doc-qa.cmap) · [`career-resume-craft`](./exp/builtin/career-resume-craft.cmap) · [`diagram-clarity-core`](./exp/builtin/diagram-clarity-core.cmap) | Live Excel formulas + tie-out & rendered PDF/PPT visual QA; zero-fabrication JP `履歴書`/`職務経歴書` & Global ATS resumes; orthogonal `.drawio` / `.excalidraw` & Mermaid quoting rules |
| **Media, Fiction & Games (`[5]`, `[6]`, `[10]`, `[11]`)** | [`media-storyboard-core`](./exp/builtin/media-storyboard-core.cmap) · [`anime-drama-pipeline`](./exp/builtin/anime-drama-pipeline.cmap) · [`motion-3d-studio-routing`](./exp/builtin/motion-3d-studio-routing.cmap) · [`avatar-3d-vrm-charakuru`](./exp/builtin/avatar-3d-vrm-charakuru.cmap) · [`illustration-color-design`](./exp/builtin/illustration-color-design.cmap) · [`character-ref-workbench-mcp`](./exp/builtin/character-ref-workbench-mcp.cmap) · [`illustration-expression-prompts`](./exp/builtin/illustration-expression-prompts.cmap) · [`illustration-environment-effects`](./exp/builtin/illustration-environment-effects.cmap) · [`novel-story-craft`](./exp/builtin/novel-story-craft.cmap) · [`game-gameplay-feel`](./exp/builtin/game-gameplay-feel.cmap) | Tier-1 root character anchors & visual shot tables; tri-modal `CHAR-xx` asset library (visual+rig+voice), 30s pilot gate, 6 anime scenario recipes, hardware/rights preflight & 4-dim AV QA; One-Engine-Per-Shot pre-code routing, single `timing.json` clock, headless Blender/FFmpeg (`-nostdin`/`bt709`) trap guards & blind A/B QA; on-demand Charakuru 2D→VRM 1.0 7-step pipeline, `60:30:10` & 5-slot illustration color workbook, zero-install `ai-pose-gallery-zh` Remote MCP (7,162 assets + Depth maps), 30-expression 3-tier facial acting prompt lexicon, and 36-effect environment/lighting/VFX guide (`<=2`-effect cap + fixed-seed baseline); `.story-bible/` canon & epistemic isolation; `Three.js WebGPURenderer + TSL` / PCG instancing & deterministic browser playtest QA |

- **10 Declarative CLI Tool Cards ([`contracts/tool-registry.json`](./contracts/tool-registry.json), [`scripts/tool-runtime.js`](./scripts/tool-runtime.js))**: `rg` · `sg` (ast-grep) · `gh` · `gitleaks` · `jq` · `sqlfluff` · `playwright` · `semgrep` · `ffmpeg` · `pdftoppm` — argv-only official install recipes, ask-first approval, compact Tool Cards, and explicit fallbacks.
- **Role-Bound Assignment & Promotion**: `exp-manager.js assign` binds Top 1–3 Lead packs + pruned `@hard`/`@catalyst` subagent packs on Turn 1; recurring lessons from `.cmap/errors.jsonl` promote cleanly into `.cmap/exp/` or `~/.agentlogic/exp/` (and `exp/builtin/` only with explicit approval).
- **18 Frozen V7.x Compatibility Shims** *(slated for V8 thin-slot cutover per [`ADR-0001`](./docs/adr/0001-de-skillification-kernel-exp-tools.md))*:
  - Core: `role-persona-router` · `product-requirements-grilling` · `code-simplifier` · `skill-evaluator`
  - UI, Web & Games: `ui-ux-pro-max` *(incl. [All-Scenario UI Playbook](./skills/design/ui-ux-pro-max/references/all-scenario-ui-playbook.md))* · `modern-web-guidance` · `chrome-extensions` · `web-data-visualization` · `web-game-studio`
  - Security, CI & Reversing: `appsec-review` · `gh-pr-ci-triage` · `decompile-reconstruction` · `diagram-flowchart-architect`
  - Office, Career & Creative: `office-pro-suite` · `career-job-search` · `multimodal-media-director` · `novel-story-architect` · `screenplay-manga-director`

</details>

<details>
<summary><strong>🏛️ 4-Layer Architecture, End-to-End Flowcharts &amp; Module Mapping</strong></summary>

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
        Router -->|"Major Feature / Arch Refactor (>3 files or arch)"| SDD["kernel/02_loop_sdd_sra.cmap (Spec -> Red-Team -> Plan -> Tasks)"]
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
        UIImpl --> ExpPacks["26 Built-In @hard/@catalyst Packs (exp/builtin/ -> user -> .cmap/exp/)"]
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

#### Full End-to-End 27-Route Blocking Gate Flowchart

```mermaid
flowchart TD
    Start(["User Request"]) --> ContextCheck["Gate 1a: Context-Reset Check (Continue or Forget/Compress?)"]
    ContextCheck --> RoleGate["Gate 1b: role-persona-router (Recommend #1 Lead Role + 12-Role Menu & Dual-Axis Subagent Squads)"]
    RoleGate --> SyncCheck["Knowledge Sync (git fetch + .cmap/root.cmap + AGENTS.md / .learnings/)"]
    SyncCheck --> Classify{"Skill-First Reflex & Deterministic Classification (27 Auto-Routes)"}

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

    Classify -->|"Small Frontend Fix / Legacy Modernization"| WebModRoute["web-platform-modernization (modern-web-guidance / legacy-scan)"]
    WebModRoute --> RefCheck
    Classify -->|"Chrome Extension (MV3)"| ExtDev["chrome-extension-development (chrome-extensions MV3, CSP Sandbox, Store Checklist)"]
    ExtDev --> VisualVerify

    Classify -->|"Small Fix / Small Feature / Small Refactor (<=3 files)"| ShortLoop["5-Step Short Loop (Classify -> 1 Question -> Plan -> Minimal Edit -> Verify)"]
    ShortLoop --> FinalVerify
    Classify -->|"Major Feature / Arch Refactor (>3 files or arch)"| SDDGate["SDD Lifecycle (Spec -> Red-Team Gate -> Plan -> Tasks -> Implement)"]
    SDDGate --> Simplifier["code-simplifier (Lock Green -> Guard Clauses / ast-grep -> Re-Verify)"]
    Simplifier --> FinalVerify["Verification Matrix & Fresh Command Output"]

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

#### Detailed Module Mapping

| Abstraction Layer | Primary Core Responsibility | Included Files / Directories |
| :--- | :--- | :--- |
| **L1: Strategy & Entry** | Defines entrypoints, Turn 1 context-reset confirmation, autonomous `#1` 12-role recommendation & dual-axis Subagent squads ([`role-persona-router`](./skills/productivity/role-persona-router/SKILL.md)), and project-native knowledge sync. | - [AGENTS.md](./AGENTS.md) (Machine-Native Agent Entry Shell)<br>- [01_entry_and_gates.cmap](./kernel/01_entry_and_gates.cmap) (Master Gates, Startup, Checklist & Boundaries)<br>- [00_version_v7_1_6.cmap](./kernel/00_version_v7_1_6.cmap) (`V7.1.6` Version Kernel & 15 Upstream `@ref` Attributions)<br>- [06_memory_and_maps.cmap](./kernel/06_memory_and_maps.cmap) (`@cmap/1` Paged Memory & Knowledge Sync)<br>- [role-personas.json](./contracts/role-personas.json) (12-Role + Subagent Contract) |
| **L2: Session & Loop** | Manages the single-turn execution cycle, single-question requirements grilling, SDD lifecycle, and 27-route Skill-First Reflex zero-manual-selection dispatch. | - [02_loop_sdd_sra.cmap](./kernel/02_loop_sdd_sra.cmap) (Agentic Loop, SDD, Red-Team, SRA & Ponytail)<br>- [04_skills_and_roles.cmap](./kernel/04_skills_and_roles.cmap) (Skill Routing, Enforcement & 12-Role Dispatch)<br>- [agentlogic.cmap](./dist/kernel/agentlogic.cmap) (40.1 KB Compiled Routing & Skill Kernel) |
| **L3: Control & Auditing** | Establishes pure UI/UX design-first + mandatory text-to-image mockup gating, side-by-side Design QA, post-implementation code simplification, `skill-evaluator` / `scripts/eval-skills.ps1` auditing, and verification matrices. | - [03_tools_safety_verify.cmap](./kernel/03_tools_safety_verify.cmap) (Permissions, Verification, Question-Boundary & GrokBuild)<br>- [05_frontend_visual_3d.cmap](./kernel/05_frontend_visual_3d.cmap) (3 Surface Modes, Refinement-vs-Redesign, Interruptible Motion, Mockup Gate, Real-World Refs, Zero-CLS & Design QA)<br>- [07_publishing_and_release.cmap](./kernel/07_publishing_and_release.cmap) (Publishing & Release Redlines) |
| **L4: Base & Drivers** | Machine-native experience packs, declarative CLI tool cards, append-only ledgers, original UI templates, and frozen V7.x compatibility shims (`@skill_freeze`). | - [`exp/builtin/`](./exp/builtin/) (`20` Built-In `@hard`/`@catalyst` Sub-Role Experience Packs)<br>- [`contracts/tool-registry.json`](./contracts/tool-registry.json) & [`scripts/tool-runtime.js`](./scripts/tool-runtime.js) (`10` Declarative CLI Tool Cards)<br>- [`templates/frontend/`](./templates/frontend/) (Original, unbranded HTML/CSS baselines)<br>- [`skills/`](./skills/) (`18` frozen V7.x compatibility shims slated for V8 cutover per [`ADR-0001`](./docs/adr/0001-de-skillification-kernel-exp-tools.md) + `165` registered portable skills) |

</details>

<details>
<summary><strong>🎨 All-Scenario UI Craft, Original Templates &amp; Self-Improvement Error Ledger</strong></summary>

- **All-Scenario UI & Default-ON Living UI**: Net-new UI and substantial refactors run [`product-requirements-grilling`](./skills/productivity/product-requirements-grilling/SKILL.md) → [`ui-ux-pro-max`](./skills/design/ui-ux-pro-max/SKILL.md) (3 universal Surface Modes: `Persuade / Experience`, `Operate`, `Read`; `Refinement vs Redesign` discipline) → project-local text-to-image mockup approval in `.specify/mockups/` (enforced at runtime by `scripts/skill-enforcement.ps1`). Interactive surfaces enable Default-ON Whole-UI Living UI (`living-ui` v1.1.0, incl. `BorderBeam`, `PointerRipple`, `LiquidOrb`, `GlossParallaxCard`) and close with interruptible motion checks (`30%/70%` mid-flight + `5×` rapid toggle), zero-CLS / worst-case i18n hardening, real-world visual/motion references, and side-by-side Design QA (`P0`/`P1`/`P2`) + `@axe-core/playwright` / Storybook state matrices.
- **Original Frontend Template Library ([`templates/frontend/`](./templates/frontend/))**: Small, dependency-free, unbranded HTML/CSS starting points (editorial landing page, analytics dashboard, settings surface) complementing `ui-ux-pro-max` with no third-party assets or remote dependencies.
- **4-State Readiness & Self-Improvement Error Ledger**: Pre-execution runs `scripts/skill-radar.js` (`broken` | `missing` | `outdated` | `superseded`) with `@consent_bundle` updates. Runtime failures and recurring lessons log into `.cmap/errors.jsonl` and promote into `exp/` packs:

```mermaid
flowchart LR
    A["Unexpected Error / User Correction / Best Practice"] -->|"1. Log & Match"| B[".cmap/errors.jsonl (error-ledger.js match | resolve | promote)"]
    B -->|"2. Recurring Lesson"| C["Promote Sanitized Rule into exp/ Packs (ERRORS.md compiled on demand via cmap.js render-md)"]
```
*(Legacy `.learnings/LEARNINGS.md` & `ERRORS.md` files remain readable for backward compatibility.)*

</details>

<details>
<summary><strong>📚 15 Vendored &amp; Tracked Upstream Attributions</strong></summary>

AgentLogic lists **only** open-source repositories with vendored files, guides, scripts, or direct upstream provenance (**15** CI-verified attributions in [`kernel/00_version_v7_1_6.cmap`](./kernel/00_version_v7_1_6.cmap)). Clean-room patterns distilled into `kernel/*.cmap` and `exp/builtin/` do **not** add external skill bloat (`@ref_boundary`).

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

<details>
<summary><strong>⚖️ Repository Governance &amp; Maintainer Release Checklist</strong></summary>

> [!IMPORTANT]
> **Repository Gating Warning**: This repository is core logic infrastructure, not a generic business workspace. Before modifying rules or running host installations, AI agents **MUST** anchor to [`AGENTS.md`](./AGENTS.md) and [`kernel/01_entry_and_gates.cmap`](./kernel/01_entry_and_gates.cmap) and complete the mandatory startup logic-entry check.

1. **Keep it Pure**: No business logic or project-specific implementations should be written into `AgentLogic` rule kernels.
2. **Specify Before Writing**: For major features or architectural refactors (`>3 files` or schema/public-API/cross-module change), compile technical blueprints under `.specify/` (`spec.md` / `plan.md`) before touching code; `<=3 file` `trivial_fix` / `small_feature` / `small_refactor` tasks run the 5-step short loop (`@default_short_loop`).
3. **Compile via Kernel & Bundle**: Never edit `dist/` or `dist/kernel/` by hand. Edit `kernel/*.cmap`, then run `node scripts/cmap.js compile-agentlogic` and `build-profile.ps1`; generate human Markdown docs on demand via `node scripts/cmap.js render-md --kernel`.

#### Mandatory Version Update & Pitfall Checklist ([`kernel/07_publishing_and_release.cmap`](./kernel/07_publishing_and_release.cmap))
1. **Lockstep Sync**: Synchronize `manifest.json`, `kernel/00_version_<VER>.cmap`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `.agentlogic/skill-usage.json`, `.cmap/`, `dist/kernel/*.cmap`, and `dist/`.
2. **CP1252, UTF-8 & POSIX `pwsh` Redlines**: Keep all operational `.ps1` scripts 100% pure ASCII without BOM (use `\uXXXX` escapes instead of literal `—` or CJK text), POSIX `pwsh`-compatible (`[IO.Path]::Combine(...)`, Core `pwsh` dispatch, `$HOME` fallback), passing both Windows and Ubuntu CI; always pass `-Encoding UTF8` to `Get-Content`; always write JSON/JS/MD using `[System.Text.UTF8Encoding]::new($false)` (no BOM, no `\u9225` CP936 mojibake).
3. **PowerShell & Antigravity Pitfalls**: Never use `$host` or `$PSHOME` as local variables; never use double-quoted `@"..."@` for Markdown containing backticks (`` `f `` becomes `\x0C`); always inline Gates 1–4 in `~/.gemini/GEMINI.md` (24 KB cap) and register `~/.gemini/skills`.
4. **Skill YAML & Defender Defanging**: Every `SKILL.md` must have YAML front-matter `name:`; security reference docs must defang raw `<script>` / `onerror=` strings to prevent Windows Defender false-positive quarantine.
5. **3-Host Rebuild, Local Sync & Tag Alignment**: Run `scripts/maintainer-check.ps1` (which automatically executes `check-logic-entry.js`, `cmap.js compile-agentlogic`, `cmap.js build`, `eval-skills.ps1`, `audit-skill-duplicates.ps1 -FailOnCandidates`, `build-codex-plugin.ps1`, `validate-package.ps1` including `validate-role-personas.ps1` `default_skills` cross-validation, and all 10 regression suites), run `install.ps1` across `antigravity` / `codex`, and align the Git release tag with the final `main` commit.

</details>
