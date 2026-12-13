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

function resolveState(cwd) {
  const bundlePath = path.resolve(__dirname, '..', 'AGENTS_BUNDLE.md');
  const repoManifestPath = path.resolve(__dirname, '..', '..', 'manifest.json');

  let version = 'Active';
  let hookStatus = 'ON';
  let skillCount = 0;

  const bundleHead = readTextSafe(bundlePath, 1024);
  if (bundleHead !== null) {
    const m = bundleHead.match(/^- Version:\s*(V[0-9A-Za-z._-]+)/m);
    if (m) version = m[1];

    const geminiRoot = path.resolve(__dirname, '..', '..', '..');
    const geminiMd = readTextSafe(path.join(geminiRoot, 'GEMINI.md'));
    const hasRuleHook = typeof geminiMd === 'string' && geminiMd.includes('<!-- BEGIN AGENTLOGIC HOOK -->');
    const hooksCfg = readJsonSafe(path.join(geminiRoot, 'config', 'hooks.json'));
    const hasStartupHook = Boolean(
      hooksCfg &&
        hooksCfg['agentlogic-startup'] &&
        hooksCfg['agentlogic-startup'].enabled === true
    );
    hookStatus = hasRuleHook && hasStartupHook ? 'ON' : 'WARN';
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

  let mapStatus = '';
  if (cwd) {
    try {
      if (fs.existsSync(path.join(cwd, '.cmap', 'root.cmap'))) {
        mapStatus = '.cmap:ready';
      } else if (fs.existsSync(path.join(cwd, 'AGENTS.md'))) {
        mapStatus = 'AGENTS.md';
      }
    } catch {
      mapStatus = '';
    }
  }

  return { version, hookStatus, skillCount, mapStatus };
}

function formatLine(input) {
  const cwd = String(
    (input && input.workspace && input.workspace.current_dir) ||
      (input && input.cwd) ||
      (input && Array.isArray(input.workspacePaths) && input.workspacePaths[0]) ||
      ''
  ).trim();
  const terminalWidth = Number((input && (input.terminal_width || input.terminalWidth)) || 0) || 0;
  const { version, hookStatus, skillCount, mapStatus } = resolveState(cwd);

  const noColor = Boolean(process.env.NO_COLOR);
  const c = (code, text) => (noColor ? text : `${code}${text}\x1b[0m`);
  const sep = c('\x1b[2m', ' | ');

  const brand = c('\x1b[1;36m', `AgentLogic ${version}`);
  const gates = c('\x1b[36m', 'Gates 1-4');
  const hookSeg =
    hookStatus === 'ON'
      ? c('\x1b[36m', `Hook:${hookStatus}`)
      : c('\x1b[1;33m', `Hook:${hookStatus}`);

  if (terminalWidth > 0 && terminalWidth < 72) {
    return `${brand}${sep}${gates}${sep}${hookSeg}`;
  }

  const parts = [brand, gates, hookSeg, c('\x1b[33m', `Skills:${skillCount}`)];
  if (mapStatus) {
    parts.push(c('\x1b[2m', mapStatus));
  }
  return parts.join(sep);
}

let emitted = false;
function emit(rawInput) {
  if (emitted) return;
  emitted = true;
  let line = 'AgentLogic Active';
  try {
    let parsed = {};
    const cleaned = typeof rawInput === 'string' ? rawInput.replace(/^\uFEFF/, '').trim() : '';
    if (cleaned) {
      try {
        parsed = JSON.parse(cleaned);
      } catch {
        parsed = {};
      }
    }
    line = formatLine(parsed);
  } catch {
    line = 'AgentLogic Active';
  }
  process.stdout.write(`${line}\n`, () => {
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
