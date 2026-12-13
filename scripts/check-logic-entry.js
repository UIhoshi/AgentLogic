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
const { TextDecoder } = require('util');

const ROOT = path.resolve(__dirname, '..');

const REQUIRED_REPO_DOCS = ['AGENTS.md', 'README.md'];
const REQUIRED_LOGIC_CHAIN_ANCHORS = [
  'kernel/01_entry_and_gates.cmap',
  'kernel/00_version_v7_1_1.cmap',
  'dist/kernel/agentlogic.cmap',
];

const ENTRY_FILES = ['AGENTS.md', 'README.md'];

// These files are executable entrypoints, not leaf implementation files. They must carry
// the same short gate so direct script invocation cannot bypass repository entry rules.
const OPERATIONAL_ENTRY_FILES = [
  'install.ps1',
  'install.sh',
  'scripts/check-logic-entry.js',
  'scripts/doctor.ps1',
  'scripts/validate-package.ps1',
  'scripts/build-profile.ps1',
  'scripts/maintainer-check.ps1',
  'scripts/skills-governance.ps1',
  'scripts/validate-skill-routing.ps1',
  'scripts/validate-skill-registry.ps1',
  'scripts/validate-skill-workflow-graph.ps1',
  'scripts/validate-role-personas.ps1',
  'scripts/skill-enforcement.ps1',
  'scripts/skill-radar.js',
  'scripts/test-skill-radar.js',
  'scripts/skill-catalog.ps1',
  'scripts/deploy-skill-enforcement.ps1',
  'scripts/test-skill-enforcement.ps1',
  'scripts/test-skill-workflow-graph.ps1',
  'scripts/validate-requirements-brief.ps1',
  'scripts/deploy-first-party-skill.ps1',
  'scripts/install-hook.ps1',
  'scripts/install.js',
  'scripts/audit-skill-duplicates.ps1',
  'scripts/eval-skills.ps1',
  'scripts/build-codex-plugin.ps1',
  'scripts/release-version.ps1',
  'scripts/cmap.js',
  'scripts/test-cmap.js',
  'scripts/history-hygiene.js',
  'scripts/test-history-hygiene.js',
  'adapters/codex/install.ps1',
  'adapters/claude/install.ps1',
  'adapters/antigravity/install.ps1',
  'adapters/antigravity/session-start-hook.js',
  'adapters/antigravity/status-line.js',
  'adapters/generic/install.ps1',
];

const ACTIVE_VERSION_FILES = [
  'AGENTS.md',
  'README.md',
  'CONTRIBUTING.md',
  'kernel/00_version_v7_1_1.cmap',
  'kernel/01_entry_and_gates.cmap',
  'kernel/02_loop_sdd_sra.cmap',
  'kernel/03_tools_safety_verify.cmap',
  'kernel/04_skills_and_roles.cmap',
  'kernel/05_frontend_visual_3d.cmap',
  'kernel/06_memory_and_maps.cmap',
  'kernel/07_publishing_and_release.cmap',
];

const GATE_ANCHORS = [
  'MANDATORY LOGIC GATE',
  'AGENTS.md',
  'README.md',
  'forget/compress context',
  'blocking gate',
];

const ABSOLUTE_PATH_PATTERNS = [/(?<![A-Za-z0-9])[A-Za-z]:[\\/]/, /[\\/]Users[\\/]/, /[\\/]home[\\/]/];

let hasError = false;

function fail(message) {
  console.error(`ERROR: ${message}`);
  hasError = true;
}

function ok(message) {
  console.log(`OK: ${message}`);
}

function readFileSafe(relPath) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) {
    return null;
  }
  return fs.readFileSync(fullPath, 'utf8');
}

function checkRepoDocs() {
  for (const relPath of REQUIRED_REPO_DOCS) {
    const fullPath = path.join(ROOT, relPath);
    if (!fs.existsSync(fullPath)) {
      fail(`Missing required repository entry doc: ${relPath}`);
    } else {
      ok(`Found repository entry doc: ${relPath}`);
    }
  }
}

function checkLogicChainInRepoDocs() {
  const candidates = ['AGENTS.md', 'README.md'];
  const contents = candidates
    .map(readFileSafe)
    .filter(Boolean)
    .join('\n\n');

  for (const anchor of REQUIRED_LOGIC_CHAIN_ANCHORS) {
    if (!contents.includes(anchor)) {
      fail(`Repository entry docs do not declare logic-chain anchor: ${anchor}`);
    } else {
      ok(`Repository entry docs declare logic-chain anchor: ${anchor}`);
    }
  }
}

function checkActiveVersionAndPathHygiene() {
  const manifest = readFileSafe('manifest.json');
  if (!manifest) {
    fail('manifest.json is required for active-version checks.');
    return;
  }

  let parsed;
  try {
    parsed = JSON.parse(manifest);
  } catch (error) {
    fail(`manifest.json is not valid JSON: ${error.message}`);
    return;
  }

  const expectedVersion = parsed.current_version;
  const staleVersionPattern = /AgentLogic_V6_7_0|V6\.7\.0|AgentLogic_V6_7_1|V6\.7\.1|AgentLogic_V6_8_[0-9]/;
  const entryCurrentVersionFiles = ['AGENTS.md', 'README.md', 'kernel/00_version_v7_1_1.cmap', 'kernel/01_entry_and_gates.cmap'];
  const mojibakePattern = /[\uFFFD\u9225]|\u00E2\u20AC/;
  const absoluteFileUriPattern = /file:\/\/(?:[A-Za-z]:|Users\/|home\/)/;

  for (const relPath of ACTIVE_VERSION_FILES) {
    const content = readFileSafe(relPath);
    if (content == null) {
      fail(`Active version file not found: ${relPath}`);
      continue;
    }
    if (mojibakePattern.test(content)) { fail(`Mojibake or replacement character detected in active file: ${relPath}`); }
    if (entryCurrentVersionFiles.includes(relPath) && /V6\.8\.[0-9]/.test(content)) { fail(`Stale V6.8.x version reference found in entry/map file (expected ${expectedVersion}): ${relPath}`); }
    if (entryCurrentVersionFiles.includes(relPath) && !content.includes(expectedVersion) && !content.includes(parsed.main_logic_file)) { fail(`Entry/map file does not reference current version ${expectedVersion} or ${parsed.main_logic_file}: ${relPath}`); }
    if (staleVersionPattern.test(content)) {
      fail(`Stale stable-version reference found in active file: ${relPath}`);
    }
    if (absoluteFileUriPattern.test(content)) {
      fail(`Machine-specific absolute file URI found in active file: ${relPath}`);
    }
    if (content.includes('REPO_ROOT_PLACEHOLDER')) {
      fail(`Repository placeholder link found in active file: ${relPath}`);
    }
  }

  const entryKernel = readFileSafe('kernel/01_entry_and_gates.cmap');
  if (entryKernel) {
    const startupIndex = entryKernel.indexOf('## 2. Startup Gate & Logic Entry Checklist');
    const fullReadIndex = entryKernel.indexOf('@full_read_rule');
    if (startupIndex === -1 || fullReadIndex === -1 || startupIndex > fullReadIndex) {
      fail('kernel/01_entry_and_gates.cmap must define Startup Gate before @full_read_rule.');
    } else {
      ok('Startup Gate precedes @full_read_rule in kernel/01_entry_and_gates.cmap.');
    }
  }

  const profileFiles = parsed.profiles?.[parsed.default_profile]?.files || [];
  for (const relPath of profileFiles) {
    const content = readFileSafe(relPath);
    if (content == null) continue;
    if (ABSOLUTE_PATH_PATTERNS.some((pattern) => pattern.test(content))) {
      fail(`Machine-specific absolute path found in active profile file: ${relPath}`);
    }
    if (content.includes('REPO_ROOT_PLACEHOLDER')) {
      fail(`Repository placeholder found in active profile file: ${relPath}`);
    }
  }
}

function checkEntryFileGate(relPath) {
  const content = readFileSafe(relPath);
  if (content == null) {
    fail(`Entry file not found: ${relPath}`);
    return;
  }

  const head = content.split('\n').slice(0, 120).join('\n');

  for (const anchor of GATE_ANCHORS) {
    if (!head.includes(anchor)) {
      fail(`Missing gate anchor "${anchor}" in entry file header: ${relPath}`);
    }
  }

  for (const pattern of ABSOLUTE_PATH_PATTERNS) {
    if (pattern.test(head)) {
      fail(`Absolute path detected in entry file header: ${relPath}`);
    }
  }

  ok(`Mandatory logic gate header verified: ${relPath}`);
}

function checkMapLinks() {
  const mapFiles = ['kernel/06_memory_and_maps.cmap'];
  for (const relPath of mapFiles) {
    const content = readFileSafe(relPath);
    if (!content) continue;

    const regex = /file:\/\/\/REPO_ROOT_PLACEHOLDER\/([^\s\)\>\"\#\`]+)/g;
    let match;
    let found = 0;
    while ((match = regex.exec(content)) !== null) {
      const linkPath = match[1];
      if (linkPath.startsWith('src/')) {
        found++;
        continue;
      }
      const targetFilePath = path.join(ROOT, linkPath);
      if (!fs.existsSync(targetFilePath)) {
        fail(`Link in ${relPath} points to non-existent file: ${linkPath}`);
      } else {
        found++;
      }
    }
    if (found > 0) {
      ok(`Verified ${found} map links in ${relPath} successfully.`);
    }
  }
}

function checkActiveRelativeLinks() {
  const manifest = readFileSafe('manifest.json');
  if (!manifest) return;

  let parsed;
  try {
    parsed = JSON.parse(manifest);
  } catch {
    return;
  }

  const profileFiles = parsed.profiles?.[parsed.default_profile]?.files || [];
  const markdownFiles = Array.from(new Set([...profileFiles, 'README.md', 'AGENTS.md']));
  const markdownLink = /\[[^\]]*\]\(([^)]+)\)/g;
  let checked = 0;

  for (const relPath of markdownFiles) {
    if (!relPath.endsWith('.md')) continue;
    const content = readFileSafe(relPath);
    if (content == null) continue;
    let match;
    while ((match = markdownLink.exec(content)) !== null) {
      let target = match[1].split('#', 1)[0].trim().replace(/^<|>$/g, '');
      if (!target || /^(https?:|mailto:|app:)/i.test(target)) continue;
      if (target.startsWith('file:///')) {
        fail(`Absolute file link found in active Markdown: ${relPath} -> ${target}`);
        continue;
      }
      const targetPath = path.resolve(path.dirname(path.join(ROOT, relPath)), target);
      checked += 1;
      if (!fs.existsSync(targetPath)) {
        fail(`Broken relative Markdown link: ${relPath} -> ${target}`);
      }
    }
  }

  if (checked > 0) ok(`Verified ${checked} active relative Markdown links.`);
}

function checkExternalReferences() {
  const manifest = readFileSafe('manifest.json');
  if (!manifest) return;

  let parsed;
  try {
    parsed = JSON.parse(manifest);
  } catch (error) {
    return;
  }

  const activeVersionFile = parsed.main_logic_file;
  const versionContent = readFileSafe(activeVersionFile);
  if (!versionContent) {
    fail(`Active version file not found: ${activeVersionFile}`);
    return;
  }

  const urls = [];
  let match;
  if (activeVersionFile.endsWith('.cmap') || versionContent.includes('@refs')) {
    const cmapRefRegex = /^@ref\s+[^|\r\n]+\|(https?:\/\/[^|\s\r\n]+)/gm;
    while ((match = cmapRefRegex.exec(versionContent)) !== null) {
      urls.push(match[1].trim());
    }
  } else {
    const refSectionIndex = versionContent.indexOf('## 4. Reference Source Registration');
    if (refSectionIndex === -1) {
      fail(`Active version file missing Section 4 Reference Source Registration: ${activeVersionFile}`);
      return;
    }

    const nextSectionIndex = versionContent.indexOf('## 5.', refSectionIndex);
    const refSectionText = nextSectionIndex === -1
      ? versionContent.slice(refSectionIndex)
      : versionContent.slice(refSectionIndex, nextSectionIndex);

    const urlRegex = /Source URL:\s*`([^`]+)`/g;
    while ((match = urlRegex.exec(refSectionText)) !== null) {
      urls.push(match[1].trim());
    }

    if (urls.length === 0) {
      const simpleUrlRegex = /Source URL:\s*([^\s]+)/g;
      while ((match = simpleUrlRegex.exec(refSectionText)) !== null) {
        urls.push(match[1].trim().replace(/[.)]$/, ''));
      }
    }
  }

  if (urls.length === 0) {
    ok(`No external references found to validate in ${activeVersionFile}.`);
    return;
  }

  const readmeFiles = ['README.md'];
  for (const readme of readmeFiles) {
    const readmeContent = readFileSafe(readme);
    if (!readmeContent) {
      fail(`Readme file not found for references check: ${readme}`);
      continue;
    }

    let checked = 0;
    for (const url of urls) {
      const normUrl = url.replace(/\/$/, '');
      if (!readmeContent.includes(normUrl)) {
        fail(`External reference URL "${url}" declared in ${activeVersionFile} is missing in ${readme}.`);
      } else {
        checked++;
      }
    }
    if (checked === urls.length) {
      ok(`All ${checked} external references validated successfully in ${readme}.`);
    }
  }
}

function checkProjectKnowledgeSyncContract() {
  const manifest = readFileSafe('manifest.json');
  if (!manifest) return;
  let parsed;
  try {
    parsed = JSON.parse(manifest);
  } catch {
    return;
  }

  if (!/^(V6\.(8\.[2-9]|9\.)|V7\.)/.test(parsed.current_version || '')) return;

  const modulePath = 'kernel/06_memory_and_maps.cmap';
  const content = readFileSafe(modulePath);
  if (!content) {
    fail(`Missing project-knowledge kernel: ${modulePath}`);
    return;
  }

  for (const anchor of ['AGENTS.md', 'PROJECT_MAP.md', 'CODE_MAP.md', '.learnings/ERRORS.md', 'git fetch --prune', '.cmap/root.cmap']) {
    if (!content.includes(anchor)) {
      fail(`Project-knowledge kernel is missing required anchor: ${anchor}`);
    }
  }

  const files = parsed.profiles?.[parsed.default_profile]?.files || [];
  if (!files.includes(modulePath)) {
    fail(`Default profile '${parsed.default_profile}' does not include '${modulePath}'.`);
  } else {
    ok('Project-native knowledge-sync contract verified.');
  }
}

function checkCodeMapReadability() {
  const candidates = fs.existsSync(path.join(ROOT, 'CODE_MAP.md'))
    ? ['CODE_MAP.md']
    : ['.cmap/root.cmap', 'kernel/00_version_v7_1_1.cmap'];

  for (const relPath of candidates) {
    const fullPath = path.join(ROOT, relPath);
    if (!fs.existsSync(fullPath)) {
      fail(`Missing mandatory machine-native map: ${relPath}`);
      continue;
    }

    let content;
    try {
      content = new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(fullPath));
    } catch {
      fail(`${relPath} must be valid UTF-8.`);
      continue;
    }

    if (content.includes('\uFFFD')) {
      fail(`${relPath} contains replacement characters and must be repaired from a readable source.`);
      continue;
    }

    if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(content)) {
      fail(`${relPath} contains disallowed control characters.`);
      continue;
    }

    ok(`${relPath} is valid UTF-8 and contains no disallowed control characters.`);
  }
}

function collectOperationalPs1Files() {
  const results = new Set(['install.ps1']);
  const walk = (dirRel) => {
    const abs = path.join(ROOT, dirRel);
    if (!fs.existsSync(abs)) return;
    for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
      const childRel = path.posix.join(dirRel.replace(/\\/g, '/'), entry.name);
      if (entry.isDirectory()) {
        walk(childRel);
      } else if (entry.isFile() && entry.name.endsWith('.ps1')) {
        results.add(childRel);
      }
    }
  };
  walk('scripts');
  walk('adapters');
  return Array.from(results).sort();
}

function checkOperationalPowerShellAsciiSafety() {
  const ps1Files = collectOperationalPs1Files();
  for (const relPath of ps1Files) {
    const fullPath = path.join(ROOT, relPath);
    if (!fs.existsSync(fullPath)) continue;
    const buf = fs.readFileSync(fullPath);
    const hasBom = buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
    if (hasBom) {
      fail(`PowerShell script '${relPath}' contains a UTF-8 BOM (operational .ps1 files must be BOM-free pure ASCII).`);
    }
    const startIdx = hasBom ? 3 : 0;
    let nonAsciiByte = -1;
    let nonAsciiOffset = -1;
    for (let i = startIdx; i < buf.length; i++) {
      if (buf[i] > 0x7f) {
        nonAsciiByte = buf[i];
        nonAsciiOffset = i;
        break;
      }
    }
    if (nonAsciiByte !== -1) {
      fail(
        `PowerShell script '${relPath}' contains non-ASCII byte 0x${nonAsciiByte.toString(16)} at offset ${nonAsciiOffset} (breaks Windows PowerShell 5.1 under CP1252). Use pure ASCII with \\uXXXX escapes.`
      );
    }
    const lines = buf.toString('utf8', startIdx).split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (/\bGet-Content\b/.test(line) && !/-Encoding\s+UTF8/i.test(line)) {
        fail(`PowerShell script '${relPath}:${idx + 1}' calls Get-Content without '-Encoding UTF8' (causes CP936/CP1252 mojibake).`);
      }
    });
  }
  ok(`All ${ps1Files.length} operational PowerShell scripts are BOM-free, pure-ASCII CP1252-safe, and UTF-8 safe on Get-Content.`);
}

function main() {
  console.log('Checking repository logic-entry enforcement...\n');

  checkRepoDocs();
  checkLogicChainInRepoDocs();
  checkActiveVersionAndPathHygiene();

  for (const relPath of ENTRY_FILES) {
    checkEntryFileGate(relPath);
  }

  for (const relPath of OPERATIONAL_ENTRY_FILES) {
    checkEntryFileGate(relPath);
  }

  checkMapLinks();
  checkActiveRelativeLinks();
  checkExternalReferences();
  checkProjectKnowledgeSyncContract();
  checkCodeMapReadability();
  checkOperationalPowerShellAsciiSafety();

  if (hasError) {
    console.error('\nLogic-entry check FAILED.');
    process.exit(1);
  }

  console.log('\nLogic-entry check PASSED.');
}

main();
