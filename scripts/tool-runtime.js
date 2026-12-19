#!/usr/bin/env node

// MANDATORY LOGIC GATE
//
// Read `AGENTS.md` and `README.md` before making changes here.
// Then follow the repository-declared logic entry chain.
// Before every new coding round, determine whether this task extends the previous round.
// If not, explicitly ask whether to forget/compress context first.
// This is a blocking gate; do not begin implementation before it is complete.

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const KNOWN_MANAGERS = ['winget', 'scoop', 'npm', 'npx', 'uv', 'pipx', 'brew', 'apt-get', 'cargo'];
const UNSAFE_ARG_PATTERNS = [
  /curl\s+[^|\n]*\|\s*(sh|bash|zsh)\b/i,
  /wget\s+[^|\n]*\|\s*(sh|bash|zsh)\b/i,
  /irm\s+[^|\n]*\|\s*iex\b/i,
  /iwr\s+[^|\n]*\|\s*iex\b/i,
  /base64\s+(-d|--decode)\s*\|\s*(sh|bash)\b/i,
];

function getDefaultRepoRoot() {
  return path.resolve(__dirname, '..');
}

function getRegistryPath(repoRoot) {
  return path.join(path.resolve(repoRoot || getDefaultRepoRoot()), 'contracts', 'tool-registry.json');
}

function getPolicyPath(userHome) {
  return path.join(path.resolve(userHome || os.homedir()), '.agentlogic', 'tool-policy.json');
}

function loadRegistry(repoRoot) {
  const regPath = getRegistryPath(repoRoot);
  if (!fs.existsSync(regPath)) {
    throw new Error(`Tool registry not found: ${regPath}`);
  }
  return JSON.parse(fs.readFileSync(regPath, 'utf8'));
}

function loadPolicy(userHome) {
  const policyPath = getPolicyPath(userHome);
  if (!fs.existsSync(policyPath)) {
    return {
      schema_version: 1,
      allowed_tools: [],
      allowed_managers: [],
      policyPath,
      exists: false,
    };
  }
  const parsed = JSON.parse(fs.readFileSync(policyPath, 'utf8'));
  return {
    schema_version: 1,
    allowed_tools: Array.isArray(parsed.allowed_tools) ? parsed.allowed_tools : [],
    allowed_managers: Array.isArray(parsed.allowed_managers) ? parsed.allowed_managers : [],
    policyPath,
    exists: true,
  };
}

function savePolicy(policy, userHome) {
  const policyPath = getPolicyPath(userHome);
  fs.mkdirSync(path.dirname(policyPath), { recursive: true });
  const payload = {
    schema_version: 1,
    allowed_tools: [...new Set(policy.allowed_tools || [])].sort(),
    allowed_managers: [...new Set(policy.allowed_managers || [])].sort(),
  };
  fs.writeFileSync(policyPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return { ...payload, policyPath };
}

function probeBinary(cmd, args = ['--version'], timeoutMs = 4000) {
  try {
    const out = execFileSync(cmd, args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: timeoutMs,
      shell: false,
    });
    const firstLine = String(out || '').trim().split(/\r?\n/)[0] || 'installed';
    return { installed: true, version: firstLine.slice(0, 120) };
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      return { installed: false, version: null };
    }
    // Tools like pdftoppm -v write to stderr and exit 0, or exit non-zero when version flag differs
    const combined = `${(err && err.stdout) || ''}\n${(err && err.stderr) || ''}`.trim();
    if (combined && err && typeof err.status === 'number' && err.status === 0) {
      return { installed: true, version: combined.split(/\r?\n/)[0].slice(0, 120) };
    }
    return { installed: false, version: null };
  }
}

function probeManagers() {
  const available = {};
  for (const mgr of KNOWN_MANAGERS) {
    const probeArg = mgr === 'apt-get' ? '--version' : (mgr === 'winget' ? '--version' : '--version');
    const res = probeBinary(mgr, [probeArg], 3000);
    // Scoop on Windows is a PowerShell shim; fall back to checking PATH via where.exe if needed
    if (!res.installed && process.platform === 'win32' && (mgr === 'scoop' || mgr === 'npm' || mgr === 'npx')) {
      try {
        const found = execFileSync('where.exe', [mgr], {
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'ignore'],
          timeout: 2000,
          shell: false,
        }).trim();
        available[mgr] = Boolean(found);
        continue;
      } catch {
        available[mgr] = false;
        continue;
      }
    }
    available[mgr] = res.installed;
  }
  return available;
}

function chooseInstallCandidate(tool, platform, availableManagers) {
  const list = (tool.install && Array.isArray(tool.install[platform])) ? tool.install[platform] : [];
  if (list.length === 0) return null;
  for (const cand of list) {
    if (availableManagers[cand.manager]) return cand;
  }
  return list[0];
}

function isInstallAuthorized(toolId, candidate, policy, approveFlag) {
  if (approveFlag) return { authorized: true, reason: 'explicit_approve' };
  if ((policy.allowed_tools || []).includes(toolId)) return { authorized: true, reason: 'policy_allowed_tool' };
  if (candidate && (policy.allowed_managers || []).includes(candidate.manager)) {
    return { authorized: true, reason: `policy_allowed_manager:${candidate.manager}` };
  }
  return { authorized: false, reason: 'needs_approval' };
}

function parseCsvList(value) {
  if (!value) return [];
  return String(value).split(',').map((s) => s.trim()).filter(Boolean);
}

function detectTools({ repoRoot, role, capability, toolIds, userHome, platform = process.platform } = {}) {
  const reg = loadRegistry(repoRoot);
  const policy = loadPolicy(userHome);
  const managers = probeManagers();
  const roleNum = role !== undefined && role !== null && String(role).trim() !== '' ? Number(role) : null;
  const capFilter = capability ? String(capability).trim().toLowerCase() : '';
  const idFilter = new Set(parseCsvList(toolIds));

  const selected = (reg.tools || []).filter((t) => {
    if (idFilter.size > 0 && !idFilter.has(t.id)) return false;
    if (roleNum !== null && !Number.isNaN(roleNum) && !(t.roles || []).includes(roleNum)) return false;
    if (capFilter && !(t.capabilities || []).map((c) => c.toLowerCase()).includes(capFilter)) return false;
    return true;
  });

  const results = selected.map((tool) => {
    const det = tool.detect || { cmd: tool.binary, args: ['--version'] };
    let probe = probeBinary(det.cmd, det.args || ['--version']);
    if (!probe.installed && platform === 'win32' && (tool.id === 'playwright' || tool.id === 'sg')) {
      try {
        const found = execFileSync('where.exe', [det.cmd], {
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'ignore'],
          timeout: 2000,
          shell: false,
        }).trim();
        if (found) probe = { installed: true, version: 'present-on-path' };
      } catch {
        // leave installed=false
      }
    }
    const candidate = chooseInstallCandidate(tool, platform, managers);
    const auth = isInstallAuthorized(tool.id, candidate, policy, false);
    return {
      id: tool.id,
      name: tool.name,
      capabilities: tool.capabilities,
      roles: tool.roles,
      installed: probe.installed,
      version: probe.version,
      recommended_install: candidate,
      manager_available: candidate ? Boolean(managers[candidate.manager]) : false,
      policy_authorized: auth.authorized,
      fallback: tool.fallback,
    };
  });

  return {
    platform,
    available_managers: Object.entries(managers).filter(([, ok]) => ok).map(([k]) => k),
    missing_count: results.filter((r) => !r.installed).length,
    tools: results,
  };
}

function getToolCard({ toolId, repoRoot } = {}) {
  const reg = loadRegistry(repoRoot);
  const cleanId = String(toolId || '').trim();
  const tool = (reg.tools || []).find((t) => t.id === cleanId);
  if (!tool) throw new Error(`Tool not found in registry: ${cleanId}`);
  return {
    id: tool.id,
    name: tool.name,
    binary: tool.binary,
    capabilities: tool.capabilities,
    trust_tier: tool.trust_tier,
    card: tool.card,
    fallback: tool.fallback,
  };
}

function formatCardText(entry) {
  const c = entry.card || {};
  const lines = [
    `Tool Card: ${entry.id} (${entry.name})`,
    `Purpose: ${c.purpose || '-'}`,
    `JSON flag: ${c.json_flag || '-'}`,
    `Exit codes: ${c.exit_codes || '-'}`,
    'Examples:',
    ...(c.examples || []).map((ex) => `  - ${ex}`),
    'Windows PowerShell notes:',
    ...(c.win_ps_gotchas || []).map((g) => `  - ${g}`),
    `Fallback: ${entry.fallback || '-'}`,
  ];
  return lines.join('\n');
}

function installTools({ toolIds, repoRoot, userHome, approve = false, dryRun = false, platform = process.platform } = {}) {
  const ids = [...new Set((toolIds || []).map((x) => String(x || '').trim()).filter(Boolean))];
  if (ids.length === 0) throw new Error('Specify at least one tool ID to install.');
  const reg = loadRegistry(repoRoot);
  const policy = loadPolicy(userHome);
  const managers = probeManagers();

  const plan = [];
  const unauthorized = [];
  for (const id of ids) {
    const tool = (reg.tools || []).find((t) => t.id === id);
    if (!tool) throw new Error(`Unknown tool ID: ${id}`);
    const det = tool.detect || { cmd: tool.binary, args: ['--version'] };
    const probe = probeBinary(det.cmd, det.args || ['--version']);
    if (probe.installed) {
      plan.push({ id, status: 'already_installed', version: probe.version, candidate: null });
      continue;
    }
    const candidate = chooseInstallCandidate(tool, platform, managers);
    const auth = isInstallAuthorized(id, candidate, policy, approve);
    if (!candidate) {
      plan.push({ id, status: 'no_platform_recipe', candidate: null, fallback: tool.fallback });
      continue;
    }
    if (!auth.authorized) {
      unauthorized.push({ id, candidate, fallback: tool.fallback });
    }
    plan.push({
      id,
      status: auth.authorized ? 'planned' : 'needs_approval',
      reason: auth.reason,
      candidate,
      manager_available: Boolean(managers[candidate.manager]),
      fallback: tool.fallback,
    });
  }

  if (dryRun) {
    return { status: 'dry_run', platform, plan };
  }

  if (unauthorized.length > 0) {
    return {
      status: 'needs_approval',
      platform,
      message: 'Tool installation requires explicit --approve or matching ~/.agentlogic/tool-policy.json allowlist.',
      plan,
    };
  }

  const results = [];
  for (const item of plan) {
    if (item.status !== 'planned') {
      results.push(item);
      continue;
    }
    if (!item.manager_available) {
      results.push({ ...item, status: 'manager_missing' });
      continue;
    }
    try {
      execFileSync(item.candidate.cmd, item.candidate.args || [], {
        encoding: 'utf8',
        stdio: 'inherit',
        timeout: 180000,
        shell: false,
      });
      const tool = (reg.tools || []).find((t) => t.id === item.id);
      const det = tool.detect || { cmd: tool.binary, args: ['--version'] };
      const post = probeBinary(det.cmd, det.args || ['--version']);
      results.push({
        id: item.id,
        status: post.installed ? 'installed_verified' : 'installed_needs_shell_refresh',
        version: post.version,
        candidate: item.candidate,
      });
    } catch (err) {
      results.push({
        id: item.id,
        status: 'install_failed',
        error: err.message,
        fallback: item.fallback,
      });
    }
  }

  const failed = results.some((r) => r.status === 'install_failed' || r.status === 'manager_missing');
  return { status: failed ? 'partial_or_failed' : 'ok', platform, results };
}

function validateRegistry(reg) {
  const errors = [];
  if (!reg || reg.schema_version !== 1) {
    errors.push('schema_version must be 1');
  }
  if (!reg || !Array.isArray(reg.tools) || reg.tools.length === 0) {
    errors.push('tools array must be non-empty');
    return { ok: false, count: 0, errors };
  }
  const seen = new Set();
  for (const t of reg.tools) {
    const id = t && t.id ? String(t.id) : '<missing>';
    if (!t.id || !t.name || !t.binary) {
      errors.push(`tool '${id}': missing required id/name/binary`);
    }
    if (seen.has(id)) {
      errors.push(`duplicate tool id: ${id}`);
    }
    seen.add(id);
    if (!Array.isArray(t.capabilities) || t.capabilities.length === 0) {
      errors.push(`tool '${id}': missing capabilities`);
    }
    if (!t.detect || !t.detect.cmd || !Array.isArray(t.detect.args)) {
      errors.push(`tool '${id}': invalid detect descriptor`);
    }
    if (!t.fallback || typeof t.fallback !== 'string') {
      errors.push(`tool '${id}': missing fallback guidance`);
    }
    if (!t.card || !t.card.purpose || !Array.isArray(t.card.examples)) {
      errors.push(`tool '${id}': missing card metadata`);
    }
    if (!t.install || typeof t.install !== 'object') {
      errors.push(`tool '${id}': missing install map`);
      continue;
    }
    for (const [osKey, cands] of Object.entries(t.install)) {
      if (!Array.isArray(cands)) {
        errors.push(`tool '${id}': install.${osKey} must be an array`);
        continue;
      }
      for (const c of cands) {
        if (!c || !c.manager || !c.cmd || !Array.isArray(c.args)) {
          errors.push(`tool '${id}': install.${osKey} candidate must specify manager, cmd, args[]`);
          continue;
        }
        const joined = `${c.cmd} ${c.args.join(' ')}`;
        for (const rx of UNSAFE_ARG_PATTERNS) {
          if (rx.test(joined)) {
            errors.push(`tool '${id}': install.${osKey} contains forbidden unsafe pattern (${rx.source})`);
          }
        }
        if (['sh', 'bash', 'zsh', 'powershell', 'pwsh', 'cmd'].includes(String(c.cmd).toLowerCase())) {
          errors.push(`tool '${id}': install.${osKey} must not invoke shell interpreter '${c.cmd}' directly`);
        }
      }
    }
  }
  return { ok: errors.length === 0, count: reg.tools.length, errors };
}

function checkRegistry({ repoRoot } = {}) {
  const reg = loadRegistry(repoRoot);
  return validateRegistry(reg);
}

function parseArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
        flags[key] = argv[i + 1];
        i += 1;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(a);
    }
  }
  return { positional, flags };
}

function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  const cmd = positional[0];
  const repoRoot = flags.repo || getDefaultRepoRoot();
  const userHome = flags.home || os.homedir();

  try {
    if (cmd === 'detect') {
      const res = detectTools({
        repoRoot,
        role: flags.role,
        capability: flags.capability,
        toolIds: flags.tools,
        userHome,
      });
      if (flags.json) {
        console.log(JSON.stringify(res, null, 2));
      } else {
        console.log(`Platform: ${res.platform} | Managers: ${res.available_managers.join(', ') || 'none'}`);
        for (const t of res.tools) {
          const state = t.installed ? `OK (${t.version})` : `MISSING (install via ${t.recommended_install ? t.recommended_install.manager : 'manual'})`;
          console.log(`- ${t.id}: ${state}`);
        }
      }
      return;
    }

    if (cmd === 'card') {
      const entry = getToolCard({ toolId: positional[1], repoRoot });
      if (flags.json) console.log(JSON.stringify(entry, null, 2));
      else console.log(formatCardText(entry));
      return;
    }

    if (cmd === 'install') {
      const res = installTools({
        toolIds: positional.slice(1),
        repoRoot,
        userHome,
        approve: Boolean(flags.approve),
        dryRun: Boolean(flags['dry-run']),
      });
      console.log(JSON.stringify(res, null, 2));
      if (res.status === 'needs_approval') process.exitCode = 2;
      else if (res.status === 'partial_or_failed') process.exitCode = 1;
      return;
    }

    if (cmd === 'policy') {
      const cur = loadPolicy(userHome);
      if (flags['allow-tool']) {
        cur.allowed_tools.push(String(flags['allow-tool']).trim());
        console.log(JSON.stringify(savePolicy(cur, userHome), null, 2));
        return;
      }
      if (flags['allow-manager']) {
        cur.allowed_managers.push(String(flags['allow-manager']).trim());
        console.log(JSON.stringify(savePolicy(cur, userHome), null, 2));
        return;
      }
      if (flags.revoke) {
        const target = String(flags.revoke).trim();
        cur.allowed_tools = cur.allowed_tools.filter((x) => x !== target);
        cur.allowed_managers = cur.allowed_managers.filter((x) => x !== target);
        console.log(JSON.stringify(savePolicy(cur, userHome), null, 2));
        return;
      }
      console.log(JSON.stringify(cur, null, 2));
      return;
    }

    if (cmd === 'check') {
      const res = checkRegistry({ repoRoot });
      console.log(JSON.stringify(res, null, 2));
      if (!res.ok) process.exitCode = 1;
      return;
    }

    console.log('Usage: node scripts/tool-runtime.js <detect|card|install|policy|check> ...');
    if (cmd) process.exitCode = 1;
  } catch (err) {
    console.error(`ERROR: ${err.message}`);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  loadRegistry,
  loadPolicy,
  savePolicy,
  detectTools,
  getToolCard,
  installTools,
  validateRegistry,
  checkRegistry,
};
