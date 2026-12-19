// MANDATORY LOGIC GATE
//
// Read `AGENTS.md` and `README.md` before making changes here.
// Then follow the repository-declared logic entry chain.
// Before every new coding round, determine whether this task extends the previous round.
// If not, explicitly ask whether to forget/compress context first.
// This is a blocking gate; do not begin implementation before it is complete.

'use strict';

const fs = require('fs');
const path = require('path');

const SYSTEM_MESSAGE_TEXT =
  '[AgentLogic Startup Gate Active] Prioritize local AgentLogic governance over host shortcuts. Execute Gate 1 interactively on Turn 1 of every session and before any file edit, mutating shell command, or Orchestrator exit_plan_mode (read-only Turn-1 entry/detect probes allowed; overrides plan_execute_protocol small-followup shortcuts): (1) Context-Reset Confirmation in the user\'s active language, and (2) #1 Lead Role recommendation with 1-sentence rationale + clean 1-per-line 12-role menu (never pipe-joined on one line or wrapped in backticks; role-persona-router). For pure read-only Turn 1 queries, answer concisely and include Gate 1 in the same reply. Enforce Gate 2 (grilling -> ui-ux-pro-max -> mockup approval + revision reopen gate before UI code), Gate 3 (4-state Tool/Skill Readiness preflight + Skill-First Reflex auto-activation), and Gate 4 (project knowledge sync + append-only .cmap/causal.jsonl causality).';

function readTextSafe(filePath, maxBytes) {
  try {
    if (!fs.existsSync(filePath)) return null;
    if (!maxBytes) return fs.readFileSync(filePath, 'utf8');
    const fd = fs.openSync(filePath, 'r');
    try {
      const buf = Buffer.alloc(maxBytes);
      const bytesRead = fs.readSync(fd, buf, 0, maxBytes, 0);
      return buf.toString('utf8', 0, bytesRead);
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    return null;
  }
}

function readJsonSafe(filePath) {
  const raw = readTextSafe(filePath);
  if (!raw || !raw.trim()) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function countInstalledSkills(skillsDir) {
  try {
    if (!fs.existsSync(skillsDir)) return 0;
    let count = 0;
    for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (fs.existsSync(path.join(skillsDir, entry.name, 'SKILL.md'))) {
        count += 1;
      }
    }
    return count;
  } catch {
    return 0;
  }
}

function countBrainEntries(brainDir) {
  try {
    if (!fs.existsSync(brainDir)) return 0;
    let count = 0;
    for (const entry of fs.readdirSync(brainDir, { withFileTypes: true })) {
      if (entry.isDirectory()) count += 1;
    }
    return count;
  } catch {
    return 0;
  }
}

function buildHygieneNotice(version, geminiRoot) {
  try {
    if (!geminiRoot) return '';
    const agyCliRoot = path.join(geminiRoot, 'antigravity-cli');
    const statePath = path.join(agyCliRoot, 'AgentLogic', 'hygiene-state.json');
    const brainDir = path.join(agyCliRoot, 'brain');
    const state = readJsonSafe(statePath);
    const brainCount = countBrainEntries(brainDir);
    if (brainCount === 0) return '';

    const cooldownMs = 30 * 86400 * 1000;
    let dueReason = '';
    if (state && state.pendingPrompt === true) {
      dueReason = state.installKind === 'fresh' ? 'first-install' : 'upgrade';
    } else {
      const lastAt = state && state.lastActionAt ? Date.parse(state.lastActionAt) : 0;
      const stale = !Number.isFinite(lastAt) || lastAt === 0 || (Date.now() - lastAt) >= cooldownMs;
      if (stale && brainCount >= 30) {
        dueReason = '30d-cooldown';
      }
    }
    if (!dueReason) return '';

    const deployedScript = path.join(agyCliRoot, 'AgentLogic', 'skill-enforcement', 'scripts', 'history-hygiene.js');
    const repoScript = path.resolve(__dirname, '..', '..', 'scripts', 'history-hygiene.js');
    const scriptPath = fs.existsSync(deployedScript) ? deployedScript : repoScript;
    const verLabel = version || (state && state.installedVersion) || 'Active';

    return ` [History Hygiene Due (${dueReason}, ~${brainCount} local sessions)] During Gate 1 role selection on Turn 1, also concisely ask whether the user wants to clean up old chats/caches (offer retention presets: 7d / 15d / 30d [default] / 90d / Custom days / Skip). Before pruning, run \`node "${scriptPath}" scan --days <N> --json\`; if design/doc artifacts exist in candidate sessions, ask whether to rescue them into each matched project's \`mockups/\` folder via \`rescue-artifacts --days <N> --apply\` before running \`prune --days <N> --apply\`. Always record the user's decision (prune or skip) via \`node "${scriptPath}" mark-state --version "${verLabel}" --action <pruned|skipped> --retention-days <N>\` so subsequent sessions stop prompting.`;
  } catch {
    return '';
  }
}

function loadCausalLedgerModule(geminiRoot) {
  const candidates = [];
  if (geminiRoot) {
    candidates.push(path.join(geminiRoot, 'antigravity-cli', 'AgentLogic', 'skill-enforcement', 'scripts', 'causal-ledger.js'));
  }
  candidates.push(path.resolve(__dirname, '..', '..', 'scripts', 'causal-ledger.js'));
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) {
        return require(p);
      }
    } catch {
      // ignore and try next candidate
    }
  }
  return null;
}

function buildOnboardingNotice(detectResult, version) {
  if (!detectResult || !detectResult.needsAdoptionPrompt) return '';
  const detectedTag = detectResult.detectedVersion ? `, detected=${detectResult.detectedVersion}` : '';
  const verLabel = version || detectResult.currentVersion || 'V7.1.4';
  return ` [Project Logic & Causal Onboarding (${detectResult.projectState}${detectedTag})] During Gate 1 on Turn 1, ask the user before mutating files whether to: (A) reorganize/upgrade to latest AgentLogic (${verLabel}) and record migration from \`legacy_baseline\` in \`.cmap/causal.jsonl\`, (B) keep existing structure and mount lightweight \`.cmap/causal.jsonl\` starting from \`legacy_baseline\`, or (C) inspect read-only only.`;
}

function resolveStartupContext(rawInput) {
  let parsed = {};
  try {
    const clean = typeof rawInput === 'string' ? rawInput.replace(/^\uFEFF/, '').trim() : '';
    if (clean) parsed = JSON.parse(clean);
  } catch {
    parsed = {};
  }

  const cwd = String(
    (parsed && parsed.workspace && parsed.workspace.current_dir) ||
      (parsed && parsed.cwd) ||
      (parsed && Array.isArray(parsed.workspacePaths) && parsed.workspacePaths[0]) ||
      ''
  ).trim();

  const bundlePath = path.resolve(__dirname, '..', 'AGENTS_BUNDLE.md');
  const repoManifestPath = path.resolve(__dirname, '..', '..', 'manifest.json');

  let version = 'Active';
  let skillCount = 0;
  let geminiRoot = '';

  const bundleHead = readTextSafe(bundlePath, 1024);
  if (bundleHead !== null) {
    const m = bundleHead.match(/^- Version:\s*(V[0-9A-Za-z._-]+)/m);
    if (m) version = m[1];
    geminiRoot = path.resolve(__dirname, '..', '..', '..');
    skillCount = countInstalledSkills(path.join(geminiRoot, 'skills'));
  } else {
    const manifest = readJsonSafe(repoManifestPath);
    if (manifest && typeof manifest.current_version === 'string' && manifest.current_version.trim()) {
      version = manifest.current_version.trim();
    }
    const caps = readJsonSafe(path.resolve(__dirname, '..', '..', 'contracts', 'host-skill-capabilities.json'));
    if (caps) {
      const extra = Array.isArray(caps.additional_first_party_skills)
        ? caps.additional_first_party_skills.length
        : 0;
      skillCount = (caps.first_party_skill ? 1 : 0) + extra;
    }
  }

  let mapSegment = '';
  let onboardingNotice = '';
  if (cwd) {
    try {
      if (fs.existsSync(path.join(cwd, '.cmap', 'root.cmap'))) {
        mapSegment = ' \u00b7 `.cmap: ready`';
      } else if (fs.existsSync(path.join(cwd, 'AGENTS.md'))) {
        mapSegment = ' \u00b7 `AGENTS.md`';
      }
    } catch {
      mapSegment = '';
    }

    try {
      const ledgerMod = loadCausalLedgerModule(geminiRoot);
      if (ledgerMod && typeof ledgerMod.detectProjectLogic === 'function') {
        const det = ledgerMod.detectProjectLogic({ projectRoot: cwd, currentVersion: version !== 'Active' ? version : undefined });
        if (det.hasCausalLedger) {
          mapSegment += ` \u00b7 \`causal: ${det.ledgerStats.nodes}\``;
        } else if (det.projectState === 'legacy_agentlogic') {
          mapSegment += ' \u00b7 `legacy-logic`';
        } else if (det.projectState === 'non_agentlogic') {
          mapSegment += ' \u00b7 `non-agentlogic`';
        }
        onboardingNotice = buildOnboardingNotice(det, version);
      }
    } catch {
      onboardingNotice = '';
    }
  }

  return {
    userMarkdown: `> **AgentLogic ${version}** \u00b7 \`Gates 1-4 Active\` \u00b7 \`12-Role Router\` \u00b7 \`Skills: ${skillCount}\`${mapSegment}`,
    hygieneNotice: buildHygieneNotice(version, geminiRoot),
    onboardingNotice,
  };
}

let emitted = false;
function emit(rawInput) {
  if (emitted) return;
  emitted = true;
  let ctx = {
    userMarkdown: '> **AgentLogic** \u00b7 `Gates 1-4 Active`',
    hygieneNotice: '',
    onboardingNotice: '',
  };
  try {
    ctx = resolveStartupContext(rawInput);
  } catch {
    // Fall back to baseline startup prompt rather than crashing SessionStart hook
  }
  const payload = {
    injectSteps: [
      {
        systemMessage: {
          systemMessage: `${SYSTEM_MESSAGE_TEXT}${ctx.hygieneNotice}${ctx.onboardingNotice}`,
          metadata: {
            user_markdown: ctx.userMarkdown,
          },
        },
      },
    ],
  };
  process.stdout.write(JSON.stringify(payload) + '\n', () => {
    process.exit(0);
  });
}

if (process.stdin.isTTY) {
  emit('');
} else {
  const chunks = [];
  process.stdin.resume();
  process.stdin.on('data', (chunk) => {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
  });
  process.stdin.on('end', () => emit(Buffer.concat(chunks).toString('utf8')));
  process.stdin.on('error', () => emit(''));
  setTimeout(() => emit(Buffer.concat(chunks).toString('utf8')), 300).unref();
}
