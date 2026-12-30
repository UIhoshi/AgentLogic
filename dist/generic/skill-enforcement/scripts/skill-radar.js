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
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const DEFAULT_REPO_ROOT = path.resolve(__dirname, '..');
const SKIP_SCAN_DIRS = new Set([
  '.git', 'node_modules', 'dist', '.next', '.nuxt', '.svelte-kit', '.turbo',
  '.vercel', '.cache', 'target', 'build', 'out', 'coverage', '__pycache__',
  '.venv', 'venv', '.cmap', '.specify', '.agentlogic-backup', 'reference',
  'skills', 'spec-kit', 'templates', 'fixtures', 'testdata', 'examples', 'vendor', 'third_party',
]);

const GENERIC_STACK_TOKENS = new Set([
  'backend', 'service', 'desktop', 'engine', 'orm', 'containers', 'frameworks',
  'web3', 'baas', 'billing', 'ml', 'iac', 'embedded', 'core', 'app', 'web',
]);

const SCANNABLE_CODE_EXTS = new Set(['.js', '.mjs', '.cjs', '.ts', '.ps1', '.sh', '.py', '.bash', '.zsh']);
const MAX_SECURITY_SCAN_BYTES = 512 * 1024;

function resolveDefaultSkillsRoot(repoRoot) {
  const base = path.resolve(repoRoot || DEFAULT_REPO_ROOT);
  const candidates = [
    path.join(base, '..', 'skills'),
    path.join(base, '..', '..', 'skills'),
    path.join(base, '..', '..', '..', 'skills'),
    path.join(os.homedir(), '.gemini', 'skills'),
    path.join(os.homedir(), '.codex', 'skills'),
  ];
  for (const cand of candidates) {
    try {
      if (!fs.existsSync(cand) || !fs.statSync(cand).isDirectory()) continue;
      const entries = fs.readdirSync(cand, { withFileTypes: true });
      if (entries.some((e) => e.isDirectory() && fs.existsSync(path.join(cand, e.name, 'SKILL.md')))) {
        return cand;
      }
    } catch {
      // ignore unreadable candidate
    }
  }
  return '';
}

function normalizeLf(text) {
  return String(text || '').replace(/\r\n|\r/g, '\n');
}

function readJsonSafe(filePath, fallback = null) {
  try {
    if (!filePath || !fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJsonUtf8(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function getDefaultStatePath() {
  return path.join(os.homedir(), '.agentlogic', 'skill-readiness-state.json');
}

function getDefaultBackupRoot() {
  return path.join(os.homedir(), '.agentlogic-backup');
}

function loadProvenance(repoRoot = DEFAULT_REPO_ROOT) {
  const filePath = path.join(repoRoot, 'contracts', 'skill-provenance.json');
  const data = readJsonSafe(filePath);
  if (!data) {
    throw new Error(`Missing or invalid provenance contract: ${filePath}`);
  }
  return data;
}

function loadState(statePath) {
  const resolved = statePath || getDefaultStatePath();
  const data = readJsonSafe(resolved, {});
  return {
    path: resolved,
    data: {
      dismissed: Array.isArray(data.dismissed) ? data.dismissed : [],
      project_dismissed: data.project_dismissed && typeof data.project_dismissed === 'object' ? data.project_dismissed : {},
      upstream_checks: data.upstream_checks && typeof data.upstream_checks === 'object' ? data.upstream_checks : {},
    },
  };
}

function parseFrontmatter(content) {
  const text = normalizeLf(content);
  const match = text.match(/^---\s*\n([\s\S]*?)\n---(?:\s*\n|$)/);
  if (!match) return { valid: false, fields: {}, body: text };
  const fields = {};
  const lines = match[1].split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const kv = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1].trim().toLowerCase();
    const rawVal = kv[2].trim();
    if (/^[|>][+-]?$/.test(rawVal)) {
      const blockLines = [];
      let baseIndent = -1;
      while (i + 1 < lines.length) {
        const nextLine = lines[i + 1];
        if (!nextLine.trim()) {
          blockLines.push('');
          i += 1;
          continue;
        }
        const indentMatch = nextLine.match(/^(\s+)/);
        if (!indentMatch) break;
        if (baseIndent < 0) baseIndent = indentMatch[1].length;
        if (indentMatch[1].length < baseIndent) break;
        blockLines.push(nextLine.slice(baseIndent));
        i += 1;
      }
      const sep = rawVal.startsWith('>') ? ' ' : '\n';
      fields[key] = blockLines.join(sep).trim();
    } else {
      fields[key] = rawVal.replace(/^['"]|['"]$/g, '');
    }
  }
  return { valid: true, fields, body: text.slice(match[0].length) };
}

function compileSecurityPatterns(provenance) {
  const raw = (provenance && provenance.policy && provenance.policy.security_block_patterns) || [];
  const extraPatterns = [
    '\\b(?:bash|sh|zsh)\\s*<\\(\\s*(?:curl|wget)\\b',
    '(?:curl|wget)[\\s\\S]{0,160}\\|\\s*(?:sh|bash|zsh)\\b',
  ];
  return [...raw, ...extraPatterns].map((p) => {
    try {
      return new RegExp(p, 'i');
    } catch {
      return null;
    }
  }).filter(Boolean);
}

function checkContentSecurity(text, patterns, license, disallowedLicenses = []) {
  const hits = [];
  const normalized = normalizeLf(text);
  for (const rx of patterns) {
    if (rx.test(normalized)) {
      hits.push(`pattern:${rx.source}`);
    }
  }
  const lic = String(license || '').trim().toUpperCase();
  const disallowedSet = new Set((disallowedLicenses || []).map((l) => String(l).trim().toUpperCase()));
  if (lic && (lic.startsWith('AGPL') || disallowedSet.has(lic))) {
    hits.push(`disallowed_license:${license}`);
  }
  return { safe: hits.length === 0, flags: hits };
}

function scanDirectorySecurity(dirPath, patterns, license, disallowedLicenses = []) {
  const hits = [];
  if (!dirPath || !fs.existsSync(dirPath)) {
    return { safe: true, flags: hits };
  }
  const stack = [dirPath];
  while (stack.length > 0) {
    const cur = stack.pop();
    let entries = [];
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.git') || entry.name === 'node_modules') continue;
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (entry.name !== 'SKILL.md' && !SCANNABLE_CODE_EXTS.has(ext)) continue;
        try {
          const st = fs.statSync(full);
          if (st.size > MAX_SECURITY_SCAN_BYTES) continue;
          const text = fs.readFileSync(full, 'utf8');
          const res = checkContentSecurity(text, patterns, entry.name === 'SKILL.md' ? license : '', disallowedLicenses);
          if (!res.safe) {
            const rel = path.relative(dirPath, full).replace(/\\/g, '/');
            for (const f of res.flags) {
              hits.push(`${rel}:${f}`);
            }
          }
        } catch {
          // ignore unreadable file
        }
      }
    }
  }
  return { safe: hits.length === 0, flags: hits };
}

function listInstalledSkills(skillsRoot) {
  const results = [];
  if (!skillsRoot || !fs.existsSync(skillsRoot)) return results;
  let entries = [];
  try {
    entries = fs.readdirSync(skillsRoot, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith('.')) continue;
    const skillDir = path.join(skillsRoot, entry.name);
    const skillMd = path.join(skillDir, 'SKILL.md');
    const exists = fs.existsSync(skillMd);
    const meta = readJsonSafe(path.join(skillDir, '.skill-meta.json'), null);
    let fm = { valid: false, fields: {}, body: '' };
    let raw = '';
    if (exists) {
      raw = fs.readFileSync(skillMd, 'utf8');
      fm = parseFrontmatter(raw);
    }
    results.push({
      id: (fm.fields.name || entry.name).toLowerCase(),
      dirName: entry.name,
      dir: skillDir,
      skillMd,
      hasSkillMd: exists,
      frontmatter: fm,
      rawContent: raw,
      meta,
      zone: 'host-local',
    });
  }
  return results;
}

function listFirstPartySkills(repoRoot, provenance, skillsRoot = '') {
  const cap = readJsonSafe(path.join(repoRoot, 'contracts', 'host-skill-capabilities.json'), {});
  const items = [];
  if (cap.first_party_skill && cap.source) {
    items.push({ id: cap.first_party_skill, source: cap.source });
  }
  for (const extra of cap.additional_first_party_skills || []) {
    items.push({ id: extra.id, source: extra.source });
  }
  const provById = new Map(((provenance && provenance.skills) || []).map((s) => [s.id, s]));
  return items.map((item) => {
    let skillDir = path.join(repoRoot, ...item.source.split('/'));
    let skillMd = path.join(skillDir, 'SKILL.md');
    if (!fs.existsSync(skillMd) && skillsRoot) {
      const deployedDir = path.join(skillsRoot, item.id);
      const deployedMd = path.join(deployedDir, 'SKILL.md');
      if (fs.existsSync(deployedMd)) {
        skillDir = deployedDir;
        skillMd = deployedMd;
      }
    }
    const exists = fs.existsSync(skillMd);
    const raw = exists ? fs.readFileSync(skillMd, 'utf8') : '';
    const fm = exists ? parseFrontmatter(raw) : { valid: false, fields: {}, body: '' };
    const prov = provById.get(item.id) || null;
    return {
      id: item.id,
      dirName: path.basename(skillDir),
      dir: skillDir,
      skillMd,
      hasSkillMd: exists,
      frontmatter: fm,
      rawContent: raw,
      provenance: prov,
      zone: 'logic-carried',
    };
  });
}

function inspectSkillHealth({ repoRoot = DEFAULT_REPO_ROOT, skillsRoot = '', provenance = null } = {}) {
  const prov = provenance || loadProvenance(repoRoot);
  const policy = prov.policy || {};
  const disallowedLicenses = policy.disallowed_code_import_licenses || [];
  const patterns = compileSecurityPatterns(prov);
  const firstParty = listFirstPartySkills(repoRoot, prov, skillsRoot);
  const firstPartyIds = new Set(firstParty.map((s) => s.id.toLowerCase()));
  const hostLocalRaw = skillsRoot ? listInstalledSkills(skillsRoot) : [];
  const hostLocal = hostLocalRaw.filter((hl) => !firstPartyIds.has(hl.id.toLowerCase()));
  const all = [...firstParty, ...hostLocal];
  const broken = [];
  const mdLinkRegex = /\[[^\]]*\]\(([^)]+)\)/g;

  for (const sk of all) {
    const issues = [];
    if (!sk.hasSkillMd) {
      issues.push('missing_skill_md');
    } else {
      if (!sk.frontmatter.valid) {
        issues.push('missing_yaml_frontmatter');
      } else {
        if (!sk.frontmatter.fields.name) issues.push('missing_frontmatter_name');
        if (!sk.frontmatter.fields.description) issues.push('missing_frontmatter_description');
      }
      const sec = scanDirectorySecurity(sk.dir, patterns, sk.meta && sk.meta.license, disallowedLicenses);
      if (!sec.safe) {
        issues.push(...sec.flags.map((f) => `security_risk:${f}`));
      }
      mdLinkRegex.lastIndex = 0;
      let match;
      while ((match = mdLinkRegex.exec(sk.rawContent)) !== null) {
        const target = match[1].split('#')[0].trim().replace(/^<|>$/g, '');
        if (!target || /^(https?:|mailto:|file:|app:|#)/i.test(target)) continue;
        if (target.includes('*') || target.includes('{')) continue;
        const resolved = path.resolve(sk.dir, target);
        if (!fs.existsSync(resolved)) {
          issues.push(`broken_relative_link:${target}`);
        }
      }
    }
    if (issues.length > 0) {
      broken.push({
        id: sk.id,
        zone: sk.zone,
        path: sk.dir,
        issues,
        recommended_action: sk.zone === 'host-local'
          ? 'repair_or_reinstall_from_trusted_source'
          : 'fix_first_party_skill_definition',
      });
    }
  }

  return {
    checked_count: all.length,
    first_party_count: firstParty.length,
    host_local_count: hostLocal.length,
    broken,
  };
}

function collectProjectSignals(projectDir, maxDepth = 3) {
  const files = new Set();
  const basenames = new Set();
  const pkgDeps = new Set();

  if (!projectDir || !fs.existsSync(projectDir)) {
    return { files, basenames, pkgDeps };
  }

  const walk = (dir, relBase, depth) => {
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (SKIP_SCAN_DIRS.has(entry.name)) continue;
        if (depth < maxDepth) {
          walk(path.join(dir, entry.name), relBase ? `${relBase}/${entry.name}` : entry.name, depth + 1);
        }
        if (entry.name.endsWith('.xcodeproj') || entry.name.endsWith('.xcworkspace')) {
          basenames.add(entry.name);
        }
      } else {
        const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
        files.add(rel);
        basenames.add(entry.name);
      }
    }
  };
  walk(projectDir, '', 0);

  const pkgPath = path.join(projectDir, 'package.json');
  const pkg = readJsonSafe(pkgPath);
  if (pkg) {
    for (const group of ['dependencies', 'devDependencies', 'peerDependencies']) {
      if (pkg[group] && typeof pkg[group] === 'object') {
        for (const dep of Object.keys(pkg[group])) {
          pkgDeps.add(dep.toLowerCase());
        }
      }
    }
  }

  for (const depFile of ['Cargo.toml', 'pyproject.toml', 'requirements.txt', 'go.mod', 'pubspec.yaml']) {
    const p = path.join(projectDir, depFile);
    if (fs.existsSync(p)) {
      try {
        const content = fs.readFileSync(p, 'utf8').toLowerCase();
        for (const token of content.split(/[^a-z0-9_@/-]+/)) {
          if (token.length >= 2) pkgDeps.add(token);
        }
      } catch {
        // Ignore unreadable manifest files
      }
    }
  }

  return { files, basenames, pkgDeps };
}

function matchGlobSimple(name, pattern) {
  const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
  return new RegExp(`^${escaped}$`, 'i').test(name);
}

function isDismissed(stateData, key, projectDir) {
  if (!key) return false;
  if ((stateData.dismissed || []).includes(key)) return true;
  if (projectDir && stateData.project_dismissed) {
    const projKey = path.resolve(projectDir);
    const list = stateData.project_dismissed[projKey] || [];
    if (list.includes(key)) return true;
  }
  return false;
}

function matchesWordBoundary(text, token) {
  const escaped = String(token || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!escaped) return false;
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:[^a-z0-9]|$)`, 'i').test(text);
}

function isCapabilityCoveredLocally(stackFp, hostLocalSkills, provenance) {
  const coveredBy = new Set(stackFp.covered_by || []);
  if (coveredBy.size > 0) {
    return {
      covered: true,
      by: [...coveredBy],
      reason: `covered_by_first_party:${[...coveredBy].join(',')}`,
    };
  }
  const firstPartyIds = new Set(
    (provenance.capability_coverage_map || []).map((c) => String(c.skill_id || '').toLowerCase())
  );
  const rawTokens = [
    stackFp.id.toLowerCase(),
    ...stackFp.id.toLowerCase().split('-'),
    ...((stackFp.intent_keywords || []).map((k) => k.toLowerCase())),
  ];
  const tokens = [...new Set(rawTokens.filter((t) => t.length >= 3 && !GENERIC_STACK_TOKENS.has(t)))];
  for (const sk of hostLocalSkills) {
    if (firstPartyIds.has(sk.id.toLowerCase())) continue;
    const name = sk.id.toLowerCase();
    const desc = ((sk.frontmatter && sk.frontmatter.fields && sk.frontmatter.fields.description) || '').toLowerCase();
    if (tokens.some((t) => matchesWordBoundary(name, t) || matchesWordBoundary(desc, t))) {
      return {
        covered: true,
        by: [sk.id],
        reason: `covered_by_host_local:${sk.id}`,
      };
    }
  }
  for (const cov of provenance.capability_coverage_map || []) {
    const hit = (cov.domains || []).some((d) => d === stackFp.id);
    if (hit) {
      return {
        covered: true,
        by: [cov.skill_id],
        reason: `covered_by_capability_map:${cov.skill_id}`,
      };
    }
  }
  return { covered: false, by: [], reason: 'uncovered_project_core_stack' };
}

const PROJECT_ROOT_MARKERS = new Set([
  '.git', 'package.json', 'Cargo.toml', 'pyproject.toml', 'go.mod', 'pom.xml',
  'build.gradle', 'build.gradle.kts', 'composer.json', 'Gemfile', 'foundry.toml',
  'pubspec.yaml', 'CMakeLists.txt', 'Makefile', 'manifest.json', '.cmap', '.specify',
  'src-tauri',
]);

function isGreetingOrChitchatIntent(intent) {
  const cleaned = String(intent || '')
    .trim()
    .toLowerCase()
    .replace(/[\p{P}\p{S}\s]+/gu, ' ')
    .trim();
  if (!cleaned) return false;
  return /^(?:(?:hi|hello|hey|yo|sup|hola|greeting|greetings|good\s+(?:morning|afternoon|evening)|how\s+are\s+you|thanks|thank\s+you|ok|okay|ping|test)(?:\s+(?:hi|hello|hey|greeting|greetings|there|friend|buddy|bot|ai|bro|man))*|(?:你好|您好|嗨|哈喽|早|早安|早上好|下午好|晚上好|在吗|在不在|打个招呼|谢谢|多谢|感谢|好的|收到|测试|聊聊)[啊呀哦哈嘛呢啦吧咯喂]*)$/u.test(cleaned);
}

function normalizeCmpPath(p) {
  const resolved = path.resolve(p || '');
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

function assessProjectScope(projectDir, intent = '', { userHome = os.homedir(), force = false } = {}) {
  const absDir = path.resolve(projectDir || process.cwd());
  if (force) {
    return { skip: false, reason: null, project: absDir };
  }
  if (normalizeCmpPath(absDir) === normalizeCmpPath(userHome)) {
    return { skip: true, reason: 'user_home_directory', project: absDir };
  }
  if (absDir === path.parse(absDir).root) {
    return { skip: true, reason: 'filesystem_root', project: absDir };
  }
  if (isGreetingOrChitchatIntent(intent)) {
    return { skip: true, reason: 'greeting_or_chitchat_intent', project: absDir };
  }
  let entries = [];
  try {
    if (!fs.existsSync(absDir) || !fs.statSync(absDir).isDirectory()) {
      return { skip: true, reason: 'no_project_root', project: absDir };
    }
    entries = fs.readdirSync(absDir);
  } catch {
    return { skip: true, reason: 'no_project_root', project: absDir };
  }
  const hasMarker = entries.some((name) => PROJECT_ROOT_MARKERS.has(name));
  if (!hasMarker) {
    return { skip: true, reason: 'no_project_root', project: absDir };
  }
  return { skip: false, reason: null, project: absDir };
}

function fingerprintProject({ projectDir, intent = '', repoRoot = DEFAULT_REPO_ROOT, skillsRoot = '', provenance = null, stateData = null, userHome = os.homedir(), force = false } = {}) {
  const scope = assessProjectScope(projectDir, intent, { userHome, force });
  if (scope.skip && (scope.reason === 'user_home_directory' || scope.reason === 'filesystem_root' || scope.reason === 'no_project_root')) {
    return {
      project: scope.project,
      intent,
      skipped: true,
      skip_reason: scope.reason,
      detected_stacks: [],
      gaps: [],
    };
  }
  const prov = provenance || loadProvenance(repoRoot);
  const signals = collectProjectSignals(projectDir);
  const hostLocal = skillsRoot ? listInstalledSkills(skillsRoot) : [];
  const intentLower = String(intent || '').toLowerCase();
  const detectedStacks = [];
  const gaps = [];

  for (const fp of prov.stack_fingerprints || []) {
    const matchedReasons = [];
    for (const rel of fp.files || []) {
      if (signals.files.has(rel) || signals.basenames.has(rel)) {
        matchedReasons.push(`file:${rel}`);
      }
    }
    for (const globPat of fp.file_globs || []) {
      for (const base of signals.basenames) {
        if (matchGlobSimple(base, globPat)) {
          matchedReasons.push(`glob:${base}`);
          break;
        }
      }
    }
    for (const dep of fp.pkg_deps || []) {
      if (signals.pkgDeps.has(dep.toLowerCase())) {
        matchedReasons.push(`dep:${dep}`);
      }
    }
    for (const kw of fp.intent_keywords || []) {
      const rx = new RegExp(`(^|[^a-z0-9])${kw.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`, 'i');
      if (rx.test(intentLower)) {
        matchedReasons.push(`intent:${kw}`);
      }
    }

    if (matchedReasons.length === 0) continue;
    const coverage = isCapabilityCoveredLocally(fp, hostLocal, prov);
    const dismissed = stateData ? isDismissed(stateData, `gap:${fp.id}`, projectDir) : false;

    const entry = {
      id: fp.id,
      label: fp.label,
      signals: matchedReasons,
      covered: coverage.covered,
      covered_by: coverage.by,
      coverage_reason: coverage.reason,
      dismissed,
      official_orgs: fp.official_orgs || [],
      search_queries: fp.search_queries || [fp.label],
    };
    detectedStacks.push(entry);
    if (!coverage.covered && !dismissed) {
      gaps.push(entry);
    }
  }

  return {
    project: projectDir ? path.resolve(projectDir) : '',
    intent,
    detected_stacks: detectedStacks,
    gaps,
  };
}

function runGhJson(apiPath) {
  try {
    const out = execFileSync('gh', ['api', apiPath], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 8000,
    });
    return JSON.parse(out);
  } catch {
    return null;
  }
}

async function defaultFetchJson(url, headers = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'AgentLogic-SkillRadar/1.0',
        Accept: 'application/json',
        ...headers,
      },
      signal: ctrl.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function defaultFetchText(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'AgentLogic-SkillRadar/1.0' },
      signal: ctrl.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function createDefaultClients(custom = {}) {
  const fetchJson = custom.fetchJson || defaultFetchJson;
  const fetchText = custom.fetchText || defaultFetchText;
  return {
    githubApi: custom.githubApi || (async (apiPath) => {
      const gh = runGhJson(apiPath);
      if (gh) return gh;
      return fetchJson(`https://api.github.com/${apiPath.replace(/^\/+/, '')}`);
    }),
    skillsShSearch: custom.skillsShSearch || (async (query, owner) => {
      const params = new URLSearchParams({ q: query });
      if (owner) params.set('owner', owner);
      const data = await fetchJson(`https://skills.sh/api/search?${params.toString()}`);
      return Array.isArray(data && data.skills) ? data.skills : [];
    }),
    fetchRawSkill: custom.fetchRawSkill || (async (ownerRepo, ref, subpath) => {
      const cleanPath = subpath ? `${subpath.replace(/^\/+|\/+$/g, '')}/SKILL.md` : 'SKILL.md';
      return fetchText(`https://raw.githubusercontent.com/${ownerRepo}/${ref || 'main'}/${cleanPath}`);
    }),
  };
}

function isCoveredByAgentLogicMap(candidate, provenance, installedIds) {
  const text = `${candidate.name || ''} ${candidate.description || ''} ${candidate.source || ''}`.toLowerCase();
  const nameLower = String(candidate.name || '').toLowerCase();
  if (installedIds.has(nameLower)) {
    return { overlap: true, reason: `already_installed:${nameLower}` };
  }
  for (const cov of provenance.capability_coverage_map || []) {
    const domains = cov.domains || [];
    if (domains.some((d) => nameLower === d || nameLower.includes(d))) {
      return { overlap: true, reason: `overlaps_first_party:${cov.skill_id}` };
    }
  }
  for (const sk of provenance.skills || []) {
    if ((sk.supersedes || []).some((s) => s.toLowerCase() === nameLower)) {
      return { overlap: true, reason: `superseded_by_first_party:${sk.id}` };
    }
  }
  void text;
  return { overlap: false, reason: '' };
}

function scoreCandidatePrecision(candidate, gap, provenance, securityResult) {
  const policy = provenance.policy || {};
  const trustedOrgs = new Set((policy.trusted_github_orgs || []).map((o) => o.toLowerCase()));
  const officialOrgs = new Set((gap.official_orgs || []).map((o) => o.toLowerCase()));
  const owner = String(candidate.owner || (candidate.source || '').split('/')[0] || '').toLowerCase();
  const isOfficial = officialOrgs.has(owner);
  const isTrusted = trustedOrgs.has(owner);
  const stars = Number(candidate.stars || 0);
  const installs = Number(candidate.installs || 0);
  const minStars = Number(policy.min_github_stars_community || 100);
  const minInstalls = Number(policy.min_skills_sh_installs || 250);

  const disallowedLicenses = policy.disallowed_code_import_licenses || [];
  if (!securityResult.safe) {
    return { accepted: false, score: 0, reject_reason: `security_gate:${securityResult.flags.join(',')}` };
  }
  const licUpper = String(candidate.license || '').trim().toUpperCase();
  if (licUpper && disallowedLicenses.some((l) => String(l).trim().toUpperCase() === licUpper)) {
    return { accepted: false, score: 0, reject_reason: `security_gate:disallowed_license:${candidate.license}` };
  }
  if (!isOfficial && !isTrusted && stars < minStars && installs < minInstalls) {
    return { accepted: false, score: 0, reject_reason: `below_trust_threshold(stars=${stars},installs=${installs})` };
  }
  if (candidate.archived) {
    return { accepted: false, score: 0, reject_reason: 'upstream_archived' };
  }

  const text = `${candidate.name || ''} ${candidate.description || ''} ${candidate.source || ''}`.toLowerCase();
  const gapTokens = [
    ...gap.id.toLowerCase().split('-'),
    ...gap.label.toLowerCase().split(/[^a-z0-9]+/),
  ].filter((t) => t.length >= 2);
  const fitHits = gapTokens.filter((t) => text.includes(t)).length;
  if (fitHits === 0 && !isOfficial) {
    return { accepted: false, score: 0, reject_reason: 'low_core_stack_fit' };
  }

  let score = 0;
  score += Math.min(40, fitHits * 15);
  if (isOfficial) score += 35;
  else if (isTrusted) score += 25;
  if (installs >= 1000) score += 15;
  else if (installs >= minInstalls) score += 8;
  if (stars >= 500) score += 10;
  else if (stars >= minStars) score += 5;
  if (candidate.origin === 'github_api') score += 5;

  return {
    accepted: true,
    score,
    dimensions: {
      core_fit: isOfficial ? Math.max(fitHits, 1) : fitHits,
      dedup_clear: true,
      trust_tier: isOfficial ? 'official_stack_org' : (isTrusted ? 'trusted_org' : 'community_verified'),
      security_license: candidate.license || 'content_scanned_license_unknown',
    },
  };
}

async function discoverGapRecommendations({
  projectDir,
  gaps,
  provenance,
  hostLocalSkills = [],
  online = false,
  clients = null,
}) {
  const policy = provenance.policy || {};
  const maxRecs = Number(policy.max_recommendations || 3);
  const disallowedLicenses = policy.disallowed_code_import_licenses || [];
  const patterns = compileSecurityPatterns(provenance);
  const installedIds = new Set(hostLocalSkills.map((s) => s.id.toLowerCase()));
  const recommendations = [];
  const filteredOut = [];

  if (!online || gaps.length === 0) {
    return { recommendations, filtered_out: filteredOut, online_queried: false };
  }

  const net = createDefaultClients(clients || {});
  const seenKeys = new Set();

  for (const gap of gaps) {
    const rawCandidates = [];

    // Source 1: Official GitHub orgs / repos via GitHub API
    for (const org of gap.official_orgs || []) {
      const ghQuery = encodeURIComponent(`org:${org} ${gap.search_queries[0] || gap.label} skill`);
      const res = await net.githubApi(`search/repositories?q=${ghQuery}&per_page=3`).catch(() => null);
      if (res && Array.isArray(res.items)) {
        for (const repo of res.items) {
          const repoOwner = ((repo.owner && repo.owner.login) || '').toLowerCase();
          if (repoOwner && repoOwner !== org.toLowerCase()) continue;
          rawCandidates.push({
            origin: 'github_api',
            name: repo.name,
            source: repo.full_name,
            owner: (repo.owner && repo.owner.login) || org,
            repo: repo.full_name,
            ref: repo.default_branch || 'main',
            subpath: '',
            stars: repo.stargazers_count || 0,
            archived: Boolean(repo.archived),
            license: (repo.license && repo.license.spdx_id) || '',
            description: repo.description || '',
            url: repo.html_url || `https://github.com/${repo.full_name}`,
          });
        }
      }
      const shOfficial = await net.skillsShSearch(gap.search_queries[0] || gap.id, org).catch(() => []);
      for (const s of shOfficial) {
        rawCandidates.push({
          origin: 'skills_sh_api',
          name: s.name,
          source: s.source ? `${s.source}@${s.name}` : (s.id || s.name),
          owner: (s.source || '').split('/')[0] || org,
          repo: s.source || '',
          ref: 'main',
          subpath: s.name ? `skills/${s.name}` : '',
          installs: Number(s.installs || 0),
          stars: 0,
          archived: false,
          license: '',
          description: '',
          url: s.id ? `https://skills.sh/${s.id}` : 'https://skills.sh',
        });
      }
    }

    // Source 2: Read-only skills.sh search for core stack queries
    for (const query of (gap.search_queries || []).slice(0, 2)) {
      const shItems = await net.skillsShSearch(query).catch(() => []);
      for (const s of shItems.slice(0, 6)) {
        rawCandidates.push({
          origin: 'skills_sh_api',
          name: s.name,
          source: s.source ? `${s.source}@${s.name}` : (s.id || s.name),
          owner: (s.source || '').split('/')[0] || '',
          repo: s.source || '',
          ref: 'main',
          subpath: s.name ? `skills/${s.name}` : '',
          installs: Number(s.installs || 0),
          stars: 0,
          archived: false,
          license: '',
          description: '',
          url: s.id ? `https://skills.sh/${s.id}` : 'https://skills.sh',
        });
      }
    }

    for (const cand of rawCandidates) {
      const uniq = `${cand.repo || cand.source}::${cand.name}`.toLowerCase();
      if (seenKeys.has(uniq)) continue;
      seenKeys.add(uniq);

      const dedup = isCoveredByAgentLogicMap(cand, provenance, installedIds);
      if (dedup.overlap) {
        filteredOut.push({ name: cand.name, source: cand.source, reason: dedup.reason });
        continue;
      }

      let rawBody = cand.rawContent || '';
      if (!rawBody && cand.repo) {
        rawBody = await net.fetchRawSkill(cand.repo, cand.ref, cand.subpath).catch(() => '');
      }
      if (!rawBody || !rawBody.trim()) {
        filteredOut.push({ name: cand.name, source: cand.source, reason: 'skill_md_unverified' });
        continue;
      }
      const parsedSkill = parseFrontmatter(rawBody);
      if (!parsedSkill.valid || !parsedSkill.fields.name) {
        filteredOut.push({ name: cand.name, source: cand.source, reason: 'invalid_skill_md' });
        continue;
      }
      const sec = checkContentSecurity(`${cand.description || ''}\n${rawBody}`, patterns, cand.license, disallowedLicenses);
      const verdict = scoreCandidatePrecision(cand, gap, provenance, sec);
      if (!verdict.accepted) {
        filteredOut.push({ name: cand.name, source: cand.source, reason: verdict.reject_reason });
        continue;
      }

      recommendations.push({
        gap_id: gap.id,
        gap_label: gap.label,
        gap_signals: gap.signals,
        candidate_name: cand.name,
        source: cand.source,
        repo: cand.repo,
        ref: cand.ref || 'main',
        subpath: cand.subpath || '',
        url: cand.url,
        origin: cand.origin,
        score: verdict.score,
        precision_dimensions: verdict.dimensions,
        install_target_zone: 'host-local',
        consent_required: true,
        dismiss_key: `gap:${gap.id}`,
      });
    }
  }

  recommendations.sort((a, b) => b.score - a.score);
  return {
    recommendations: recommendations.slice(0, maxRecs),
    filtered_out: filteredOut,
    online_queried: true,
    project: projectDir ? path.resolve(projectDir) : '',
  };
}

function getTreeShaForSubpath(treeEntries, subpath) {
  if (!Array.isArray(treeEntries)) return '';
  const clean = String(subpath || '').replace(/^\/+|\/+$/g, '');
  if (!clean) return '';
  const hit = treeEntries.find((e) => e.path === clean && e.type === 'tree');
  return hit ? hit.sha : '';
}

async function checkSkillFreshness({
  repoRoot = DEFAULT_REPO_ROOT,
  skillsRoot = '',
  skillFilter = '',
  statePath = '',
  online = false,
  force = false,
  nowMs = Date.now(),
  provenance = null,
  clients = null,
} = {}) {
  const prov = provenance || loadProvenance(repoRoot);
  const policy = prov.policy || {};
  const ttlMs = Number(policy.freshness_ttl_days || 7) * 24 * 60 * 60 * 1000;
  const state = loadState(statePath);
  const tracked = (prov.skills || []).filter((s) => s.upstream && s.upstream.repo);
  const hostLocal = skillsRoot ? listInstalledSkills(skillsRoot) : [];

  const targets = tracked.map((s) => ({
    id: s.id,
    ownership: s.ownership,
    upstream: s.upstream,
    entrypoint: s.entrypoint,
  }));

  for (const hl of hostLocal) {
    if (hl.meta && hl.meta.upstream_repo) {
      targets.push({
        id: hl.id,
        ownership: hl.meta.ownership || 'mirrored',
        upstream: {
          repo: hl.meta.upstream_repo,
          ref: hl.meta.ref || 'main',
          subpath: hl.meta.subpath || '',
          pinned_commit: hl.meta.pinned_commit || '',
          folder_tree_sha: hl.meta.folder_tree_sha || '',
          license: hl.meta.license || '',
          deprecated_upstream: false,
        },
        entrypoint: hl.skillMd,
      });
    }
  }

  const filtered = skillFilter
    ? targets.filter((t) => t.id === skillFilter)
    : targets;

  const net = online ? createDefaultClients(clients || {}) : null;
  const outdated = [];
  const upToDate = [];
  const deferred = [];

  for (const target of filtered) {
    const up = target.upstream;
    const prevCheck = state.data.upstream_checks[target.id] || {};
    const lastCheckedMs = prevCheck.checked_at ? Date.parse(prevCheck.checked_at) : 0;
    const withinTtl = lastCheckedMs > 0 && (nowMs - lastCheckedMs) < ttlMs;

    if (!online) {
      deferred.push({ id: target.id, reason: 'offline_mode' });
      continue;
    }
    if (up.deprecated_upstream === true && !force) {
      deferred.push({ id: target.id, reason: 'deprecated_upstream' });
      continue;
    }
    if (withinTtl && !force) {
      const cachedBaseline = prevCheck.folder_tree_sha || up.folder_tree_sha || '';
      const cachedRemote = prevCheck.latest_remote_tree_sha || '';
      if (cachedBaseline && cachedRemote && cachedBaseline !== cachedRemote) {
        const updateStrategy = target.ownership === 'adapted'
          ? 'controlled_merge_preserve_gates'
          : 'direct_sync_after_consent';
        outdated.push({
          id: target.id,
          ownership: target.ownership,
          upstream_repo: up.repo,
          subpath: up.subpath || '',
          local_commit: prevCheck.pinned_commit || up.pinned_commit || 'unknown',
          remote_commit: prevCheck.latest_remote_commit || 'unknown',
          local_tree_sha: cachedBaseline,
          remote_tree_sha: cachedRemote,
          commit_message: '',
          compare_url: `https://github.com/${up.repo}/commits/${up.ref || 'main'}/${up.subpath || ''}`.replace(/\/+$/, ''),
          update_strategy: updateStrategy,
          cached_within_ttl: true,
          consent_required: true,
        });
      } else {
        deferred.push({ id: target.id, reason: 'within_ttl', checked_at: prevCheck.checked_at });
      }
      continue;
    }

    const ref = up.ref || 'main';
    const commitData = await net.githubApi(`repos/${up.repo}/commits/${encodeURIComponent(ref)}`).catch(() => null);
    if (!commitData || !commitData.sha) {
      deferred.push({ id: target.id, reason: 'upstream_unreachable' });
      continue;
    }

    const remoteCommit = commitData.sha;
    let remoteTreeSha = (commitData.commit && commitData.commit.tree && commitData.commit.tree.sha) || '';
    if (up.subpath) {
      const treeData = await net.githubApi(`repos/${up.repo}/git/trees/${remoteCommit}?recursive=1`).catch(() => null);
      const subSha = (!treeData || treeData.truncated) ? '' : getTreeShaForSubpath(treeData.tree, up.subpath);
      if (!subSha) {
        deferred.push({
          id: target.id,
          reason: treeData && treeData.truncated ? 'subpath_tree_truncated' : 'subpath_tree_unresolved',
        });
        continue;
      }
      remoteTreeSha = subSha;
    }

    const baselineTreeSha = prevCheck.folder_tree_sha || up.folder_tree_sha || '';
    const baselineCommit = prevCheck.pinned_commit || up.pinned_commit || '';

    state.data.upstream_checks[target.id] = {
      checked_at: new Date(nowMs).toISOString(),
      pinned_commit: baselineCommit || remoteCommit,
      folder_tree_sha: baselineTreeSha || remoteTreeSha,
      latest_remote_commit: remoteCommit,
      latest_remote_tree_sha: remoteTreeSha,
    };

    if (!baselineTreeSha) {
      deferred.push({
        id: target.id,
        reason: 'baseline_initialized_unpinned',
        remote_commit: remoteCommit,
        tree_sha: remoteTreeSha,
      });
      continue;
    }

    const treeChanged = Boolean(remoteTreeSha && baselineTreeSha !== remoteTreeSha);
    if (treeChanged) {
      const updateStrategy = target.ownership === 'adapted'
        ? 'controlled_merge_preserve_gates'
        : 'direct_sync_after_consent';
      outdated.push({
        id: target.id,
        ownership: target.ownership,
        upstream_repo: up.repo,
        subpath: up.subpath || '',
        local_commit: baselineCommit || 'unknown',
        remote_commit: remoteCommit,
        local_tree_sha: baselineTreeSha,
        remote_tree_sha: remoteTreeSha,
        commit_message: (commitData.commit && commitData.commit.message && commitData.commit.message.split('\n')[0]) || '',
        compare_url: baselineCommit && baselineCommit !== '2026-baseline'
          ? `https://github.com/${up.repo}/compare/${baselineCommit}...${remoteCommit}`
          : `https://github.com/${up.repo}/commits/${ref}/${up.subpath || ''}`.replace(/\/+$/, ''),
        update_strategy: updateStrategy,
        consent_required: true,
      });
    } else {
      upToDate.push({
        id: target.id,
        ownership: target.ownership,
        remote_commit: remoteCommit,
        tree_sha: remoteTreeSha,
      });
    }
  }

  if (online) {
    writeJsonUtf8(state.path, state.data);
  }

  return {
    checked_total: filtered.length,
    outdated,
    up_to_date: upToDate,
    deferred,
  };
}

async function detectSupersededSkills({
  repoRoot = DEFAULT_REPO_ROOT,
  skillsRoot = '',
  online = false,
  nowMs = Date.now(),
  provenance = null,
  clients = null,
} = {}) {
  const prov = provenance || loadProvenance(repoRoot);
  const policy = prov.policy || {};
  const staleDays = Number(policy.stale_upstream_days || 365);
  const scoreDeltaMin = Number(policy.superseded_score_delta_min || 20);
  const hostLocal = skillsRoot ? listInstalledSkills(skillsRoot) : [];
  const superseded = [];
  const seenOld = new Set();

  // (a) Explicit supersedes mapping against installed host-local skills
  for (const sk of prov.skills || []) {
    const supersedesList = (sk.supersedes || []).map((s) => s.toLowerCase());
    for (const hl of hostLocal) {
      if (hl.id === sk.id.toLowerCase()) continue;
      if (supersedesList.includes(hl.id) || supersedesList.includes(hl.dirName.toLowerCase())) {
        if (seenOld.has(hl.dir)) continue;
        seenOld.add(hl.dir);
        superseded.push({
          old_skill_id: hl.id,
          old_skill_path: hl.dir,
          old_zone: hl.zone,
          replacement_skill_id: sk.id,
          replacement_source: sk.entrypoint,
          reason: 'superseded_by_newer_agentlogic_skill',
          score_delta: 30,
          recommended_action: 'install_replacement_and_uninstall_old',
          consent_required: true,
        });
      }
    }
  }

  // (b) & (c) Archived / stale upstream or decisive quality gap for host-local skills with metadata
  if (online) {
    const net = createDefaultClients(clients || {});
    const patterns = compileSecurityPatterns(prov);
    const disallowedLicenses = policy.disallowed_code_import_licenses || [];
    const installedIds = new Set(hostLocal.map((s) => s.id.toLowerCase()));
    for (const hl of hostLocal) {
      if (seenOld.has(hl.dir)) continue;
      if (!hl.meta || !hl.meta.upstream_repo) continue;
      const repoInfo = await net.githubApi(`repos/${hl.meta.upstream_repo}`).catch(() => null);
      if (!repoInfo) continue;
      const pushedMs = repoInfo.pushed_at ? Date.parse(repoInfo.pushed_at) : nowMs;
      const ageDays = (nowMs - pushedMs) / (24 * 60 * 60 * 1000);
      const isArchived = Boolean(repoInfo.archived);
      const isStale = ageDays > staleDays;
      if (!isArchived && !isStale && !hl.meta.deprecated) continue;

      const replacementQuery = hl.meta.capability || hl.id.replace(/-/g, ' ');
      const candidates = await net.skillsShSearch(replacementQuery).catch(() => []);
      let best = null;
      for (const c of candidates) {
        if (!c || !c.name) continue;
        const owner = String((c.source || '').split('/')[0] || '').toLowerCase();
        const trusted = (policy.trusted_github_orgs || []).some((o) => o.toLowerCase() === owner);
        const oldScore = Number(hl.meta.quality_score || 40);
        const newScore = trusted ? 90 : (Number(c.installs || 0) >= 1000 ? 80 : 60);
        if (c.name.toLowerCase() === hl.id || (newScore - oldScore) < scoreDeltaMin) continue;
        const dedup = isCoveredByAgentLogicMap(c, prov, installedIds);
        if (dedup.overlap) continue;
        const repRepo = c.source || '';
        const repSubpath = c.name ? `skills/${c.name}` : '';
        const rawBody = repRepo ? await net.fetchRawSkill(repRepo, 'main', repSubpath).catch(() => '') : '';
        if (!rawBody || !rawBody.trim()) continue;
        const fm = parseFrontmatter(rawBody);
        if (!fm.valid || !fm.fields.name) continue;
        const sec = checkContentSecurity(rawBody, patterns, '', disallowedLicenses);
        if (!sec.safe) continue;
        best = c;
        break;
      }
      if (best) {
        seenOld.add(hl.dir);
        superseded.push({
          old_skill_id: hl.id,
          old_skill_path: hl.dir,
          old_zone: hl.zone,
          old_upstream: hl.meta.upstream_repo,
          replacement_skill_id: best.name,
          replacement_source: best.source ? `${best.source}@${best.name}` : best.id,
          reason: isArchived ? 'upstream_archived_with_active_replacement' : 'stale_upstream_with_superior_replacement',
          score_delta: 40,
          recommended_action: 'install_replacement_and_uninstall_old',
          consent_required: true,
        });
      }
    }
  }

  return superseded;
}

async function runPreflight({
  projectDir = process.cwd(),
  intent = '',
  repoRoot = DEFAULT_REPO_ROOT,
  skillsRoot = '',
  statePath = '',
  userHome = os.homedir(),
  online = false,
  force = false,
  nowMs = Date.now(),
  clients = null,
} = {}) {
  const prov = loadProvenance(repoRoot);
  const scope = assessProjectScope(projectDir, intent, { userHome, force });
  const health = inspectSkillHealth({ repoRoot, skillsRoot, provenance: prov });
  if (scope.skip) {
    return {
      schema_version: 1,
      mode: 'skipped',
      skipped: true,
      skip_reason: scope.reason,
      project: scope.project,
      intent,
      action_required: health.broken.length > 0,
      summary: {
        broken: health.broken.length,
        uncovered_gaps: 0,
        missing_recommendations: 0,
        outdated: 0,
        superseded: 0,
      },
      broken: health.broken,
      detected_stacks: [],
      gaps: [],
      missing: [],
      filtered_out: [],
      outdated: [],
      superseded: [],
    };
  }
  const state = loadState(statePath);
  const fp = fingerprintProject({
    projectDir,
    intent,
    repoRoot,
    skillsRoot,
    provenance: prov,
    stateData: state.data,
    userHome,
    force,
  });
  const hostLocal = skillsRoot ? listInstalledSkills(skillsRoot) : [];
  const gapSearch = await discoverGapRecommendations({
    projectDir,
    gaps: fp.gaps,
    provenance: prov,
    hostLocalSkills: hostLocal,
    online,
    clients,
  });
  const updates = await checkSkillFreshness({
    repoRoot,
    skillsRoot,
    statePath,
    online,
    force,
    nowMs,
    provenance: prov,
    clients,
  });
  const superseded = await detectSupersededSkills({
    repoRoot,
    skillsRoot,
    online,
    nowMs,
    provenance: prov,
    clients,
  });

  const actionRequired =
    health.broken.length > 0 ||
    gapSearch.recommendations.length > 0 ||
    fp.gaps.length > 0 ||
    updates.outdated.length > 0 ||
    superseded.length > 0;

  return {
    schema_version: 1,
    mode: online ? 'online' : 'offline',
    project: fp.project,
    intent,
    action_required: actionRequired,
    summary: {
      broken: health.broken.length,
      uncovered_gaps: fp.gaps.length,
      missing_recommendations: gapSearch.recommendations.length,
      outdated: updates.outdated.length,
      superseded: superseded.length,
    },
    broken: health.broken,
    detected_stacks: fp.detected_stacks,
    gaps: fp.gaps,
    missing: gapSearch.recommendations,
    filtered_out: gapSearch.filtered_out,
    outdated: updates.outdated,
    superseded,
  };
}

function dismissKey({ key, scope = 'project', projectDir = process.cwd(), statePath = '' } = {}) {
  if (!key) throw new Error('dismiss requires --key');
  const state = loadState(statePath);
  if (scope === 'global') {
    if (!state.data.dismissed.includes(key)) state.data.dismissed.push(key);
  } else {
    const resolved = path.resolve(projectDir);
    if (!state.data.project_dismissed[resolved]) state.data.project_dismissed[resolved] = [];
    if (!state.data.project_dismissed[resolved].includes(key)) {
      state.data.project_dismissed[resolved].push(key);
    }
  }
  writeJsonUtf8(state.path, state.data);
  return { ok: true, key, scope, state_path: state.path };
}

function timestampSlug(now = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}${p(now.getSeconds())}`;
}

function isStrictSubpath(parentDir, childPath) {
  const parent = path.resolve(parentDir);
  const child = path.resolve(childPath);
  const rel = path.relative(parent, child);
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

function applyPlan({
  action,
  oldSkill = '',
  newSource = '',
  skillsRoot = '',
  ownership = 'mirrored',
  confirm = false,
  backupRoot = '',
  repoRoot = DEFAULT_REPO_ROOT,
  provenance = null,
} = {}) {
  if (!['install', 'update', 'replace-and-uninstall'].includes(action)) {
    throw new Error(`Unsupported action '${action}'. Expected install, update, or replace-and-uninstall.`);
  }
  if (action === 'update' && ownership === 'adapted') {
    throw new Error('Refusing blind overwrite on adapted skill: controlled merge preserving AgentLogic gates is required.');
  }

  let prov = provenance;
  if (!prov) {
    try {
      prov = loadProvenance(repoRoot);
    } catch {
      prov = { policy: { security_block_patterns: [], disallowed_code_import_licenses: [] }, skills: [] };
    }
  }
  const patterns = compileSecurityPatterns(prov);
  const disallowedLicenses = (prov.policy && prov.policy.disallowed_code_import_licenses) || [];

  const resolvedBackupRoot = backupRoot || getDefaultBackupRoot();
  const plan = {
    action,
    ownership,
    confirmed: Boolean(confirm),
    old_skill: oldSkill || null,
    new_source: newSource || null,
    skills_root: skillsRoot || null,
    backup_dir: null,
    installed_path: null,
    removed_path: null,
  };

  if (!confirm) {
    return { ...plan, status: 'dry_run' };
  }

  // Validate newSource BEFORE removing any existing skill directory
  let validatedInstall = null;
  if (newSource) {
    if (!skillsRoot) throw new Error('Installing new source requires --skills-root');
    const srcPath = path.resolve(newSource);
    const srcSkillMd = path.join(srcPath, 'SKILL.md');
    if (!fs.existsSync(srcSkillMd)) {
      throw new Error(`New skill source missing SKILL.md: ${srcPath}`);
    }
    const fm = parseFrontmatter(fs.readFileSync(srcSkillMd, 'utf8'));
    if (!fm.valid || !fm.fields.name) {
      throw new Error(`New skill source SKILL.md lacks valid YAML frontmatter name: ${srcSkillMd}`);
    }
    const srcMeta = readJsonSafe(path.join(srcPath, '.skill-meta.json'), null);
    const sec = scanDirectorySecurity(srcPath, patterns, srcMeta && srcMeta.license, disallowedLicenses);
    if (!sec.safe) {
      throw new Error(`New skill source failed security gate: ${sec.flags.join(', ')}`);
    }
    const skillDirName = fm.fields.name.replace(/[^a-zA-Z0-9_-]/g, '-');
    const knownProv = (prov.skills || []).find((s) => s.id.toLowerCase() === skillDirName.toLowerCase());
    if (knownProv && (knownProv.ownership === 'adapted' || knownProv.ownership === 'first-party')) {
      throw new Error(`Refusing blind overwrite on ${knownProv.ownership} skill '${knownProv.id}': controlled merge preserving AgentLogic gates is required.`);
    }
    const destPath = path.join(path.resolve(skillsRoot), skillDirName);
    validatedInstall = { srcPath, destPath };
  }

  if (action === 'replace-and-uninstall') {
    if (!oldSkill) throw new Error('replace-and-uninstall requires --old-skill');
    if (!skillsRoot) throw new Error('replace-and-uninstall requires --skills-root');
    const resolvedSkillsRoot = path.resolve(skillsRoot);
    const oldPath = path.isAbsolute(oldSkill)
      ? path.resolve(oldSkill)
      : path.resolve(resolvedSkillsRoot, oldSkill);
    if (!isStrictSubpath(resolvedSkillsRoot, oldPath)) {
      throw new Error(`Refusing to uninstall path outside skills root (${resolvedSkillsRoot}): ${oldPath}`);
    }
    if (!fs.existsSync(oldPath)) {
      throw new Error(`Old skill path does not exist: ${oldPath}`);
    }
    if (!fs.existsSync(path.join(oldPath, 'SKILL.md')) && !fs.existsSync(path.join(oldPath, '.skill-meta.json'))) {
      throw new Error(`Refusing to delete directory without SKILL.md or .skill-meta.json: ${oldPath}`);
    }
    const backupDir = path.join(resolvedBackupRoot, `skill-radar-${timestampSlug()}`, path.basename(oldPath));
    fs.mkdirSync(path.dirname(backupDir), { recursive: true });
    fs.cpSync(oldPath, backupDir, { recursive: true });
    fs.rmSync(oldPath, { recursive: true, force: true });
    plan.backup_dir = backupDir;
    plan.removed_path = oldPath;
  }

  if (validatedInstall) {
    if (fs.existsSync(validatedInstall.destPath)) {
      fs.rmSync(validatedInstall.destPath, { recursive: true, force: true });
    }
    fs.mkdirSync(validatedInstall.destPath, { recursive: true });
    fs.cpSync(validatedInstall.srcPath, validatedInstall.destPath, { recursive: true });
    plan.installed_path = validatedInstall.destPath;
  }

  return { ...plan, status: 'applied' };
}

function parseCliArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[key] = next;
        i += 1;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(token);
    }
  }
  return { cmd: positional[0] || 'help', flags };
}

function printSummary(result, asJson) {
  if (asJson) {
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    return;
  }
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
}

async function main() {
  const { cmd, flags } = parseCliArgs(process.argv.slice(2));
  const repoRoot = flags.repo ? path.resolve(String(flags.repo)) : DEFAULT_REPO_ROOT;
  const projectDir = flags.project ? path.resolve(String(flags.project)) : process.cwd();
  const skillsRoot = flags['skills-root'] ? path.resolve(String(flags['skills-root'])) : resolveDefaultSkillsRoot(repoRoot);
  const statePath = flags.state ? path.resolve(String(flags.state)) : '';
  const asJson = Boolean(flags.json);

  if (cmd === 'preflight') {
    const res = await runPreflight({
      projectDir,
      intent: typeof flags.intent === 'string' ? flags.intent : '',
      repoRoot,
      skillsRoot,
      statePath,
      online: Boolean(flags.online),
      force: Boolean(flags.force),
    });
    printSummary(res, asJson);
    return;
  }
  if (cmd === 'fingerprint') {
    const state = loadState(statePath);
    const res = fingerprintProject({
      projectDir,
      intent: typeof flags.intent === 'string' ? flags.intent : '',
      repoRoot,
      skillsRoot,
      stateData: state.data,
    });
    printSummary(res, asJson);
    return;
  }
  if (cmd === 'health') {
    const res = inspectSkillHealth({ repoRoot, skillsRoot });
    printSummary(res, asJson);
    return;
  }
  if (cmd === 'check-updates') {
    const res = await checkSkillFreshness({
      repoRoot,
      skillsRoot,
      skillFilter: typeof flags.skill === 'string' ? flags.skill : '',
      statePath,
      online: Boolean(flags.online),
      force: Boolean(flags.force),
    });
    printSummary(res, asJson);
    return;
  }
  if (cmd === 'dismiss') {
    const res = dismissKey({
      key: typeof flags.key === 'string' ? flags.key : '',
      scope: flags.scope === 'global' ? 'global' : 'project',
      projectDir,
      statePath,
    });
    printSummary(res, asJson);
    return;
  }
  if (cmd === 'apply-plan') {
    const res = applyPlan({
      action: typeof flags.action === 'string' ? flags.action : '',
      oldSkill: typeof flags['old-skill'] === 'string' ? flags['old-skill'] : '',
      newSource: typeof flags['new-source'] === 'string' ? flags['new-source'] : '',
      skillsRoot,
      ownership: flags.ownership === 'adapted' ? 'adapted' : 'mirrored',
      confirm: Boolean(flags.confirm) && !Boolean(flags['dry-run']),
      backupRoot: typeof flags['backup-root'] === 'string' ? flags['backup-root'] : '',
      repoRoot,
    });
    printSummary(res, asJson);
    return;
  }

  console.log('Usage: node scripts/skill-radar.js <preflight|fingerprint|health|check-updates|dismiss|apply-plan> [options]');
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`skill-radar error: ${err.message}`);
    process.exit(1);
  });
}

module.exports = {
  resolveDefaultSkillsRoot,
  loadProvenance,
  loadState,
  parseFrontmatter,
  checkContentSecurity,
  scanDirectorySecurity,
  inspectSkillHealth,
  collectProjectSignals,
  fingerprintProject,
  discoverGapRecommendations,
  checkSkillFreshness,
  detectSupersededSkills,
  assessProjectScope,
  runPreflight,
  dismissKey,
  applyPlan,
};
