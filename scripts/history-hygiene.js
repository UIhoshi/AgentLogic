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
const http = require('http');
const crypto = require('crypto');
const readline = require('readline');

const PRESET_DAYS = [7, 15, 30, 90];
const DESIGN_ARTIFACT_EXTS = new Set(['.pdf', '.docx', '.xlsx', '.pptx', '.drawio', '.excalidraw', '.fig']);
const IMAGE_MEDIA_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif']);
const ALL_MEDIA_EXTS = new Set([...DESIGN_ARTIFACT_EXTS, ...IMAGE_MEDIA_EXTS, '.mp4']);
const DESIGN_NAME_RE = /(mockup|design|icon|wireframe|hero|banner|poster|cover|logo|sprite|diagram|flow|slide|deck|report|resume|rirekisho|shokumu|ui)/i;

function parseCliArgs(argv) {
  const args = argv.slice(2);
  const cmd = args[0] && !args[0].startsWith('-') ? args.shift() : 'scan';
  const opts = {
    cmd,
    userHome: os.homedir(),
    days: 30,
    host: 'all',
    scope: 'antigravity,gemini-tmp,codex-sessions',
    ids: '',
    excludeIds: '',
    targetSubdir: 'mockups',
    fallbackDir: '',
    version: '',
    installKind: 'fresh',
    action: '',
    apply: false,
    json: false,
    offline: false,
    nonInteractive: false,
    includeProcessMedia: false,
  };

  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (a === '--user-home') opts.userHome = args[++i] || opts.userHome;
    else if (a === '--days') opts.days = Math.max(1, parseInt(args[++i], 10) || 30);
    else if (a === '--host') opts.host = String(args[++i] || 'all').toLowerCase();
    else if (a === '--scope') opts.scope = String(args[++i] || opts.scope);
    else if (a === '--ids') opts.ids = String(args[++i] || '');
    else if (a === '--exclude-ids') opts.excludeIds = String(args[++i] || '');
    else if (a === '--target-subdir') opts.targetSubdir = String(args[++i] || 'mockups');
    else if (a === '--fallback-dir') opts.fallbackDir = String(args[++i] || '');
    else if (a === '--version') opts.version = String(args[++i] || '');
    else if (a === '--install-kind') opts.installKind = String(args[++i] || 'fresh');
    else if (a === '--action') opts.action = String(args[++i] || '');
    else if (a === '--retention-days') opts.days = Math.max(1, parseInt(args[++i], 10) || 30);
    else if (a === '--apply') opts.apply = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--offline') opts.offline = true;
    else if (a === '--non-interactive') opts.nonInteractive = true;
    else if (a === '--include-process-media') opts.includeProcessMedia = true;
    else if (a === '-h' || a === '--help') {
      printUsage();
      process.exit(0);
    } else {
      throw new Error(`Unknown option: ${a}`);
    }
  }
  return opts;
}

function printUsage() {
  console.log([
    'Usage: node scripts/history-hygiene.js <subcommand> [options]',
    'Subcommands:',
    '  scan                     [--user-home DIR] [--days N] [--host all|antigravity|codex] [--offline] [--json]',
    '  rescue-artifacts         [--user-home DIR] [--days N] [--ids CSV] [--target-subdir mockups] [--fallback-dir DIR] [--include-process-media] [--apply] [--json]',
    '  prune                    [--user-home DIR] [--days N] [--scope antigravity,gemini-tmp,codex-sessions] [--exclude-ids CSV] [--apply] [--json]',
    '  mark-state               [--user-home DIR] [--version V...] --action pending-install|pending-upgrade|pruned|skipped [--retention-days N] [--json]',
    '  interactive-install-check --user-home DIR --version V... --install-kind fresh|upgrade|same [--non-interactive]',
  ].join('\n'));
}

function toMb(bytes) {
  return Math.round((bytes / (1024 * 1024)) * 100) / 100;
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function getStatePath(userHome) {
  return path.join(userHome, '.gemini', 'antigravity-cli', 'AgentLogic', 'hygiene-state.json');
}

function readState(userHome) {
  const p = getStatePath(userHome);
  try {
    if (!fs.existsSync(p)) return null;
    const raw = fs.readFileSync(p, 'utf8');
    if (!raw.trim()) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeState(userHome, nextState) {
  const p = getStatePath(userHome);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const tmp = `${p}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, `${JSON.stringify(nextState, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, p);
  return p;
}

function getDirSizeAndFiles(dirPath, filterFn) {
  const files = [];
  let totalBytes = 0;
  if (!fs.existsSync(dirPath)) return { files, totalBytes };
  const stack = [dirPath];
  while (stack.length > 0) {
    const cur = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const ent of entries) {
      const full = path.join(cur, ent.name);
      if (ent.isDirectory()) {
        stack.push(full);
      } else if (ent.isFile()) {
        let st;
        try {
          st = fs.statSync(full);
        } catch {
          continue;
        }
        if (!filterFn || filterFn(full, ent.name, st)) {
          files.push({ path: full, name: ent.name, size: st.size, mtimeMs: st.mtimeMs });
          totalBytes += st.size;
        }
      }
    }
  }
  return { files, totalBytes };
}

function removeEmptySubdirs(rootDir) {
  if (!fs.existsSync(rootDir)) return 0;
  let removed = 0;
  function walk(dir, isRoot) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const ent of entries) {
      if (ent.isDirectory()) {
        walk(path.join(dir, ent.name), false);
      }
    }
    if (!isRoot) {
      try {
        if (fs.readdirSync(dir).length === 0) {
          fs.rmdirSync(dir);
          removed += 1;
        }
      } catch {
        // ignore busy dir
      }
    }
  }
  walk(rootDir, true);
  return removed;
}

function callConversationService(lsAddress, csrfToken, method, bodyObj) {
  return new Promise((resolve, reject) => {
    const idx = lsAddress.lastIndexOf(':');
    if (idx <= 0) {
      reject(new Error(`Invalid ANTIGRAVITY_LS_ADDRESS: ${lsAddress}`));
      return;
    }
    const hostname = lsAddress.slice(0, idx);
    const port = parseInt(lsAddress.slice(idx + 1), 10);
    const payload = JSON.stringify(bodyObj || {});
    const req = http.request(
      {
        hostname,
        port,
        path: `/product.v1.ConversationService/${method}`,
        method: 'POST',
        timeout: 8000,
        headers: {
          'Content-Type': 'application/json',
          'Connect-Protocol-Version': '1',
          'x-antigravity-csrf-token': csrfToken,
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          if (res.statusCode < 200 || res.statusCode >= 300) {
            reject(new Error(`HTTP ${res.statusCode}: ${text.slice(0, 200)}`));
            return;
          }
          try {
            resolve(text.trim() ? JSON.parse(text) : {});
          } catch (err) {
            reject(new Error(`Invalid JSON from ${method}: ${err.message}`));
          }
        });
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error(`Timeout calling ${method}`));
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function listConversationsViaApi(lsAddress, csrfToken) {
  const all = [];
  let pageToken = '';
  do {
    const reqBody = { pageSize: 100, includeArchived: true };
    if (pageToken) reqBody.pageToken = pageToken;
    const resp = await callConversationService(lsAddress, csrfToken, 'ListConversations', reqBody);
    if (Array.isArray(resp.conversations)) {
      all.push(...resp.conversations);
    }
    pageToken = resp.nextPageToken || '';
  } while (pageToken);
  return all;
}

function readHeadUtf8(filePath, maxBytes) {
  try {
    if (!fs.existsSync(filePath)) return '';
    const fd = fs.openSync(filePath, 'r');
    try {
      const buf = Buffer.alloc(maxBytes);
      const n = fs.readSync(fd, buf, 0, maxBytes, 0);
      return buf.toString('utf8', 0, n);
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    return '';
  }
}

function extractWorkspaceFromTranscript(convBrainDir) {
  const transcriptPath = path.join(convBrainDir, '.system_generated', 'logs', 'transcript.jsonl');
  const head = readHeadUtf8(transcriptPath, 16384);
  if (!head) return '';

  const candidates = [];
  const lines = head.split(/\r?\n/);
  for (const rawLine of lines) {
    if (!rawLine.trim()) continue;
    let text = rawLine;
    try {
      const obj = JSON.parse(rawLine);
      if (obj && typeof obj.content === 'string') {
        text = obj.content;
      }
    } catch {
      // truncated JSON line; scan raw text with unescaped newlines
      text = rawLine.replace(/\\n/g, '\n').replace(/\\\\/g, '\\');
    }

    const activeIdx = text.indexOf('Active Workspaces:');
    if (activeIdx >= 0) {
      const slice = text.slice(activeIdx, activeIdx + 1024).split(/\r?\n/);
      for (let i = 1; i < slice.length; i += 1) {
        const line = slice[i].trim();
        if (!line.startsWith('- ')) break;
        const p = line.slice(2).trim();
        if (p) candidates.push(p);
      }
    }

    const cwdMatch = text.match(/Command Working Directory:\s*([^\r\n]+)/);
    if (cwdMatch && cwdMatch[1]) candidates.push(cwdMatch[1].trim());

    const wsMatch = text.match(/workspaceDirs=\[([^\]]+)\]/);
    if (wsMatch && wsMatch[1]) {
      for (const item of wsMatch[1].split(',')) {
        if (item.trim()) candidates.push(item.trim());
      }
    }
  }

  for (const cand of candidates) {
    try {
      if (cand && fs.existsSync(cand) && fs.statSync(cand).isDirectory()) {
        return path.resolve(cand);
      }
    } catch {
      // ignore invalid path
    }
  }
  return '';
}

function inspectConversationArtifacts(convBrainDir, convId, userHome, targetSubdir, fallbackBaseDir) {
  const designArtifacts = [];
  const processMedia = [];
  if (!fs.existsSync(convBrainDir)) {
    return { designArtifacts, processMedia, workspacePath: '', suggestedDestDir: '' };
  }

  const stack = [convBrainDir];
  while (stack.length > 0) {
    const cur = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const ent of entries) {
      if (ent.isDirectory()) {
        if (ent.name === '.system_generated') continue;
        stack.push(path.join(cur, ent.name));
        continue;
      }
      if (!ent.isFile()) continue;
      if (/\.resolved(\.\d+)?$/i.test(ent.name)) continue;
      const ext = path.extname(ent.name).toLowerCase();
      if (!ALL_MEDIA_EXTS.has(ext)) continue;
      const fullPath = path.join(cur, ent.name);
      let st;
      try {
        st = fs.statSync(fullPath);
      } catch {
        continue;
      }
      const item = { path: fullPath, name: ent.name, ext, size: st.size };
      if (DESIGN_ARTIFACT_EXTS.has(ext) || (IMAGE_MEDIA_EXTS.has(ext) && DESIGN_NAME_RE.test(ent.name))) {
        designArtifacts.push(item);
      } else {
        processMedia.push(item);
      }
    }
  }

  let workspacePath = '';
  let suggestedDestDir = '';
  if (designArtifacts.length > 0 || processMedia.length > 0) {
    workspacePath = extractWorkspaceFromTranscript(convBrainDir);
    if (workspacePath) {
      suggestedDestDir = path.join(workspacePath, targetSubdir || 'mockups');
    } else {
      const fb = fallbackBaseDir || path.join(userHome, 'Documents', 'AgentLogic-Archive', 'mockups');
      suggestedDestDir = path.join(fb, convId.slice(0, 8));
    }
  }

  return { designArtifacts, processMedia, workspacePath, suggestedDestDir };
}

function computeConvBytes(brainDir, convsDir, convId) {
  let total = 0;
  const bd = path.join(brainDir, convId);
  if (fs.existsSync(bd)) {
    total += getDirSizeAndFiles(bd).totalBytes;
  }
  const pb = path.join(convsDir, `${convId}.pb`);
  if (fs.existsSync(pb)) {
    try {
      total += fs.statSync(pb).size;
    } catch {
      // ignore
    }
  }
  return total;
}

async function scanHistory(opts) {
  const userHome = path.resolve(opts.userHome || os.homedir());
  const days = Math.max(1, Number(opts.days) || 30);
  const targetSubdir = opts.targetSubdir || 'mockups';
  const fallbackBaseDir = opts.fallbackDir || '';
  const nowMs = Date.now();
  const cutoffMs = nowMs - days * 86400 * 1000;

  const agyRoot = path.join(userHome, '.gemini', 'antigravity-cli');
  const brainDir = path.join(agyRoot, 'brain');
  const convsDir = path.join(agyRoot, 'conversations');
  const tmpDir = path.join(userHome, '.gemini', 'tmp');
  const codexSessionsDir = path.join(userHome, '.codex', 'sessions');

  const lsAddr = process.env.ANTIGRAVITY_LS_ADDRESS || '';
  const csrf = process.env.ANTIGRAVITY_CSRF_TOKEN || '';
  const selfId = process.env.ANTIGRAVITY_CONVERSATION_ID || '';

  let conversations = [];
  let antigravitySource = 'filesystem';

  if (!opts.offline && lsAddr && csrf && (opts.host === 'all' || opts.host === 'antigravity')) {
    try {
      const apiList = await listConversationsViaApi(lsAddr, csrf);
      antigravitySource = 'api';
      conversations = apiList.map((c) => {
        const tsStr = (c.state && c.state.updateTime) || (c.metadata && c.metadata.createTime) || '';
        const updatedMs = tsStr ? Date.parse(tsStr) : 0;
        const pinned = Boolean(c.annotations && (c.annotations.pinned === true || c.annotations.starred === true));
        const title = (c.annotations && c.annotations.title) || (c.state && c.state.summary) || '';
        return {
          id: c.id,
          title,
          updatedMs: Number.isFinite(updatedMs) ? updatedMs : 0,
          pinned,
          isSelf: Boolean(selfId && c.id === selfId),
          bytes: computeConvBytes(brainDir, convsDir, c.id),
        };
      });
    } catch {
      antigravitySource = 'filesystem';
    }
  }

  if (antigravitySource === 'filesystem' && (opts.host === 'all' || opts.host === 'antigravity')) {
    const ids = new Set();
    if (fs.existsSync(brainDir)) {
      for (const ent of fs.readdirSync(brainDir, { withFileTypes: true })) {
        if (ent.isDirectory()) ids.add(ent.name);
      }
    }
    if (fs.existsSync(convsDir)) {
      for (const ent of fs.readdirSync(convsDir, { withFileTypes: true })) {
        if (ent.isFile() && ent.name.endsWith('.pb')) {
          ids.add(ent.name.slice(0, -3));
        }
      }
    }
    for (const id of ids) {
      let updatedMs = 0;
      const bd = path.join(brainDir, id);
      const pb = path.join(convsDir, `${id}.pb`);
      try {
        if (fs.existsSync(pb)) updatedMs = Math.max(updatedMs, fs.statSync(pb).mtimeMs);
        if (fs.existsSync(bd)) updatedMs = Math.max(updatedMs, fs.statSync(bd).mtimeMs);
      } catch {
        // ignore
      }
      conversations.push({
        id,
        title: '',
        updatedMs,
        pinned: false,
        isSelf: Boolean(selfId && id === selfId),
        bytes: computeConvBytes(brainDir, convsDir, id),
      });
    }
  }

  const presetDaysList = Array.from(new Set([...PRESET_DAYS, days])).sort((a, b) => a - b);
  const buckets = {};
  for (const d of presetDaysList) {
    const cMs = nowMs - d * 86400 * 1000;
    const matched = conversations.filter((c) => !c.isSelf && !c.pinned && c.updatedMs < cMs);
    const bytes = matched.reduce((acc, c) => acc + c.bytes, 0);
    buckets[String(d)] = { days: d, count: matched.length, bytes, mb: toMb(bytes) };
  }

  const protectedCount = conversations.filter((c) => c.isSelf || c.pinned).length;
  const candidateConvs = conversations.filter((c) => !c.isSelf && !c.pinned && c.updatedMs < cutoffMs);
  const artifactConvs = [];
  let totalDesignArtifacts = 0;
  let totalProcessMedia = 0;

  for (const c of candidateConvs) {
    const info = inspectConversationArtifacts(
      path.join(brainDir, c.id),
      c.id,
      userHome,
      targetSubdir,
      fallbackBaseDir
    );
    if (info.designArtifacts.length > 0 || info.processMedia.length > 0) {
      totalDesignArtifacts += info.designArtifacts.length;
      totalProcessMedia += info.processMedia.length;
      artifactConvs.push({
        id: c.id,
        title: c.title,
        updatedAt: c.updatedMs ? new Date(c.updatedMs).toISOString() : '',
        bytes: c.bytes,
        workspacePath: info.workspacePath,
        suggestedDestDir: info.suggestedDestDir,
        designArtifacts: info.designArtifacts,
        processMedia: info.processMedia,
      });
    }
  }

  const tmpAll = opts.host === 'codex' ? { files: [], totalBytes: 0 } : getDirSizeAndFiles(tmpDir);
  const tmpOldFiles = tmpAll.files.filter((f) => f.mtimeMs < cutoffMs);
  const tmpOldBytes = tmpOldFiles.reduce((acc, f) => acc + f.size, 0);

  const codexAll = opts.host === 'antigravity' ? { files: [], totalBytes: 0 } : getDirSizeAndFiles(codexSessionsDir);
  const codexOldFiles = codexAll.files.filter((f) => f.mtimeMs < cutoffMs);
  const codexOldBytes = codexOldFiles.reduce((acc, f) => acc + f.size, 0);

  const candidateBytes = candidateConvs.reduce((acc, c) => acc + c.bytes, 0);
  const totalBytes = conversations.reduce((acc, c) => acc + c.bytes, 0);

  return {
    userHome,
    retentionDays: days,
    antigravitySource,
    apiAvailable: Boolean(lsAddr && csrf),
    totalSessions: conversations.length,
    totalBytes,
    totalMb: toMb(totalBytes),
    protectedCount,
    candidatesCount: candidateConvs.length,
    candidatesBytes: candidateBytes,
    candidatesMb: toMb(candidateBytes),
    candidateIds: candidateConvs.map((c) => c.id),
    buckets,
    designArtifactsCount: totalDesignArtifacts,
    processMediaCount: totalProcessMedia,
    artifactConversations: artifactConvs,
    geminiTmp: {
      totalFiles: tmpAll.files.length,
      totalBytes: tmpAll.totalBytes,
      totalMb: toMb(tmpAll.totalBytes),
      oldFiles: tmpOldFiles.length,
      oldBytes: tmpOldBytes,
      oldMb: toMb(tmpOldBytes),
    },
    codexSessions: {
      totalFiles: codexAll.files.length,
      totalBytes: codexAll.totalBytes,
      totalMb: toMb(codexAll.totalBytes),
      oldFiles: codexOldFiles.length,
      oldBytes: codexOldBytes,
      oldMb: toMb(codexOldBytes),
    },
    state: readState(userHome),
  };
}

function resolveUniqueDestPath(destDir, fileName, srcHash, convId) {
  let candidate = path.join(destDir, fileName);
  if (!fs.existsSync(candidate)) return { destPath: candidate, alreadyIdentical: false };
  try {
    if (sha256File(candidate) === srcHash) {
      return { destPath: candidate, alreadyIdentical: true };
    }
  } catch {
    // fall through to collision rename
  }
  const ext = path.extname(fileName);
  const base = path.basename(fileName, ext);
  const suffix = convId.slice(0, 8);
  let idx = 0;
  while (true) {
    const tag = idx === 0 ? `-${suffix}` : `-${suffix}-${idx}`;
    candidate = path.join(destDir, `${base}${tag}${ext}`);
    if (!fs.existsSync(candidate)) return { destPath: candidate, alreadyIdentical: false };
    try {
      if (sha256File(candidate) === srcHash) {
        return { destPath: candidate, alreadyIdentical: true };
      }
    } catch {
      // continue
    }
    idx += 1;
  }
}

async function rescueArtifacts(opts) {
  const scan = await scanHistory(opts);
  const idFilter = opts.ids
    ? new Set(opts.ids.split(',').map((s) => s.trim()).filter(Boolean))
    : null;

  const operations = [];
  for (const conv of scan.artifactConversations) {
    if (idFilter && !idFilter.has(conv.id) && !idFilter.has(conv.id.slice(0, 8))) continue;
    const files = opts.includeProcessMedia
      ? [...conv.designArtifacts, ...conv.processMedia]
      : [...conv.designArtifacts];
    for (const file of files) {
      const destDir = conv.suggestedDestDir;
      const srcHash = sha256File(file.path);
      const { destPath, alreadyIdentical } = resolveUniqueDestPath(destDir, file.name, srcHash, conv.id);
      const op = {
        conversationId: conv.id,
        sourcePath: file.path,
        destDir,
        destPath,
        workspaceMatched: Boolean(conv.workspacePath),
        size: file.size,
        sha256: srcHash,
        alreadyIdentical,
        copied: false,
        verified: false,
      };
      if (opts.apply) {
        fs.mkdirSync(destDir, { recursive: true });
        if (!alreadyIdentical) {
          fs.copyFileSync(file.path, destPath);
          op.copied = true;
        }
        const dstHash = sha256File(destPath);
        op.verified = dstHash === srcHash;
        if (!op.verified) {
          throw new Error(`SHA-256 verification failed after copying ${file.path} -> ${destPath}`);
        }
      }
      operations.push(op);
    }
  }

  return {
    applied: Boolean(opts.apply),
    retentionDays: scan.retentionDays,
    totalFiles: operations.length,
    totalBytes: operations.reduce((acc, o) => acc + o.size, 0),
    verifiedCount: operations.filter((o) => o.verified).length,
    operations,
  };
}

function pruneOldFilesInDir(dirPath, cutoffMs, apply) {
  const result = { matchedFiles: 0, matchedBytes: 0, deletedFiles: 0, freedBytes: 0, removedEmptyDirs: 0 };
  if (!fs.existsSync(dirPath)) return result;
  const { files } = getDirSizeAndFiles(dirPath, (_full, _name, st) => st.mtimeMs < cutoffMs);
  result.matchedFiles = files.length;
  result.matchedBytes = files.reduce((acc, f) => acc + f.size, 0);
  if (!apply) return result;
  for (const f of files) {
    try {
      fs.unlinkSync(f.path);
      result.deletedFiles += 1;
      result.freedBytes += f.size;
    } catch {
      // ignore locked file
    }
  }
  result.removedEmptyDirs = removeEmptySubdirs(dirPath);
  return result;
}

async function pruneHistory(opts) {
  const scan = await scanHistory(opts);
  const scopes = new Set(opts.scope.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));
  const excludeSet = new Set(opts.excludeIds.split(',').map((s) => s.trim()).filter(Boolean));
  const cutoffMs = Date.now() - scan.retentionDays * 86400 * 1000;

  const antigravityTargetIds = scan.candidateIds.filter(
    (id) => !excludeSet.has(id) && !excludeSet.has(id.slice(0, 8))
  );

  const summary = {
    applied: Boolean(opts.apply),
    retentionDays: scan.retentionDays,
    scopes: Array.from(scopes),
    antigravity: {
      candidateCount: scopes.has('antigravity') ? antigravityTargetIds.length : 0,
      deletedCount: 0,
      errors: [],
      skippedReason: '',
    },
    geminiTmp: scopes.has('gemini-tmp')
      ? pruneOldFilesInDir(path.join(scan.userHome, '.gemini', 'tmp'), cutoffMs, opts.apply)
      : { matchedFiles: 0, matchedBytes: 0, deletedFiles: 0, freedBytes: 0, removedEmptyDirs: 0 },
    codexSessions: scopes.has('codex-sessions')
      ? pruneOldFilesInDir(path.join(scan.userHome, '.codex', 'sessions'), cutoffMs, opts.apply)
      : { matchedFiles: 0, matchedBytes: 0, deletedFiles: 0, freedBytes: 0, removedEmptyDirs: 0 },
  };

  if (opts.apply && scopes.has('antigravity') && antigravityTargetIds.length > 0) {
    const lsAddr = process.env.ANTIGRAVITY_LS_ADDRESS || '';
    const csrf = process.env.ANTIGRAVITY_CSRF_TOKEN || '';
    if (!lsAddr || !csrf) {
      summary.antigravity.skippedReason = 'api_unavailable_outside_session';
    } else {
      for (const cid of antigravityTargetIds) {
        try {
          await callConversationService(lsAddr, csrf, 'DeleteConversation', { conversationId: cid });
          summary.antigravity.deletedCount += 1;
        } catch (err) {
          summary.antigravity.errors.push({ id: cid, error: err.message });
        }
      }
    }
  }

  if (opts.apply) {
    const prev = readState(scan.userHome) || {};
    const agyPending = scopes.has('antigravity') && summary.antigravity.skippedReason === 'api_unavailable_outside_session' && antigravityTargetIds.length > 0;
    writeState(scan.userHome, {
      schemaVersion: 1,
      installedVersion: opts.version || prev.installedVersion || '',
      installKind: prev.installKind || 'same',
      pendingPrompt: agyPending,
      lastPromptedVersion: agyPending ? (prev.lastPromptedVersion || '') : (opts.version || prev.installedVersion || ''),
      lastAction: agyPending ? 'partial-file-pruned' : 'pruned',
      lastActionAt: new Date().toISOString(),
      retentionDays: scan.retentionDays,
    });
  }

  return summary;
}

function applyMarkState(opts) {
  const userHome = path.resolve(opts.userHome || os.homedir());
  const prev = readState(userHome) || {};
  const nowIso = new Date().toISOString();
  const version = opts.version || prev.installedVersion || '';
  const action = opts.action;
  if (!['pending-install', 'pending-upgrade', 'pruned', 'skipped'].includes(action)) {
    throw new Error(`Invalid --action '${action}'. Expected pending-install|pending-upgrade|pruned|skipped.`);
  }
  const isPending = action === 'pending-install' || action === 'pending-upgrade';
  const next = {
    schemaVersion: 1,
    installedVersion: version,
    installKind: action === 'pending-install' ? 'fresh' : action === 'pending-upgrade' ? 'upgrade' : (prev.installKind || 'same'),
    pendingPrompt: isPending,
    lastPromptedVersion: isPending ? (prev.lastPromptedVersion || '') : version,
    lastAction: action,
    lastActionAt: nowIso,
    retentionDays: opts.days || prev.retentionDays || 30,
  };
  const statePath = writeState(userHome, next);
  return { statePath, state: next };
}

function askQuestion(rl, promptText) {
  return new Promise((resolve) => {
    rl.question(promptText, (answer) => resolve(String(answer || '').trim()));
  });
}

async function runInteractiveInstallCheck(opts) {
  const userHome = path.resolve(opts.userHome || os.homedir());
  const version = opts.version || '';
  const installKind = opts.installKind || 'same';
  const prev = readState(userHome);
  const scan = await scanHistory({ userHome, days: 30, host: 'all', offline: !(process.env.ANTIGRAVITY_LS_ADDRESS && process.env.ANTIGRAVITY_CSRF_TOKEN) });

  const hasAnyHistory = scan.totalSessions > 0 || scan.geminiTmp.totalFiles > 0 || scan.codexSessions.totalFiles > 0;
  if (!hasAnyHistory) {
    writeState(userHome, {
      schemaVersion: 1,
      installedVersion: version,
      installKind,
      pendingPrompt: false,
      lastPromptedVersion: version,
      lastAction: prev ? prev.lastAction : 'clean',
      lastActionAt: new Date().toISOString(),
      retentionDays: 30,
    });
    return { prompted: false, reason: 'no_history' };
  }

  if (installKind === 'same' && prev && prev.pendingPrompt === false) {
    return { prompted: false, reason: 'already_answered_same_version' };
  }

  const isNonInteractive = Boolean(
    opts.nonInteractive ||
      !process.stdin.isTTY ||
      !process.stdout.isTTY ||
      process.env.CI ||
      process.env.AGENTLOGIC_NON_INTERACTIVE === '1'
  );

  if (isNonInteractive) {
    const action = installKind === 'fresh' ? 'pending-install' : 'pending-upgrade';
    applyMarkState({ userHome, version, action, days: (prev && prev.retentionDays) || 30 });
    console.log(
      `History Hygiene: detected ${scan.totalSessions} Antigravity sessions (${scan.totalMb} MB; >30d: ${scan.buckets['30'].count} / ${scan.buckets['30'].mb} MB, ${scan.designArtifactsCount} design artifacts) + tmp/codex caches (${toMb(scan.geminiTmp.totalBytes + scan.codexSessions.totalBytes)} MB).`
    );
    console.log('Non-interactive install: Gate 1 will offer retention cleanup options (7d / 15d / 30d / 90d / custom) on your next Antigravity session.');
    return { prompted: false, reason: 'deferred_non_interactive' };
  }

  console.log('');
  console.log('AgentLogic History & Artifact Hygiene');
  console.log('-------------------------------------');
  console.log(
    `Detected ${scan.totalSessions} Antigravity session(s) (${scan.totalMb} MB), .gemini/tmp (${scan.geminiTmp.totalMb} MB), .codex/sessions (${scan.codexSessions.totalMb} MB).`
  );
  console.log(
    `Prunable buckets -> >7d: ${scan.buckets['7'].count} (${scan.buckets['7'].mb} MB) | >15d: ${scan.buckets['15'].count} (${scan.buckets['15'].mb} MB) | >30d: ${scan.buckets['30'].count} (${scan.buckets['30'].mb} MB) | >90d: ${scan.buckets['90'].count} (${scan.buckets['90'].mb} MB)`
  );
  if (scan.designArtifactsCount > 0) {
    console.log(`Design/doc artifacts detected in >30d bucket: ${scan.designArtifactsCount} file(s).`);
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const choice = await askQuestion(
      rl,
      'Clean up old history now? [1] Keep 7d  [2] Keep 15d  [3] Keep 30d (Default)  [4] Keep 90d  [5] Custom days  [0] Skip: '
    );
    if (!choice || choice === '0' || /^n(o)?$/i.test(choice)) {
      applyMarkState({ userHome, version, action: 'skipped', days: (prev && prev.retentionDays) || 30 });
      console.log('Skipped history cleanup.');
      return { prompted: true, action: 'skipped' };
    }

    let chosenDays = 30;
    if (choice === '1') chosenDays = 7;
    else if (choice === '2') chosenDays = 15;
    else if (choice === '3') chosenDays = 30;
    else if (choice === '4') chosenDays = 90;
    else if (choice === '5') {
      const rawDays = await askQuestion(rl, 'Enter retention days (integer >= 1, default 30): ');
      chosenDays = Math.max(1, parseInt(rawDays, 10) || 30);
    }

    const customScan = await scanHistory({ userHome, days: chosenDays, host: 'all', offline: !(process.env.ANTIGRAVITY_LS_ADDRESS && process.env.ANTIGRAVITY_CSRF_TOKEN) });
    if (customScan.designArtifactsCount > 0) {
      const rescueAns = await askQuestion(
        rl,
        `Found ${customScan.designArtifactsCount} design/doc artifact(s) in >${chosenDays}d sessions. Copy them to <project>/mockups/ before cleanup? [Y/n]: `
      );
      if (!/^n(o)?$/i.test(rescueAns)) {
        const rescued = await rescueArtifacts({ userHome, days: chosenDays, apply: true });
        console.log(`Copied & SHA-256 verified ${rescued.verifiedCount}/${rescued.totalFiles} design artifact(s).`);
      }
    }

    const pruned = await pruneHistory({ userHome, days: chosenDays, scope: 'antigravity,gemini-tmp,codex-sessions', version, apply: true });
    console.log(
      `Cleanup summary (>${chosenDays}d): .gemini/tmp deleted=${pruned.geminiTmp.deletedFiles}, .codex/sessions deleted=${pruned.codexSessions.deletedFiles}, Antigravity deleted=${pruned.antigravity.deletedCount}`
    );
    if (pruned.antigravity.skippedReason === 'api_unavailable_outside_session') {
      console.log('Note: Antigravity conversations are deleted safely via ConversationService inside an active agy session; Gate 1 will finish this step on next launch.');
    }
    return { prompted: true, action: 'pruned', retentionDays: chosenDays };
  } finally {
    rl.close();
  }
}

function formatScanHuman(scan) {
  const lines = [
    `Antigravity sessions: ${scan.totalSessions} total (${scan.totalMb} MB, source=${scan.antigravitySource}, protected=${scan.protectedCount})`,
    `Retention buckets -> >7d: ${scan.buckets['7'].count} (${scan.buckets['7'].mb} MB) | >15d: ${scan.buckets['15'].count} (${scan.buckets['15'].mb} MB) | >30d: ${scan.buckets['30'].count} (${scan.buckets['30'].mb} MB) | >90d: ${scan.buckets['90'].count} (${scan.buckets['90'].mb} MB)`,
    `Selected >${scan.retentionDays}d candidates: ${scan.candidatesCount} session(s) (${scan.candidatesMb} MB), design artifacts=${scan.designArtifactsCount}, process media=${scan.processMediaCount}`,
    `Caches -> .gemini/tmp: ${scan.geminiTmp.totalFiles} files (${scan.geminiTmp.totalMb} MB, >${scan.retentionDays}d: ${scan.geminiTmp.oldFiles} / ${scan.geminiTmp.oldMb} MB) | .codex/sessions: ${scan.codexSessions.totalFiles} files (${scan.codexSessions.totalMb} MB, >${scan.retentionDays}d: ${scan.codexSessions.oldFiles} / ${scan.codexSessions.oldMb} MB)`,
  ];
  if (scan.artifactConversations.length > 0) {
    lines.push('Artifact-bearing candidate sessions (first 10):');
    for (const c of scan.artifactConversations.slice(0, 10)) {
      lines.push(
        `  - ${c.id.slice(0, 8)} | design=${c.designArtifacts.length} media=${c.processMedia.length} | dest=${c.suggestedDestDir}`
      );
    }
  }
  return lines.join('\n');
}

async function main() {
  const opts = parseCliArgs(process.argv);
  if (opts.cmd === 'scan') {
    const res = await scanHistory(opts);
    console.log(opts.json ? JSON.stringify(res, null, 2) : formatScanHuman(res));
    return;
  }
  if (opts.cmd === 'rescue-artifacts') {
    const res = await rescueArtifacts(opts);
    console.log(JSON.stringify(res, null, 2));
    return;
  }
  if (opts.cmd === 'prune') {
    const res = await pruneHistory(opts);
    console.log(JSON.stringify(res, null, 2));
    return;
  }
  if (opts.cmd === 'mark-state') {
    const res = applyMarkState(opts);
    console.log(JSON.stringify(res, null, 2));
    return;
  }
  if (opts.cmd === 'interactive-install-check') {
    const res = await runInteractiveInstallCheck(opts);
    if (opts.json) console.log(JSON.stringify(res, null, 2));
    return;
  }
  throw new Error(`Unknown subcommand: ${opts.cmd}`);
}

main().catch((err) => {
  console.error(`history-hygiene error: ${err.message}`);
  process.exit(1);
});
