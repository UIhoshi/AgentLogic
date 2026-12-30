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
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const causalLedger = require('./causal-ledger.js');
const errorLedger = require('./error-ledger.js');
const expManager = require('./exp-manager.js');
const { spawnSync } = require('child_process');

const TOKEN_DIVISOR = 3.8;
const MIN_COALESCE_TOK = 200;
const TARGET_COALESCE_TOK = 800;
const MAX_SPLIT_TOK = 1600;
const SINGLE_SHARD_LIMIT = 300;
const DEFAULT_PAGE_BUDGET_TOK = 3000;

const CODE_EXTS = new Set([
  '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx',
  '.py', '.go', '.rs', '.ps1', '.sh',
  '.java', '.cs', '.c', '.cpp', '.h', '.hpp',
]);
const DOC_EXTS = new Set(['.md', '.mdx', '.cmap']);
const DATA_EXTS = new Set(['.json', '.yaml', '.yml', '.sql', '.toml']);
const SKIP_DIRS = new Set([
  '.git', 'node_modules', 'dist', '.cmap', '.specify',
  '.agentlogic-backup', 'graphify-out', 'coverage', 'build', 'out', 'target',
  'reference', 'scratch',
  '.next', '.vercel', '.turbo', '.nuxt', '.svelte-kit', '.cache',
  '__pycache__', '.venv', 'venv',
]);
const SKIP_FILES = new Set([
  'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lock',
  'Cargo.lock', 'poetry.lock',
]);

function normalizeLf(text) {
  return String(text || '').replace(/\r\n|\r/g, '\n');
}

function estimateTokens(text) {
  return Math.max(1, Math.ceil(Buffer.byteLength(text, 'utf8') / TOKEN_DIVISOR));
}

function sha1Hex(text, len = 8) {
  return crypto.createHash('sha1').update(text, 'utf8').digest('hex').slice(0, len);
}

function structFingerprint(text) {
  const stripped = normalizeLf(text)
    .replace(/\/\/.*$|#.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(['"`])(?:\\.|(?!\1).)*\1/g, 'STR')
    .replace(/\b[A-Za-z_][A-Za-z0-9_]*\b/g, (tok) => {
      const kw = new Set([
        'function', 'async', 'await', 'const', 'let', 'var', 'return', 'if', 'else',
        'for', 'while', 'switch', 'case', 'class', 'export', 'import', 'from', 'def',
        'func', 'fn', 'pub', 'struct', 'impl', 'param', 'try', 'catch', 'throw',
      ]);
      return kw.has(tok) ? tok : 'ID';
    })
    .replace(/\s+/g, ' ')
    .trim();
  return sha1Hex(stripped || text, 10);
}

function toPosix(p) {
  return p.replace(/\\/g, '/');
}

function toB36(n, pad = 2) {
  return Number(n).toString(36).padStart(pad, '0');
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeUtf8(filePath, content) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, normalizeLf(content), 'utf8');
}

function readUtf8(filePath) {
  return normalizeLf(fs.readFileSync(filePath, 'utf8'));
}

function isBinaryBuffer(buf) {
  const sample = buf.subarray(0, Math.min(buf.length, 4096));
  for (let i = 0; i < sample.length; i++) {
    if (sample[i] === 0) return true;
  }
  return false;
}

function sanitizeField(val) {
  return String(val || '').replace(/[\r\n|]+/g, ' ').trim();
}

function classifyExt(relPath) {
  const ext = path.extname(relPath).toLowerCase();
  if (CODE_EXTS.has(ext)) return 'code';
  if (DOC_EXTS.has(ext)) return 'md';
  if (DATA_EXTS.has(ext)) return 'data';
  return null;
}

function walkRepoFiles(rootDir, scope = 'all') {
  const results = [];
  const walk = (absDir, relPrefix) => {
    const entries = fs.readdirSync(absDir, { withFileTypes: true })
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name) || entry.name.startsWith('.git')) continue;
        const childRel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
        walk(path.join(absDir, entry.name), childRel);
      } else if (entry.isFile()) {
        if (
          SKIP_FILES.has(entry.name) ||
          /\.min\.(?:js|css)$/i.test(entry.name) ||
          entry.name.endsWith('.map')
        ) {
          continue;
        }
        const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
        const kind = classifyExt(relPath);
        if (!kind) continue;
        if (scope === 'code' && kind !== 'code' && kind !== 'data') continue;
        if (scope === 'docs' && kind !== 'md') continue;
        const absPath = path.join(absDir, entry.name);
        let stat;
        let buf;
        try {
          stat = fs.statSync(absPath);
          if (stat.size > 1024 * 1024) continue;
          buf = fs.readFileSync(absPath);
        } catch {
          continue;
        }
        if (isBinaryBuffer(buf)) continue;
        results.push({ relPath, absPath, kind, mtimeMs: Math.floor(stat.mtimeMs), size: stat.size, text: normalizeLf(buf.toString('utf8')) });
      }
    }
  };
  walk(rootDir, '');
  return results;
}

function detectCodeAnchors(lines, ext) {
  const anchors = [];
  const patterns = [
    /^(?:export\s+(?:default\s+)?)?(?:async\s+)?function\s+([A-Za-z_$][A-Za-z0-9_$]*)/,
    /^(?:export\s+(?:default\s+)?)?(?:abstract\s+)?class\s+([A-Za-z_$][A-Za-z0-9_$]*)/,
    /^(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][A-Za-z0-9_$]*)\s*=>/,
    /^(?:export\s+)?(?:interface|type|enum)\s+([A-Za-z_$][A-Za-z0-9_$]*)/,
    /^(?:async\s+)?def\s+([A-Za-z_][A-Za-z0-9_]*)/,
    /^class\s+([A-Za-z_][A-Za-z0-9_]*)/,
    /^func\s+(?:\([^)]+\)\s*)?([A-Za-z_][A-Za-z0-9_]*)/,
    /^(?:pub\s+)?(?:async\s+)?(?:fn|struct|enum|trait|impl)\s+([A-Za-z_][A-Za-z0-9_]*)/,
    /^function\s+([A-Za-z_][A-Za-z0-9_-]*)/i,
    /^(?:public|private|protected|internal)\s+(?:static\s+)?(?:async\s+)?[\w<>\[\]]+\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/,
  ];
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (ext === '.md' && /^```/.test(raw.trim())) inFence = !inFence;
    if (inFence) continue;
    const trimmed = raw.trimEnd();
    if (!trimmed || /^\s/.test(raw)) continue;
    for (const re of patterns) {
      const m = trimmed.match(re);
      if (m && m[1]) {
        anchors.push({ lineIdx: i, sym: m[1], hdr: trimmed.slice(0, 100) });
        break;
      }
    }
  }
  return anchors;
}

function detectMarkdownAnchors(lines, isCmap = false) {
  const anchors = [];
  const stack = [];
  let inFence = false;
  const headingRx = isCmap ? /^(#{2,3})\s+(.+?)\s*$/ : /^(#{1,3})\s+(.+?)\s*$/;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (/^```/.test(raw.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = raw.match(headingRx);
    if (m) {
      const level = m[1].length;
      const title = m[2].replace(/`/g, '').trim();
      while (stack.length > 0 && stack[stack.length - 1].level >= level) stack.pop();
      stack.push({ level, title });
      const breadcrumb = stack.map((s) => s.title).join(' > ');
      anchors.push({ lineIdx: i, sym: title, hdr: breadcrumb.slice(0, 120) });
    }
  }
  return anchors;
}

function detectDataAnchors(lines, ext) {
  const anchors = [];
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (ext === '.json') {
      const m = raw.match(/^\s{2,4}"([^"]+)"\s*:/);
      if (m) anchors.push({ lineIdx: i, sym: m[1], hdr: `"${m[1]}"` });
    } else if (ext === '.sql') {
      const m = raw.match(/^\s*CREATE\s+(?:TABLE|VIEW|INDEX|FUNCTION)\s+(?:IF\s+NOT\s+EXISTS\s+)?([A-Za-z0-9_."]+)/i);
      if (m) anchors.push({ lineIdx: i, sym: m[1], hdr: raw.trim().slice(0, 100) });
    } else {
      const m = raw.match(/^([A-Za-z0-9_.-]+)\s*[:=]/);
      if (m) anchors.push({ lineIdx: i, sym: m[1], hdr: m[1] });
    }
  }
  return anchors;
}

function splitLargeSegment(lines, startLine, endLine, sym, hdr, flagsBase) {
  const subSegments = [];
  let cursor = startLine;
  let partIdx = 0;
  while (cursor <= endLine) {
    let sliceEnd = cursor;
    let tokSum = 0;
    while (sliceEnd <= endLine) {
      const lineTok = estimateTokens(`${lines[sliceEnd - 1]}\n`);
      if (tokSum > 0 && tokSum + lineTok > 1100) break;
      tokSum += lineTok;
      sliceEnd++;
    }
    if (sliceEnd <= cursor) sliceEnd = cursor + 1;
    const actualEnd = Math.min(endLine, sliceEnd - 1);
    const body = lines.slice(cursor - 1, actualEnd).join('\n');
    const finalTok = estimateTokens(body);
    subSegments.push({
      startLine: cursor,
      endLine: actualEnd,
      sym: endLine - startLine + 1 > 1 && (cursor > startLine || actualEnd < endLine) ? `${sym}#${partIdx}` : sym,
      hdr: partIdx > 0 || actualEnd < endLine ? hdr : '',
      tok: finalTok,
      text: body,
      oversized: true,
      flagsHint: flagsBase,
    });
    cursor = actualEnd + 1;
    partIdx++;
  }
  return subSegments;
}

const FLAG_ORDER = ['E', 'W', 'N', 'A', 'T', 'H', 'X', 'U'];

function canonicalizeFlags(flagStr) {
  const set = new Set(String(flagStr || '').split(''));
  return FLAG_ORDER.filter((ch) => set.has(ch)).join('');
}

function inferFlags(relPath, text, tok, oversized, hotFiles) {
  const flags = [];
  if (/\bexport\b|module\.exports|Param\s*\(/i.test(text)) flags.push('E');
  if (/writeFile|WriteAllText|INSERT|UPDATE|DELETE|fs\.write|Copy-Item/i.test(text)) flags.push('W');
  if (/fetch\(|http|https|Invoke-RestMethod|Invoke-WebRequest|gh\s+/i.test(text)) flags.push('N');
  if (/auth|token|jwt|permission|security|secret/i.test(text)) flags.push('A');
  if (/(^|\/)(test|tests|__tests__|spec)\b|test-|\.test\.|\.spec\./i.test(relPath)) flags.push('T');
  if (hotFiles.has(relPath)) flags.push('H');
  if (oversized || tok > MAX_SPLIT_TOK) flags.push('X');
  return canonicalizeFlags(flags.join(''));
}

function chunkFile(fileObj, hotFiles) {
  const { relPath, kind, text } = fileObj;
  const ext = path.extname(relPath).toLowerCase();
  const lines = text.split('\n');
  if (lines.length === 0) return [];

  let anchors = [];
  if (kind === 'code') anchors = detectCodeAnchors(lines, ext);
  else if (kind === 'md') anchors = detectMarkdownAnchors(lines);
  else anchors = detectDataAnchors(lines, ext);

  const rawUnits = [];
  if (anchors.length === 0) {
    rawUnits.push({
      startLine: 1,
      endLine: lines.length,
      sym: path.basename(relPath),
      hdr: lines[0] ? lines[0].slice(0, 100) : path.basename(relPath),
    });
  } else {
    if (anchors[0].lineIdx > 0) {
      rawUnits.push({
        startLine: 1,
        endLine: anchors[0].lineIdx,
        sym: `${path.basename(relPath)}:head`,
        hdr: lines.slice(0, Math.min(3, anchors[0].lineIdx)).join(' / ').slice(0, 100),
      });
    }
    for (let i = 0; i < anchors.length; i++) {
      const start = anchors[i].lineIdx + 1;
      const end = i + 1 < anchors.length ? anchors[i + 1].lineIdx : lines.length;
      if (end >= start) {
        rawUnits.push({
          startLine: start,
          endLine: end,
          sym: anchors[i].sym,
          hdr: anchors[i].hdr,
        });
      }
    }
  }

  // Coalesce < MIN_COALESCE_TOK adjacent units up to TARGET_COALESCE_TOK
  const coalesced = [];
  for (const unit of rawUnits) {
    const unitText = lines.slice(unit.startLine - 1, unit.endLine).join('\n');
    const unitTok = estimateTokens(unitText);
    const prev = coalesced[coalesced.length - 1];
    if (
      prev &&
      (prev.tok < MIN_COALESCE_TOK || unitTok < MIN_COALESCE_TOK) &&
      prev.tok + unitTok <= TARGET_COALESCE_TOK
    ) {
      prev.endLine = unit.endLine;
      prev.syms.push(unit.sym);
      prev.text = lines.slice(prev.startLine - 1, prev.endLine).join('\n');
      prev.tok = estimateTokens(prev.text);
    } else {
      coalesced.push({
        startLine: unit.startLine,
        endLine: unit.endLine,
        syms: [unit.sym],
        hdr: unit.hdr,
        text: unitText,
        tok: unitTok,
      });
    }
  }

  // Split oversized > MAX_SPLIT_TOK segments with Header Stubs
  const finalBlocks = [];
  for (const seg of coalesced) {
    const cleanSyms = seg.syms.map(sanitizeField);
    const primarySym = cleanSyms.find((s) => !s.endsWith(':head')) || cleanSyms[0];
    const symLabel = cleanSyms.length === 1 ? primarySym : `${primarySym}+${cleanSyms.length - 1}`;
    if (seg.tok > MAX_SPLIT_TOK && seg.endLine > seg.startLine) {
      const subParts = splitLargeSegment(lines, seg.startLine, seg.endLine, symLabel, seg.hdr, '');
      for (const part of subParts) {
        finalBlocks.push({
          relPath,
          startLine: part.startLine,
          len: part.endLine - part.startLine + 1,
          sym: sanitizeField(part.sym),
          syms: cleanSyms,
          hdr: sanitizeField(part.hdr),
          tok: part.tok,
          contentHash: sha1Hex(part.text, 6),
          structHash: structFingerprint(part.text),
          flags: inferFlags(relPath, part.text, part.tok, true, hotFiles),
          text: part.text,
        });
      }
    } else {
      finalBlocks.push({
        relPath,
        startLine: seg.startLine,
        len: seg.endLine - seg.startLine + 1,
        sym: sanitizeField(symLabel),
        syms: cleanSyms,
        hdr: '',
        tok: seg.tok,
        contentHash: sha1Hex(seg.text, 6),
        structHash: structFingerprint(seg.text),
        flags: inferFlags(relPath, seg.text, seg.tok, false, hotFiles),
        text: seg.text,
      });
    }
  }
  return finalBlocks;
}

function collectGitHotspots(rootDir) {
  const hot = new Set();
  try {
    const out = execFileSync(
      'git',
      ['log', '-n', '100', '--name-only', '--pretty=format:'],
      { cwd: rootDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    );
    const counts = new Map();
    for (const raw of out.split(/\r?\n/)) {
      const rel = toPosix(raw.trim());
      if (!rel) continue;
      counts.set(rel, (counts.get(rel) || 0) + 1);
    }
    const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    const topN = Math.max(3, Math.ceil(sorted.length * 0.1));
    for (const [rel] of sorted.slice(0, topN)) hot.add(rel);
  } catch {
    // Non-git or offline fallback: empty hotspots
  }
  return hot;
}

function readJsonl(filePath) {
  if (!fs.existsSync(filePath)) return [];
  return readUtf8(filePath)
    .split('\n')
    .filter((l) => l.trim())
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

function writeJsonl(filePath, items) {
  const body = items.map((item) => JSON.stringify(item)).join('\n');
  writeUtf8(filePath, body ? `${body}\n` : '');
}

function extractEdgesForBlocks(blocks, filesByRel) {
  const symToBid = new Map();
  const relToBids = new Map();
  const testTargets = new Set();

  for (const b of blocks) {
    const candidateSyms = Array.isArray(b.syms) && b.syms.length ? b.syms : [b.sym];
    for (const rawS of candidateSyms) {
      const baseSym = rawS.split('+')[0].split('#')[0];
      if (baseSym && baseSym.length >= 3 && !symToBid.has(baseSym)) symToBid.set(baseSym, b.bid);
    }
    if (!relToBids.has(b.relPath)) relToBids.set(b.relPath, []);
    relToBids.get(b.relPath).push(b.bid);
    if (b.flags.includes('T')) testTargets.add(b.relPath);
  }

  for (const b of blocks) {
    b.calls = [];
    b.contracts = [];
    const seenCalls = new Set();
    const seenContracts = new Set();

    // Static import / script / relative file edges
    const importRe = /(?:from\s+['"](\.[^'"]+)['"]|require\(\s*['"](\.[^'"]+)['"]\s*\)|\.\/([A-Za-z0-9_./-]+\.[A-Za-z0-9]+))/g;
    let m;
    while ((m = importRe.exec(b.text)) !== null) {
      const targetRaw = m[1] || m[2] || m[3];
      if (!targetRaw) continue;
      const baseDir = path.posix.dirname(b.relPath);
      const candBase = toPosix(path.posix.normalize(path.posix.join(baseDir, targetRaw)));
      const candidates = [candBase, `${candBase}.js`, `${candBase}.ts`, `${candBase}.ps1`, `${candBase}/index.js`];
      for (const c of candidates) {
        const list = relToBids.get(c);
        if (list && list[0] && list[0] !== b.bid && !seenCalls.has(list[0])) {
          seenCalls.add(list[0]);
          b.calls.push(list[0]);
          break;
        }
      }
    }

    // Markdown relative contract links
    const mdLinkRe = /\[[^\]]+\]\(([^)]+)\)/g;
    while ((m = mdLinkRe.exec(b.text)) !== null) {
      const target = m[1].split('#')[0].trim();
      if (!target || /^(https?:|mailto:|file:)/i.test(target)) continue;
      const resolved = toPosix(path.posix.normalize(path.posix.join(path.posix.dirname(b.relPath), target)));
      const list = relToBids.get(resolved);
      if (list && list[0] && list[0] !== b.bid && !seenContracts.has(list[0])) {
        seenContracts.add(list[0]);
        b.contracts.push(list[0]);
      }
    }

    // Symbol calls (limited to top 4 distinct cross-block symbols)
    const callRe = /\b([A-Za-z_][A-Za-z0-9_-]{3,})\s*\(/g;
    while ((m = callRe.exec(b.text)) !== null && b.calls.length < 4) {
      const targetBid = symToBid.get(m[1]);
      if (targetBid && targetBid !== b.bid && !seenCalls.has(targetBid)) {
        seenCalls.add(targetBid);
        b.calls.push(targetBid);
      }
    }

    // Untested hint if code export has no matching test reference
    b.flags = canonicalizeFlags(String(b.flags || '').replace(/U/g, ''));
    if (b.flags.includes('E') && !b.flags.includes('T')) {
      const stem = path.posix.basename(b.relPath, path.posix.extname(b.relPath)).toLowerCase();
      let hasTest = false;
      for (const tPath of testTargets) {
        if (tPath.toLowerCase().includes(stem)) {
          hasTest = true;
          break;
        }
      }
      if (!hasTest) b.flags = canonicalizeFlags(`${b.flags}U`);
    }
  }
}

function attachOverlayAndCaps(blocks, overlayPath, capsPath) {
  const overlays = readJsonl(overlayPath);
  const caps = readJsonl(capsPath);
  const byAnchor = new Map();
  const byStruct = new Map();
  const byBid = new Map();

  for (const b of blocks) {
    byAnchor.set(`${b.relPath}::${b.sym}`, b);
    for (const s of b.syms || []) {
      byAnchor.set(`${b.relPath}::${s}`, b);
    }
    if (!byStruct.has(b.structHash)) byStruct.set(b.structHash, []);
    byStruct.get(b.structHash).push(b);
    byBid.set(b.bid, b);
    b.pins = [];
    b.overlayEdges = [];
  }

  const orphans = [];
  for (const ov of overlays) {
    let target = byAnchor.get(ov.symAnchor);
    if (!target) {
      const prefix = `${ov.symAnchor.split('::')[0]}::`;
      for (const [k, blk] of byAnchor.entries()) {
        if (k.startsWith(prefix) && blk.sym.split('#')[0].split('+')[0] === ov.symAnchor.split('::')[1]) {
          target = blk;
          break;
        }
      }
    }
    if (!target && ov.structHash && byStruct.has(ov.structHash)) {
      const cands = byStruct.get(ov.structHash);
      if (cands.length === 1) target = cands[0];
    }
    if (target) {
      if (ov.edge) target.overlayEdges.push(ov.edge);
      if (ov.rule) target.pins.push(ov.rule);
    } else {
      const cand = ov.structHash && byStruct.has(ov.structHash)
        ? byStruct.get(ov.structHash).map((c) => c.bid).join(',')
        : '';
      orphans.push({ oldAnchor: ov.symAnchor, rule: ov.rule || '', cand });
    }
  }

  for (const cap of caps) {
    for (const ptrKey of ['impl', 'legacy', 'next']) {
      if (cap[ptrKey] && byBid.has(cap[ptrKey])) {
        const blk = byBid.get(cap[ptrKey]);
        if (cap.inv) blk.pins.push(`@cap:${cap.id}:${cap.inv}`);
      }
    }
  }
  return { overlays, caps, orphans };
}

function assignDeterministicBlockIds(rawBlocks) {
  const useMultiShard = rawBlocks.length >= SINGLE_SHARD_LIMIT;
  const domainNames = new Map();
  if (!useMultiShard) {
    domainNames.set('00', 'root');
  } else {
    const dirs = Array.from(new Set(rawBlocks.map((b) => {
      const seg = b.relPath.includes('/') ? b.relPath.split('/')[0] : 'root';
      return seg;
    }))).sort();
    dirs.forEach((d, idx) => {
      domainNames.set(toB36(idx + 1, 2), d);
    });
  }

  const dirToShard = new Map();
  for (const [sid, d] of domainNames.entries()) dirToShard.set(d, sid);

  const shardCounters = new Map();
  for (const b of rawBlocks) {
    const domain = useMultiShard ? (b.relPath.includes('/') ? b.relPath.split('/')[0] : 'root') : 'root';
    const shardId = dirToShard.get(domain) || '00';
    const localIdx = shardCounters.get(shardId) || 0;
    shardCounters.set(shardId, localIdx + 1);
    b.shardId = shardId;
    b.domain = domain;
    b.bid = `${shardId}:${toB36(localIdx, 2)}`;
  }
  return domainNames;
}

function formatBlockLine(b, fid) {
  let line = `@B ${b.bid}=${fid}:${b.startLine}+${b.len}|${b.sym}|${b.flags || '-'}`;
  if (b.calls && b.calls.length) line += `>${b.calls.join(',')}`;
  if (b.contracts && b.contracts.length) line += `~>${b.contracts.join(',')}`;
  if (b.overlayEdges && b.overlayEdges.length) line += `!>${b.overlayEdges.join(',')}`;
  if (b.pins && b.pins.length) line += `!${b.pins.map(sanitizeField).join('; ')}`;
  if (b.hdr) line += `#hdr=${sanitizeField(b.hdr)}`;
  return line;
}

function buildRepoIndex({ rootDir, outDir, scope = 'all', noGit = false }) {
  const absRoot = path.resolve(rootDir);
  const absOut = path.resolve(outDir || path.join(absRoot, '.cmap'));
  const indexCachePath = path.join(absOut, 'index.json');

  let prevCache = { files: {} };
  if (fs.existsSync(indexCachePath)) {
    try {
      prevCache = JSON.parse(readUtf8(indexCachePath));
    } catch {
      prevCache = { files: {} };
    }
  }

  const files = walkRepoFiles(absRoot, scope);
  const hotFiles = noGit ? new Set() : collectGitHotspots(absRoot);
  const filesByRel = new Map();
  const nextCacheFiles = {};
  const allBlocks = [];
  let cacheHits = 0;

  for (const f of files) {
    filesByRel.set(f.relPath, f);
    const cached = prevCache.files && prevCache.files[f.relPath];
    let fileBlocks;
    if (
      cached &&
      cached.mtimeMs === f.mtimeMs &&
      cached.size === f.size &&
      Array.isArray(cached.blocks) &&
      noGit === Boolean(prevCache.noGit) &&
      scope === (prevCache.scope || 'all')
    ) {
      const isHot = hotFiles.has(f.relPath);
      fileBlocks = cached.blocks.map((b) => {
        const cleanFlags = String(b.flags || '').replace(/[HU]/g, '');
        const nextFlags = canonicalizeFlags(isHot ? `${cleanFlags}H` : cleanFlags);
        return {
          ...b,
          flags: nextFlags,
          text: f.text.split('\n').slice(b.startLine - 1, b.startLine - 1 + b.len).join('\n'),
        };
      });
      cacheHits++;
    } else {
      fileBlocks = chunkFile(f, hotFiles);
    }
    nextCacheFiles[f.relPath] = {
      mtimeMs: f.mtimeMs,
      size: f.size,
      blocks: fileBlocks.map(({ text, ...meta }) => meta),
    };
    for (const blk of fileBlocks) allBlocks.push(blk);
  }

  const shardNames = assignDeterministicBlockIds(allBlocks);
  extractEdgesForBlocks(allBlocks, filesByRel);

  const overlayPath = path.join(absOut, 'overlay.jsonl');
  const capsPath = path.join(absOut, 'caps.jsonl');
  const { caps, orphans } = attachOverlayAndCaps(allBlocks, overlayPath, capsPath);

  // Build file ID map
  const fidByRel = new Map();
  files.forEach((f, idx) => fidByRel.set(f.relPath, toB36(idx, 2)));

  // Group by shard
  const shardGroups = new Map();
  for (const b of allBlocks) {
    if (!shardGroups.has(b.shardId)) shardGroups.set(b.shardId, []);
    shardGroups.get(b.shardId).push(b);
  }

  const header = '@cmap/1 id=b36 span=dec(line+len) f=E:exp,W:write,N:net,A:auth,T:test,H:hot,X:big,U:untested op=>calls,~>contract,!>overlay,!inv';
  const totalLines = files.reduce((acc, f) => acc + f.text.split('\n').length, 0);
  const tinySkip = files.length < 20 && (totalLines < 200 || allBlocks.length < 25);

  const sortedShards = Array.from(shardGroups.entries()).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const rootLines = [
    header,
    `@meta files=${files.length} blocks=${allBlocks.length} shards=${shardGroups.size} tinySkip=${tinySkip}`,
  ];
  for (const [sid, list] of sortedShards) {
    const domain = shardNames.get(sid) || 'root';
    const hotCount = list.filter((b) => b.flags.includes('H')).length;
    rootLines.push(`@C ${sid}=${domain}|blocks=${list.length}|hot=${hotCount}|shard=shards/${sid}.cmap`);
  }
  for (const c of caps) {
    rootLines.push(`@cap ${c.id}=${c.name}|impl=${c.impl || '-'}|legacy=${c.legacy || '-'}|next=${c.next || '-'}|verify=${sanitizeField(c.verify)}|!${sanitizeField(c.inv)}`);
  }
  for (const o of orphans) {
    rootLines.push(`@O ${o.oldAnchor}|${sanitizeField(o.rule)}|cand=${o.cand || '-'}`);
  }
  const skillUsagePath = path.join(absRoot, '.agentlogic', 'skill-usage.json');
  if (fs.existsSync(skillUsagePath)) {
    try {
      const su = JSON.parse(readUtf8(skillUsagePath));
      const skillIds = Array.isArray(su.skills) ? su.skills.map((s) => s.skill_id).filter(Boolean) : [];
      rootLines.push(`@skill-usage source=.agentlogic/skill-usage.json|reviewed=${su.reviewed_commit || '-'}|active=${skillIds.length}|skills=${skillIds.join(',') || '-'}`);
    } catch {
      // Ignore malformed optional skill-usage.json
    }
  }
  writeUtf8(path.join(absOut, 'root.cmap'), `${rootLines.join('\n')}\n`);

  for (const [sid, list] of sortedShards) {
    const shardLines = [header, `@shard ${sid}=${shardNames.get(sid) || 'root'}`];
    const usedFids = Array.from(new Set(list.map((b) => b.relPath))).sort();
    for (const rel of usedFids) {
      shardLines.push(`@F ${fidByRel.get(rel)}=${rel}`);
    }
    for (const b of list) {
      shardLines.push(formatBlockLine(b, fidByRel.get(b.relPath)));
    }
    writeUtf8(path.join(absOut, 'shards', `${sid}.cmap`), `${shardLines.join('\n')}\n`);
  }

  // Inverted index & flat lookup table for O(1) locate/page/impact
  const inverted = {};
  const blockIndex = {};
  const addToken = (tok, bid) => {
    const clean = tok.toLowerCase();
    if (clean.length < 2) return;
    if (!inverted[clean]) inverted[clean] = [];
    if (!inverted[clean].includes(bid)) inverted[clean].push(bid);
  };
  for (const b of allBlocks) {
    blockIndex[b.bid] = {
      bid: b.bid,
      shardId: b.shardId,
      relPath: b.relPath,
      startLine: b.startLine,
      len: b.len,
      tok: b.tok,
      sym: b.sym,
      syms: b.syms || [b.sym],
      hdr: b.hdr,
      flags: b.flags,
      contentHash: b.contentHash,
      structHash: b.structHash,
      calls: b.calls,
      contracts: b.contracts,
      overlayEdges: b.overlayEdges,
      pins: b.pins,
    };
    const tokens = `${b.relPath} ${b.sym} ${(b.syms || []).join(' ')} ${b.hdr} ${(b.pins || []).join(' ')}`
      .split(/[^A-Za-z0-9_.-]+/)
      .filter(Boolean);
    for (const t of tokens) addToken(t, b.bid);
  }

  const indexObj = {
    schema: '@cmap/1',
    generatedAt: new Date().toISOString(),
    noGit,
    scope,
    stats: { files: files.length, blocks: allBlocks.length, shards: shardGroups.size, orphans: orphans.length, tinySkip },
    files: nextCacheFiles,
    blocks: blockIndex,
    inverted,
    caps,
    orphans,
  };
  writeUtf8(indexCachePath, `${JSON.stringify(indexObj, null, 2)}\n`);

  return { absOut, stats: indexObj.stats, orphans, caps };
}

function parseSectionHeadingsForKernel(relPath, text) {
  const lines = text.split('\n');
  const anchors = detectMarkdownAnchors(lines, relPath.endsWith('.cmap'));
  if (anchors.length === 0) {
    return [{ startLine: 1, len: lines.length, sym: path.basename(relPath), tok: estimateTokens(text), hdr: '' }];
  }
  const rawSections = [];
  if (anchors[0].lineIdx > 0) {
    const headText = lines.slice(0, anchors[0].lineIdx).join('\n');
    rawSections.push({
      startLine: 1,
      endLine: anchors[0].lineIdx,
      sym: 'preamble',
      tok: estimateTokens(headText),
      hdr: '',
    });
  }
  for (let i = 0; i < anchors.length; i++) {
    const start = anchors[i].lineIdx + 1;
    const end = i + 1 < anchors.length ? anchors[i + 1].lineIdx : lines.length;
    const sliceText = lines.slice(start - 1, end).join('\n');
    rawSections.push({
      startLine: start,
      endLine: end,
      sym: sanitizeField(anchors[i].sym),
      tok: estimateTokens(sliceText),
      hdr: sanitizeField(anchors[i].hdr),
    });
  }

  // Coalesce micro-sections (< 200 tok) except keep preamble distinct when non-empty
  const coalesced = [];
  for (const sec of rawSections) {
    const prev = coalesced[coalesced.length - 1];
    if (
      prev &&
      prev.syms[0] !== 'preamble' &&
      (prev.tok < MIN_COALESCE_TOK || sec.tok < MIN_COALESCE_TOK) &&
      prev.tok + sec.tok <= TARGET_COALESCE_TOK
    ) {
      prev.endLine = sec.endLine;
      prev.syms.push(sec.sym);
      prev.tok = estimateTokens(lines.slice(prev.startLine - 1, prev.endLine).join('\n'));
    } else {
      coalesced.push({
        startLine: sec.startLine,
        endLine: sec.endLine,
        syms: [sec.sym],
        tok: sec.tok,
        hdr: sec.hdr,
      });
    }
  }
  return coalesced.map((s) => ({
    startLine: s.startLine,
    len: Math.max(1, s.endLine - s.startLine + 1),
    sym: s.syms.length === 1 ? s.syms[0] : `${s.syms[0]}+${s.syms.length - 1}`,
    tok: s.tok,
    hdr: s.hdr,
  }));
}

function compileAgentLogicKernel({ repoDir, outDir }) {
  const absRepo = path.resolve(repoDir);
  const absOut = path.resolve(outDir || path.join(absRepo, 'dist', 'kernel'));
  ensureDir(absOut);

  const contractNames = [
    'role-personas.json',
    'skill-routing.json',
    'skill-enforcement.json',
    'skill-workflow-graph.json',
    'skill-registry.json',
    'host-skill-capabilities.json',
    'skill-provenance.json',
  ];
  const contracts = {};
  let rawContractBytes = 0;
  for (const name of contractNames) {
    const p = path.join(absRepo, 'contracts', name);
    const raw = fs.readFileSync(p, 'utf8');
    rawContractBytes += Buffer.byteLength(raw, 'utf8');
    contracts[name] = JSON.parse(raw);
  }

  const manifest = JSON.parse(readUtf8(path.join(absRepo, 'manifest.json')));
  const rolePersonas = contracts['role-personas.json'];
  const skillRouting = contracts['skill-routing.json'];
  const skillGraph = contracts['skill-workflow-graph.json'];
  const skillRegistry = contracts['skill-registry.json'];
  const hostCaps = contracts['host-skill-capabilities.json'];

  const lifecycleMap = {
    mandatory: 'M',
    conditional: 'C',
    manual_only: 'U',
    archived: 'A',
    deprecated: 'D',
  };

  const alLines = [
    '@cmap/1 kind=agentlogic-kernel id=b36 life=M:mandatory,C:conditional,U:manual,A:archived,D:deprecated op=>dag',
    `@V ${manifest.current_version}|entry=${manifest.entry}|main=${manifest.main_logic_file}|profile=${manifest.default_profile}`,
    '@G 0=default-short-loop(greeting:0-scripts,<=3-files:5-step) 1=context-reset+12-role-gate 2=grill>ui-spec>mockup-approve>mockup-revision>ref-media>qa 3=on-demand-cmap-route+single-entry-pilots+on-demand-skill-radar 4=scoped-cmap-memory+causal-ledger(multi-file-only)',
    `@FP ${hostCaps.first_party_skill},${(hostCaps.additional_first_party_skills || []).map((s) => s.id).join(',')}`,
  ];

  for (const role of rolePersonas.lead_roles || []) {
    alLines.push(`@L ${role.number}=${role.id}|${(role.default_skills || []).join(',')}`);
  }
  for (const sub of rolePersonas.subagent_functional_roles || []) {
    alLines.push(`@LS ${sub.id}=${sub.default_posture}|${sub.capability}`);
  }

  const sortedRoutes = [...(skillRouting.routes || [])].sort((a, b) => a.order - b.order);
  for (const r of sortedRoutes) {
    const trig = (r.triggers || []).join(',');
    const req = (r.requires_routes || []).join(',');
    const pri = (r.primary_host_skill_aliases || []).join(',');
    const cls = (r.closure_evidence || []).join(',');
    alLines.push(`@R ${r.id}=${r.order}:${r.capability}:${r.fallback}|t=${trig}|req=${req}|pri=${pri}|cls=${cls}`);
  }

  for (const pipe of skillGraph.default_pipelines || []) {
    alLines.push(`@P ${pipe.id}=${(pipe.triggers || []).join(',')}|${(pipe.nodes || []).join('>')}`);
  }

  const expBuiltinDir = path.join(absRepo, 'exp', 'builtin');
  if (fs.existsSync(expBuiltinDir)) {
    const expFiles = fs.readdirSync(expBuiltinDir)
      .filter((f) => f.endsWith('.cmap'))
      .sort((a, b) => a.localeCompare(b));
    for (const ef of expFiles) {
      const relPath = `exp/builtin/${ef}`;
      const pack = expManager.parseExpPackFile(path.join(expBuiltinDir, ef), 'builtin');
      if (!pack.validHeader) continue;
      alLines.push(`@E ${pack.id}=${pack.tier}|r=${pack.roles.join(',')}|sr=${pack.subrole || ''}|t=${pack.tags.join(',')}|tools=${pack.tools.join(',')}|${relPath}`);
    }
  }

  (skillRegistry.records || []).forEach((rec, idx) => {
    const sid = toB36(idx, 2);
    const lCode = lifecycleMap[rec.lifecycle] || 'U';
    const mode = rec.activation ? rec.activation.mode : 'manual';
    const trigs = rec.activation && Array.isArray(rec.activation.triggers)
      ? rec.activation.triggers.slice(0, 6).join(',')
      : '';
    const skillName = path.posix.basename(path.posix.dirname(rec.entrypoint));
    const routeIds = Array.isArray(rec.route_ids) && rec.route_ids.length ? `|r=${rec.route_ids.join(',')}` : '';
    alLines.push(`@S ${sid}=${skillName}|${lCode}|${mode}|${rec.entrypoint}|${trigs}${routeIds}`);
  });

  const agentlogicText = `${alLines.join('\n')}\n`;
  writeUtf8(path.join(absOut, 'agentlogic.cmap'), agentlogicText);

  // Compile skills.cmap (first-party skills + references + portable skills sections, zero edits to SKILL.md)
  const skillPageLines = [
    '@cmap/1 kind=skills-pages id=b36 span=dec(line+len) op=#hdr=section-breadcrumb',
  ];
  const firstPartyDirs = [
    hostCaps.source,
    ...(hostCaps.additional_first_party_skills || []).map((s) => s.source),
  ];
  const skillFileList = [];
  const seenSkillFiles = new Set();
  for (const dirRel of firstPartyDirs) {
    const absDir = path.join(absRepo, ...dirRel.split('/'));
    if (!fs.existsSync(absDir)) continue;
    const walkSkill = (d, relBase) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        const nextRel = `${relBase}/${e.name}`;
        if (e.isDirectory()) walkSkill(path.join(d, e.name), nextRel);
        else if (e.isFile() && e.name.endsWith('.md')) {
          if (!seenSkillFiles.has(nextRel)) {
            seenSkillFiles.add(nextRel);
            skillFileList.push(nextRel);
          }
        }
      }
    };
    walkSkill(absDir, dirRel);
  }
  for (const rec of skillRegistry.records || []) {
    if (!seenSkillFiles.has(rec.entrypoint) && fs.existsSync(path.join(absRepo, ...rec.entrypoint.split('/')))) {
      seenSkillFiles.add(rec.entrypoint);
      skillFileList.push(rec.entrypoint);
    }
  }

  let skillIdx = 0;
  let skillBlockCount = 0;
  for (const rel of skillFileList) {
    const fid = toB36(skillIdx++, 2);
    skillPageLines.push(`@F ${fid}=${rel}`);
    const secs = parseSectionHeadingsForKernel(rel, readUtf8(path.join(absRepo, ...rel.split('/'))));
    secs.forEach((sec, sIdx) => {
      const bid = `sk:${toB36(skillBlockCount++, 3)}`;
      const sKind = rel.includes('/references/') ? 'R' : 'S';
      skillPageLines.push(`@B ${bid}=${fid}:${sec.startLine}+${sec.len}|${sec.sym}|${sKind}|tok=${sec.tok}${sec.hdr ? `#hdr=${sec.hdr}` : ''}`);
    });
  }
  const skillsText = `${skillPageLines.join('\n')}\n`;
  writeUtf8(path.join(absOut, 'skills.cmap'), skillsText);

  // Compile rules.cmap (machine-native rule kernels under kernel/*.cmap)
  const ruleFiles = [];
  const kernelSrcDir = path.join(absRepo, 'kernel');
  if (fs.existsSync(kernelSrcDir)) {
    for (const f of fs.readdirSync(kernelSrcDir).sort()) {
      if (f.endsWith('.cmap')) ruleFiles.push(`kernel/${f}`);
    }
  }
  if (manifest.main_logic_file && !ruleFiles.includes(manifest.main_logic_file) && fs.existsSync(path.join(absRepo, manifest.main_logic_file))) {
    ruleFiles.unshift(manifest.main_logic_file);
  }
  const ruleLines = [
    '@cmap/1 kind=rules-pages id=b36 span=dec(line+len) op=#hdr=section-breadcrumb',
  ];
  let ruleBlockCount = 0;
  ruleFiles.forEach((rel, idx) => {
    const fid = toB36(idx, 2);
    ruleLines.push(`@F ${fid}=${rel}`);
    const secs = parseSectionHeadingsForKernel(rel, readUtf8(path.join(absRepo, ...rel.split('/'))));
    for (const sec of secs) {
      const bid = `rk:${toB36(ruleBlockCount++, 3)}`;
      ruleLines.push(`@B ${bid}=${fid}:${sec.startLine}+${sec.len}|${sec.sym}|R|tok=${sec.tok}${sec.hdr ? `#hdr=${sec.hdr}` : ''}`);
    }
  });
  const rulesText = `${ruleLines.join('\n')}\n`;
  writeUtf8(path.join(absOut, 'rules.cmap'), rulesText);

  const kernelBytes = Buffer.byteLength(agentlogicText, 'utf8');
  const skillsKernelBytes = Buffer.byteLength(skillsText, 'utf8');
  const rulesKernelBytes = Buffer.byteLength(rulesText, 'utf8');
  const ratio = ((1 - kernelBytes / rawContractBytes) * 100).toFixed(1);

  return {
    outDir: absOut,
    rawContractBytes,
    kernelBytes,
    skillsKernelBytes,
    rulesKernelBytes,
    compressionPct: Number(ratio),
    counts: {
      roles: (rolePersonas.lead_roles || []).length,
      routes: sortedRoutes.length,
      pipelines: (skillGraph.default_pipelines || []).length,
      skills: (skillRegistry.records || []).length,
      skillPages: skillBlockCount,
      rulePages: ruleBlockCount,
    },
  };
}

function parseKernelPages(cmapPath) {
  const files = new Map();
  const blocks = [];
  for (const line of readUtf8(cmapPath).split('\n')) {
    if (line.startsWith('@F ')) {
      const eq = line.indexOf('=');
      const fid = line.slice(3, eq);
      files.set(fid, line.slice(eq + 1));
    } else if (line.startsWith('@B ')) {
      const rest = line.slice(3);
      const eq = rest.indexOf('=');
      const bid = rest.slice(0, eq);
      const hdrIdx = rest.indexOf('#hdr=');
      const body = hdrIdx >= 0 ? rest.slice(eq + 1, hdrIdx) : rest.slice(eq + 1);
      const hdr = hdrIdx >= 0 ? rest.slice(hdrIdx + 5) : '';
      const parts = body.split('|');
      const [fid, spanStr] = parts[0].split(':');
      const [lineStr, lenStr] = spanStr.split('+');
      blocks.push({
        bid,
        relPath: files.get(fid) || fid,
        startLine: Number(lineStr),
        len: Number(lenStr),
        sym: parts[1] || '',
        flags: parts[2] || '',
        hdr,
      });
    }
  }
  return blocks;
}

function scoreMatch(haystack, terms) {
  const lower = haystack.toLowerCase();
  const tokens = new Set(lower.split(/[^a-z0-9_.-]+/).filter(Boolean));
  let score = 0;
  for (const t of terms) {
    if (tokens.has(t)) score += t.length >= 4 ? 6 : 3;
    else if (lower.includes(t)) score += t.length >= 4 ? 3 : 1;
  }
  return score;
}

function routeFromKernel(query, kernelDir) {
  const absKernel = path.resolve(kernelDir);
  const alPath = path.join(absKernel, 'agentlogic.cmap');
  if (!fs.existsSync(alPath)) {
    throw new Error(`Missing compiled kernel: ${alPath}`);
  }
  const lines = readUtf8(alPath).split('\n');
  const rawQuery = String(query || '').toLowerCase();
  const GENERIC_STOPWORDS = new Set([
    'local', 'agentlogic', 'ruleset', 'rules', 'rule', 'hello', 'hi', 'hey', 'yo',
    'greeting', 'greetings', 'thanks', 'thank', 'ok', 'okay', 'please', 'help',
    'what', 'how', 'why', 'when', 'where', 'who', 'which', 'explain', 'compare',
    'comparison', 'difference', 'between', 'about', 'this', 'that', 'these', 'those',
    'with', 'from', 'into', 'project', 'repo', 'repository', 'workspace', 'current',
    'check', 'look', 'file', 'files', 'code', 'text', 'make', 'build', 'create',
    'update', 'fix', 'change', 'using', 'use', 'does', 'can', 'should', 'could',
    'the', 'and', 'for', 'are', 'is', 'to', 'of', 'in', 'on', 'at', 'by', 'or',
    'my', 'our', 'your', 'its', 'me', 'us', 'you', 'it', 'an', 'as', 'be', 'do',
    'rest', 'graphql', 'good', 'morning', 'afternoon', 'evening',
  ]);
  const rawTerms = rawQuery.split(/[^a-z0-9_.-]+/).filter(Boolean);
  const hasSkillEvalContext = /\b(skill|skills|plugin|plugins|prompt|prompts|budget|token|tokens|ruleset|agentlogic|audit|frontmatter)\b/.test(rawQuery);
  const terms = rawTerms.filter((t) => !GENERIC_STOPWORDS.has(t));
  const synonymMap = {
    xlsx: ['office', 'office_document', 'office-pro-suite'],
    docx: ['office', 'office_document', 'office-pro-suite'],
    pptx: ['office', 'office_document', 'office-pro-suite'],
    pdf: ['office', 'office_document', 'office-pro-suite'],
    excel: ['office', 'office_document', 'office-pro-suite'],
    word: ['office', 'office_document', 'office-pro-suite'],
    ui: ['net_new_ui', 'design', 'ui-ux-pro-max'],
    net_new_ui: ['ui-ux-creative-director', 'ui-ux-pro-max'],
    mockup: ['ui-design', 'net_new_ui', 'ui-ux-pro-max'],
    security: ['security_review', 'appsec', 'appsec-review'],
    appsec: ['security_review', 'appsec-review'],
    stride: ['security_review', 'appsec-review'],
    japan: ['career_job_search', 'career', 'career-job-search'],
    resume: ['career_job_search', 'career', 'career-job-search'],
    job: ['career_job_search', 'career', 'career-job-search'],
    career: ['career_job_search', 'career-job-search'],
    decompile: ['decompile_reconstruction', 'decompile', 'decompile-reconstruction'],
    ghidra: ['decompile_reconstruction', 'decompile', 'decompile-reconstruction'],
    extension: ['chrome_extension', 'chrome-extensions'],
    chrome: ['chrome_extension', 'chrome-extensions'],
    mv3: ['chrome_extension', 'chrome-extensions'],
    chart: ['data_visualization', 'web-data-visualization'],
    dashboard: ['data_visualization', 'web-data-visualization'],
    game: ['web_game', 'web-game-studio'],
    manga: ['screenplay_manga_video', 'screenplay-manga-director'],
    screenplay: ['screenplay_manga_video', 'screenplay-manga-director'],
    novel: ['novel_writing', 'novel-story-architect'],
    diagram: ['diagram_flowchart', 'diagram-flowchart-architect'],
    flowchart: ['diagram_flowchart', 'diagram-flowchart-architect'],
    drawio: ['diagram_flowchart', 'diagram-flowchart-architect'],
    excalidraw: ['diagram_flowchart', 'diagram-flowchart-architect'],
    refactor: ['code_refinement', 'code-simplifier'],
    simplify: ['code_refinement', 'code-simplifier', 'refactor'],
    ci: ['gh_ci_or_pr_triage', 'gh-pr-ci-triage'],
    video: ['multimodal_media', 'multimodal-media-director'],
    music: ['multimodal_media', 'multimodal-media-director'],
    image: ['multimodal_media', 'multimodal-media-director'],
    storyboard: ['multimodal_media', 'multimodal-media-director'],
    evaluate: hasSkillEvalContext ? ['skill_evaluation', 'skill-evaluator'] : [],
    eval: hasSkillEvalContext ? ['skill_evaluation', 'skill-evaluator'] : [],
    budget: ['skill_evaluation', 'skill-evaluator'],
    token: ['skill_evaluation', 'skill-evaluator'],
    role: ['role_selection', 'role-persona-router'],
    persona: ['role_selection', 'role-persona-router'],
    audit: ['code_audit', 'security_review', 'skill_evaluation'],
    backend: ['backend', 'api', 'database', 'sql', 'migrations', 'concurrency', 'auth'],
    api: ['backend', 'api', 'system'],
    postgres: ['postgres', 'sql', 'migrations', 'indexing', 'backend'],
    mysql: ['mysql', 'sql', 'migrations', 'indexing', 'backend'],
    sql: ['sql', 'postgres', 'migrations', 'indexing', 'backend'],
    migration: ['migrations', 'sql', 'postgres', 'schema', 'backend'],
    migrations: ['migrations', 'sql', 'postgres', 'schema', 'backend'],
    index: ['indexing', 'sql', 'postgres', 'schema', 'backend'],
    idempotency: ['idempotency', 'concurrency', 'transactions', 'payments', 'backend'],
    concurrency: ['concurrency', 'transactions', 'idempotency', 'queues', 'backend'],
    transaction: ['transactions', 'concurrency', 'idempotency', 'backend'],
    outbox: ['queues', 'distributed', 'transactions', 'concurrency', 'backend'],
    payment: ['payments', 'idempotency', 'transactions', 'concurrency', 'backend'],
    multitenant: ['multitenant', 'auth', 'rbac', 'backend', 'security'],
    idor: ['multitenant', 'auth', 'rbac', 'security', 'backend'],
    jwt: ['auth', 'security', 'validation', 'backend'],
    webhook: ['auth', 'security', 'idempotency', 'backend'],
    testing: ['testing', 'observability', 'backend'],
    observability: ['observability', 'logging', 'performance', 'backend'],
    shutdown: ['shutdown', 'reliability', 'backend'],
    pr: ['pr', 'github', 'ci', 'gh_ci_or_pr_triage', 'gh-pr-ci-triage'],
    actions: ['actions', 'ci', 'github', 'gh_ci_or_pr_triage', 'gh-pr-ci-triage'],
    facial: ['expression', 'facial-expression', 'emotion', 'eyes', 'eyebrows', 'mouth'],
    expressions: ['expression', 'facial-expression', 'emotion', 'eyes', 'eyebrows', 'mouth'],
    palette: ['color', 'palette', 'illustration', 'color-harmony', '60-30-10'],
    font: ['typography', 'fontsource', 'opentype', 'troika', 'fancy'],
    fonts: ['typography', 'fontsource', 'opentype', 'troika', 'fancy'],
    vfx: ['illustration-environment-effects', 'environment', 'atmosphere', 'effects', 'particles', 'volumetric'],
    atmosphere: ['illustration-environment-effects', 'environment', 'atmosphere', 'mist', 'fog', 'volumetric'],
    bokeh: ['illustration-environment-effects', 'bokeh', 'lighting-fx', 'effects'],
    caustics: ['illustration-environment-effects', 'caustics', 'iridescence', 'effects'],
    backdrop: ['ui-visual-concept', 'backdrop', 'gradient', 'cinematic', 'mesh-gradient'],
    gradient: ['ui-visual-concept', 'backdrop', 'gradient', 'cinematic', 'mesh-gradient'],
    kinetic: ['ui-motion-interaction', 'ui-visual-concept', 'kinetic-stage', 'motion-graphics', 'clip-path', 'match-cut', 'speed-ramp'],
    halftone: ['ui-motion-interaction', 'ui-visual-concept', 'halftone', 'silhouette', 'kinetic-stage'],
    silhouette: ['ui-motion-interaction', 'ui-visual-concept', 'silhouette', 'halftone', 'kinetic-stage'],
    matchcut: ['ui-motion-interaction', 'match-cut', 'z-space', 'kinetic-stage'],
    sunburst: ['ui-motion-interaction', 'radial-burst', 'art-deco', 'kinetic-stage'],
    aperture: ['ui-motion-interaction', 'aperture-wipe', 'clip-path', 'kinetic-stage'],
    storyboard: ['ui-visual-concept', 'motion-storyboard', 'kinetic-stage'],
  };
  const cjkRules = [
    { rx: /简历|求职|面试|履历|找工作|投递/, terms: ['career_job_search', 'career-job-search', 'career', 'resume', 'job'] },
    { rx: /仪表盘|图表|数据分析|可视化|统计图|地图/, terms: ['data_visualization', 'web-data-visualization', 'chart', 'dashboard'] },
    { rx: /视频|音乐|音频|配乐|生图|画图|海报|配音/, terms: ['multimodal_media', 'multimodal-media-director', 'video', 'music', 'image'] },
    { rx: /漫画|漫剧|短剧|分镜|剧本|微短剧/, terms: ['screenplay_manga_video', 'screenplay-manga-director', 'manga', 'screenplay'] },
    { rx: /小说|网文|故事|剧情|设定集/, terms: ['novel_writing', 'novel-story-architect', 'novel'] },
    { rx: /流程图|架构图|时序图|泳道图|脑图|关系图/, terms: ['diagram_flowchart', 'diagram-flowchart-architect', 'diagram', 'flowchart'] },
    { rx: /安全|漏洞|审计|威胁|权限/, terms: ['security_review', 'appsec-review', 'appsec', 'security'] },
    { rx: /游戏|关卡|渲染|玩/, terms: ['web_game', 'web-game-studio', 'game'] },
    { rx: /扩展|浏览器插件/, terms: ['chrome_extension', 'chrome-extensions', 'chrome', 'extension'] },
    { rx: /重构|简化|清理|去重/, terms: ['code_refinement', 'code-simplifier', 'refactor'] },
    { rx: /反编译|逆向|脱壳|解密|二进制/, terms: ['decompile_reconstruction', 'decompile-reconstruction', 'decompile'] },
    { rx: /评估|技能|提示词/, terms: ['skill_evaluation', 'skill-evaluator', 'evaluate'] },
    { rx: /文档|表格|演示|幻灯片|报告|合同|财报/, terms: ['office_document', 'office-pro-suite', 'office'] },
    { rx: /前端|界面|网页|样式|设计|弹窗|页面/, terms: ['net_new_ui', 'ui-ux-pro-max', 'modern-web-guidance', 'ui'] },
    { rx: /角色|人设|子代理|分工/, terms: ['role_selection', 'role-persona-router', 'role', 'persona'] },
    { rx: /需求|梳理|盘问|澄清/, terms: ['requirements-grilling', 'product-requirements-grilling', 'major_feature'] },
    { rx: /流水线|构建失败|拉取请求/, terms: ['gh_ci_or_pr_triage', 'gh-pr-ci-triage', 'ci', 'github', 'pr'] },
    { rx: /后端|后台|接口|服务端|数据库|迁移|索引|分页|并发|幂等|事务|队列|多租户|越权|鉴权|超时|重试|可观测|集成测试|锁超时|支付/, terms: ['backend', 'sql', 'postgres', 'migrations', 'indexing', 'concurrency', 'idempotency', 'transactions', 'queues', 'multitenant', 'auth', 'testing', 'observability'] },
    { rx: /3d\s*角色|立绘转\s*3d|捏人|捏脸|绑骨|刷权重|瞳孔骨骼|皮套|二次元\s*3d|3dアバター|きゃらくる/i, terms: ['avatar-3d-vrm-charakuru', 'charakuru', 'vrm', '3d-avatar', 'vtuber', 'rigging', 'pupil-bone'] },
    { rx: /配色|色板|色彩设计|色温|色相环|明度对比|彩度对比|配色の表現図鑑|插画配色|立绘配色/, terms: ['illustration-color-design', 'color', 'palette', 'illustration', 'color-harmony', '60-30-10'] },
    { rx: /参考图|姿势库|深度图|三视图|角色卡|角色设定卡|服装库|发型库|人像库|素体白模/, terms: ['character-ref-workbench-mcp', 'character-ref', 'pose-gallery', 'depth-map', 'character-sheet', '3-view', 'mcp', 'ai-pose-gallery'] },
    { rx: /表情|微表情|喜怒哀乐|神态|眼神|眉眼|眉毛|嘴角|口型|脸红|照れ|苦笑|困惑|冷笑|轻蔑|泣き笑い|表情表現/, terms: ['illustration-expression-prompts', 'expression', 'facial-expression', 'emotion', 'eyes', 'eyebrows', 'mouth', 'blush'] },
    { rx: /环境特效|氛围特效|环境氛围|光效|粒子|丁达尔|体积光|耶稣光|焦外|散景|镜头光晕|薄雾|浓雾|烟雾|热浪|水花|花瓣|动态模糊|速度线|残影|冲击波|胶片颗粒|色差|漏光|暗角|焦散|虹彩|消散|エフェクト図鑑/i, terms: ['illustration-environment-effects', 'environment', 'atmosphere', 'effects', 'vfx', 'lighting-fx', 'particles', 'mist', 'fog', 'volumetric', 'bokeh', 'film-grain', 'caustics'] },
    { rx: /电影感渐变|氛围背景|溶图背景|网格渐变|弥散渐变|光影背景/, terms: ['ui-visual-concept', 'backdrop', 'gradient', 'cinematic', 'mesh-gradient'] },
    { rx: /字体设计|封面字|艺术字|表现力字体|字符画|手绘风|立体字|文字特效/, terms: ['ui-stack-components', 'typography', 'fontsource', 'fancy', 'shader-lab', 'rough', 'figlet', 'opentype', 'troika', 'paperjs'] },
    { rx: /引擎选型|盲测|时间轴|无头渲染|渲染管线|产品演示视频/, terms: ['motion-3d-studio-routing', 'motion', 'blender', 'hyperframes', 'remotion', 'timing', 'blind-ab'] },
    { rx: /动态ui|视频级动效|电影级动效|平面动效|遮罩转场|放射线|网点|错位剪影|匹配转场|浮空画框|急停定格|动态分镜|主体抽色/i, terms: ['ui-motion-interaction', 'ui-visual-concept', 'kinetic-stage', 'motion-graphics', 'clip-path', 'match-cut', 'halftone', 'silhouette', 'speed-ramp', 'subject-palette'] },
  ];
  const expanded = new Set(terms);
  for (const t of terms) {
    for (const syn of synonymMap[t] || []) expanded.add(syn);
  }
  for (const rule of cjkRules) {
    if (rule.rx.test(rawQuery)) {
      for (const syn of rule.terms) expanded.add(syn);
    }
  }
  const hasPureVizSignal =
    /\b(chart|charts|analytics|visualization|viz|d3|vega|plotly|echarts|map|maps|heatmap|scatter|gantt|telemetry|plot)\b/.test(rawQuery) ||
    /数据分析|可视化|图表|统计图|地图|热力图|散点图|甘特图/.test(rawQuery);
  const hasUiSurfaceWord =
    /\b(ui|ux|interface|mockup|wireframe|screen|layout|frontend)\b/.test(rawQuery) ||
    /界面|页面|网页|前端|样式|原型/.test(rawQuery);
  const hasUiActionWord =
    /\b(design|new|redesign|revamp|build|create|make)\b/.test(rawQuery) ||
    /设计|重设计|改版|新建|做|搭/.test(rawQuery);
  const hasDashboardWord =
    /\bdashboard\b/.test(rawQuery) ||
    /仪表盘|看板/.test(rawQuery);
  const hasUiDesignIntent =
    (hasUiSurfaceWord && (hasUiActionWord || hasDashboardWord || /\b(page|screen|app|landing)\b/.test(rawQuery))) ||
    (hasUiActionWord && hasDashboardWord && !hasPureVizSignal);
  const hasExplicitBackendSignal =
    /\b(api|sql|postgres|mysql|database|db|migration|migrations|idempotency|concurrency|queue|queues|outbox|auth|jwt|webhook|rbac|grpc|microservice)\b/.test(rawQuery) ||
    /后端|数据库|迁移|索引|分页|并发|幂等|事务|队列|多租户|越权|鉴权|超时|重试|可观测|集成测试|锁超时|支付|服务端/.test(rawQuery);
  if (hasUiDesignIntent) {
    if (!hasPureVizSignal) {
      expanded.delete('data_visualization');
      expanded.delete('web-data-visualization');
      expanded.delete('chart');
    }
    if (!hasExplicitBackendSignal) {
      for (const bt of ['backend', 'sql', 'postgres', 'migrations', 'indexing', 'concurrency', 'idempotency', 'transactions', 'queues', 'multitenant', 'auth', 'testing', 'observability']) {
        expanded.delete(bt);
      }
    }
    for (const syn of ['design-direction', 'ui-design', 'net_new_ui', 'ui-ux-pro-max', 'ui-ux-creative-director']) {
      expanded.add(syn);
    }
  }
  const searchTerms = Array.from(expanded);
  if (searchTerms.length === 0) {
    return { roles: [], routes: [], skills: [], experience_packs: [], skillPages: [] };
  }

  const roles = [];
  const routes = [];
  const skills = [];
  const expEntries = [];
  for (const l of lines) {
    if (l.startsWith('@L ')) roles.push(l);
    else if (l.startsWith('@R ')) routes.push(l);
    else if (l.startsWith('@S ')) skills.push(l);
    else if (l.startsWith('@E ')) expEntries.push(l);
  }

  const scoredRoutes = routes
    .map((line) => {
      const routeId = line.slice(3).split('=')[0].toLowerCase();
      const tMatch = line.match(/\|t=([^|]+)/);
      const priMatch = line.match(/\|pri=([^|]+)/);
      const targetHay = `${routeId} ${routeId.replace(/-/g, ' ')} ${tMatch ? tMatch[1].replace(/,/g, ' ') : ''} ${priMatch ? `${priMatch[1]} ${priMatch[1].replace(/[,_]/g, ' ')}` : ''}`;
      let s = scoreMatch(targetHay, searchTerms);
      if (searchTerms.some((t) => t === routeId || t.replace(/_/g, '-') === routeId)) s += 10;
      return { line, score: s };
    })
    .filter((x) => x.score >= 5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const topRoutePriSkills = [];
  if (scoredRoutes.length > 0) {
    const priMatch = scoredRoutes[0].line.match(/\|pri=([^|]+)/);
    if (priMatch) {
      for (const p of priMatch[1].split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)) {
        topRoutePriSkills.push(p);
      }
    }
  }

  const roleKeywords = {
    '1': ['architect', 'backend', 'fullstack', 'system', 'api', 'database', 'tdd'],
    '2': ['ui', 'ux', 'frontend', 'design', 'css', 'html', 'chrome'],
    '3': ['reverse', 'decompile', 'binary', 'ghidra', 'ida', 'apk'],
    '4': ['office', 'docx', 'xlsx', 'pptx', 'pdf', 'financial', 'report'],
    '5': ['multimodal', 'video', 'music', 'image', 'storyboard', 'remotion'],
    '6': ['novel', 'fiction', 'story', 'worldbuilding'],
    '7': ['diagram', 'flowchart', 'drawio', 'excalidraw', 'mermaid', 'swimlane', 'erd', 'c4', 'cartographer'],
    '8': ['appsec', 'security', 'stride', 'audit', 'ci'],
    '9': ['data', 'visualization', 'chart', 'dashboard', 'map', 'd3'],
    '10': ['game', 'phaser', 'threejs', 'webgl', 'playtest'],
    '11': ['screenplay', 'manga', 'webtoon', 'short', 'drama'],
    '12': ['career', 'job', 'resume', 'interview', 'japan'],
  };

  const scoredRoles = roles
    .map((line) => {
      const numMatch = line.match(/^@L\s+(\d+)=([^|]+)\|(.*)$/);
      const num = numMatch ? numMatch[1] : '';
      const roleId = numMatch ? numMatch[2].trim().toLowerCase() : '';
      const defSkills = numMatch ? numMatch[3].split(',').map((s) => s.trim().toLowerCase()) : [];
      const kwList = roleKeywords[num] || [];
      let s = scoreMatch(`${num} ${roleId} ${kwList.join(' ')}`, searchTerms);
      if (topRoutePriSkills.length > 0 && defSkills.length > 0) {
        if (defSkills[0] && topRoutePriSkills.includes(defSkills[0])) s += 12;
        else if (roleId === 'ui-ux-creative-director' && topRoutePriSkills.includes('ui-ux-pro-max')) s += 10;
        else if (defSkills.some((ds) => topRoutePriSkills.includes(ds))) s += 3;
      }
      return { line, score: s };
    })
    .filter((x) => x.score >= 5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  const scoredSkills = skills
    .map((line) => {
      const skName = line.slice(3).split('=')[1].split('|')[0].toLowerCase();
      const lifeBonus = /\|M\||\|C\|/.test(line) ? 2 : 0;
      let s = scoreMatch(line, searchTerms);
      if (s > 0) {
        s += lifeBonus;
        if (searchTerms.includes(skName)) s += 10;
        if (topRoutePriSkills.includes(skName)) s += 12;
      }
      return { line, score: s };
    })
    .filter((x) => x.score >= 6)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const SINGLE_ENTRY_PILOTS = {
    'code-simplifier': 'code-refinement-core',
    'appsec-review': 'appsec-review-core',
    'gh-pr-ci-triage': 'gh-pr-ci-sop',
    'chrome-extensions': 'chrome-mv3-pitfalls',
    'diagram-flowchart-architect': 'diagram-clarity-core',
    'career-job-search': 'career-resume-craft',
    'novel-story-architect': 'novel-story-craft',
    'web-game-studio': 'game-gameplay-feel',
  };
  const topPilotPack = topRoutePriSkills.length > 0 ? SINGLE_ENTRY_PILOTS[topRoutePriSkills[0]] : null;

  const scoredExp = expEntries
    .map((line) => {
      const mNew = line.match(/^@E\s+([^=]+)=([^|]+)\|r=([^|]*)\|sr=([^|]*)\|t=([^|]*)\|tools=([^|]*)\|(.+)$/);
      const mOld = !mNew ? line.match(/^@E\s+([^=]+)=([^|]+)\|r=([^|]*)\|t=([^|]*)\|tools=([^|]*)\|(.+)$/) : null;
      if (!mNew && !mOld) return null;
      const id = (mNew || mOld)[1].trim();
      const tier = (mNew || mOld)[2];
      const rolesStr = (mNew || mOld)[3];
      const subroleStr = mNew ? mNew[4] : '';
      const tagsStr = mNew ? mNew[5] : mOld[4];
      const toolsStr = mNew ? mNew[6] : mOld[5];
      const relPath = mNew ? mNew[7] : mOld[6];
      const tagList = tagsStr ? tagsStr.split(',').filter(Boolean) : [];
      const hay = `${id} ${subroleStr.replace(/[-_]/g, ' ')} ${tagList.join(' ')} ${toolsStr.replace(/,/g, ' ')}`;
      const s = scoreMatch(hay, searchTerms);
      const exactId = searchTerms.some((t) => t === id.toLowerCase());
      const isPilot = Boolean(topPilotPack && id === topPilotPack);
      const tagHits = tagList.filter((tag) => searchTerms.includes(tag.toLowerCase())).length;
      if (!isPilot && (s < 6 || (!exactId && tagHits < 2 && s < 10))) return null;
      return {
        id,
        tier: tier.trim(),
        roles: rolesStr ? rolesStr.split(',').filter(Boolean) : [],
        subrole: subroleStr.trim() || null,
        tags: tagList,
        tools: toolsStr ? toolsStr.split(',').filter(Boolean) : [],
        path: relPath.trim(),
        next: `node scripts/exp-manager.js page ${id}`,
        score: isPilot ? Math.max(s, 10) : s,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, 4);

  const matchedExpIds = new Set(scoredExp.map((e) => e.id));
  const skillsPagesPath = path.join(absKernel, 'skills.cmap');
  let skillPages = [];
  let singleEntryOverride = null;
  if (fs.existsSync(skillsPagesPath) && (scoredSkills.length > 0 || topRoutePriSkills.length > 0)) {
    const firstSkillName = topRoutePriSkills.length > 0
      ? topRoutePriSkills[0]
      : scoredSkills[0].line.slice(3).split('=')[1].split('|')[0];
    const pilotPack = SINGLE_ENTRY_PILOTS[firstSkillName];
    if (pilotPack && matchedExpIds.has(pilotPack)) {
      singleEntryOverride = { legacy_skill: firstSkillName, pack: pilotPack };
    } else {
      const allPages = parseKernelPages(skillsPagesPath).filter((b) => b.relPath.includes(firstSkillName));
      skillPages = allPages
        .map((b) => ({ b, score: scoreMatch(`${b.sym} ${b.hdr} ${b.relPath}`, searchTerms) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 4)
        .map((x) => `${x.b.bid}=${x.b.relPath}:${x.b.startLine}+${x.b.len}|${x.b.sym}`);
    }
  }

  const out = {
    roles: scoredRoles.map((x) => x.line),
    routes: scoredRoutes.map((x) => x.line),
    skills: scoredSkills.map((x) => x.line),
    experience_packs: scoredExp,
    skillPages,
  };
  if (singleEntryOverride) {
    out.single_entry_override = singleEntryOverride;
  }
  return out;
}

function locateBlocks({ query, cmapDir, kernelDir, limit = 8 }) {
  const terms = String(query || '').toLowerCase().split(/[^a-z0-9_.:-]+/).filter(Boolean);
  const scored = [];

  if (cmapDir && fs.existsSync(path.join(cmapDir, 'index.json'))) {
    const idx = JSON.parse(readUtf8(path.join(cmapDir, 'index.json')));
    const scores = new Map();
    for (const t of terms) {
      for (const [k, bids] of Object.entries(idx.inverted || {})) {
        if (k === t || k.includes(t)) {
          const w = k === t ? 5 : 2;
          for (const bid of bids) scores.set(bid, (scores.get(bid) || 0) + w);
        }
      }
    }
    for (const [bid, s] of scores.entries()) {
      const b = idx.blocks[bid];
      if (!b) continue;
      scored.push({
        s,
        line: `@B ${b.bid}=${b.relPath}:${b.startLine}+${b.len}|${b.sym}|${b.flags || '-'}${b.calls.length ? `>${b.calls.join(',')}` : ''}${b.pins.length ? `!${b.pins.join(';')}` : ''}`,
      });
    }
  }

  if (kernelDir) {
    for (const kf of ['skills.cmap', 'rules.cmap']) {
      const p = path.join(kernelDir, kf);
      if (!fs.existsSync(p)) continue;
      for (const b of parseKernelPages(p)) {
        const s = scoreMatch(`${b.bid} ${b.relPath} ${b.sym} ${b.hdr}`, terms);
        if (s > 0) scored.push({ s, line: `@B ${b.bid}=${b.relPath}:${b.startLine}+${b.len}|${b.sym}|${b.flags}` });
      }
    }
  }

  return scored.sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.line);
}

function resolveBlockFilePath(absRoot, relPath) {
  const segs = relPath.split('/');
  const repoFallback = path.resolve(__dirname, '..');
  const candidates = [
    path.join(absRoot, ...segs),
    path.join(repoFallback, ...segs),
  ];
  if (segs[0] === 'skills' && segs.length >= 4) {
    const deployedSkillSegs = segs.slice(2); // <skillName>/SKILL.md or references/...
    candidates.push(
      path.join(repoFallback, '..', 'skills', ...deployedSkillSegs),
      path.join(repoFallback, '..', '..', 'skills', ...deployedSkillSegs),
      path.join(repoFallback, '..', '..', '..', 'skills', ...deployedSkillSegs)
    );
  }
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

function pageBlocks({ bids, cmapDir, kernelDir, rootDir, prefetch = 1, maxTok = DEFAULT_PAGE_BUDGET_TOK }) {
  const absRoot = path.resolve(rootDir || process.cwd());
  const blockMap = new Map();

  if (cmapDir && fs.existsSync(path.join(cmapDir, 'index.json'))) {
    const idx = JSON.parse(readUtf8(path.join(cmapDir, 'index.json')));
    for (const [bid, b] of Object.entries(idx.blocks || {})) blockMap.set(bid, b);
  }
  if (kernelDir) {
    for (const kf of ['skills.cmap', 'rules.cmap']) {
      const p = path.join(kernelDir, kf);
      if (fs.existsSync(p)) {
        for (const b of parseKernelPages(p)) blockMap.set(b.bid, b);
      }
    }
  }

  const uniqueInitialBids = new Set(bids);
  const queue = [...uniqueInitialBids];
  const visited = new Set();
  const output = [];
  let tokUsed = 0;

  while (queue.length > 0) {
    const bid = queue.shift();
    if (visited.has(bid)) continue;
    visited.add(bid);
    const b = blockMap.get(bid);
    if (!b) continue;

    const absFile = resolveBlockFilePath(absRoot, b.relPath);
    if (!absFile) continue;
    const allLines = readUtf8(absFile).split('\n');
    const slice = allLines.slice(b.startLine - 1, b.startLine - 1 + b.len).join('\n');
    const est = estimateTokens(slice);
    if (output.length > 0 && tokUsed + est > maxTok) continue;
    tokUsed += est;

    const endLine = b.startLine + b.len - 1;
    const metaParts = [`@PAGE ${b.bid} ${b.relPath}:L${b.startLine}-${endLine} (${est} tok)`];
    if (b.hdr) metaParts.push(`#hdr: ${b.hdr}`);
    if (b.pins && b.pins.length) metaParts.push(`!PIN: ${b.pins.join('; ')}`);
    output.push(`${metaParts.join(' | ')}\n${slice}`);

    if (prefetch > 0 && uniqueInitialBids.has(bid)) {
      const neighbors = [...(b.calls || []), ...(b.contracts || []), ...(b.overlayEdges || [])];
      for (const nBid of neighbors.slice(0, prefetch)) {
        if (!visited.has(nBid)) queue.push(nBid);
      }
    }
  }
  return { text: output.join('\n---\n'), tokUsed, pagesReturned: output.length };
}

function impactAnalysis({ bid, cmapDir }) {
  const idx = JSON.parse(readUtf8(path.join(cmapDir, 'index.json')));
  const callers = [];
  const contracts = [];
  const tests = [];
  const target = idx.blocks[bid];
  if (!target) return { target: null, callers, contracts, tests };

  for (const b of Object.values(idx.blocks)) {
    if ((b.calls || []).includes(bid)) callers.push(`${b.bid}=${b.relPath}:${b.startLine}+${b.len}|${b.sym}`);
    if ((b.contracts || []).includes(bid)) contracts.push(`${b.bid}=${b.relPath}:${b.startLine}+${b.len}|${b.sym}`);
    if (b.flags && b.flags.includes('T') && b.relPath.toLowerCase().includes(path.posix.basename(target.relPath, path.posix.extname(target.relPath)).toLowerCase())) {
      tests.push(`${b.bid}=${b.relPath}:${b.startLine}+${b.len}|${b.sym}`);
    }
  }
  return { target, callers, contracts, tests };
}

function upsertOverlayPin({ cmapDir, symAnchor, rule, edge = '' }) {
  const overlayPath = path.join(cmapDir, 'overlay.jsonl');
  const indexPath = path.join(cmapDir, 'index.json');
  let structHash = '';
  if (fs.existsSync(indexPath)) {
    const idx = JSON.parse(readUtf8(indexPath));
    for (const b of Object.values(idx.blocks || {})) {
      const syms = Array.isArray(b.syms) ? b.syms : [b.sym];
      if (
        `${b.relPath}::${b.sym}` === symAnchor ||
        `${b.relPath}::${b.sym.split('#')[0].split('+')[0]}` === symAnchor ||
        syms.some((s) => `${b.relPath}::${s}` === symAnchor)
      ) {
        structHash = b.structHash || '';
        break;
      }
    }
  }
  const items = readJsonl(overlayPath).filter((x) => !(x.symAnchor === symAnchor && x.rule === rule));
  items.push({ symAnchor, structHash, rule, edge });
  items.sort((a, b) => `${a.symAnchor}|${a.rule}`.localeCompare(`${b.symAnchor}|${b.rule}`));
  writeJsonl(overlayPath, items);
  return { symAnchor, structHash, count: items.length };
}

function upsertCapability({ cmapDir, id, name, impl = '', legacy = '', next = '', inv = '', verify = '' }) {
  const capsPath = path.join(cmapDir, 'caps.jsonl');
  const items = readJsonl(capsPath);
  const idx = items.findIndex((c) => c.id === id);
  const existing = idx >= 0 ? items[idx] : { id };
  const updated = {
    id,
    name: name || existing.name || id,
    impl: impl || existing.impl || '',
    legacy: legacy || existing.legacy || '',
    next: next || existing.next || '',
    inv: inv || existing.inv || '',
    verify: verify || existing.verify || '',
  };
  if (idx >= 0) items[idx] = updated;
  else items.push(updated);
  items.sort((a, b) => a.id.localeCompare(b.id));
  writeJsonl(capsPath, items);
  return updated;
}

function renderMarkdownDocs({ cmapDir, outDir, includeKernel = false, repoRoot = '' }) {
  const absCmap = path.resolve(cmapDir);
  const absOut = path.resolve(outDir || path.join(absCmap, 'rendered-md'));
  const absRepo = path.resolve(repoRoot || path.dirname(absCmap));
  let idx = { stats: { files: 0, blocks: 0, shards: 0 }, blocks: {} };
  if (fs.existsSync(path.join(absCmap, 'index.json'))) {
    idx = JSON.parse(readUtf8(path.join(absCmap, 'index.json')));
  } else if (fs.existsSync(absRepo)) {
    buildRepoIndex({ rootDir: absRepo, outDir: absCmap, noGit: true });
    if (fs.existsSync(path.join(absCmap, 'index.json'))) {
      idx = JSON.parse(readUtf8(path.join(absCmap, 'index.json')));
    }
  }
  const blocks = Object.values(idx.blocks || {});
  const overlays = readJsonl(path.join(absCmap, 'overlay.jsonl'));
  const caps = readJsonl(path.join(absCmap, 'caps.jsonl'));

  const banner = '<!-- GENERATED FROM .cmap / @cmap/1 — DO NOT HAND-EDIT -->\n\n';
  const shardGroups = new Map();
  for (const b of blocks) {
    if (!shardGroups.has(b.shardId)) shardGroups.set(b.shardId, []);
    shardGroups.get(b.shardId).push(b);
  }

  // 1. PROJECT_MAP.md
  const pm = [
    `${banner}# Project Map (Compiled from \`@cmap/1\`)`,
    '',
    `- **Indexed Files**: ${idx.stats.files} | **Blocks**: ${idx.stats.blocks} | **Shards**: ${idx.stats.shards}`,
    '',
    '## Shards & Active Hotspots',
    '| Shard | Blocks | Hot Blocks (`H`) | Oversized (`X`) |',
    '| --- | --- | --- | --- |',
  ];
  for (const [sid, list] of shardGroups.entries()) {
    pm.push(`| \`${sid}\` | ${list.length} | ${list.filter((b) => b.flags.includes('H')).length} | ${list.filter((b) => b.flags.includes('X')).length} |`);
  }
  if (caps.length > 0) {
    pm.push('', '## Capability Anchors (`@cap`)', '| ID | Name | Legacy | Next | Impl | Invariant |', '| --- | --- | --- | --- | --- | --- |');
    for (const c of caps) pm.push(`| \`${c.id}\` | ${c.name} | \`${c.legacy || '-'}\` | \`${c.next || '-'}\` | \`${c.impl || '-'}\` | ${c.inv || '-'} |`);
  }
  writeUtf8(path.join(absOut, 'PROJECT_MAP.md'), `${pm.join('\n')}\n`);

  // 2. CODE_MAP.md
  const cm = [
    `${banner}# Code Map (Compiled from \`@cmap/1\`)`,
    '',
    '| Block ID | Path & Line Span | Symbol | Flags | Calls (`>`) | Pins (`!`) |',
    '| --- | --- | --- | --- | --- | --- |',
  ];
  for (const b of blocks) {
    cm.push(`| \`${b.bid}\` | \`${b.relPath}:L${b.startLine}+${b.len}\` | \`${b.sym}\` | \`${b.flags || '-'}\` | \`${(b.calls || []).join(',') || '-'}\` | ${(b.pins || []).join('; ') || '-'} |`);
  }
  writeUtf8(path.join(absOut, 'CODE_MAP.md'), `${cm.join('\n')}\n`);

  // 3. ERRORS.md
  const em = [`${banner}# Invariants & Lessons (Compiled from \`.cmap/overlay.jsonl\` & \`.cmap/errors.jsonl\`)`, ''];
  if (overlays.length === 0) em.push('- No overlay invariants recorded.');
  else for (const o of overlays) em.push(`- **\`${o.symAnchor}\`**: ${o.rule}${o.edge ? ` (edge: \`${o.edge}\`)` : ''}`);
  if (fs.existsSync(path.join(absCmap, 'errors.jsonl'))) {
    em.push('', errorLedger.renderLedgerMarkdown(path.dirname(absCmap)).trimEnd());
  }
  writeUtf8(path.join(absOut, 'ERRORS.md'), `${em.join('\n')}\n`);

  // 4. ARCHITECTURE.md
  const arch = [`${banner}# Architecture Dependency Graph`, '', '```mermaid', 'flowchart TD'];
  const edgeLines = [];
  for (const b of blocks) {
    for (const tgt of b.calls || []) {
      const tBlk = idx.blocks[tgt];
      if (tBlk) {
        const srcSym = String(b.sym || '').replace(/"/g, "'").replace(/[\r\n]+/g, ' ');
        const tgtSym = String(tBlk.sym || '').replace(/"/g, "'").replace(/[\r\n]+/g, ' ');
        edgeLines.push(`    ${b.bid.replace(':', '_')}["${srcSym}"] --> ${tgt.replace(':', '_')}["${tgtSym}"]`);
      }
    }
  }
  arch.push(...edgeLines.slice(0, 60), '```');
  writeUtf8(path.join(absOut, 'ARCHITECTURE.md'), `${arch.join('\n')}\n`);

  const generatedFiles = ['PROJECT_MAP.md', 'CODE_MAP.md', 'ERRORS.md', 'ARCHITECTURE.md'];

  if (fs.existsSync(path.join(absCmap, 'causal.jsonl'))) {
    const causalRoot = path.dirname(absCmap);
    const loadedCausal = causalLedger.loadLedger(causalRoot);
    const mermaidTree = causalLedger.renderTree({ projectRoot: causalRoot, format: 'mermaid' });
    const ct = [
      `${banner}# Project Causal Tree (Compiled from \`.cmap/causal.jsonl\`)`,
      '',
      `- **Nodes**: ${loadedCausal.nodes.length} | **Edges**: ${loadedCausal.edges.length} | **Roots**: ${loadedCausal.roots.join(', ') || '-'}`,
      '',
      '## Causal Nodes',
      '| ID | Role | Status | Summary | Artifacts | Disposition |',
      '| --- | --- | --- | --- | --- | --- |',
    ];
    for (const n of loadedCausal.nodes) {
      const arts = n.artifacts.length ? n.artifacts.map((a) => `\`${a}\``).join(', ') : '-';
      const disp = n.dispositions.length
        ? n.dispositions.map((d) => `${d.rel} by ${d.by}${d.reason ? `: ${sanitizeField(d.reason)}` : ''}`).join('; ')
        : '-';
      ct.push(`| \`${n.id}\` | \`${n.role}\` | \`${n.effectiveStatus}\` | ${sanitizeField(n.summary)} | ${arts} | ${disp} |`);
    }
    ct.push('', '## Causal DAG', '', '```mermaid', mermaidTree.text, '```');
    writeUtf8(path.join(absOut, 'CAUSAL_TREE.md'), `${ct.join('\n')}\n`);
    generatedFiles.push('CAUSAL_TREE.md');
  }

  if (includeKernel) {
    // 5. RULES_REFERENCE.md (compiled from kernel/*.cmap + dist/kernel/agentlogic.cmap)
    const rr = [`${banner}# AgentLogic Machine-Native Rules Reference (Human View)`, ''];
    const kernelSrc = path.join(absRepo, 'kernel');
    if (fs.existsSync(kernelSrc)) {
      for (const f of fs.readdirSync(kernelSrc).sort()) {
        if (!f.endsWith('.cmap')) continue;
        rr.push(`## ${f}`, '', '```text', readUtf8(path.join(kernelSrc, f)).trimEnd(), '```', '');
      }
    }
    const alKernel = path.join(absRepo, 'dist', 'kernel', 'agentlogic.cmap');
    if (fs.existsSync(alKernel)) {
      const alLines = readUtf8(alKernel).split('\n').filter((l) => l.startsWith('@V ') || l.startsWith('@G ') || l.startsWith('@L ') || l.startsWith('@R ') || l.startsWith('@P '));
      rr.push('## Compiled Routing Kernel (`agentlogic.cmap`)', '', '```text', ...alLines, '```', '');
    }
    writeUtf8(path.join(absOut, 'RULES_REFERENCE.md'), `${rr.join('\n')}\n`);

    // 6. INSTALL_GUIDE.md
    const ig = [
      `${banner}# AgentLogic Installation & CLI Guide`,
      '',
      '## Quick Install',
      '- Windows PowerShell: `powershell -NoProfile -ExecutionPolicy Bypass -File .\\install.ps1 -TargetHost <antigravity|codex|generic>`',
      '- macOS / Linux: `./install.sh --host <antigravity|codex|generic>` or `node ./scripts/install.js --host <host>`',
      '- Doctor: `powershell -NoProfile -ExecutionPolicy Bypass -File .\\scripts\\doctor.ps1`',
      '- Validate: `powershell -NoProfile -ExecutionPolicy Bypass -File .\\scripts\\maintainer-check.ps1`',
      '',
      '## `@cmap/1` Kernel Commands',
      '- `node scripts/cmap.js route "<intent>"`',
      '- `node scripts/cmap.js locate "<query>"`',
      '- `node scripts/cmap.js page <bid...> --prefetch 1`',
      '- `node scripts/cmap.js render-md --kernel --out <dir>`',
    ];
    writeUtf8(path.join(absOut, 'INSTALL_GUIDE.md'), `${ig.join('\n')}\n`);
    writeUtf8(path.join(absOut, 'EXPERIENCE_CATALOG.md'), `${banner}${expManager.renderCatalogMarkdown({ repoRoot: absRepo, projectRoot: path.dirname(absCmap) })}`);
    generatedFiles.push('RULES_REFERENCE.md', 'INSTALL_GUIDE.md', 'EXPERIENCE_CATALOG.md');
  }

  return { outDir: absOut, files: generatedFiles };
}

function parseCliArgs(argv) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        flags[k] = next;
        i++;
      } else {
        flags[k] = true;
      }
    } else {
      pos.push(a);
    }
  }
  return { cmd: pos[0] || 'help', args: pos.slice(1), flags };
}

function main() {
  const { cmd, args, flags } = parseCliArgs(process.argv.slice(2));
  const repoRoot = path.resolve(__dirname, '..');

  if (cmd === 'build') {
    const rootDir = path.resolve(flags.root || process.cwd());
    const outDir = flags.out ? path.resolve(flags.out) : path.join(rootDir, '.cmap');
    const res = buildRepoIndex({ rootDir, outDir, scope: flags.scope || 'all', noGit: Boolean(flags['no-git']) });
    console.log(JSON.stringify(res, null, 2));
  } else if (cmd === 'compile-agentlogic') {
    const targetRepo = path.resolve(flags.repo || repoRoot);
    const outDir = flags.out ? path.resolve(flags.out) : path.join(targetRepo, 'dist', 'kernel');
    const res = compileAgentLogicKernel({ repoDir: targetRepo, outDir });
    console.log(JSON.stringify(res, null, 2));
  } else if (cmd === 'route') {
    const kernelDir = path.resolve(flags.kernel || path.join(repoRoot, 'dist', 'kernel'));
    const res = routeFromKernel(args.join(' '), kernelDir);
    console.log(JSON.stringify(res, null, 2));
  } else if (cmd === 'locate') {
    const rootDir = path.resolve(flags.root || process.cwd());
    const cmapDir = flags.dir ? path.resolve(flags.dir) : path.join(rootDir, '.cmap');
    const kernelDir = flags.kernel ? path.resolve(flags.kernel) : path.join(repoRoot, 'dist', 'kernel');
    const lines = locateBlocks({ query: args.join(' '), cmapDir, kernelDir, limit: Number(flags.limit || 8) });
    console.log(lines.join('\n'));
  } else if (cmd === 'page') {
    const rootDir = path.resolve(flags.root || process.cwd());
    const cmapDir = flags.dir ? path.resolve(flags.dir) : path.join(rootDir, '.cmap');
    const kernelDir = flags.kernel ? path.resolve(flags.kernel) : path.join(repoRoot, 'dist', 'kernel');
    const res = pageBlocks({
      bids: args,
      cmapDir,
      kernelDir,
      rootDir: flags.root || rootDir,
      prefetch: flags.prefetch !== undefined ? Number(flags.prefetch) : 1,
      maxTok: Number(flags['max-tok'] || DEFAULT_PAGE_BUDGET_TOK),
    });
    console.log(res.text);
  } else if (cmd === 'impact') {
    const rootDir = path.resolve(flags.root || process.cwd());
    const cmapDir = flags.dir ? path.resolve(flags.dir) : path.join(rootDir, '.cmap');
    const res = impactAnalysis({ bid: args[0], cmapDir });
    console.log(JSON.stringify(res, null, 2));
  } else if (cmd === 'pin') {
    const rootDir = path.resolve(flags.root || process.cwd());
    const cmapDir = flags.dir ? path.resolve(flags.dir) : path.join(rootDir, '.cmap');
    const res = upsertOverlayPin({ cmapDir, symAnchor: args[0], rule: args.slice(1).join(' '), edge: flags.edge || '' });
    console.log(JSON.stringify(res, null, 2));
  } else if (cmd === 'cap') {
    const rootDir = path.resolve(flags.root || process.cwd());
    const cmapDir = flags.dir ? path.resolve(flags.dir) : path.join(rootDir, '.cmap');
    const res = upsertCapability({
      cmapDir,
      id: args[0],
      name: args[1] || '',
      impl: flags.impl || '',
      legacy: flags.legacy || '',
      next: flags.next || '',
      inv: flags.inv || '',
      verify: flags.verify || '',
    });
    console.log(JSON.stringify(res, null, 2));
  } else if (cmd === 'render-md') {
    const rootDir = path.resolve(flags.root || process.cwd());
    const cmapDir = flags.dir ? path.resolve(flags.dir) : path.join(rootDir, '.cmap');
    const res = renderMarkdownDocs({ cmapDir, outDir: flags.out, includeKernel: Boolean(flags.kernel), repoRoot: flags.repo || rootDir });
    console.log(JSON.stringify(res, null, 2));
  } else if (cmd === 'causal') {
    causalLedger.runCli(process.argv.slice(3));
  } else if (cmd === 'errors' || cmd === 'exp' || cmd === 'tools') {
    const scriptMap = {
      errors: 'error-ledger.js',
      exp: 'exp-manager.js',
      tools: 'tool-runtime.js',
    };
    const r = spawnSync(process.execPath, [path.join(__dirname, scriptMap[cmd]), ...process.argv.slice(3)], { stdio: 'inherit' });
    if (typeof r.status === 'number') process.exitCode = r.status;
  } else {
    console.log('Usage: node scripts/cmap.js <build|compile-agentlogic|route|locate|page|impact|pin|cap|render-md|causal|errors|exp|tools> ...');
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  buildRepoIndex,
  compileAgentLogicKernel,
  routeFromKernel,
  locateBlocks,
  pageBlocks,
  impactAnalysis,
  upsertOverlayPin,
  upsertCapability,
  renderMarkdownDocs,
  estimateTokens,
};
