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

![AgentLogic V7.1.6 Architecture & Workflow Overview](./assets/agentlogic-hero.png)

### What Changes the Moment You Install It
1. **Stops Blind UI Code-Dumping & Costly Redos (Mockup-Before-Code Gate)**: Net-new UI and major refactors are **hard-blocked** until your agent finishes 1-question-at-a-time requirements grilling $\rightarrow$ classifies one of **3 universal Surface Modes** (`Persuade / Experience`, `Operate`, `Read`) & **`Refinement vs Redesign`** scope (`ui-ux-pro-max`) $\rightarrow$ derives an explicit palette/typography/grid spec $\rightarrow$ generates a **visual text-to-image mockup** stored strictly in project-local `.specify/mockups/` (never left in host conversation/brain history, runtime-enforced by `skill-enforcement.ps1`) as a Resting-State Visual Anchor for explicit sign-off (backed by SHA-256 artifact integrity checks, paired with Default-ON Whole-UI Interactive & Atmospheric Living UI via `living-ui` v1.1.0 — incl. `BorderBeam`, `PointerRipple`, `LiquidOrb`, `GlossParallaxCard` — and on-demand motion references such as `magicui.design`, `reactbits.dev`, `motion-primitives.com`, `ui.aceternity.com`, `cult-ui.com`, `animate-ui.com`, and `libraries.dev`) $\rightarrow$ enforces interruptible motion (`30%/70%` mid-flight checks + `5×` rapid toggle), zero-CLS / worst-case i18n hardening, real-world visual/motion references, and **side-by-side Design QA (`P0`/`P1`/`P2`) + `@axe-core/playwright` / Storybook** state matrices. Built for solo builders, teams, and small agencies who want visual sign-off before a single line of frontend code is written.
2. **One Single Source of Truth Across OpenAI Codex & Antigravity**: Compiles into **OpenAI Codex** (plus native `.codex-plugin`), **Antigravity** (respecting its 24 KB rule limit with a ~9.3 KB hook), and **Generic**, while indexing business repos with sharded `.cmap/` page tables, append-only Project Causal Ledgers (`.cmap/causal.jsonl`), Machine-Native Error Ledgers (`.cmap/errors.jsonl`), symbol-anchored invariants (`@pin`), and rewrite-safe `@cap` capability anchors (with [`role-persona-router`](./skills/productivity/role-persona-router/SKILL.md) cross-session inheritance).
3. **Machine-Native `@cmap/1` Kernel & Zero Prose Bloat (`92.4%` Smaller)**: Replaces 56 redundant `modules/*.md` files and 11 process/template `.md` files with 8 compact lossless `@cmap/1` rule kernels (`61.4 KB`, [`kernel/`](./kernel/01_entry_and_gates.cmap), incl. `@rule_boundary` Rule-vs-Freedom charter & All-Scenario UI governance), a `40.1 KB` compiled routing kernel ([`dist/kernel/agentlogic.cmap`](./dist/kernel/agentlogic.cmap)), [`dist/kernel/rules.cmap`](./dist/kernel/rules.cmap), and `~134.0 KB` host runtime bundles (`< 150 KB`)—retaining 100% of `M01`–`M55`, Gates 1–4, `@proto backend`/`@proto refine`/`@proto appsec`, 12 roles, 27 deterministic routes, 18 core auto-skills, `19` built-in `@hard`/`@catalyst` sub-role experience packs ([`exp/builtin/`](./exp/builtin/backend-db-migrations.cmap)), `10` declarative CLI tools ([`contracts/tool-registry.json`](./contracts/tool-registry.json)), and 53 external `@ref` sources. Generate a full human Markdown doc library anytime on demand via `node scripts/cmap.js render-md --kernel --out docs-md`.
4. **Stops Skipped Skills & Over-Micromanagement**: Every task runs a Turn-1 **12-Role + Dual-Axis Subagent Squad** gate and a **3-second Skill-First Reflex scan** across **27 deterministic auto-routes**, **19 hybrid sub-role experience packs** (`builtin < ~/.agentlogic/exp/ < .cmap/exp/`, incl. `@rule_boundary`, full Role `[2]` All-Scenario UI packs covering `Persuade/Operate/Read` modes, interruptible motion, 17-project UI stack matrix & zero-CLS hardening, `Three.js WebGPURenderer + TSL`, and PCG factory heuristics), and **18 lean first-party skills** (strict `@hard` truthfulness/trap/verification guardrails, full `@catalyst` freedom on aesthetics, templates & style, backed by 165 registered portable skills). See [`ADR-0001`](./docs/adr/0001-de-skillification-kernel-exp-tools.md) for the V8 de-skillification roadmap.

| V7.1.6 Artifact | Role | Measured Footprint |
| :--- | :--- | :--- |
| [`kernel/*.cmap`](./kernel/01_entry_and_gates.cmap) (8 shards) | Lossless machine-native rule kernels (`M01`–`M55`, `@rule_boundary`, `@surface_modes`, `@refinement_vs_redesign`, `@motion_interrupt_hard`, `@proto backend`/`refine`/`appsec`) | `61.4 KB` |
| [`dist/kernel/agentlogic.cmap`](./dist/kernel/agentlogic.cmap) · [`skills.cmap`](./dist/kernel/skills.cmap) · [`rules.cmap`](./dist/kernel/rules.cmap) | Compiled routing (`92.4%` smaller), skill (`1,767` pages) & rule (`34` pages) kernels | `40.1 KB` · `234.5 KB` · `4.9 KB` |
| [`.cmap/root.cmap`](./.cmap/root.cmap) + `shards/` + `causal.jsonl` + `errors.jsonl` | Project working-set index (`3,028` files, `16,198` blocks, `15` shards, `0` orphans) & ledgers | `1.4 KB` root |
| `dist/` Host Bundles | `antigravity`, `codex`, `generic` (`core-enhanced` < `150 KB` cap) | `~134.0 KB` each |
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

![Turn-1 12-Role Intercept and Mockup-Before-Code Gate](./assets/agentlogic-blocking-gates.png)
*Hard-blocking Turn-1 role routing and the mockup-before-code approval gate before any frontend code is written.*

| Live CLI Skill & Role Dispatch (`cmap.js route`) | Cross-Host `doctor.ps1` Check & `>92%` `@cmap/1` Compression |
| :---: | :---: |
| ![AgentLogic Live Skill Router](./assets/agentlogic-live-skill-router.png) | ![Cross-Host Parity and @cmap/1 Compression Benchmark](./assets/agentlogic-cross-host-doctor.png) |

---

## ⚡ Why AgentLogic? (vs. Vanilla AI & Ad-hoc Skills)

| Dimension | Vanilla AI (Raw Prompting) | Ad-hoc Skill Users | AgentLogic (`V7.1.6`) |
| :--- | :--- | :--- | :--- |
| **Skill Dispatch** | Relies on ad-hoc prompting; resets every new session | Requires remembering & manually invoking skills | **Skill-First Reflex Habit**: Turn 1 **12-role + Subagent squad router** + **27 deterministic auto-routes** & **18 auto-deployed first-party skills** |
| **Blocking Gates** | AI often skips planning and dumps boilerplate code | Soft suggestions only; skills can be bypassed | **Hard Blocking Gates**: 1-question requirements brief $\rightarrow$ `ui-ux-pro-max` spec $\rightarrow$ text-to-image mockup approval before UI code |
| **Real-World Visuals & Motion** | Hallucinates anatomy/geometry for SVGs & animations | No visual/motion reference enforcement | **Real-World Reference Grounding**: Requires real downloaded photos/GIFs/videos (`read_file`) + Z-depth + `?t=` audit before coding SVGs, Canvas, or animations |
| **Modern Web & Extensions** | Frequently defaults to legacy CSS/JS workarounds | Fragmented or outdated frontend guidance | **GoogleChrome/modern-web-guidance** (209 Baseline guides + `legacy-scan`) & **Chrome Extensions MV3** built into auto-routes |
| **Cross-Host Parity** | Rules diverge across Codex and Antigravity | Separate configs per tool | **Single Source of Truth**: Compiles to Antigravity, Codex (`.codex-plugin`), and Generic + `.cmap/` paged memory & on-demand `render-md` |
| **Inherited Repos & Project Memory** | Blindly scans huge repos; forgets past roles, touched files & tools every session | Ad-hoc notes without branch states, intersection contracts, or handoff logs | **Machine-Native `@cmap/1`, Causal Ledger & Partition-First Onboarding**: Sharded `.cmap/` page tables (`0-tok` cold build, `@pin` invariants, rewrite-safe `@cap` anchors), append-only `.cmap/causal.jsonl` Project Causal Ledgers (3-state legacy onboarding), branch state mapping (`unexplored` / `mapped` / `deep-read`), and on-demand Markdown export |

---

## 🎯 18 Built-in Auto-Triggered First-Party Skills

Every installed host receives all **18 first-party skills** automatically—no manual `/skill` naming required:

| Domain | Auto-Triggered Skills | What They Enforce Automatically |
| :--- | :--- | :--- |
| **Orchestration & Quality** | [`role-persona-router`](./skills/productivity/role-persona-router/) · [`product-requirements-grilling`](./skills/productivity/product-requirements-grilling/) · [`code-simplifier`](./skills/engineering/code-simplifier/) · [`skill-evaluator`](./skills/engineering/skill-evaluator/) | Turn-1 12-role & dual-axis Subagent squads + role-bound experience assignment (`exp-manager.js assign`) & pre-dev gap gate (`PROJECT_MAP.md` role/reminder persistence); 1-question requirements brief; post-impl AST/guard-clause polish; token-budget & link audits |
| **UI, Modern Web & Games** | [`ui-ux-pro-max`](./skills/design/ui-ux-pro-max/) · [`modern-web-guidance`](./skills/frontend/modern-web-guidance/) · [`chrome-extensions`](./skills/frontend/chrome-extensions/) · [`web-data-visualization`](./skills/frontend/web-data-visualization/) · [`web-game-studio`](./skills/frontend/web-game-studio/) | `DESIGN.md` + **3 Surface Modes (`Persuade/Operate/Read`)**, **Refinement-vs-Redesign**, All-Scenario UI Playbook, mandatory text-to-image mockups, interruptible motion, zero-CLS hardening & `@axe-core/playwright` QA; on-demand local-first modern web guides + `a11y-debugging`; lean 20-trap MV3 card; charts/maps; brief-graded Phaser/Three.js games & playtest QA |
| **Security, CI & Reversing** | [`appsec-review`](./skills/engineering/appsec-review/) · [`gh-pr-ci-triage`](./skills/engineering/gh-pr-ci-triage/) · [`decompile-reconstruction`](./skills/engineering/decompile-reconstruction/) · [`diagram-flowchart-architect`](./skills/engineering/diagram-flowchart-architect/) | Diff-scoped STRIDE & tri-state security verdicts; `gh` CLI CI/PR review triage; clean-room binary/bundle recovery; `.drawio` / `.excalidraw` / Mermaid |
| **Office, Career, Media & Storytelling** | [`office-pro-suite`](./skills/productivity/office-pro-suite/) · [`career-job-search`](./skills/productivity/career-job-search/) · [`multimodal-media-director`](./skills/creative/multimodal-media-director/) · [`novel-story-architect`](./skills/creative/novel-story-architect/) · [`screenplay-manga-director`](./skills/creative/screenplay-manga-director/) | Executive `.docx`/`.xlsx`/`.pptx`/`.pdf` (tie-out & visual QA); Japan/Global/China JD 1–5 scoring, truthfulness-locked resume tailoring & STAR prep; Image/Veo/Remotion/HyperFrames/Music; `.story-bible/` novels; manga panels, 0–3s hook short-video & micro-drama production packs |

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

    subgraph L4 ["L4: 18 First-Party Auto-Triggered Skills & 165 Registered Portable Skills"]
        UIImpl --> BrowserSkill["modern-web-guidance, chrome-extensions, web-data-visualization & web-game-studio"]
        DomainDispatch --> AppSecCI["appsec-review (Diff-Scoped STRIDE), gh-pr-ci-triage & skill-evaluator"]
        DomainDispatch --> Decompile["decompile-reconstruction (IDA / Ghidra / jadx / webcrack -> Clean-Room Source)"]
        DomainDispatch --> MediaDir["multimodal-media-director (Image / Video / Remotion & HyperFrames / Music)"]
        DomainDispatch --> OfficePro["office-pro-suite & career-job-search (Office/PDF QA, JD Fit Scoring & Truthful Resumes)"]
        DomainDispatch --> NovelArch["novel-story-architect & screenplay-manga-director (Novels / Manga / Short-Video / Screenplays)"]
        DomainDispatch --> DiagramArch["diagram-flowchart-architect (.drawio XML / .excalidraw JSON / Themed Mermaid)"]
    end

    classDef l1 fill:#dbeafe,stroke:#1d4ed8,color:#1e3a8a,stroke-width:2px
    classDef l2 fill:#fef3c7,stroke:#b45309,color:#78350f,stroke-width:2px
    classDef l3 fill:#fce7f3,stroke:#be185d,color:#831843,stroke-width:2px
    classDef l4 fill:#dcfce7,stroke:#15803d,color:#14532d,stroke-width:2px

    class Entry,Gate1,RoleRouter,Check l1
    class Router,Grilling,WebMod,ExtRoute,VizGame,SDD,DomainDispatch l2
    class UIProMax,MockupGate,RefGate,UIImpl,CodeSimp,Verify l3
    class BrowserSkill,AppSecCI,Decompile,MediaDir,OfficePro,NovelArch,DiagramArch l4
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
| **L1: Strategy & Entry** | Defines entrypoints, Turn 1 context-reset confirmation, autonomous `#1` 12-role recommendation & dual-axis Subagent squads (`role-persona-router`), and project-native knowledge sync. | - [AGENTS.md](./AGENTS.md) (Machine-Native Agent Entry Shell)<br>- [01_entry_and_gates.cmap](./kernel/01_entry_and_gates.cmap) (Master Gates, Startup, Checklist & Boundaries)<br>- [00_version_v7_1_6.cmap](./kernel/00_version_v7_1_6.cmap) (`V7.1.6` Version Kernel & 53 `@ref` Sources)<br>- [06_memory_and_maps.cmap](./kernel/06_memory_and_maps.cmap) (`@cmap/1` Paged Memory & Knowledge Sync)<br>- [role-personas.json](./contracts/role-personas.json) (12-Role + Subagent Contract) |
| **L2: Session & Loop** | Manages the single-turn execution cycle, single-question requirements grilling, SDD lifecycle, and 27-route Skill-First Reflex zero-manual-selection dispatch. | - [02_loop_sdd_sra.cmap](./kernel/02_loop_sdd_sra.cmap) (Agentic Loop, SDD, Red-Team, SRA & Ponytail)<br>- [04_skills_and_roles.cmap](./kernel/04_skills_and_roles.cmap) (Skill Routing, Enforcement & 12-Role Dispatch)<br>- [agentlogic.cmap](./dist/kernel/agentlogic.cmap) (40.1 KB Compiled Routing & Skill Kernel) |
| **L3: Control & Auditing** | Establishes pure UI/UX design-first + mandatory text-to-image mockup gating, side-by-side Design QA, post-implementation code simplification, `skill-evaluator` / `scripts/eval-skills.ps1` auditing, and verification matrices. | - [03_tools_safety_verify.cmap](./kernel/03_tools_safety_verify.cmap) (Permissions, Verification, Question-Boundary & GrokBuild)<br>- [05_frontend_visual_3d.cmap](./kernel/05_frontend_visual_3d.cmap) (3 Surface Modes, Refinement-vs-Redesign, Interruptible Motion, Mockup Gate, Real-World Refs, Zero-CLS & Design QA)<br>- [07_publishing_and_release.cmap](./kernel/07_publishing_and_release.cmap) (Publishing & Release Redlines) |
| **L4: Base & Drivers** | 18 first-party auto-deployed domain skills across all hosts (`~/.gemini/skills`, `~/.codex/skills`), 165 portable skills, **19 built-in `@hard`/`@catalyst` experience packs (`exp/builtin/`)**, **10 declarative CLI tool cards (`contracts/tool-registry.json`)**, 12 role personas, Codex plugin bundle, and original UI templates. | - `skills/` (18 First-Party Auto-Triggered Skills + 165 Registered Portable Skills)<br>  * [role-persona-router](./skills/productivity/role-persona-router/) (Turn 1 12-Role Recommendation & Dual-Axis Subagent Squads)<br>  * [product-requirements-grilling](./skills/productivity/product-requirements-grilling/) (Single-Question Requirements Brief)<br>  * [ui-ux-pro-max](./skills/design/ui-ux-pro-max/) (Pure UI/UX Design Spec + All-Scenario UI Playbook + Mandatory Text-to-Image Coupling)<br>  * [modern-web-guidance](./skills/frontend/modern-web-guidance/) (Modern Web Platform APIs, Baseline Compatibility, CWV & `legacy-scan`)<br>  * [chrome-extensions](./skills/frontend/chrome-extensions/) (Manifest V3 Browser Extensions & Chrome Web Store Publishing)<br>  * [web-data-visualization](./skills/frontend/web-data-visualization/) (Truthful Charts, Dashboards, Maps, D3/Vega/Canvas2D & Dual-Viewport QA)<br>  * [web-game-studio](./skills/frontend/web-game-studio/) (2D Phaser/Canvas2D & 3D Three.js/R3F Browser Games & Playtest)<br>  * [multimodal-media-director](./skills/creative/multimodal-media-director/) (Text-to-Image / Video Storyboard / Remotion & HyperFrames / Music Production)<br>  * [office-pro-suite](./skills/productivity/office-pro-suite/) (Executive Word `.docx`, Excel `.xlsx` + Tie-Out, PowerPoint `.pptx` & PDF `.pdf` Visual QA)<br>  * [career-job-search](./skills/productivity/career-job-search/) (Multi-Region Japan/Global/China JD Screening, Truthfulness-Locked Resume Tailoring & Interview Prep)<br>  * [novel-story-architect](./skills/creative/novel-story-architect/) (`.story-bible/` Continuity & Anti-AI-Cliché Fiction Engine)<br>  * [screenplay-manga-director](./skills/creative/screenplay-manga-director/) (Manga/Webtoon Panels, 0–3s Hook Short-Video Tables & Film/Animation Screenplays)<br>  * [diagram-flowchart-architect](./skills/engineering/diagram-flowchart-architect/) (`.drawio` XML, `.excalidraw` JSON & Themed Mermaid)<br>  * [appsec-review](./skills/engineering/appsec-review/) (Diff-Scoped AppSec Review, Tri-State Verdicts, STRIDE & Ownership Map)<br>  * [gh-pr-ci-triage](./skills/engineering/gh-pr-ci-triage/) (GitHub Actions CI Failure Logs & PR Review Resolution via `gh` CLI)<br>  * [skill-evaluator](./skills/engineering/skill-evaluator/) (Skill Quality, Trigger Precision, Link & Token-Budget Evaluation)<br>  * [code-simplifier](./skills/engineering/code-simplifier/) (Auto Post-Implementation Code Refinement & AST Rewrite)<br>  * [decompile-reconstruction](./skills/engineering/decompile-reconstruction/) (Auto Decompilation & Clean-Room Source Reconstruction)<br>- [`exp/builtin/`](./exp/builtin/) (`19` Built-In `@hard`/`@catalyst` Sub-Role Experience Packs)<br>- [`contracts/tool-registry.json`](./contracts/tool-registry.json) (`10` Declarative CLI Tool Cards)<br>- [`templates/frontend/`](./templates/frontend/) (Original, unbranded UI starting points) |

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

## 📚 External References & Integrated Sources

During its evolutionary cycles, AgentLogic has integrated concepts and structures from **55** open-source references (**53** registered & CI-verified in [kernel/00_version_v7_1_6.cmap](./kernel/00_version_v7_1_6.cmap) plus 2 foundational architectural inspirations):

| Project Source | GitHub Repository | Primary Concept Integrated |
| :--- | :--- | :--- |
| **Linux Kernel Map** | [makelinux/linux_kernel_map](https://github.com/makelinux/linux_kernel_map) | Inspired the 4-layer structural system layout grid ([06_memory_and_maps.cmap](./kernel/06_memory_and_maps.cmap)) |
| **Agent Browser** | [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser) | Provided deterministic ref-based headless browser automation optimized for AI agents |
| **Nano Banana Pro** | [google-gemini/imagen](https://ai.google.dev/) | Supported high-fidelity visual UI mockup generation and layout prototyping for design-first workflows |
| **Self-Improvement Agent** | [peterskoett/self-improving-agent](https://github.com/peterskoett/self-improving-agent) | Enabled structured error logging, user-correction tracking, and recursive pattern hardening |
| **Spec Kit** | [github/spec-kit](https://github.com/github/spec-kit) | Formulated Spec-Driven Development (SDD) code-writing phases and task constraints |
| **Taste Skill** | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Outlined physics spring animations, HSL palette controls, and typographical kerning guidelines |
| **PM Skills (AI Shipping)** | [phuryn/pm-skills](https://github.com/phuryn/pm-skills) | Establishes the AI Shipping & Reviewability Audit (SRA) protocol to restore human reviewability |
| **Ponytail (Lazy Dev)** | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | Enforces the 7-rung ladder (YAGNI, reuse, stdlib, native, dependency, one-line, min-code) to cut code bloat |
| **Matt Pocock Skills** | [mattpocock/skills](https://github.com/mattpocock/skills) | Integrates interactive grilling, `CONTEXT.md` vocabulary maps, and Architecture Decision Records (ADRs) |
| **Cybersecurity Skills Router** | [zhaoxuya520/reverse-skill](https://github.com/zhaoxuya520/reverse-skill) | Outlines malware analysis, APK reversing, frontend JS decryption, and firmware audit routing |
| **Grok Build (comparative reference)** | [xai-org/grok-build](https://github.com/xai-org/grok-build) | Compares provider-neutral runtime execution, state-preserving compaction, and deny-overrides policies |
| **Graphify (external code-map reference)** | [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify) | Provides an optional queryable project graph and user-approved code-view preview workflow |
| **MengTo Skills (workflow comparison)** | [MengTo/Skills](https://github.com/MengTo/Skills) | Informs optional reference-to-interface capture, extraction, and verification workflows without importing external skills |
| **OfficeCLI (Office-document workflow comparison)** | [iOfficeAI/OfficeCLI](https://github.com/iOfficeAI/OfficeCLI) | Defines a mandatory route for requested Word/Excel/PowerPoint processing once separately trusted and installed; no binary, skill, or runtime is imported |
| **PixelRAG (visual-document workflow comparison)** | [StarTrail-org/PixelRAG](https://github.com/StarTrail-org/PixelRAG) | Defines an optional visual-document discovery policy; it does not replace browser or screenshot verification |
| **Firecrawl (external-collection workflow comparison)** | [firecrawl/firecrawl](https://github.com/firecrawl/firecrawl) | Defines an optional consent-bound public-web collection policy; no API, SDK, or service is bundled |
| **img2threejs (interactive 3D-web workflow comparison)** | [img2threejs/img2threejs](https://github.com/img2threejs/img2threejs) | Defines an optional reference-image-to-procedural-Three.js model route for approved interactive 3D web work; no skill or runtime is bundled |
| **Reverse Engineer Anything (REA)** | [morluto/rea](https://github.com/morluto/rea) | Informs the automatic `decompile-reconstruction` clean-room binary/bundle source reconstruction workflow |
| **GhidraMCP** | [LaurieWired/GhidraMCP](https://github.com/LaurieWired/GhidraMCP) | Provides the open-source headless binary decompilation MCP benchmark for `decompile-reconstruction` |
| **ast-grep** | [ast-grep/ast-grep](https://github.com/ast-grep/ast-grep) | Provides structural AST search and multi-site refactoring rules inside `code-simplifier` |
| **Superpowers** | [obra/superpowers](https://github.com/obra/superpowers) | Establishes the test-verified Red-Green-Refactor verification loop for code refinement |
| **UI/UX Pro Max Skill** | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Provides pure UI/UX design-system intelligence (palettes, font pairings, layout grids) coupled with text-to-image mockups |
| **Modern Web Guidance** | [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) | Provides 209 modern web platform guides, Baseline compatibility, CWV/a11y rules, `legacy-scan`, and Chrome Extension MV3 best practices (`Apache-2.0`) |
| **Google Cloud GenMedia Creative Studio** | [GoogleCloudPlatform/vertex-ai-creative-studio](https://github.com/GoogleCloudPlatform/vertex-ai-creative-studio) | Informs multimodal Text-to-Image (Imagen), Text-to-Video (Veo), and Text-to-Music (Lyria) orchestration |
| **EachLabs Multimodal Skills** | [eachlabs/skills](https://github.com/eachlabs/skills) | Informs cross-model image, video storyboard, and audio generation workflows |
| **MiniMax MCP** | [MiniMax-AI/MiniMax-MCP](https://github.com/MiniMax-AI/MiniMax-MCP) | Provides Hailuo Video and MiniMax Music MCP generation reference patterns |
| **The Agency (agency-agents)** | [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents) | Informs the 12 orthogonal specialist role personas in the Turn 1 Autonomous Role Recommendation Gate |
| **BMAD-METHOD** | [bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) | Informs multi-role Lead + Supporting Squad orchestration and artifact handoffs |
| **Story Skills** | [danjdewhurst/story-skills](https://github.com/danjdewhurst/story-skills) | Establishes the `.story-bible/` continuity compiler and 4-point chapter audit |
| **Awesome Novel Studio** | [MJbae/awesome-novel-studio](https://github.com/MJbae/awesome-novel-studio) | Informs the 5-stage macro-to-scene-beat narrative drafting pipeline |
| **Draw.io Official MCP & Skill** | [jgraph/drawio-mcp](https://github.com/jgraph/drawio-mcp) | Provides native `.drawio` XML and orthogonal layout rules for enterprise flowcharts |
| **Agents365 Draw.io Skill** | [Agents365-ai/drawio-skill](https://github.com/Agents365-ai/drawio-skill) | Informs multi-view architecture, swimlane, and ER schema generation in `.drawio` |
| **Excalidraw Diagram Skill** | [coleam00/excalidraw-diagram-skill](https://github.com/coleam00/excalidraw-diagram-skill) | Informs color-zoned hand-drawn system design diagrams in `.excalidraw` |
| **OpenAI Plugins** | [openai/plugins](https://github.com/openai/plugins) | Informs MIT `web-data-visualization`, `skill-evaluator`, `web-game-studio`, Codex `.codex-plugin/plugin.json` packaging, and clean-room side-by-side Design QA / diff-scoped AppSec patterns |
| **OpenAI Skills (Deprecated Upstream)** | [openai/skills](https://github.com/openai/skills) | Provides Apache-2.0 AppSec (`security-best-practices` / `threat-model` / `ownership-map`), GitHub PR/CI (`gh-fix-ci` / `gh-address-comments`), and PDF (`pdf`) workflows |
| **Drama Skills** | [zenstory-ai/drama-skills](https://github.com/zenstory-ai/drama-skills) | Informs 5-doc short-drama episode spine, `REF`/`PLAN` branching, and independent `REV-xxx` cross-shot review with hook protection (`MIT`) |
| **Shuohao Skills** | [eternityspring/shuohao-skills](https://github.com/eternityspring/shuohao-skills) | Informs single-root character anchor sheets (`character-refs`) and top-down opening spatial blocking (`novel-staging`) (`Apache-2.0`) |
| **Muse Video Skill** | [LuoJiangYong/muse-video-skill](https://github.com/LuoJiangYong/muse-video-skill) | Informs six-role virtual film-crew Subagent squad, asset-ID reference chain, `visual_cause` art direction, and 6-part video prompt compilation (`MIT`) |
| **ManjuForge** | [mengxiujie/ManjuForge](https://github.com/mengxiujie/ManjuForge) | Informs serialized comic-drama memory split (identity invariants vs state variables) and Foreshadow Engine tracking (`MIT-0`) |
| **Hand-Drawn Video Prompts** | [kaomei/hand-drawn-video-prompts](https://github.com/kaomei/hand-drawn-video-prompts) | Informs 9:16 vertical hand-drawn/chibi storyboard framing and mobile safe-zone scripting (`MIT`) |
| **Google Gemini Frontend Design** | [google-gemini/demolab](https://github.com/google-gemini/demolab) | Informs `gemini-frontend-design` opening format fit, 3-size body discipline, zero decorative UI clutter, and full-page visual critique (`Apache-2.0`) |
| **Google Labs `DESIGN.md`** | [google-labs-code/design.md](https://github.com/google-labs-code/design.md) | Defines the open Markdown + YAML design token specification for persistent UI systems (`Apache-2.0`) |
| **Google Labs Stitch Skills** | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | Informs `extract-design-md` (source & live-URL computed-style extraction with prompt-injection guard) and `enhance-prompt` `DESIGN.md` token injection (`Apache-2.0`) |
| **Chrome DevTools MCP (`a11y-debugging`)** | [ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) | Informs the 8-step browser accessibility audit (filtered Lighthouse, Accessibility Tree, `Tab`/focus traps, and `48x48px` tap targets) (`Apache-2.0`) |
| **Three.js Game Skills** | [majidmanzarpour/threejs-game-skills](https://github.com/majidmanzarpour/threejs-game-skills) | Informs change-scaled game QA, deterministic Three.js VFX/audio, and bot playtest patterns (`MIT`) |
| **Awesome GameDev Agent Skills** | [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | Informs the 12-engine game-dev & external MCP routing table (`Apache-2.0`) |
| **Godogen** | [htdt/godogen](https://github.com/htdt/godogen) | Informs cross-engine selection pitfalls and headless capture/asset workflows (`MIT`) |
| **Career-Ops** | [career-ops-hq/career-ops](https://github.com/career-ops-hq/career-ops) | Informs local AI job-search pipelines, 1–5 JD fit scoring, STAR banks & human-in-the-loop submit gates (`MIT`) |
| **Resume Tailor** | [qazmataz/resume-tailor](https://github.com/qazmataz/resume-tailor) | Informs the strict zero-fabrication truthfulness contract anchored to verified experience fact banks |
| **Resume-Matcher** | [srbhr/Resume-Matcher](https://github.com/srbhr/Resume-Matcher) | Informs local-first ATS keyword alignment and gap scoring (`Apache-2.0`) |
| **JobSpy** | [speedyapply/JobSpy](https://github.com/speedyapply/JobSpy) | Informs multi-board public job listing aggregation schemas (`MIT`) |
| **MFlashKV** | [MiniMax-AI/MFlashKV](https://github.com/MiniMax-AI/MFlashKV) | Inspires V7.0 `@cmap/1` page-aligned code memory, lookahead prefetching, and unidirectional on-demand Markdown compilation (`MIT`) |
| **Vercel Skills CLI (`find-skills`)** | [vercel-labs/skills](https://github.com/vercel-labs/skills) | Informs Tree-SHA directory freshness checks and read-only `skills.sh` discovery patterns, adapted into AgentLogic's 4-state Tool & Skill Readiness Preflight (`scripts/skill-radar.js`, `contracts/skill-provenance.json`) (`MIT`) |
| **Impeccable** | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Informs 3 universal Surface Modes (`Persuade/Experience`, `Operate`, `Read`), `Refinement vs Redesign` discipline, steering verbs (`polish`/`harden`/`distill`/`bolder`/`quieter`/`critique`/`audit`), worst-case i18n/form hardening, and 5-dimension technical UI audit (`Apache-2.0`) |
| **Emil Kowalski Skills** | [emilkowalski/skills](https://github.com/emilkowalski/skills) | Informs frequency-gated motion (`100+/day` zero animation), strong `ease-out`/`<300ms` curves, no `scale(0)`, trigger `transform-origin`, interruptible live UI verification, zero-CLS font/media sizing, and the curated React UI stack selection matrix (`MIT`) |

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
- **Gate 3 (Skill-First Reflex $\rightarrow$ 19 Built-In Experience Packs + 10 CLI Tool Cards + 4-State Readiness Preflight)**: Before execution, run the mandatory 4-state Tool & Skill Readiness Preflight (`broken` | `missing` | `outdated` | `superseded` via `scripts/skill-radar.js`, supporting GitHub + `skills.sh` precision gap discovery, Tree-SHA freshness, and `@consent_bundle` replace-and-uninstall for obsolete skills). `@skill_freeze` freezes prompt skill proliferation by default in favor of reusable local code kits (`living-ui`), **19 built-in `@hard`/`@catalyst` sub-role experience packs (`exp/builtin/`)**, and **10 declarative CLI tools (`scripts/tool-runtime.js`, `contracts/tool-registry.json`)**. Compiled binaries/bundles trigger [`decompile-reconstruction`](./skills/engineering/decompile-reconstruction/SKILL.md); post-implementation code triggers [`code-simplifier`](./skills/engineering/code-simplifier/SKILL.md); HTML/CSS/DOM/CWV/a11y tasks consult [`modern-web-guidance`](./skills/frontend/modern-web-guidance/SKILL.md) on demand (local `guides/` first); Manifest V3 browser extensions trigger [`chrome-extensions`](./skills/frontend/chrome-extensions/SKILL.md) (62-line 20-trap MV3 card); `.docx`/`.xlsx`/`.pptx`/`.pdf` tasks trigger [`office-pro-suite`](./skills/productivity/office-pro-suite/SKILL.md); job screening, resume tailoring & interview prep trigger [`career-job-search`](./skills/productivity/career-job-search/SKILL.md); image/video/Remotion/music tasks trigger [`multimodal-media-director`](./skills/creative/multimodal-media-director/SKILL.md); fiction prose triggers [`novel-story-architect`](./skills/creative/novel-story-architect/SKILL.md); manga/short-video/screenplay scripts trigger [`screenplay-manga-director`](./skills/creative/screenplay-manga-director/SKILL.md); flowchart/architecture diagrams trigger [`diagram-flowchart-architect`](./skills/engineering/diagram-flowchart-architect/SKILL.md); security reviews/threat models trigger [`appsec-review`](./skills/engineering/appsec-review/SKILL.md); charts/dashboards/maps trigger [`web-data-visualization`](./skills/frontend/web-data-visualization/SKILL.md); browser games trigger [`web-game-studio`](./skills/frontend/web-game-studio/SKILL.md); GitHub PR/CI triage triggers [`gh-pr-ci-triage`](./skills/engineering/gh-pr-ci-triage/SKILL.md); and skill audits trigger [`skill-evaluator`](./skills/engineering/skill-evaluator/SKILL.md).
- **Gate 4 (Machine-Native `@cmap/1` Memory, Causal & Error Ledgers, On-Demand Markdown)**: Defaults AI project memory to sharded `.cmap/` page tables (`cmap.js build` 0-token cold scan, `locate`, `page`, `impact`, `pin`, `cap`), records append-only project causality in `.cmap/causal.jsonl` via [`scripts/causal-ledger.js`](./scripts/causal-ledger.js) (with 3-state onboarding for `non_agentlogic` / `legacy_agentlogic` repos) and structured failure/lesson history in `.cmap/errors.jsonl` via [`scripts/error-ledger.js`](./scripts/error-ledger.js) (`match | record | resolve | promote`), preserves partition-first onboarding (`unexplored | mapped | deep-read`) and legacy `PROJECT_MAP.md`/`CODE_MAP.md`/`.learnings/ERRORS.md` compatibility, and compiles human Markdown documentation (including `CAUSAL_TREE.md`, `ERRORS.md`, and `EXPERIENCE_CATALOG.md`) unidirectionally on demand via `node scripts/cmap.js render-md` (`--kernel` for AgentLogic). See [`06_memory_and_maps.cmap`](./kernel/06_memory_and_maps.cmap) and [`CHANGELOG.md`](./CHANGELOG.md).

---

## 🛡️ Security, Clean-Room & Third-Party Attribution Disclaimer

1. **Authorized Security & Clean-Room Research Only**: The reverse-engineering, binary triage (`decompile-reconstruction`), and security auditing routing rules (`skills/reverse-skill/`) included in this repository are strictly intended for **authorized security assessments, malware defense analysis, CTF competitions, educational research, and lawful clean-room interoperability reconstruction**. Users must obtain explicit legal authorization before analyzing any target binary, application, or system.
2. **Third-Party Open-Source Acknowledgments**: AgentLogic is a curated meta-governance framework that synthesizes methodologies and portable skill definitions from the open-source community (listed in the [External References & Integrated Sources](#-external-references--integrated-sources) table above). All vendored or adapted skill packages (`spec-kit`, `taste-skill`, `agent-browser`, `reverse-skill`, `modern-web-guidance`, etc.) retain their original open-source licenses (`MIT` / `Apache-2.0`) and copyright notices within their respective subdirectories.
3. **No Proprietary Runtime Bundling**: This repository contains only plain-text `@cmap/1` rule kernels, Markdown skill definitions, JSON routing contracts, and PowerShell/Node validation scripts. It does not bundle any proprietary commercial CLI binaries or closed-source source code.
