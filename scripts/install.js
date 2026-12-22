#!/usr/bin/env node

// MANDATORY LOGIC GATE
//
// Read `AGENTS.md` and `README.md` before making changes here.
// Then follow the repository-declared logic entry chain.
// Before every new coding round, determine whether this task extends the previous round.
// If not, explicitly ask whether to forget/compress context first.
// This is a blocking gate; do not begin implementation before it is complete.

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const BEGIN_MARKER = '<!-- BEGIN AGENTLOGIC HOOK -->';
const END_MARKER = '<!-- END AGENTLOGIC HOOK -->';

function parseArgs(argv) {
  const opts = {
    host: 'generic',
    profile: 'core-enhanced',
    targetPath: '',
    userHome: os.homedir(),
    nonInteractive: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--host') opts.host = argv[++i] || '';
    else if (a === '--profile') opts.profile = argv[++i] || 'core-enhanced';
    else if (a === '--target-path') opts.targetPath = argv[++i] || '';
    else if (a === '--user-home') opts.userHome = argv[++i] || opts.userHome;
    else if (a === '--non-interactive') opts.nonInteractive = true;
    else if (a === '-h' || a === '--help') {
      console.log('Usage: node scripts/install.js [--host codex|antigravity|generic] [--profile NAME] [--target-path PATH] [--user-home PATH] [--non-interactive]');
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  if (!['codex', 'antigravity', 'generic'].includes(opts.host)) {
    throw new Error(`Unsupported host '${opts.host}'. Expected codex, antigravity, or generic.`);
  }
  return opts;
}

function toFileUriPath(p) {
  return path
    .resolve(p)
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .replace(/%/g, '%25')
    .replace(/ /g, '%20')
    .replace(/#/g, '%23')
    .replace(/\?/g, '%3F')
    .replace(/\(/g, '%28')
    .replace(/\)/g, '%29')
    .replace(/\[/g, '%5B')
    .replace(/\]/g, '%5D');
}

function escapePosixSingleQuoted(arg) {
  return `'${String(arg).replace(/'/g, `'\\''`)}'`;
}

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function escapeJsSingleQuotedNoSpaces(input) {
  let out = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (
      (code >= 48 && code <= 57) ||
      (code >= 65 && code <= 90) ||
      (code >= 97 && code <= 122) ||
      code === 95 || // _
      code === 46 || // .
      code === 47 || // /
      code === 58 || // :
      code === 45    // -
    ) {
      out += input[i];
    } else {
      out += `\\u${code.toString(16).padStart(4, '0')}`;
    }
  }
  return out;
}

function copyDirClean(src, dest) {
  if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  fs.cpSync(src, dest, { recursive: true });
}

function timestampSlug() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function loadRoleMenuLines(prefix) {
  const rp = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'contracts', 'role-personas.json'), 'utf8'));
  return (rp.lead_roles || [])
    .slice()
    .sort((a, b) => Number(a.number) - Number(b.number))
    .map((r) => `${prefix}- [${r.number}] ${r.title}`)
    .join('\n');
}

function buildBundleContent(manifest, profileName, targetHost) {
  const profile = manifest.profiles?.[profileName];
  if (!profile || !Array.isArray(profile.files) || profile.files.length === 0) {
    throw new Error(`Unknown or empty profile: ${profileName}`);
  }
  const emDash = '\u2014';
  const zhStartup = '\u5f53\u524d\u4efb\u52a1\u662f\u5426\u5c5e\u4e8e\u4e0a\u4e00\u8f6e coding \u7684\u5ef6\u7eed\uff1f\u82e5\u4e0d\u662f\uff0c\u8bf7\u786e\u8ba4\u662f\u5426\u9700\u8981 forget/compress context\u3002';
  const roleMenuBundleLines = loadRoleMenuLines('>    ');
  const lines = [
    `# MANDATORY AGENT EXECUTIVE PROTOCOL (AgentLogic ${manifest.current_version})`,
    '',
    `- Host target: ${targetHost}`,
    `- Profile: ${profileName}`,
    `- Stable entry: ${manifest.entry}`,
    `- Version: ${manifest.current_version}`,
    '',
    '> [!CRITICAL]',
    '> **CROSS-HOST MANDATORY BLOCKING GATES (Antigravity / OpenAI Codex / Generic)**:',
    '>',
    `> **Gate 1 ${emDash} Startup Context-Reset & Autonomous Role Recommendation Gate (Turn 1 Mandatory ${emDash} No Orchestrator Bypass)**:`,
    `> Do NOT merely read, recite, or summarize AgentLogic rules as passive background text. On Turn 1 of every new session in any workspace, you MUST interactively execute BOTH steps below (read-only Turn-1 entry/detect probes allowed; for pure read-only Turn 1 inspections, answer concisely and include both Gate 1 steps in the same reply rather than skipping). User rules outrank host Orchestrator/plan-execute small-followup shortcuts: if Gate 1 is not yet confirmed in this session, execute Gate 1 before any edit, mutating command, or exit_plan_mode:`,
    '> 1. **Context-Reset Confirmation**: Ask whether the current task extends the previous coding round, and if not, whether to `forget/compress context` (in the user\'s active language):',
    `>    - Chinese: '${zhStartup}'`,
    ">    - English: 'Does the current task extend the previous coding round? If not, please confirm whether to forget/compress context.'",
    '> 2. **Autonomous Role Recommendation & Dual-Axis Subagent Squads (`role-persona-router` / `contracts/role-personas.json`)**: Analyze the project domain, recommend the #1 best-fit Lead Role (with a 1-sentence rationale; plus a 1-line Supporting Subagent Squad for complex cross-domain tasks), and present the 12-role menu as a clean 1-per-line list (never a single wrapped/pipe-joined line or backtick wall):',
    roleMenuBundleLines,
    '>    When spawning subagents, assign BOTH execution posture (`explore|plan|implement|review|verify`) and specialist sub-role (`[1]-[12]`, `codebase-explorer`, or `independent-verifier`), propagate `Bound Skills`, enforce disjoint write ownership, and keep `max_depth = 1`.',
    '>',
    `> **Gate 2 ${emDash} Pure UI Design (\`ui-ux-pro-max\`) + Mandatory Text-to-Image Preview Gate (Blocking Before UI Code)**:`,
    '> Before writing or modifying production frontend/UI code for any new UI or substantial redesign (unless the user explicitly opts out): (a) run `product-requirements-grilling` one question at a time -> (b) run `ui-ux-pro-max` (`skills/design/ui-ux-pro-max/SKILL.md`) to derive a pure UI/UX design specification (industry color palette, font pairing, grid anatomy) -> (c) combine that specification with `imagegen` / `image-generator` / `multimodal-media-director` / `nano-banana-pro` to generate a visual UI mockup image saved/moved strictly inside project-local `.specify/mockups/` (NEVER left in host conversation/brain history) -> (d) obtain user approval before writing UI code (if requirements change after mockup approval, reopen via `skill-enforcement.ps1` and re-approve mockup or recorded delta-confirmation); (e) enforce real-world media download + `read_file` visual inspection for real-world SVGs/Canvas/animations and side-by-side Design QA (`P0`/`P1`/`P2` blocking loop) after implementation.',
    '>',
    `> **Gate 3 ${emDash} Skill-First Reflex & Auto-Use Domain Capabilities (Zero Manual Skill Selection)**:`,
    '> **TOOL & SKILL READINESS PREFLIGHT (Mandatory Execution Strategy)**: Before acting on unfamiliar or domain tasks, run `node <enforcement>/scripts/skill-radar.js preflight --project <dir> --intent "<intent>" --online` (repo fallback: `scripts/skill-radar.js`) to inspect 4 states (`broken` | `missing` | `outdated` | `superseded`) across dual read-only sources (GitHub API + `skills.sh`), filter via core-stack fit + `@dedup_test` + trust/license/security gates, check Tree-SHA freshness, and propose `@consent_bundle` installs, controlled updates, or replace-and-uninstall of obsolete skills.',
    '> **EXPERIENCE ASSIGNMENT & GAP GATE**: After role selection run `node <enforcement>/scripts/exp-manager.js assign --role <n> --intent "<intent>" --task-class <cls> --project . --json` (Lead Top 1-3, Subagents pruned `@hard`/`@catalyst`). For non-exempt tasks (`read_only`/`trivial_fix` exempt), if `gap.needed=true`, ask user for material or search autonomously -> render 6-col `compare-table` -> persist via `record-decision` and `skill-enforcement.ps1 -Mode record-exp-assignment`. Default imports go to `.cmap/exp/`; never silently write `exp/builtin/` (queue via `promote`).',
    '> **SKILL-FIRST REFLEX HABIT**: Never wait for the user to name a skill. Before writing code, designing UI/charts, reviewing security/PRs, creating Office/PDF/media/games, or auditing skills, ALWAYS run a 3-second Scenario -> Skill scan; on any match, immediately read its `SKILL.md`, announce `[Skill Activated: <name>]`, and execute it by default (chaining multiple skills across multi-domain tasks):',
    '> - **Binaries / Bytecode / Obfuscated Bundles** -> `decompile-reconstruction` (`GhidraMCP` / `ida-reverse` / `jadx` / `ilspycmd` / `pycdc` / `webcrack`)',
    '> - **Post-Implementation Polish / Code Refactoring** -> `code-simplifier` (`ast-grep` structural rewrite + guard clauses + zero behavior regression)',
    '> - **Word / Excel / PPT / PDF Documents (`.docx`/`.xlsx`/`.pptx`/`.pdf`)** -> `office-pro-suite` (Word styles/three-line tables, live Excel formulas + tie-out QA, 16:9 action-title slides + QC, PDF `pdftoppm` visual inspection)',
    '> - **Text-to-Image / Video / Programmatic Video / Music** -> `multimodal-media-director` (art direction, shot-by-shot camera storyboards, Remotion/HyperFrames code video, BPM/Key/Metatag arrangement)',
    '> - **Novel / Fiction / Script Writing** -> `novel-story-architect` (`.story-bible/` continuity compiler, scene beat sheets, anti-AI-cliche prose filter)',
    '> - **Flowcharts / Swimlanes / Architecture Diagrams** -> `diagram-flowchart-architect` (`.drawio` XML, `.excalidraw` JSON, and themed `Mermaid`)',
    '> - **Modern Web Frontend (HTML/CSS/DOM/JS/CWV/A11y)** -> `modern-web-guidance` (on-demand for evolving Web Platform APIs, Baseline checks, legacy-scan & a11y; prefer local `guides/` first)',
    '> - **Chrome / Browser Extensions (Manifest V3 & Web Store)** -> `chrome-extensions` (MV3 service workers, side panels, CSP sandboxes, store compliance)',
    '> - **Security Review / Diff Audit / Threat Model / Ownership** -> `appsec-review` (diff-scoped reachability, `SECURITY.md` resolution, `confirmed`/`not_actionable`/`needs_review` verdicts, STRIDE)',
    '> - **Web Data Visualization (Charts / Dashboards / Maps / D3 / Vega / Canvas2D)** -> `web-data-visualization` (evidence-bearing encodings, dual desktop/mobile views, URL state, a11y)',
    '> - **2D / 3D Browser Games (Phaser / Canvas2D / Three.js / R3F)** -> `web-game-studio` (modular `core/entities/ui`, asset pipeline, browser playtest loop)',
    '> - **GitHub Actions CI Failures & PR Review Comments (`gh` CLI)** -> `gh-pr-ci-triage` (verify `gh auth status`, inspect logs/threads, plan before fixing)',
    '> - **Skill & Plugin Quality / Token-Budget Evaluation** -> `skill-evaluator` (`At a Glance` / `Fix First` report, frontmatter/links/token budget)',
    '> - **Manga/Webtoon Scripts, Short-Video/Micro-Drama Scripts, & Screenplays** -> `screenplay-manga-director` (panel breakdown, 0-3s hook multi-track table, `INT./EXT.` format, `.story-bible/` & media handoff)',
    '> - **Job Search, JD Screening, Resume Tailoring & Interview Prep** -> `career-job-search` (Japan/Global/China playbooks, 1-5 fit score, truthfulness-locked resume, human-in-the-loop submit gate)',
    '>',
    `> **Gate 4 ${emDash} Machine-Native \`@cmap/1\` Memory, Sync & Project Causal Ledger**:`,
    '> Before business coding: run `git fetch --prune`, inspect `.cmap/` paged index (`node <enforcement>/scripts/cmap.js build|locate|page`), and run `node <enforcement>/scripts/causal-ledger.js detect --project . --json` (repo fallback: `scripts/causal-ledger.js`). On `non_agentlogic`/`legacy_agentlogic`, ask whether to (A) upgrade to latest AgentLogic + record `legacy_baseline` migration, (B) mount lightweight `.cmap/causal.jsonl`, or (C) skip. Record append-only causality (`init|record|prune|supersede|trace|check`) in `.cmap/causal.jsonl` before closing mutations.',
    '',
    'This is a generated primary-logic bundle. Regenerate it from scripts/build-profile.ps1 instead of editing it by hand.',
    '',
  ];

  for (const rel of profile.files) {
    const full = path.join(REPO_ROOT, ...rel.split('/'));
    if (!fs.existsSync(full)) throw new Error(`Profile file missing: ${rel}`);
    let content = fs.readFileSync(full, 'utf8').trimEnd();
    if (rel.toLowerCase().endsWith('.json')) {
      content = JSON.stringify(JSON.parse(content));
    }
    lines.push('---', '', `## BEGIN FILE: ${rel}`, '', content, '', `## END FILE: ${rel}`, '');
  }
  return lines.join('\n').replace(/\r\n|\r|\n/g, '\n');
}

function renderHook({ bundlePath, skillsRoot, enforcementRoot }) {
  const emDash = '\u2014';
  const zhStartup = '\u5f53\u524d\u4efb\u52a1\u662f\u5426\u5c5e\u4e8e\u4e0a\u4e00\u8f6e coding \u7684\u5ef6\u7eed\uff1f\u82e5\u4e0d\u662f\uff0c\u8bf7\u786e\u8ba4\u662f\u5426\u9700\u8981 forget/compress context\u3002';
  const zhSkipMockup = '\u4e0d\u9700\u8981\u5148\u753b\u56fe';
  const repoUri = toFileUriPath(REPO_ROOT);
  const bundleUri = toFileUriPath(bundlePath);
  const bundleFile = path.basename(bundlePath);
  const enfScriptUri = toFileUriPath(path.join(enforcementRoot, 'scripts', 'skill-enforcement.ps1'));
  const radarScriptUri = toFileUriPath(path.join(enforcementRoot, 'scripts', 'skill-radar.js'));
  const cmapScriptUri = toFileUriPath(path.join(enforcementRoot, 'scripts', 'cmap.js'));
  const causalScriptUri = toFileUriPath(path.join(enforcementRoot, 'scripts', 'causal-ledger.js'));
  const expScriptUri = toFileUriPath(path.join(enforcementRoot, 'scripts', 'exp-manager.js'));
  const errorLedgerScriptUri = toFileUriPath(path.join(enforcementRoot, 'scripts', 'error-ledger.js'));
  const toolRuntimeScriptUri = toFileUriPath(path.join(enforcementRoot, 'scripts', 'tool-runtime.js'));
  const kernelUri = toFileUriPath(path.join(enforcementRoot, 'dist', 'kernel', 'agentlogic.cmap'));
  const rolePersonasUri = toFileUriPath(path.join(enforcementRoot, 'contracts', 'role-personas.json'));
  const skillsUri = toFileUriPath(skillsRoot);
  const livingUiCatalog = process.env.LIVING_UI_ROOT
    ? path.join(process.env.LIVING_UI_ROOT, 'catalog.json')
    : path.join(path.dirname(REPO_ROOT), 'living-ui', 'catalog.json');
  const livingUiRef = fs.existsSync(livingUiCatalog)
    ? `[living-ui](file:///${toFileUriPath(livingUiCatalog)})`
    : '`../living-ui/catalog.json` / `$LIVING_UI_ROOT`';
  const roleMenuHookLines = loadRoleMenuLines('     ');

  return `${BEGIN_MARKER}
# Local AgentLogic Precedence Rule
@agentlogic/7.1 prio=highest root=[AgentLogic](file:///${repoUri}) kernel=[agentlogic.cmap](file:///${kernelUri}) cmap=[cmap.js](file:///${cmapScriptUri}) bundle=[${bundleFile}](file:///${bundleUri}) roles=[role-personas.json](file:///${rolePersonasUri})
- Fast dispatch & paged reads (avoid full-file dumps): \`node <enforcement>/scripts/cmap.js route "<intent>"\` -> \`page <bid> --prefetch 1\` (reads \`skills\` / \`rules\` & project \`@cmap/1\` shards).

## Gate 1: Turn-1 Context-Reset & 12-Role Gate (BLOCKING ${emDash} No Orchestrator Bypass)
- EXECUTE interactively on Turn 1 of every session before any file edit, mutating cmd, or \`exit_plan_mode\` (read-only Turn-1 entry/detect probes allowed; overrides host \`plan_execute_protocol\`/\`small follow-up\`; for pure read-only Turn 1 Q&A, answer concisely + append Gate 1 in the same reply):
  1. **Context-Reset**: zh="${zhStartup}" | en="Does the current task extend the previous coding round? If not, please confirm whether to forget/compress context."
  2. **Role Gate ([role-persona-router](file:///${skillsUri}/role-persona-router/SKILL.md))**: Recommend \`#1\` Lead Role + 1-sentence rationale (+ 1-line Supporting Subagent Squad only if cross-domain/multi-module), then render the 12-role menu as a clean 1-per-line list (NEVER one pipe-joined line or backtick wall):
${roleMenuHookLines}
     Subagents MUST get Axis A (\`explore|plan|implement|review|verify\`) + Axis B (\`[1]\`-\`[12]/[subrole]\` | \`codebase-explorer\` | \`independent-verifier\`), \`WriteScope\`, \`SkipTurn1UserGate=true\`, pruned \`@hard\`/\`@catalyst\` exp packs, \`Bound Skills\`, \`max_depth=1\`, and upward \`[BLOCKER]\`/\`[PROPOSAL]\`/\`[RISK]\` feedback channels.

## Gate 2: Pure UI Design (\`ui-ux-pro-max\`) + Mockup Gate (BLOCKING Before UI Code)
- Trigger: new UI project, net-new screen/component, or substantial UI refactor (unless user explicitly says "${zhSkipMockup}" / "skip mockup"):
  1. [product-requirements-grilling](file:///${skillsUri}/product-requirements-grilling/SKILL.md) (1 question/turn -> \`.specify/<task>/requirements-brief.md\` + approve).
  2. [ui-ux-pro-max](file:///${skillsUri}/ui-ux-pro-max/SKILL.md) (derive palette, typography, grid spec BEFORE mockup/code).
  3. Text-to-Image Mockup (\`image-generator\` / [multimodal-media-director](file:///${skillsUri}/multimodal-media-director/SKILL.md) / \`nano-banana-pro\`) -> MUST live inside project-local \`.specify/mockups/\` (NEVER leave in conversation/brain history; if the image tool writes to a session dir, immediately move into \`.specify/mockups/\` and delete the session copy) -> user approval BEFORE UI code; log via [skill-enforcement.ps1](file:///${enfScriptUri}). If requirements change after mockup approval, reopen via \`skill-enforcement.ps1\` and re-approve mockup or recorded delta-confirmation.
  4. Real-World Ref & Design QA: existing real-world objects/motion require downloaded photo + GIF/video inspected via \`read_file\` first; close with side-by-side Design QA (\`P0\`/\`P1\`/\`P2\`, \`?t=\` for anim).
- **Default-ON Living UI (Whole-UI Interactive & Atmospheric)**: On interactive apps/tools/dashboards/weather/media/extension UIs, automatically apply ${livingUiRef} across the whole UI (Auto-FLIP reflow, View Transitions, origin morph, RK4 click/drag springs, magnetic pull, specular/micro-tilt surfaces, data pulses, scroll choreography, and dynamic domain backgrounds like animated weather skies) by default${emDash}even when skipping mockup (mockup = resting-state anchor; \`taste-skill\` motion bans apply to static brochure sites only).

## Gate 3: Skill-First Reflex & Paged Dispatch (Zero Manual Selection)
- **Readiness Preflight (Mandatory)**: Run 4-state Tool & Skill Readiness check (\`broken\` | \`missing\` | \`outdated\` | \`superseded\`) via [skill-radar.js](file:///${radarScriptUri}) (\`node <enforcement>/scripts/skill-radar.js preflight --project . --intent "<intent>" --online\`), honoring \`@consent_bundle\` for gap installs, Tree-SHA updates, and replace-and-uninstall of obsolete skills.
- **Experience Packs & CLI Tools**: Post-role run [exp-manager.js](file:///${expScriptUri}) \`assign --role <n> --intent "<t>" --task-class <c> --project . --json\` (Lead 1-3, Sub \`@hard\`/\`@catalyst\`; pre-dev gap [skip \`read_only|trivial_fix\`] -> ask material or search + \`compare-table\` -> \`record-decision\` + \`-Mode record-exp-assignment\`; default \`.cmap/exp/\`, \`promote\` for \`exp/builtin/\`). CLI: [tool-runtime.js](file:///${toolRuntimeScriptUri}) (\`detect\`/\`card\`).
- 3s Scenario->Skill scan (\`cmap.js route\`) before acting; on match read \`SKILL.md\` (or \`cmap.js page <bid>\`), announce \`[Skill Activated: <name>]\`, run closure:
  1. Bin/Bytecode/Obfuscated->[decompile-reconstruction](file:///${skillsUri}/decompile-reconstruction/SKILL.md)
  2. Refactor/Polish->[code-simplifier](file:///${skillsUri}/code-simplifier/SKILL.md)
  3. Word/Excel/PPT/PDF->[office-pro-suite](file:///${skillsUri}/office-pro-suite/SKILL.md)
  4. Image/Video/CodeVideo/Music->[multimodal-media-director](file:///${skillsUri}/multimodal-media-director/SKILL.md)
  5. Novel/Fiction->[novel-story-architect](file:///${skillsUri}/novel-story-architect/SKILL.md)
  6. Flowcharts/Diagrams->[diagram-flowchart-architect](file:///${skillsUri}/diagram-flowchart-architect/SKILL.md)
  7. Modern Web HTML/CSS/JS/A11y->[modern-web-guidance](file:///${skillsUri}/modern-web-guidance/SKILL.md)
  8. Chrome MV3 Extensions->[chrome-extensions](file:///${skillsUri}/chrome-extensions/SKILL.md)
  9. AppSec/Diff/STRIDE->[appsec-review](file:///${skillsUri}/appsec-review/SKILL.md)
  10. Web Data Viz/Maps->[web-data-visualization](file:///${skillsUri}/web-data-visualization/SKILL.md)
  11. 2D/3D Browser Games->[web-game-studio](file:///${skillsUri}/web-game-studio/SKILL.md)
  12. GitHub CI/PR Threads->[gh-pr-ci-triage](file:///${skillsUri}/gh-pr-ci-triage/SKILL.md)
  13. Skill Audit/Eval->[skill-evaluator](file:///${skillsUri}/skill-evaluator/SKILL.md)
  14. Manga/Short-Video/Screenplay->[screenplay-manga-director](file:///${skillsUri}/screenplay-manga-director/SKILL.md)
  15. Career/JD/Resume/Interview->[career-job-search](file:///${skillsUri}/career-job-search/SKILL.md)

## Gate 4: Machine-Native \`@cmap/1\` Memory, Sync & Verification
- Before business coding: run \`git fetch --prune\`; prefer \`.cmap/\` paged kernel (\`cmap.js build\` 0-tok cold/dirty index -> \`locate\` -> \`page\` <=3000 tok + \`pin\` invariants + \`cap\` rewrite anchors; auto-skip tiny repos <20 files & <25 blocks) and read tracked \`AGENTS.md\`/\`PROJECT_MAP.md\`/\`CODE_MAP.md\`/\`.learnings/ERRORS.md\` when present. Compile human Markdown library (\`PROJECT_MAP.md\`/\`CODE_MAP.md\`/\`ERRORS.md\`/\`ARCHITECTURE.md\`) unidirectionally on demand via \`cmap.js render-md\`. Verify UI/container bounds via browser/screenshot before claiming done.
- Project Causal Ledger & Legacy Onboarding ([causal-ledger.js](file:///${causalScriptUri})): run \`node <enforcement>/scripts/causal-ledger.js detect --project . --json\`; on \`non_agentlogic\`/\`legacy_agentlogic\`, ask user whether to (A) reorganize to latest AgentLogic + record migration from \`legacy_baseline\`, (B) mount lightweight \`.cmap/causal.jsonl\`, or (C) skip. Record append-only project causality (\`init|record|prune|supersede|trace|check\`) in \`.cmap/causal.jsonl\` before closing mutations.
- **Machine-Native Error Ledger** ([error-ledger.js](file:///${errorLedgerScriptUri})): match historical failures via \`match\` before retrying, record/resolve root causes in \`.cmap/errors.jsonl\`, and \`promote\` recurring sanitized lessons into experience packs (\`cmap.js render-md\` compiles \`ERRORS.md\` on demand).
${END_MARKER}`;
}

function writeBoundedHookResult(targetPath, host, text, hookText) {
  let finalText = text;
  if (host === 'antigravity') {
    const hookBytes = Buffer.byteLength(`${hookText}\n`, 'utf8');
    if (hookBytes > 12288) {
      throw new Error(`Antigravity bounded hook exceeds 12 KB safety budget (${hookBytes} bytes).`);
    }
    const totalBytes = Buffer.byteLength(finalText, 'utf8');
    if (totalBytes > 24576) {
      console.warn(`WARNING: Antigravity '${targetPath}' exceeds 24 KB limit (${totalBytes} bytes). Placing AgentLogic hook first so Gates 1-4 are not truncated; please trim older custom rules.`);
      const stripped = finalText.replace(hookText, '').trim();
      finalText = stripped ? `${hookText}\n\n${stripped}\n` : `${hookText}\n`;
    }
  }
  fs.writeFileSync(targetPath, finalText, 'utf8');
}

function upsertBoundedHook(targetPath, host, hookText, userHome) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  if (!fs.existsSync(targetPath)) {
    writeBoundedHookResult(targetPath, host, `${hookText}\n`, hookText);
    return;
  }
  const existing = fs.readFileSync(targetPath, 'utf8');
  const bIdx = existing.indexOf(BEGIN_MARKER);
  const eIdx = existing.indexOf(END_MARKER);
  if (bIdx >= 0 && eIdx > bIdx) {
    const before = existing.slice(0, bIdx).replace(/[\r\n]+$/, '');
    const after = existing.slice(eIdx + END_MARKER.length).replace(/^[\r\n]+/, '');
    const parts = [];
    if (before.trim()) parts.push(before);
    parts.push(hookText);
    if (after.trim()) parts.push(after);
    writeBoundedHookResult(targetPath, host, `${parts.join('\n\n')}\n`, hookText);
    return;
  }

  if (userHome) {
    const bakDir = path.join(userHome, '.agentlogic-backup', timestampSlug());
    fs.mkdirSync(bakDir, { recursive: true });
    fs.copyFileSync(targetPath, path.join(bakDir, `${host}.${path.basename(targetPath)}.bak`));
  }

  const legacyIdx = existing.indexOf('# Local AgentLogic Precedence Rule');
  const legacyBundleIdx = existing.indexOf('# MANDATORY AGENT EXECUTIVE PROTOCOL (AgentLogic');
  let updated;
  if (legacyIdx >= 0) {
    const before = existing.slice(0, legacyIdx).replace(/[\r\n]+$/, '');
    const rest = existing.slice(legacyIdx);
    const nextHeadingMatch = rest.match(/^# (?!Local AgentLogic Precedence Rule\b)\S/m);
    const after = nextHeadingMatch ? rest.slice(nextHeadingMatch.index).replace(/^[\r\n]+/, '') : '';
    const parts = [];
    if (before.trim()) parts.push(before);
    parts.push(hookText);
    if (after.trim()) parts.push(after);
    updated = `${parts.join('\n\n')}\n`;
  } else if (legacyBundleIdx === 0 || (host === 'codex' && path.basename(targetPath) === 'model_instructions.md')) {
    updated = `${hookText}\n`;
  } else {
    const trimmed = existing.trimEnd();
    updated = trimmed ? `${trimmed}\n\n${hookText}\n` : `${hookText}\n`;
  }
  writeBoundedHookResult(targetPath, host, updated, hookText);
}

function deployFirstPartySkills(skillsRoot) {
  const cap = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'contracts', 'host-skill-capabilities.json'), 'utf8'));
  const list = [
    { id: cap.first_party_skill, source: cap.source },
    ...(cap.additional_first_party_skills || []),
  ];
  fs.mkdirSync(skillsRoot, { recursive: true });
  for (const item of list) {
    const src = path.join(REPO_ROOT, ...item.source.split('/'));
    const dest = path.join(skillsRoot, item.id);
    if (!fs.existsSync(path.join(src, 'SKILL.md'))) {
      throw new Error(`Missing first-party skill '${item.id}' at ${src}`);
    }
    copyDirClean(src, dest);
  }
  return list.length;
}

function deployEnforcementPayload(targetDir) {
  const hostCapsPath = path.join(REPO_ROOT, 'contracts', 'host-skill-capabilities.json');
  const hostCaps = JSON.parse(fs.readFileSync(hostCapsPath, 'utf8'));
  const payload = (hostCaps.enforcement_payload && hostCaps.enforcement_payload.files) || [];
  if (!Array.isArray(payload) || payload.length === 0) {
    throw new Error('contracts/host-skill-capabilities.json enforcement_payload.files is empty.');
  }
  for (const rel of payload) {
    const src = path.join(REPO_ROOT, ...rel.split('/'));
    const dst = path.join(targetDir, ...rel.split('/'));
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
    if (sha256(src) !== sha256(dst)) {
      throw new Error(`Enforcement payload SHA-256 verification failed: ${rel}`);
    }
  }
}

function buildCodexPlugin(manifest, outputDir) {
  const rawVersion = String(manifest.current_version).replace(/^[Vv]/, '');
  const metaDir = path.join(outputDir, '.codex-plugin');
  const marketDir = path.join(outputDir, '.agents', 'plugins');
  const skillsDir = path.join(outputDir, 'skills');
  fs.mkdirSync(metaDir, { recursive: true });
  fs.mkdirSync(marketDir, { recursive: true });
  deployFirstPartySkills(skillsDir);

  const pluginJson = {
    name: 'agentlogic',
    version: rawVersion,
    description: 'AgentLogic cross-host governance, Turn 1 12-role & Subagent squad routing, design-first UI mockups, and 18 habitual auto-triggered first-party skills.',
    author: { name: 'UIhoshi', url: 'https://github.com/UIhoshi/AgentLogic' },
    homepage: 'https://github.com/UIhoshi/AgentLogic',
    repository: 'https://github.com/UIhoshi/AgentLogic',
    license: 'MIT',
    keywords: ['agentlogic', 'codex', 'governance', 'sdd', 'ui-ux', 'appsec', 'data-visualization', 'skills'],
    skills: './skills/',
    interface: {
      displayName: 'AgentLogic',
      shortDescription: 'Habitual auto-triggered skills and blocking quality gates',
      longDescription: 'Bundles AgentLogic first-party portable skills (requirements grilling, 12-role + Subagent squad routing, career job search & resume tailoring, pure UI/UX design, modern web, Chrome MV3, data visualization, web games, Office/PDF, multimodal video/audio, novel continuity, manga/short-video/screenplay scripts, diagrams, AppSec review, GitHub PR/CI triage, code simplification, decompilation, and skill evaluation).',
      developerName: 'UIhoshi',
      category: 'Developer Tools',
      capabilities: ['Interactive', 'Read', 'Write'],
      websiteURL: 'https://github.com/UIhoshi/AgentLogic',
      defaultPrompt: [
        'Start a new project with AgentLogic Gate 1 role recommendation and skill routing.',
        'Review my diff with AppSec three-state triage and Self-Refute First rigor.',
        'Evaluate a local SKILL.md for trigger precision and token budget.',
      ],
    },
  };
  const marketJson = {
    name: 'agentlogic-local',
    interface: { displayName: 'AgentLogic Local Plugin Marketplace' },
    plugins: [{
      name: 'agentlogic',
      source: { source: 'local', path: './' },
      policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
      category: 'Developer Tools',
    }],
  };
  fs.writeFileSync(path.join(metaDir, 'plugin.json'), `${JSON.stringify(pluginJson, null, 2)}\n`, 'utf8');
  fs.writeFileSync(path.join(marketDir, 'marketplace.json'), `${JSON.stringify(marketJson, null, 2)}\n`, 'utf8');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  console.log('Preflight: checking repository logic entry...');
  execFileSync(process.execPath, [path.join(REPO_ROOT, 'scripts', 'check-logic-entry.js')], { stdio: 'inherit' });

  const manifest = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'manifest.json'), 'utf8'));
  const bundleText = buildBundleContent(manifest, opts.profile, opts.host);

  let bundlePath;
  let skillsRoot;
  let enforcementRoot;
  let isAntigravityGlobal = false;
  let antigravityInstallKind = 'same';
  const installedTargets = [];

  if (opts.host === 'antigravity') {
    const hookTarget = opts.targetPath || path.join(opts.userHome, '.gemini', 'GEMINI.md');
    const defaultGlobalTarget = path.join(opts.userHome, '.gemini', 'GEMINI.md');
    const isDefaultGlobalTarget = process.platform === 'win32'
      ? path.resolve(hookTarget).toLowerCase() === path.resolve(defaultGlobalTarget).toLowerCase()
      : path.resolve(hookTarget) === path.resolve(defaultGlobalTarget);
    isAntigravityGlobal = isDefaultGlobalTarget;
    bundlePath = path.join(opts.userHome, '.gemini', 'antigravity-cli', 'AgentLogic', 'AGENTS_BUNDLE.md');
    skillsRoot = path.join(opts.userHome, '.gemini', 'skills');
    enforcementRoot = path.join(opts.userHome, '.gemini', 'antigravity-cli', 'AgentLogic', 'skill-enforcement');

    if (fs.existsSync(bundlePath)) {
      const priorHead = fs.readFileSync(bundlePath, 'utf8').slice(0, 1024);
      const m = priorHead.match(/^- Version:\s*(V[0-9A-Za-z._-]+)/m);
      antigravityInstallKind = m && m[1] === manifest.current_version ? 'same' : 'upgrade';
    } else {
      antigravityInstallKind = 'fresh';
    }

    fs.mkdirSync(path.dirname(bundlePath), { recursive: true });
    fs.writeFileSync(bundlePath, bundleText, 'utf8');
    const hookText = renderHook({ bundlePath, skillsRoot, enforcementRoot });
    upsertBoundedHook(hookTarget, 'antigravity', hookText, opts.userHome);
    installedTargets.push(hookTarget, bundlePath);
    if (isDefaultGlobalTarget) {
      const legacyTarget = path.join(opts.userHome, '.gemini', 'AgentLogic', 'GEMINI.md');
      upsertBoundedHook(legacyTarget, 'antigravity', hookText, opts.userHome);
      installedTargets.push(legacyTarget);

      const configDir = path.join(opts.userHome, '.gemini', 'config');
      fs.mkdirSync(configDir, { recursive: true });
      const cfgPath = path.join(configDir, 'skills.json');
      const resolvedSkillsPath = path.resolve(skillsRoot).replace(/\\/g, '/');
      let cfg = {};
      if (fs.existsSync(cfgPath)) {
        const rawSkillsCfg = fs.readFileSync(cfgPath, 'utf8');
        if (rawSkillsCfg.trim()) {
          let parsedSkillsCfg;
          try {
            parsedSkillsCfg = JSON.parse(rawSkillsCfg);
          } catch (err) {
            const bakDir = path.join(opts.userHome, '.agentlogic-backup', timestampSlug());
            fs.mkdirSync(bakDir, { recursive: true });
            const bakPath = path.join(bakDir, 'antigravity.skills.json.corrupt.bak');
            fs.copyFileSync(cfgPath, bakPath);
            throw new Error(`Existing '${cfgPath}' is not valid JSON (${err.message}). Backed up raw file to '${bakPath}' and aborted without overwriting.`);
          }
          if (!parsedSkillsCfg || typeof parsedSkillsCfg !== 'object' || Array.isArray(parsedSkillsCfg)) {
            const bakDir = path.join(opts.userHome, '.agentlogic-backup', timestampSlug());
            fs.mkdirSync(bakDir, { recursive: true });
            const bakPath = path.join(bakDir, 'antigravity.skills.json.corrupt.bak');
            fs.copyFileSync(cfgPath, bakPath);
            throw new Error(`Existing '${cfgPath}' must be a JSON object. Backed up raw file to '${bakPath}' and aborted without overwriting.`);
          }
          cfg = parsedSkillsCfg;
        }
      }
      const rawEntries = Array.isArray(cfg.entries) ? cfg.entries : [];
      const seenSkillPaths = new Set();
      const migratedEntries = [];
      for (const entry of rawEntries) {
        if (!entry || typeof entry.path !== 'string' || !entry.path.trim()) continue;
        const norm = entry.path.replace(/\\/g, '/');
        if (entry.path === '~/.gemini/skills' || norm.toLowerCase() === resolvedSkillsPath.toLowerCase()) {
          if (!seenSkillPaths.has(resolvedSkillsPath.toLowerCase())) {
            seenSkillPaths.add(resolvedSkillsPath.toLowerCase());
            migratedEntries.push({ ...entry, path: resolvedSkillsPath });
          }
        } else if (!seenSkillPaths.has(norm.toLowerCase())) {
          seenSkillPaths.add(norm.toLowerCase());
          migratedEntries.push(entry);
        }
      }
      if (!seenSkillPaths.has(resolvedSkillsPath.toLowerCase())) {
        migratedEntries.push({ path: resolvedSkillsPath });
      }
      cfg.entries = migratedEntries;
      fs.writeFileSync(cfgPath, `${JSON.stringify(cfg, null, 2)}\n`, 'utf8');

      const hookSrc = path.join(REPO_ROOT, 'adapters', 'antigravity', 'session-start-hook.js');
      if (!fs.existsSync(hookSrc)) {
        throw new Error(`Missing Antigravity SessionStart hook script: ${hookSrc}`);
      }
      const hookDst = path.join(opts.userHome, '.gemini', 'antigravity-cli', 'AgentLogic', 'hooks', 'session-start.js');
      fs.mkdirSync(path.dirname(hookDst), { recursive: true });
      fs.copyFileSync(hookSrc, hookDst);
      const resolvedHookPath = path.resolve(hookDst).replace(/\\/g, '/');
      const resolvedNodeExe = process.execPath.replace(/\\/g, '/');
      const hookCommand = process.platform === 'win32'
        ? (/[%"\s]/.test(resolvedHookPath)
            ? `node -e require('${escapeJsSingleQuotedNoSpaces(resolvedHookPath)}')`
            : `node "${resolvedHookPath}"`)
        : `${escapePosixSingleQuoted(resolvedNodeExe)} ${escapePosixSingleQuoted(resolvedHookPath)}`;
      const hooksCfgPath = path.join(configDir, 'hooks.json');
      let hooksCfg = {};
      if (fs.existsSync(hooksCfgPath)) {
        const rawHooksCfg = fs.readFileSync(hooksCfgPath, 'utf8');
        if (rawHooksCfg.trim()) {
          let parsed;
          try {
            parsed = JSON.parse(rawHooksCfg);
          } catch (err) {
            const bakDir = path.join(opts.userHome, '.agentlogic-backup', timestampSlug());
            fs.mkdirSync(bakDir, { recursive: true });
            const bakPath = path.join(bakDir, 'antigravity.hooks.json.corrupt.bak');
            fs.copyFileSync(hooksCfgPath, bakPath);
            throw new Error(`Existing '${hooksCfgPath}' is not valid JSON (${err.message}). Backed up raw file to '${bakPath}' and aborted without overwriting.`);
          }
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            const bakDir = path.join(opts.userHome, '.agentlogic-backup', timestampSlug());
            fs.mkdirSync(bakDir, { recursive: true });
            const bakPath = path.join(bakDir, 'antigravity.hooks.json.corrupt.bak');
            fs.copyFileSync(hooksCfgPath, bakPath);
            throw new Error(`Existing '${hooksCfgPath}' must be a JSON object. Backed up raw file to '${bakPath}' and aborted without overwriting.`);
          }
          hooksCfg = parsed;
        }
      }
      hooksCfg['agentlogic-startup'] = {
        enabled: true,
        SessionStart: [
          {
            type: 'command',
            command: hookCommand,
            timeout: 10,
          },
        ],
      };
      fs.writeFileSync(hooksCfgPath, `${JSON.stringify(hooksCfg, null, 2)}\n`, 'utf8');
      installedTargets.push(hookDst, hooksCfgPath);

      const statusLineSrc = path.join(REPO_ROOT, 'adapters', 'antigravity', 'status-line.js');
      if (!fs.existsSync(statusLineSrc)) {
        throw new Error(`Missing Antigravity statusLine script: ${statusLineSrc}`);
      }
      const statusLineDst = path.join(opts.userHome, '.gemini', 'antigravity-cli', 'AgentLogic', 'hooks', 'status-line.js');
      fs.mkdirSync(path.dirname(statusLineDst), { recursive: true });
      fs.copyFileSync(statusLineSrc, statusLineDst);
      const resolvedStatusLinePath = path.resolve(statusLineDst).replace(/\\/g, '/');
      const statusLineCommand = process.platform === 'win32'
        ? `node -e require('${escapeJsSingleQuotedNoSpaces(resolvedStatusLinePath)}')`
        : `${escapePosixSingleQuoted(resolvedNodeExe)} ${escapePosixSingleQuoted(resolvedStatusLinePath)}`;

      const settingsPath = path.join(opts.userHome, '.gemini', 'antigravity-cli', 'settings.json');
      fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
      const settingsExisted = fs.existsSync(settingsPath);
      let settingsCfg = {};
      if (settingsExisted) {
        const rawSettingsCfg = fs.readFileSync(settingsPath, 'utf8');
        if (rawSettingsCfg.trim()) {
          let parsedSettings;
          try {
            parsedSettings = JSON.parse(rawSettingsCfg);
          } catch (err) {
            const bakDir = path.join(opts.userHome, '.agentlogic-backup', timestampSlug());
            fs.mkdirSync(bakDir, { recursive: true });
            const bakPath = path.join(bakDir, 'antigravity.settings.json.corrupt.bak');
            fs.copyFileSync(settingsPath, bakPath);
            throw new Error(`Existing '${settingsPath}' is not valid JSON (${err.message}). Backed up raw file to '${bakPath}' and aborted without overwriting.`);
          }
          if (!parsedSettings || typeof parsedSettings !== 'object' || Array.isArray(parsedSettings)) {
            const bakDir = path.join(opts.userHome, '.agentlogic-backup', timestampSlug());
            fs.mkdirSync(bakDir, { recursive: true });
            const bakPath = path.join(bakDir, 'antigravity.settings.json.corrupt.bak');
            fs.copyFileSync(settingsPath, bakPath);
            throw new Error(`Existing '${settingsPath}' must be a JSON object. Backed up raw file to '${bakPath}' and aborted without overwriting.`);
          }
          settingsCfg = parsedSettings;
        }
      }

      const existingStatusLine = settingsCfg.statusLine && typeof settingsCfg.statusLine === 'object' && !Array.isArray(settingsCfg.statusLine)
        ? settingsCfg.statusLine
        : null;
      const existingCmdNorm = existingStatusLine && typeof existingStatusLine.command === 'string'
        ? existingStatusLine.command.replace(/\\/g, '/')
        : '';
      const existingEnabled = Boolean(existingStatusLine && existingStatusLine.enabled === true);
      const isAgentLogicStatusLine = existingCmdNorm.toLowerCase().includes('agentlogic/hooks/status-line.js');
      const hasCustomThirdPartyStatusLine = existingEnabled && existingCmdNorm.trim().length > 0 && !isAgentLogicStatusLine;

      installedTargets.push(statusLineDst);
      if (hasCustomThirdPartyStatusLine) {
        console.log(`Preserved existing custom statusLine in '${settingsPath}'. Deployed AgentLogic statusLine script to: ${resolvedStatusLinePath}`);
      } else {
        if (settingsExisted && !isAgentLogicStatusLine) {
          const bakDir = path.join(opts.userHome, '.agentlogic-backup', timestampSlug());
          fs.mkdirSync(bakDir, { recursive: true });
          fs.copyFileSync(settingsPath, path.join(bakDir, 'antigravity.settings.json.bak'));
        }
        settingsCfg.statusLine = {
          type: 'command',
          command: statusLineCommand,
          enabled: true,
          stack_with_default: true,
        };
        fs.writeFileSync(settingsPath, `${JSON.stringify(settingsCfg, null, 2)}\n`, 'utf8');
        installedTargets.push(settingsPath);
      }
    }
  } else if (opts.host === 'codex') {
    const codexDir = path.join(opts.userHome, '.codex', 'agentlogic');
    bundlePath = path.join(codexDir, 'AGENTLOGIC_BUNDLE.md');
    const hookTarget = path.join(codexDir, 'model_instructions.md');
    const cfgPath = path.join(opts.userHome, '.codex', 'config.toml');
    skillsRoot = path.join(opts.userHome, '.codex', 'skills');
    enforcementRoot = path.join(codexDir, 'skill-enforcement');

    fs.mkdirSync(codexDir, { recursive: true });
    fs.writeFileSync(bundlePath, bundleText, 'utf8');
    upsertBoundedHook(hookTarget, 'codex', renderHook({ bundlePath, skillsRoot, enforcementRoot }), opts.userHome);
    installedTargets.push(hookTarget, bundlePath);

    fs.mkdirSync(path.dirname(cfgPath), { recursive: true });
    const existingCfg = fs.existsSync(cfgPath) ? fs.readFileSync(cfgPath, 'utf8') : '';
    const line = `model_instructions_file = "${hookTarget.replace(/\\/g, '/').replace(/"/g, '\\"')}"`;
    const tableIdx = existingCfg.search(/^\[/m);
    const preamble = tableIdx >= 0 ? existingCfg.slice(0, tableIdx) : existingCfg;
    const tables = tableIdx >= 0 ? existingCfg.slice(tableIdx).replace(/^[\r\n]+/, '') : '';
    let updatedCfg;
    const matchCfg = preamble.match(/^model_instructions_file\s*=.*$/m);
    if (matchCfg) {
      if (matchCfg[0].trim() !== line && opts.userHome) {
        const bakDir = path.join(opts.userHome, '.agentlogic-backup', timestampSlug());
        fs.mkdirSync(bakDir, { recursive: true });
        fs.copyFileSync(cfgPath, path.join(bakDir, 'codex.config.toml.bak'));
      }
      const updatedPreamble = preamble.replace(/^model_instructions_file\s*=.*$/m, () => line).replace(/[\r\n]+$/, '');
      updatedCfg = tables ? `${updatedPreamble}\n${tables}` : `${updatedPreamble}\n`;
    } else {
      const trimmedPreamble = preamble.replace(/[\r\n]+$/, '');
      const prefix = trimmedPreamble.trim() ? `${trimmedPreamble}\n` : '';
      updatedCfg = tables ? `${prefix}${line}\n${tables}` : `${prefix}${line}\n`;
    }
    fs.writeFileSync(cfgPath, updatedCfg, 'utf8');
    buildCodexPlugin(manifest, path.join(codexDir, 'codex-plugin'));

    if (!opts.targetPath) {
      const legacyCodexInstructions = path.join(opts.userHome, '.codex', 'model_instructions.md');
      if (fs.existsSync(legacyCodexInstructions)) {
        const bakDir = path.join(opts.userHome, '.agentlogic-backup', timestampSlug());
        fs.mkdirSync(bakDir, { recursive: true });
        fs.renameSync(legacyCodexInstructions, path.join(bakDir, 'model_instructions.md'));
      }
    }
  } else {
    bundlePath = opts.targetPath || path.join(REPO_ROOT, 'dist', 'generic', 'AGENTLOGIC.md');
    const bundleDir = path.dirname(bundlePath);
    skillsRoot = path.join(bundleDir, 'skills');
    enforcementRoot = path.join(bundleDir, 'skill-enforcement');
    fs.mkdirSync(bundleDir, { recursive: true });
    fs.writeFileSync(bundlePath, bundleText, 'utf8');
    installedTargets.push(bundlePath);
  }

  const deployedCount = deployFirstPartySkills(skillsRoot);
  deployEnforcementPayload(enforcementRoot);

  if (isAntigravityGlobal) {
    const hygieneScript = path.join(enforcementRoot, 'scripts', 'history-hygiene.js');
    if (fs.existsSync(hygieneScript)) {
      const hygieneArgs = [
        hygieneScript,
        'interactive-install-check',
        '--user-home', opts.userHome,
        '--version', manifest.current_version,
        '--install-kind', antigravityInstallKind,
      ];
      if (opts.nonInteractive || !process.stdin.isTTY || !process.stdout.isTTY) {
        hygieneArgs.push('--non-interactive');
      }
      execFileSync(process.execPath, hygieneArgs, { stdio: 'inherit' });
    }
  }

  for (const t of installedTargets) {
    if (!fs.existsSync(t)) throw new Error(`Missing installed target: ${t}`);
  }
  const reqSkill = path.join(skillsRoot, 'product-requirements-grilling', 'SKILL.md');
  if (!fs.existsSync(reqSkill)) throw new Error(`Missing deployed skill: ${reqSkill}`);

  console.log(`Installed AgentLogic (${manifest.current_version}) into ${opts.host} via Node.js installer.`);
  console.log(`Verified targets: ${installedTargets.join(', ')}`);
  console.log(`Deployed first-party skills: ${deployedCount} -> ${skillsRoot}`);
  console.log(`Verified workflow-enforcement payload: ${enforcementRoot}`);
}

main();
