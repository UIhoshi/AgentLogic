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
const https = require('https');
const os = require('os');
const path = require('path');

const LAYER_ORDER = ['builtin', 'user', 'project'];
const DEFAULT_MAX_TOK = 1800;
const MAX_REMOTE_BYTES = 1024 * 1024;
const MAX_REDIRECTS = 3;
const REMOTE_TIMEOUT_MS = 8000;

function normalizeLf(text) {
  return String(text || '').replace(/\r\n|\r/g, '\n');
}

function estimateTokens(text) {
  return Math.max(1, Math.ceil(Buffer.byteLength(String(text || ''), 'utf8') / 3.8));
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

function parseCsvList(value) {
  if (!value) return [];
  const raw = Array.isArray(value) ? value : String(value).split(',');
  const out = [];
  const seen = new Set();
  for (const item of raw) {
    const clean = String(item || '').trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  }
  return out;
}

function slugifyId(input) {
  return String(input || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getDefaultRepoRoot() {
  return path.resolve(__dirname, '..');
}

function getLayerDirs({ repoRoot, projectRoot, userHome }) {
  const absRepo = path.resolve(repoRoot || getDefaultRepoRoot());
  const absProject = path.resolve(projectRoot || process.cwd());
  const absHome = path.resolve(userHome || os.homedir());
  return {
    builtin: path.join(absRepo, 'exp', 'builtin'),
    user: path.join(absHome, '.agentlogic', 'exp'),
    project: path.join(absProject, '.cmap', 'exp'),
  };
}

function buildAbsolutePathRegexes() {
  const winDrive = new RegExp('(?<![A-Za-z0-9])[A-Za-z]:[\\\\/]');
  const macUsers = new RegExp('[\\\\/]' + 'Users' + '[\\\\/]');
  const linuxHome = new RegExp('[\\\\/]' + 'home' + '[\\\\/]');
  return [winDrive, macUsers, linuxHome];
}

function loadSecurityPatterns(repoRoot) {
  const absRepo = path.resolve(repoRoot || getDefaultRepoRoot());
  const provPath = path.join(absRepo, 'contracts', 'skill-provenance.json');
  let rawPatterns = [];
  try {
    if (fs.existsSync(provPath)) {
      const prov = JSON.parse(readUtf8(provPath));
      if (prov && prov.policy && Array.isArray(prov.policy.security_block_patterns)) {
        rawPatterns = prov.policy.security_block_patterns;
      }
    }
  } catch {
    rawPatterns = [];
  }
  const extraPatterns = [
    '\\b(?:bash|sh|zsh)\\s*<\\(\\s*(?:curl|wget)\\b',
    '(?:curl|wget)[\\s\\S]{0,160}\\|\\s*(?:sh|bash|zsh)\\b',
  ];
  const merged = [...new Set([...rawPatterns, ...extraPatterns])];
  return merged.map((p) => {
    try {
      return { source: p, regex: new RegExp(p, 'i') };
    } catch {
      return null;
    }
  }).filter(Boolean);
}

function scanTextSecurity(text, repoRoot) {
  const normalized = normalizeLf(text);
  const hits = [];
  for (const pat of loadSecurityPatterns(repoRoot)) {
    if (pat.regex.test(normalized)) {
      hits.push(pat.source);
    }
  }
  return { safe: hits.length === 0, hits };
}

function findAbsolutePaths(text) {
  const normalized = normalizeLf(text);
  const hits = [];
  const lines = normalized.split('\n');
  const regexes = buildAbsolutePathRegexes();
  for (let i = 0; i < lines.length; i += 1) {
    for (const rx of regexes) {
      if (rx.test(lines[i])) {
        hits.push({ line: i + 1, sample: lines[i].slice(0, 120) });
        break;
      }
    }
  }
  return hits;
}

function parseHeaderAttrs(line) {
  const attrs = {};
  const parts = String(line || '').trim().split(/\s+/);
  for (let i = 1; i < parts.length; i += 1) {
    const eq = parts[i].indexOf('=');
    if (eq > 0) {
      const k = parts[i].slice(0, eq).trim();
      const v = parts[i].slice(eq + 1).trim();
      attrs[k] = v;
    }
  }
  return attrs;
}

function parseKvSegments(body) {
  const out = {};
  const parts = String(body || '').split('|');
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq > 0) {
      out[part.slice(0, eq).trim()] = part.slice(eq + 1).trim();
    }
  }
  return out;
}

function parseMetaLine(body) {
  const out = {};
  const re = /([a-zA-Z0-9_-]+)=("([^"]*)"|(\S+))/g;
  let m;
  while ((m = re.exec(String(body || ''))) !== null) {
    out[m[1]] = m[3] !== undefined ? m[3] : m[4];
  }
  return out;
}

function parseExpPackFile(filePath, layer) {
  const raw = readUtf8(filePath);
  const lines = raw.split('\n');
  const headerLine = lines.find((l) => l.trim().startsWith('@cmap/1')) || '';
  const header = parseHeaderAttrs(headerLine);
  const baseName = path.basename(filePath, '.cmap');
  const pack = {
    id: header.id || baseName,
    kind: header.kind || '',
    tier: header.tier || 'L2',
    roles: parseCsvList(header.role).map((r) => String(r).trim()),
    subrole: header.subrole ? String(header.subrole).trim() : '',
    tags: parseCsvList(header.tags).map((t) => t.toLowerCase()),
    tools: parseCsvList(header.tools),
    layer: layer || 'builtin',
    filePath,
    rawFilePath: null,
    meta: {},
    hard: [],
    catalyst: [],
    rules: [],
    heuristics: [],
    anchors: [],
    sections: [],
    validHeader: header.kind === 'exp-pack',
    raw,
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line || line.startsWith('#') || line.startsWith('@cmap/1')) continue;
    if (line.startsWith('@meta ')) {
      Object.assign(pack.meta, parseMetaLine(line.slice(6)));
      if (pack.meta.raw) {
        pack.rawFilePath = path.join(path.dirname(filePath), pack.meta.raw);
      }
    } else if (line.startsWith('@rule ')) {
      const rest = line.slice(6).trim();
      const firstPipe = rest.indexOf('|');
      const id = (firstPipe >= 0 ? rest.slice(0, firstPipe) : rest).trim();
      const body = firstPipe >= 0 ? rest.slice(firstPipe + 1).trim() : '';
      const kv = parseKvSegments(body);
      pack.rules.push({
        id,
        symptom: kv.symptom || '',
        cause: kv.cause || '',
        fix: kv.fix || '',
        guard: kv.guard || '',
        raw: line,
      });
    } else if (line.startsWith('@hard ')) {
      const rest = line.slice(6).trim();
      const firstPipe = rest.indexOf('|');
      const id = (firstPipe >= 0 ? rest.slice(0, firstPipe) : `HARD${pack.hard.length + 1}`).trim();
      const text = (firstPipe >= 0 ? rest.slice(firstPipe + 1) : rest).trim();
      pack.hard.push({ id, text, raw: line });
    } else if (line.startsWith('@catalyst ')) {
      const rest = line.slice(10).trim();
      const firstPipe = rest.indexOf('|');
      const id = (firstPipe >= 0 ? rest.slice(0, firstPipe) : `CAT${pack.catalyst.length + 1}`).trim();
      const text = (firstPipe >= 0 ? rest.slice(firstPipe + 1) : rest).trim();
      pack.catalyst.push({ id, text, raw: line });
    } else if (line.startsWith('@heuristic ')) {
      const rest = line.slice(11).trim();
      const firstPipe = rest.indexOf('|');
      const id = (firstPipe >= 0 ? rest.slice(0, firstPipe) : `H${pack.heuristics.length + 1}`).trim();
      const text = (firstPipe >= 0 ? rest.slice(firstPipe + 1) : rest).trim();
      pack.heuristics.push({ id, text, raw: line });
    } else if (line.startsWith('@anchor ')) {
      const rest = line.slice(8).trim();
      const firstPipe = rest.indexOf('|');
      const id = (firstPipe >= 0 ? rest.slice(0, firstPipe) : `A${pack.anchors.length + 1}`).trim();
      const text = (firstPipe >= 0 ? rest.slice(firstPipe + 1) : rest).trim();
      pack.anchors.push({ id, text, raw: line });
    } else if (line.startsWith('@S ')) {
      const rest = line.slice(3).trim();
      const eq = rest.indexOf('=');
      if (eq > 0) {
        const id = rest.slice(0, eq).trim();
        const segs = rest.slice(eq + 1).split('|');
        const spanMatch = String(segs[0] || '').match(/^(\d+)\+(\d+)$/);
        const startLine = spanMatch ? Number(spanMatch[1]) : 1;
        const len = spanMatch ? Number(spanMatch[2]) : 1;
        const heading = (segs[1] || '').trim();
        let tok = 0;
        let keywords = [];
        for (let s = 2; s < segs.length; s += 1) {
          if (segs[s].startsWith('tok=')) tok = Number(segs[s].slice(4)) || 0;
          else if (segs[s].startsWith('kw=')) keywords = parseCsvList(segs[s].slice(3)).map((w) => w.toLowerCase());
        }
        pack.sections.push({ id, startLine, len, heading, tok, keywords, raw: line });
      }
    }
  }

  return pack;
}

function discoverPacks({ repoRoot, projectRoot, userHome, layerFilter } = {}) {
  const dirs = getLayerDirs({ repoRoot, projectRoot, userHome });
  const byId = new Map();
  const all = [];
  for (const layer of LAYER_ORDER) {
    if (layerFilter && layer !== layerFilter) continue;
    const dir = dirs[layer];
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir)
      .filter((f) => f.endsWith('.cmap'))
      .sort((a, b) => a.localeCompare(b));
    for (const f of files) {
      const pack = parseExpPackFile(path.join(dir, f), layer);
      if (!pack.validHeader) continue;
      const entry = { ...pack, overriddenLayers: [] };
      if (byId.has(entry.id)) {
        const prev = byId.get(entry.id);
        entry.overriddenLayers = [...prev.overriddenLayers, prev.layer];
      }
      byId.set(entry.id, entry);
      all.push(entry);
    }
  }
  const effective = [...byId.values()].sort((a, b) => a.id.localeCompare(b.id));
  return { dirs, effective, all };
}

function tokenizeQuery(text) {
  return [...new Set(
    String(text || '')
      .toLowerCase()
      .split(/[^a-z0-9_.-]+/)
      .filter((t) => t.length >= 2)
  )];
}

function routePacks({ intent, role, subrole, stack, top = 5, repoRoot, projectRoot, userHome } = {}) {
  const { effective } = discoverPacks({ repoRoot, projectRoot, userHome });
  const qTokens = tokenizeQuery(intent);
  const stackTokens = parseCsvList(stack).map((s) => s.toLowerCase());
  const roleStr = role !== undefined && role !== null && String(role).trim() !== '' ? String(role).trim() : '';
  const subroleFilter = subrole ? String(subrole).trim().toLowerCase() : '';

  const scored = [];
  for (const pack of effective) {
    if (subroleFilter && pack.subrole.toLowerCase() !== subroleFilter) continue;
    let score = 0;
    const reasons = [];
    const matchedEntries = [];

    if (roleStr && pack.roles.includes(roleStr)) {
      score += 4;
      reasons.push(`role:${roleStr}`);
    }
    if (subroleFilter && pack.subrole.toLowerCase() === subroleFilter) {
      score += 6;
      reasons.push(`subrole:${pack.subrole}`);
    }

    for (const st of stackTokens) {
      if (pack.tags.includes(st)) {
        score += 5;
        reasons.push(`stack:${st}`);
      }
    }

    const idLower = pack.id.toLowerCase();
    const srLower = pack.subrole.toLowerCase();
    const summaryLower = String(pack.meta.summary || '').toLowerCase();
    for (const qt of qTokens) {
      if (pack.tags.includes(qt)) {
        score += 4;
        reasons.push(`tag:${qt}`);
      } else if (srLower && srLower.includes(qt)) {
        score += 4;
        reasons.push(`subrole:${pack.subrole}`);
      } else if (idLower.includes(qt)) {
        score += 3;
        reasons.push(`id:${qt}`);
      } else if (summaryLower.includes(qt)) {
        score += 1;
      }
    }

    for (const hr of pack.hard) {
      const hay = `${hr.id} ${hr.text}`.toLowerCase();
      let hits = 0;
      for (const qt of qTokens) {
        if (hay.includes(qt)) hits += 1;
      }
      if (hits > 0) {
        score += Math.min(hits * 2, 4);
        matchedEntries.push({ id: hr.id, kind: 'hard', hits });
      }
    }

    for (const ct of pack.catalyst) {
      const hay = `${ct.id} ${ct.text}`.toLowerCase();
      let hits = 0;
      for (const qt of qTokens) {
        if (hay.includes(qt)) hits += 1;
      }
      if (hits > 0) {
        score += Math.min(hits, 3);
        matchedEntries.push({ id: ct.id, kind: 'catalyst', hits });
      }
    }

    for (const r of pack.rules) {
      const hay = `${r.id} ${r.symptom} ${r.cause} ${r.fix} ${r.guard}`.toLowerCase();
      let hits = 0;
      for (const qt of qTokens) {
        if (hay.includes(qt)) hits += 1;
      }
      if (hits > 0) {
        score += Math.min(hits * 2, 6);
        matchedEntries.push({ id: r.id, kind: 'rule', hits });
      }
    }

    for (const h of pack.heuristics) {
      const hay = h.text.toLowerCase();
      let hits = 0;
      for (const qt of qTokens) {
        if (hay.includes(qt)) hits += 1;
      }
      if (hits > 0) {
        score += Math.min(hits, 3);
        matchedEntries.push({ id: h.id, kind: 'heuristic', hits });
      }
    }

    for (const s of pack.sections) {
      const hay = `${s.heading} ${s.keywords.join(' ')}`.toLowerCase();
      let hits = 0;
      for (const qt of qTokens) {
        if (hay.includes(qt)) hits += 1;
      }
      if (hits > 0) {
        score += Math.min(hits * 2, 5);
        matchedEntries.push({ id: s.id, kind: 'section', hits });
      }
    }

    if (score > 0) {
      matchedEntries.sort((a, b) => b.hits - a.hits || a.id.localeCompare(b.id));
      scored.push({
        id: pack.id,
        layer: pack.layer,
        tier: pack.tier,
        roles: pack.roles,
        subrole: pack.subrole || null,
        tags: pack.tags,
        tools: pack.tools,
        summary: pack.meta.summary || '',
        score,
        reasons: [...new Set(reasons)].slice(0, 8),
        matched_entries: matchedEntries.slice(0, 6).map((m) => m.id),
      });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return {
    intent: intent || '',
    role: roleStr || null,
    subrole: subroleFilter || null,
    stack: stackTokens,
    matches: scored.slice(0, Math.max(1, Number(top) || 5)),
  };
}

function pagePack({ target, maxTok = DEFAULT_MAX_TOK, repoRoot, projectRoot, userHome } = {}) {
  const rawTarget = String(target || '').trim();
  if (!rawTarget) throw new Error('Pack target is required (e.g. backend-db-migrations or packId:entryId).');
  const colonIdx = rawTarget.indexOf(':');
  const packId = colonIdx >= 0 ? rawTarget.slice(0, colonIdx).trim() : rawTarget;
  const entryId = colonIdx >= 0 ? rawTarget.slice(colonIdx + 1).trim() : '';

  const { effective } = discoverPacks({ repoRoot, projectRoot, userHome });
  const pack = effective.find((p) => p.id === packId);
  if (!pack) {
    throw new Error(`Experience pack not found: ${packId}`);
  }

  const budget = Math.max(100, Number(maxTok) || DEFAULT_MAX_TOK);

  if (pack.tier === 'L1' && pack.rawFilePath && fs.existsSync(pack.rawFilePath)) {
    const rawLines = readUtf8(pack.rawFilePath).split('\n');
    if (entryId) {
      const sec = pack.sections.find((s) => s.id.toLowerCase() === entryId.toLowerCase());
      if (!sec) throw new Error(`Section '${entryId}' not found in L1 pack '${packId}'.`);
      const slice = rawLines.slice(Math.max(0, sec.startLine - 1), Math.max(0, sec.startLine - 1) + sec.len);
      const clipped = clipTextToTokens(slice.join('\n'), budget);
      return {
        id: pack.id,
        entry: sec.id,
        layer: pack.layer,
        tier: pack.tier,
        heading: sec.heading,
        span: `${sec.startLine}+${sec.len}`,
        tokens: estimateTokens(clipped.text),
        truncated: clipped.truncated,
        content: clipped.text,
      };
    }
    const indexLines = [
      `@cmap/1 kind=exp-index id=${pack.id} tier=L1 layer=${pack.layer} role=${pack.roles.join(',')} tags=${pack.tags.join(',')}`,
      ...pack.sections.map((s) => s.raw),
    ];
    const clipped = clipTextToTokens(indexLines.join('\n'), budget);
    return {
      id: pack.id,
      entry: null,
      layer: pack.layer,
      tier: pack.tier,
      tokens: estimateTokens(clipped.text),
      truncated: clipped.truncated,
      content: clipped.text,
    };
  }

  if (entryId) {
    const needle = entryId.toLowerCase();
    const hit =
      pack.hard.find((x) => x.id.toLowerCase() === needle) ||
      pack.catalyst.find((x) => x.id.toLowerCase() === needle) ||
      pack.rules.find((r) => r.id.toLowerCase() === needle) ||
      pack.heuristics.find((h) => h.id.toLowerCase() === needle) ||
      pack.anchors.find((a) => a.id.toLowerCase() === needle);
    if (!hit) {
      throw new Error(`Entry '${entryId}' not found in pack '${packId}'.`);
    }
    const clipped = clipTextToTokens(hit.raw, budget);
    return {
      id: pack.id,
      entry: hit.id,
      layer: pack.layer,
      tier: pack.tier,
      tokens: estimateTokens(clipped.text),
      truncated: clipped.truncated,
      content: clipped.text,
    };
  }

  const clipped = clipTextToTokens(pack.raw.trimEnd(), budget);
  return {
    id: pack.id,
    entry: null,
    layer: pack.layer,
    tier: pack.tier,
    roles: pack.roles,
    tags: pack.tags,
    tools: pack.tools,
    tokens: estimateTokens(clipped.text),
    truncated: clipped.truncated,
    content: clipped.text,
  };
}

function clipTextToTokens(text, maxTok) {
  const normalized = normalizeLf(text);
  if (estimateTokens(normalized) <= maxTok) {
    return { text: normalized, truncated: false };
  }
  const lines = normalized.split('\n');
  const out = [];
  let tokSum = 0;
  for (const line of lines) {
    const lineTok = estimateTokens(line + '\n');
    if (out.length > 0 && tokSum + lineTok > maxTok) {
      out.push(`# [truncated at budget ~${maxTok} tok]`);
      return { text: out.join('\n'), truncated: true };
    }
    out.push(line);
    tokSum += lineTok;
  }
  return { text: out.join('\n'), truncated: false };
}

function extractKeywords(text, limit = 6) {
  const stop = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'when', 'use', 'your', 'will', 'are', 'not', 'can', 'have', 'only', 'more', 'than', 'also']);
  const counts = new Map();
  for (const tok of tokenizeQuery(text)) {
    if (tok.length < 3 || stop.has(tok)) continue;
    counts.set(tok, (counts.get(tok) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([w]) => w);
}

function indexMarkdownSections(text) {
  const lines = normalizeLf(text).split('\n');
  const headings = [];
  for (let i = 0; i < lines.length; i += 1) {
    const m = lines[i].match(/^(#{1,3})\s+(.+?)\s*$/);
    if (m) {
      headings.push({ line: i + 1, title: m[2].replace(/\|/g, '/').trim() });
    }
  }
  if (headings.length === 0) {
    const body = lines.join('\n');
    return [{
      id: 'S01',
      startLine: 1,
      len: lines.length,
      heading: 'Document',
      tok: estimateTokens(body),
      keywords: extractKeywords(body),
    }];
  }
  const sections = [];
  for (let i = 0; i < headings.length; i += 1) {
    const startLine = headings[i].line;
    const endLine = i + 1 < headings.length ? headings[i + 1].line - 1 : lines.length;
    const len = Math.max(1, endLine - startLine + 1);
    const sliceText = lines.slice(startLine - 1, endLine).join('\n');
    sections.push({
      id: `S${String(i + 1).padStart(2, '0')}`,
      startLine,
      len,
      heading: headings[i].title,
      tok: estimateTokens(sliceText),
      keywords: extractKeywords(`${headings[i].title} ${sliceText}`),
    });
  }
  return sections;
}

function collectSourceMarkdown(sourcePath) {
  const absSrc = path.resolve(sourcePath);
  if (!fs.existsSync(absSrc)) {
    throw new Error(`Import source not found: ${sourcePath}`);
  }
  const st = fs.statSync(absSrc);
  if (st.isFile()) {
    return {
      isCmap: absSrc.endsWith('.cmap'),
      text: readUtf8(absSrc),
      files: [path.basename(absSrc)],
    };
  }
  if (st.isDirectory()) {
    const parts = [];
    const files = [];
    const skillMd = path.join(absSrc, 'SKILL.md');
    if (fs.existsSync(skillMd)) {
      parts.push(readUtf8(skillMd).trimEnd());
      files.push('SKILL.md');
    }
    const refsDir = path.join(absSrc, 'references');
    if (fs.existsSync(refsDir) && fs.statSync(refsDir).isDirectory()) {
      const refFiles = fs.readdirSync(refsDir)
        .filter((f) => f.endsWith('.md'))
        .sort((a, b) => a.localeCompare(b));
      for (const rf of refFiles) {
        parts.push(`\n# Reference: ${rf}\n\n${readUtf8(path.join(refsDir, rf)).trimEnd()}`);
        files.push(`references/${rf}`);
      }
    }
    if (files.length === 0) {
      const mdFiles = fs.readdirSync(absSrc)
        .filter((f) => f.endsWith('.md'))
        .sort((a, b) => a.localeCompare(b));
      for (const mf of mdFiles) {
        parts.push(readUtf8(path.join(absSrc, mf)).trimEnd());
        files.push(mf);
      }
    }
    if (parts.length === 0) {
      throw new Error(`No SKILL.md or .md files found in directory: ${sourcePath}`);
    }
    return {
      isCmap: false,
      text: `${parts.join('\n\n')}\n`,
      files,
    };
  }
  throw new Error(`Unsupported import source: ${sourcePath}`);
}

function normalizeRemoteUrl(input) {
  const raw = String(input || '').trim();
  if (!raw) return null;
  if (raw.startsWith('gh:')) {
    const rest = raw.slice(3).replace(/^\/+/, '');
    const parts = rest.split('/');
    if (parts.length < 3) {
      throw new Error(`Invalid gh: shorthand '${raw}'. Expected gh:<owner>/<repo>/<path>.`);
    }
    const owner = parts[0];
    const repo = parts[1];
    const filePath = parts.slice(2).join('/');
    return `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${filePath}`;
  }
  if (/^http:\/\//i.test(raw)) {
    throw new Error(`Insecure HTTP remote import blocked: '${raw}'. Only https:// or gh: sources are allowed.`);
  }
  if (/^https:\/\//i.test(raw)) {
    const ghBlob = raw.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/i);
    if (ghBlob) {
      return `https://raw.githubusercontent.com/${ghBlob[1]}/${ghBlob[2]}/${ghBlob[3]}/${ghBlob[4]}`;
    }
    return raw;
  }
  return null;
}

function fetchHttpsText(urlString, redirectsLeft = MAX_REDIRECTS) {
  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = new URL(urlString);
    } catch (err) {
      reject(new Error(`Invalid remote URL: ${urlString}`));
      return;
    }
    if (parsed.protocol !== 'https:') {
      reject(new Error(`Only https:// protocol is permitted for remote import: ${urlString}`));
      return;
    }
    const req = https.get(parsed, {
      timeout: REMOTE_TIMEOUT_MS,
      headers: { 'User-Agent': 'AgentLogic-ExpManager' },
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        if (redirectsLeft <= 0) {
          reject(new Error(`Too many redirects fetching ${urlString}`));
          return;
        }
        let nextUrl;
        try {
          nextUrl = new URL(res.headers.location, urlString).toString();
        } catch {
          reject(new Error(`Invalid redirect target from ${urlString}`));
          return;
        }
        if (!/^https:\/\//i.test(nextUrl)) {
          reject(new Error(`Blocked non-HTTPS redirect target: ${nextUrl}`));
          return;
        }
        fetchHttpsText(nextUrl, redirectsLeft - 1).then(resolve, reject);
        return;
      }
      if (res.statusCode < 200 || res.statusCode >= 300) {
        res.resume();
        reject(new Error(`Remote fetch failed with HTTP ${res.statusCode}: ${urlString}`));
        return;
      }
      const chunks = [];
      let total = 0;
      res.on('data', (chunk) => {
        total += chunk.length;
        if (total > MAX_REMOTE_BYTES) {
          req.destroy(new Error(`Remote file exceeds ${MAX_REMOTE_BYTES} byte safety cap.`));
          return;
        }
        chunks.push(chunk);
      });
      res.on('end', () => {
        resolve(normalizeLf(Buffer.concat(chunks).toString('utf8')));
      });
    });
    req.on('timeout', () => {
      req.destroy(new Error(`Remote fetch timed out after ${REMOTE_TIMEOUT_MS}ms: ${urlString}`));
    });
    req.on('error', reject);
  });
}

function writeImportedExperience({
  collected,
  sourcePath,
  id,
  roles,
  tags,
  tools,
  mode = 'L1',
  layer = 'user',
  summary = '',
  sourceLabel = 'imported-local',
  repoRoot,
  projectRoot,
  userHome,
}) {
  const cleanId = slugifyId(id || path.basename(String(sourcePath || ''), path.extname(String(sourcePath || ''))));
  if (!cleanId) throw new Error('A valid --id is required.');
  if (!['user', 'project'].includes(layer)) {
    throw new Error(`Import target layer must be 'user' or 'project', got '${layer}'.`);
  }
  const upperMode = String(mode || 'L1').toUpperCase();
  if (!['L1', 'L2'].includes(upperMode)) {
    throw new Error(`Import mode must be 'L1' or 'L2', got '${mode}'.`);
  }

  const secCheck = scanTextSecurity(collected.text, repoRoot);
  if (!secCheck.safe) {
    const err = new Error(`Security scan blocked import of '${cleanId}': ${secCheck.hits.join(', ')}`);
    err.code = 'SECURITY_BLOCKED';
    err.hits = secCheck.hits;
    throw err;
  }

  const dirs = getLayerDirs({ repoRoot, projectRoot, userHome });
  const targetDir = dirs[layer];
  ensureDir(targetDir);

  const roleCsv = parseCsvList(roles).join(',') || '1';
  const tagCsv = parseCsvList(tags).map((t) => t.toLowerCase()).join(',') || 'general';
  const toolsCsv = parseCsvList(tools).join(',');
  const dateStr = new Date().toISOString().slice(0, 10);
  const packPath = path.join(targetDir, `${cleanId}.cmap`);

  if (collected.isCmap && upperMode === 'L2') {
    const headerLine = collected.text.split('\n').find((l) => l.trim().startsWith('@cmap/1')) || '';
    const header = parseHeaderAttrs(headerLine);
    if (header.kind !== 'exp-pack') {
      throw new Error(`Source .cmap file does not declare '@cmap/1 kind=exp-pack': ${sourcePath}`);
    }
    writeUtf8(packPath, collected.text);
    return { id: cleanId, layer, mode: 'L2', packPath, rawPath: null, files: collected.files, source: sourceLabel };
  }

  if (upperMode === 'L1') {
    const rawFileName = `${cleanId}.raw.md`;
    const rawPath = path.join(targetDir, rawFileName);
    writeUtf8(rawPath, collected.text);
    const sections = indexMarkdownSections(collected.text);
    const cleanSummary = String(summary || `L1 verbatim-indexed pack from ${collected.files.join(', ')}`).replace(/"/g, "'");
    const header = `@cmap/1 kind=exp-pack tier=L1 id=${cleanId} role=${roleCsv} tags=${tagCsv}${toolsCsv ? ` tools=${toolsCsv}` : ''}`;
    const lines = [
      header,
      `@meta source=${sourceLabel} updated=${dateStr} raw=${rawFileName} summary="${cleanSummary}"`,
      ...sections.map((s) => `@S ${s.id}=${s.startLine}+${s.len}|${s.heading}|tok=${s.tok}|kw=${s.keywords.join(',')}`),
    ];
    writeUtf8(packPath, `${lines.join('\n')}\n`);
    return {
      id: cleanId,
      layer,
      mode: 'L1',
      packPath,
      rawPath,
      sections: sections.length,
      files: collected.files,
      source: sourceLabel,
    };
  }

  const mdLines = collected.text.split('\n');
  const heuristics = [];
  let hIdx = 1;
  for (const line of mdLines) {
    const trimmed = line.trim();
    const bullet = trimmed.match(/^[-*]\s+(.+)$/);
    if (bullet && bullet[1].length >= 16 && bullet[1].length <= 280) {
      heuristics.push(`@heuristic H${String(hIdx++).padStart(2, '0')}|${bullet[1].replace(/\r?\n/g, ' ').trim()}`);
      if (heuristics.length >= 20) break;
    }
  }
  if (heuristics.length === 0) {
    const fallbackText = mdLines.filter((l) => l.trim() && !l.trim().startsWith('#')).slice(0, 3).join(' ').slice(0, 240);
    heuristics.push(`@heuristic H01|${fallbackText || 'Imported reference pack; refine into @rule and @anchor entries.'}`);
  }
  const cleanSummary = String(summary || `L2 distilled pack from ${collected.files.join(', ')}`).replace(/"/g, "'");
  const header = `@cmap/1 kind=exp-pack tier=L2 id=${cleanId} role=${roleCsv} tags=${tagCsv}${toolsCsv ? ` tools=${toolsCsv}` : ''}`;
  const out = [
    header,
    `@meta source=${sourceLabel} updated=${dateStr} summary="${cleanSummary}"`,
    ...heuristics,
  ];
  writeUtf8(packPath, `${out.join('\n')}\n`);
  return {
    id: cleanId,
    layer,
    mode: 'L2',
    packPath,
    rawPath: null,
    heuristics: heuristics.length,
    files: collected.files,
    source: sourceLabel,
  };
}

function importExperience(opts = {}) {
  const collected = collectSourceMarkdown(opts.sourcePath);
  return writeImportedExperience({ ...opts, collected, sourceLabel: 'imported-local' });
}

async function importExperienceRemote(opts = {}) {
  const remoteUrl = normalizeRemoteUrl(opts.sourcePath);
  if (!remoteUrl) {
    return importExperience(opts);
  }
  const text = await fetchHttpsText(remoteUrl);
  const urlPath = new URL(remoteUrl).pathname;
  const fileName = path.posix.basename(urlPath) || 'remote.md';
  const collected = {
    isCmap: fileName.endsWith('.cmap'),
    text,
    files: [fileName],
  };
  return writeImportedExperience({ ...opts, collected, sourceLabel: 'imported-remote' });
}

function appendExperienceEntry({
  packId,
  roles,
  tags,
  tools,
  rule,
  heuristic,
  layer = 'user',
  repoRoot,
  projectRoot,
  userHome,
} = {}) {
  const cleanId = slugifyId(packId);
  if (!cleanId) throw new Error('A valid --pack id is required.');
  if (!['user', 'project'].includes(layer)) {
    throw new Error(`Target layer must be 'user' or 'project', got '${layer}'.`);
  }
  if (!rule && !heuristic) {
    throw new Error('Either --rule or --heuristic is required.');
  }
  const entryText = rule ? `@rule ${String(rule).trim()}` : `@heuristic ${String(heuristic).trim()}`;
  const sec = scanTextSecurity(entryText, repoRoot);
  if (!sec.safe) {
    const err = new Error(`Security scan blocked entry append: ${sec.hits.join(', ')}`);
    err.code = 'SECURITY_BLOCKED';
    throw err;
  }

  const dirs = getLayerDirs({ repoRoot, projectRoot, userHome });
  const targetDir = dirs[layer];
  ensureDir(targetDir);
  const packPath = path.join(targetDir, `${cleanId}.cmap`);
  const dateStr = new Date().toISOString().slice(0, 10);

  if (!fs.existsSync(packPath)) {
    const roleCsv = parseCsvList(roles).join(',') || '1';
    const tagCsv = parseCsvList(tags).map((t) => t.toLowerCase()).join(',') || 'lessons';
    const toolsCsv = parseCsvList(tools).join(',');
    const header = `@cmap/1 kind=exp-pack tier=L2 id=${cleanId} role=${roleCsv} tags=${tagCsv}${toolsCsv ? ` tools=${toolsCsv}` : ''}`;
    const lines = [
      header,
      `@meta source=promoted-lessons updated=${dateStr} summary="Promoted production lessons for ${cleanId}"`,
      entryText,
    ];
    writeUtf8(packPath, `${lines.join('\n')}\n`);
    return { packId: cleanId, layer, packPath, created: true, entry: entryText };
  }

  const existing = readUtf8(packPath).trimEnd();
  const next = `${existing}\n${entryText}\n`;
  writeUtf8(packPath, next);
  return { packId: cleanId, layer, packPath, created: false, entry: entryText };
}

function checkPacks({ repoRoot, projectRoot, userHome } = {}) {
  const dirs = getLayerDirs({ repoRoot, projectRoot, userHome });
  const errors = [];
  const warnings = [];
  const checked = [];

  for (const layer of LAYER_ORDER) {
    const dir = dirs[layer];
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir)
      .filter((f) => f.endsWith('.cmap'))
      .sort((a, b) => a.localeCompare(b));
    for (const f of files) {
      const full = path.join(dir, f);
      const pack = parseExpPackFile(full, layer);
      checked.push({ id: pack.id, layer, tier: pack.tier, file: path.basename(full) });
      if (!pack.validHeader) {
        errors.push(`${layer}/${f}: missing '@cmap/1 kind=exp-pack' header`);
        continue;
      }
      if (pack.roles.length === 0) errors.push(`${layer}/${f}: missing role= attribute`);
      if (pack.tags.length === 0) errors.push(`${layer}/${f}: missing tags= attribute`);
      if (pack.tier === 'L2' && pack.rules.length === 0 && pack.heuristics.length === 0 && pack.hard.length === 0 && pack.catalyst.length === 0) {
        errors.push(`${layer}/${f}: L2 pack must contain at least one @rule, @heuristic, @hard, or @catalyst`);
      }
      if (pack.tier === 'L1') {
        if (pack.sections.length === 0) {
          errors.push(`${layer}/${f}: L1 pack must contain at least one @S section entry`);
        }
        if (!pack.rawFilePath || !fs.existsSync(pack.rawFilePath)) {
          errors.push(`${layer}/${f}: L1 pack missing referenced raw file`);
        }
      }
      const sec = scanTextSecurity(pack.raw, repoRoot);
      if (!sec.safe) {
        errors.push(`${layer}/${f}: blocked security pattern(s): ${sec.hits.join(', ')}`);
      }
      if (pack.rawFilePath && fs.existsSync(pack.rawFilePath)) {
        const rawSec = scanTextSecurity(readUtf8(pack.rawFilePath), repoRoot);
        if (!rawSec.safe) {
          errors.push(`${layer}/${path.basename(pack.rawFilePath)}: blocked security pattern(s): ${rawSec.hits.join(', ')}`);
        }
      }
      if (layer === 'builtin') {
        const absHits = findAbsolutePaths(pack.raw);
        if (absHits.length > 0) {
          errors.push(`${layer}/${f}: contains disallowed absolute path at line ${absHits[0].line}`);
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    checkedCount: checked.length,
    packs: checked,
    errors,
    warnings,
  };
}

function renderCatalogMarkdown({ repoRoot, projectRoot, userHome } = {}) {
  const { effective } = discoverPacks({ repoRoot, projectRoot, userHome });
  const lines = [
    '<!-- GENERATED BY scripts/exp-manager.js render-md. DO NOT EDIT DIRECTLY. -->',
    '# Experience Pack Catalog',
    '',
    '| Pack ID | Layer | Tier | Roles | Subrole | Tags | Tools | Entries | Summary |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ];
  for (const p of effective) {
    const countLabel = p.tier === 'L1'
      ? `${p.sections.length} sections`
      : `${p.rules.length}R/${p.heuristics.length}H/${p.anchors.length}A/${p.hard.length}Hard/${p.catalyst.length}Cat`;
    lines.push(`| \`${p.id}\` | \`${p.layer}\` | \`${p.tier}\` | \`${p.roles.join(',')}\` | \`${p.subrole || '-'}\` | \`${p.tags.join(',')}\` | \`${p.tools.join(',') || '-'}\` | ${countLabel} | ${String(p.meta.summary || '-').replace(/\|/g, '/')} |`);
  }
  lines.push('');
  return `${lines.join('\n')}\n`;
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
  const projectRoot = flags.project || process.cwd();
  const userHome = flags.home || os.homedir();
  const asJson = Boolean(flags.json);

  try {
    if (cmd === 'list') {
      const { effective } = discoverPacks({ repoRoot, projectRoot, userHome, layerFilter: flags.layer });
      const roleFilter = flags.role ? String(flags.role).trim() : '';
      const subroleFilter = flags.subrole ? String(flags.subrole).trim().toLowerCase() : '';
      const tagFilter = flags.tag ? String(flags.tag).trim().toLowerCase() : '';
      const filtered = effective.filter((p) => {
        if (roleFilter && !p.roles.includes(roleFilter)) return false;
        if (subroleFilter && p.subrole.toLowerCase() !== subroleFilter) return false;
        if (tagFilter && !p.tags.includes(tagFilter)) return false;
        return true;
      }).map((p) => ({
        id: p.id,
        layer: p.layer,
        tier: p.tier,
        roles: p.roles,
        subrole: p.subrole || null,
        tags: p.tags,
        tools: p.tools,
        summary: p.meta.summary || '',
        counts: {
          hard: p.hard.length,
          catalyst: p.catalyst.length,
          rules: p.rules.length,
          heuristics: p.heuristics.length,
          anchors: p.anchors.length,
          sections: p.sections.length,
        },
        overriddenLayers: p.overriddenLayers,
      }));
      if (asJson) {
        console.log(JSON.stringify({ count: filtered.length, packs: filtered }, null, 2));
      } else {
        for (const p of filtered) {
          console.log(`${p.id} [${p.layer}/${p.tier}] role=${p.roles.join(',')}${p.subrole ? `/${p.subrole}` : ''} tags=${p.tags.join(',')} tools=${p.tools.join(',') || '-'} -- ${p.summary}`);
        }
      }
      return;
    }

    if (cmd === 'route') {
      const intent = positional.slice(1).join(' ');
      const res = routePacks({
        intent,
        role: flags.role,
        subrole: flags.subrole,
        stack: flags.stack,
        top: flags.top,
        repoRoot,
        projectRoot,
        userHome,
      });
      if (asJson) {
        console.log(JSON.stringify(res, null, 2));
      } else if (res.matches.length === 0) {
        console.log('No matching experience packs.');
      } else {
        for (const m of res.matches) {
          console.log(`${m.id} (score=${m.score}, ${m.layer}/${m.tier}, tools=${m.tools.join(',') || '-'}) entries=${m.matched_entries.join(',') || '-'}`);
        }
      }
      return;
    }

    if (cmd === 'page') {
      const res = pagePack({
        target: positional[1],
        maxTok: flags['max-tok'],
        repoRoot,
        projectRoot,
        userHome,
      });
      if (asJson) console.log(JSON.stringify(res, null, 2));
      else console.log(res.content);
      return;
    }

    if (cmd === 'import') {
      const importOpts = {
        sourcePath: positional[1],
        id: flags.id,
        roles: flags.role,
        tags: flags.tags,
        tools: flags.tools,
        mode: flags.mode || 'L1',
        layer: flags.layer || 'user',
        summary: flags.summary || '',
        repoRoot,
        projectRoot,
        userHome,
      };
      const maybeRemote = normalizeRemoteUrl(importOpts.sourcePath);
      if (maybeRemote) {
        importExperienceRemote(importOpts).then(
          (res) => console.log(JSON.stringify(res, null, 2)),
          (err) => {
            console.error(`ERROR: ${err.message}`);
            process.exitCode = 1;
          }
        );
      } else {
        console.log(JSON.stringify(importExperience(importOpts), null, 2));
      }
      return;
    }

    if (cmd === 'append-entry') {
      const res = appendExperienceEntry({
        packId: flags.pack,
        roles: flags.role,
        tags: flags.tags,
        tools: flags.tools,
        rule: flags.rule,
        heuristic: flags.heuristic,
        layer: flags.layer || 'user',
        repoRoot,
        projectRoot,
        userHome,
      });
      console.log(JSON.stringify(res, null, 2));
      return;
    }

    if (cmd === 'check') {
      const res = checkPacks({ repoRoot, projectRoot, userHome });
      console.log(JSON.stringify(res, null, 2));
      if (!res.ok) process.exitCode = 1;
      return;
    }

    if (cmd === 'render-md') {
      const outDir = path.resolve(flags.out || path.join(projectRoot, 'docs-md'));
      const outPath = path.join(outDir, 'EXPERIENCE_CATALOG.md');
      writeUtf8(outPath, renderCatalogMarkdown({ repoRoot, projectRoot, userHome }));
      console.log(JSON.stringify({ outPath }, null, 2));
      return;
    }

    console.log('Usage: node scripts/exp-manager.js <list|route|page|import|append-entry|check|render-md> ...');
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
  discoverPacks,
  routePacks,
  pagePack,
  importExperience,
  importExperienceRemote,
  normalizeRemoteUrl,
  appendExperienceEntry,
  checkPacks,
  renderCatalogMarkdown,
  scanTextSecurity,
  parseExpPackFile,
};
