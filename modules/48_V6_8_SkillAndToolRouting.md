# V6.8 Skill and Tool Routing

Status: **Operational router, active in enhanced profiles.**

This module answers: *given the current problem, which evidence tool and skill path are required
before an agent can close the claim?* It routes work; Modules 29–31 remain authoritative for
verification strength and anti-pattern handling.

## 1. Mandatory routing procedure

Before acting, the agent must:

1. classify the problem and the conclusion it intends to make;
2. select the required evidence tool family first;
3. select the narrowest matching available skill second;
4. confirm availability, permission posture, and external-extension trust before execution;
5. run the required post-result verification; and
6. state a downgraded result when the required tool or evidence is unavailable.

`Skill available` does not mean `tool permitted`; `tool succeeded` does not mean `claim verified`.
Apply Module 51 first: select the native tool for the intended work, then use this matrix only to
refine a specialist route or closure requirement.

## 2. Problem-to-path matrix

| Problem / intended claim | Required evidence and tool path | Preferred skill when available | Closure requirement |
| --- | --- | --- | --- |
| Take over or navigate a project feature, rule, or symbol | Freshness check → `PROJECT_MAP.md` / `CODE_MAP.md` → targeted search only for map gaps → targeted reads | `engineering/wayfinder`, `engineering/research` | Validate the mapped owner and relevant caller/config; update an affected map entry with the change. |
| Diagnose a bug or unexpected command failure | Reproduce/log → search/read call chain → narrow fix → command validation | Narrowest installed debugging skill; project-native error record after a material correction | Verify root cause or label as unconfirmed; record material lessons without secrets. |
| Implement/refactor behavior | Read boundary → reuse search → spec/task → bounded edit → tests/runtime → post-implementation code simplification | `engineering/implement`, `ponytail`, `engineering/tdd`, `engineering/code-simplifier` | Match spec/task, run post-implementation refinement (`code-simplifier`), and execute relevant validation. |
| Simplify, clean up, or structurally refactor code across files | Lock green baseline → 80/20 smell & nesting triage → AST-aware rewrite (`ast-grep` / `sg` when available) or atomic bounded edit → re-run tests | `engineering/code-simplifier`, `ponytail`, `engineering/improve-codebase-architecture` | Prove zero behavior regression and update `CODE_MAP.md` if symbols/flows changed. |
| Decompile, deobfuscate, or reconstruct source code from binary/bytecode/bundle (`.exe`/`.dll`/`.so`/`.apk`/`.jar`/`.pyc`/`.wasm`/`.asar`/`.js`) | Read-only format triage → decompiler extraction (`idapro_*`, `ghidra-mcp`/headless, `jadx`, `ilspycmd`/`dnSpyEx`, `pycdc`, `webcrack`) → struct/type & control-flow recovery → compilation/equivalence check | `engineering/decompile-reconstruction`, `reverse-skill` (`ida-reverse`, `apk-reverse`, `dotnet-reverse`, `js-reverse`) | Cite binary addresses/offsets, recover structured code without `goto` slop, and verify compilation or input-output equivalence. |
| Current library, product, release, or remote setting | Authoritative external lookup | Official-doc skill/path, `openai-docs` for OpenAI products | Cite or record the live authoritative source; memory is insufficient. |
| Broad public-site discovery, mapping, or structured collection | Scope/data-egress approval → read-oriented collection → provenance review | Firecrawl only when separately installed, trusted, and approved under Module 50 | Preserve source URLs and meet the evidence route for each resulting claim. |
| Dynamic web flow, SPA, login, or browser interaction | Real browser interaction and capture | `playwright`; `agent-browser` only under its conditional route rule | Observe the actual flow; static reading alone cannot close it. |
| Desktop/window/OS visual state | OS-level capture | `screenshot` | Capture the actual target state. |
| UI appearance, layout, responsive fit, or interaction state | Build/run → screenshot or browser replay → boundary check | `screenshot` for desktop capture; `playwright` for browser flow | Prove visible state, containment, overflow/wrap behavior, and relevant interaction state. |
| Net-new UI, new visual asset, or approved reference-to-interface work | Requirements brief → `imagegen` mockup/edit → user approval → frontend implementation | Module 49 ordered UI routes | Do not write formal UI code before approval or explicit opt-out. |
| Requested Word, Excel, PowerPoint, or PDF file processing | `office-pro-suite` (+ trusted OfficeCLI when installed) → structure/JSON read → bounded edit → formula tie-out / rendered PNG visual QA | `office-pro-suite`, OfficeCLI only after Module 50's availability and trust gate | Enforce Office/PDF visual & formula standards; if OfficeCLI is absent or untrusted for live OfficeCLI edits, do not claim OfficeCLI verification. |
| Interactive 3D webpage with a reference-based concrete model | Clarify interaction + reference rights → external-skill audit/consent → staged model reconstruction → browser integration | `img2threejs` only when separately installed, trusted, and approved | Static 3D-feel visuals stay on the UI route; generic Three.js scenes do not require img2threejs; final page needs browser, visual, containment, performance, and accessibility evidence. |
| Animation, Canvas, or WebGL performance | Runtime profiling plus visual inspection | Browser/profiling skill when available; Module 47 | Report measured runtime scope; static code review is insufficient. |
| Security review, untrusted skill/plugin, or security-sensitive change | Targeted security audit + source/runtime evidence | `appsec-review`, `security-best-practices`, `engineering/skill-security-auditor`, `reverse-skill` when classified | Self-refute findings, output `confirmed`/`not_actionable`/`needs_review` verdicts, and resolve `SECURITY.md` boundaries. |
| GitHub Actions PR-check failure or PR review comments | Read workflow/logs or PR threads via `gh` CLI → plan fix | `gh-pr-ci-triage`, `gh-fix-ci`, `gh-address-comments` | Verify `gh auth status`, inspect failed Actions logs/threads, or report external CI URLs honestly. |
| Web data visualization (charts, dashboards, maps, Gantt, D3/Vega/Canvas2D) | Analytical job & renderer selection → dual desktop/mobile browser check | `web-data-visualization`, `modern-web-guidance` | Evidence-bearing encodings, accessible fallbacks, URL state, and verified desktop+mobile captures. |
| 2D / 3D browser game engineering or playtest | Fixed-timestep core loop & asset grounding → deterministic browser playtest | `web-game-studio`, `modern-web-guidance` | Verify startup, live input, win/loss/restart transitions, and zero console errors. |
| Native mobile/desktop app engineering (iOS, macOS, Android, Expo) | Target platform build/simulator/emulator log & screenshot verification | On-demand MIT reference patterns (`build-ios-apps`, `build-macos-apps`, `test-android-apps`, `expo` from `openai/plugins`) | Inspect live simulator/emulator UI and runtime logs before claiming pass. |
| Auditing or refactoring `SKILL.md` / plugin token budgets | Structure, frontmatter, link integrity & token-budget check (`scripts/eval-skills.ps1`) | `skill-evaluator` | Deliver `At a Glance` / `Fix First` report and preserve progressive disclosure. |
| Manga/webtoon scripts, short-video/micro-drama scripts, or screenplays | Visual script breakdown (panel / 0–3s hook multi-track / `INT./EXT.`) + continuity & media handoff | `screenplay-manga-director`, `novel-story-architect`, `multimodal-media-director` | Verify filmable visual cues, pacing hooks, and `.story-bible/` character/prop consistency. |
| Package/install/release | Build/package → inspect artifact → confirm target → post-result check | Packaging scripts / SRA path | Validate local artifact before any remote mutation. |
| External installation or plugin/MCP enablement | Security audit → explicit user consent → scoped install → inspect result | `engineering/skill-security-auditor` | Record source, scope, version, capabilities, and trust state. |

## 3. Fallback and conflict rules

- For advisory paths outside the canonical contract, use the strongest available tool family and say which required evidence remains missing. For a matched route, honor its declared fallback: an unavailable specialist may use a permitted native evidence path only when the route allows it; an unavailable required evidence capability remains blocked or partial.
- If multiple skills match, choose the smallest scope; do not load broad libraries for one task.
- PixelRAG and Firecrawl are source-specific optional paths governed by Module 50. Their
  presence in policy does not establish installation, trust, permission, or a mandatory route.
- If a specialized skill conflicts with higher-priority safety, permission, SDD, or verification
  rules, the higher-priority rule wins.
- Do not create a custom replacement script when an approved, available specialized tool already
  covers the task—unless that tool cannot meet the required permission, platform, or output
  constraint.

## 4. Fast labels

Use only after the matching route: **verified**, **partially verified**, **inferred from static
read**, **needs visual confirmation**, **needs runtime confirmation**, or **needs authoritative
remote verification**.

## 5. Autonomous enforcement

For mandatory route declarations, host aliases, invocation records, strict missing-capability handling, and software-gap reporting, follow modules/49_V6_8_AutonomousSkillEnforcement.md and contracts/skill-routing.json. Code and PR audits must select the code-review route; generic static reading alone cannot close an audit claim. Module 49 and the schema-v3 contract override any older concrete skill names in this module.

## 6. Programming-Level Route Closure

For enhanced profiles, a matched route is not merely a prose reminder. Follow Module 53's deployed
workflow gate and record the deterministic classification, preflight availability result, skill
invocation evidence, and closure evidence in `.specify/<task>/skill-execution.json`. Route ordering
and dependencies in the canonical contract decide which route must close first. All portable skills
must be registered before they can be promoted to a routed lifecycle state; unreviewed legacy skills
remain `manual_only` rather than being inferred as automatic.
