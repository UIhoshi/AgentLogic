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

const CJK_QUERY_RULES = [
  { rx: /3d\s*角色|立绘转\s*3d|捏人|捏脸|绑骨|刷权重|瞳孔骨骼|皮套|二次元\s*3d|vrm|3dアバター|きゃらくる/i, terms: ['charakuru', 'vrm', '3d-avatar', 'vtuber', 'rigging', 'pupil-bone', 'blender'] },
  { rx: /配色|色板|色彩设计|色温|色相环|明度对比|彩度对比|配色の表現図鑑|插画配色|立绘配色|世界观配色/i, terms: ['color', 'palette', 'illustration', 'color-harmony', '60-30-10', 'lighting', 'prompt-dictionary'] },
  { rx: /参考图|姿势库|深度图|三视图|角色卡|角色设定卡|服装库|发型库|人像库|素体白模|白模/i, terms: ['character-ref', 'pose-gallery', 'depth-map', 'character-sheet', '3-view', 'costume', 'portrait', 'mcp', 'ai-pose-gallery'] },
  { rx: /表情|微表情|喜怒哀乐|神态|眼神|眉眼|眉毛|嘴角|口型|脸红|照れ|苦笑|困惑|冷笑|轻蔑|泣き笑い|表情表現/i, terms: ['expression', 'facial-expression', 'emotion', 'eyes', 'eyebrows', 'mouth', 'blush', 'illustration'] },
  { rx: /环境特效|氛围特效|环境氛围|光效|粒子|丁达尔|体积光|耶稣光|焦外|散景|镜头光晕|薄雾|浓雾|烟雾|热浪|水花|花瓣|动态模糊|速度线|残影|冲击波|胶片颗粒|色差|漏光|暗角|焦散|虹彩|消散|エフェクト図鑑/i, terms: ['environment', 'atmosphere', 'effects', 'vfx', 'lighting-fx', 'particles', 'mist', 'fog', 'volumetric', 'bokeh', 'film-grain', 'caustics'] },
  { rx: /字体设计|封面字|艺术字|表现力字体|字符画|手绘风|立体字|文字特效|组件库|设计令牌|设计系统/i, terms: ['typography', 'fontsource', 'fancy', 'shader-lab', 'rough', 'figlet', 'opentype', 'troika', 'paperjs', 'components'] },
  { rx: /引擎选型|盲测|时间轴|无头渲染|渲染管线|产品演示视频/i, terms: ['motion', 'blender', 'hyperframes', 'remotion', 'timing', 'blind-ab', 'studio'] },
  { rx: /漫剧|动画短剧|口型同步|配音克隆|声纹|30秒样片|三模态角色库|二次元短剧/i, terms: ['anime', 'short-drama', 'manga-drama', 'lip-sync', 'voice-clone', 'character-library', 'pilot'] },
  { rx: /概念图|视觉方向|界面设计|重设计|界面打磨|仪表盘美化|电影感渐变|氛围背景|溶图背景|网格渐变|弥散渐变|光影背景|海报风|主体抽色|动态分镜|视觉分镜|电影级动态|视频级ui/i, terms: ['ui', 'ux', 'design', 'mockup', 'layout', 'backdrop', 'gradient', 'cinematic', 'mesh-gradient', 'kinetic-stage', 'poster', 'motion-storyboard', 'subject-palette', 'art-deco'] },
  { rx: /动效|微交互|可打断|弹簧动画|数字滚动|过渡动画|动态ui|视频级动效|电影级动效|平面动效|遮罩转场|切屏|放射线|网点|剪影|镜头运动|匹配转场|浮空画框|急停|定格|节拍同步/i, terms: ['motion', 'animation', 'spring', 'easing', 'interruptible', 'kinetic-stage', 'motion-graphics', 'clip-path', 'match-cut', 'halftone', 'silhouette', 'speed-ramp', 'radial-burst', 'z-space', 'aperture-wipe', 'beat-sync'] },
  { rx: /无障碍|布局偏移|多语言适配|国际化|极值数据/i, terms: ['a11y', 'cls', 'i18n', 'rtl', 'hardening', 'storybook'] },
  { rx: /浏览器插件|谷歌插件|chrome扩展|侧边栏扩展/i, terms: ['chrome', 'mv3', 'extension', 'service-worker'] },
  { rx: /数据库迁移|锁超时|加索引|建表/i, terms: ['postgres', 'sql', 'migrations', 'indexing'] },
  { rx: /幂等|并发|分布式锁|消息队列|支付重试|事务/i, terms: ['idempotency', 'concurrency', 'transactions', 'queues', 'outbox'] },
  { rx: /多租户|越权|鉴权|回调验签/i, terms: ['multitenant', 'idor', 'auth', 'jwt', 'webhook'] },
  { rx: /部署|容器|环境变量|回滚|镜像/i, terms: ['devops', 'docker', 'deploy', 'ci', 'secrets'] },
  { rx: /安全审计|漏洞排查|威胁建模/i, terms: ['appsec', 'security', 'stride', 'audit'] },
  { rx: /简历|履历书|职务经历书|求职|面试准备/i, terms: ['resume', 'rirekisho', 'ats', 'career', 'interview'] },
  { rx: /财报|表格公式|幻灯片|word报告|pdf导出/i, terms: ['office', 'excel', 'pptx', 'docx', 'pdf'] },
  { rx: /流程图|架构图|时序图|泳道图|脑图/i, terms: ['diagram', 'flowchart', 'drawio', 'excalidraw', 'mermaid'] },
  { rx: /小说|长篇连载|剧情连续性|世界观设定/i, terms: ['novel', 'fiction', 'continuity', 'worldbuilding'] },
  { rx: /浏览器游戏|游戏手感|玩法测试/i, terms: ['game', 'gameplay', 'phaser', 'threejs', 'playtest'] },
];

function escapeRegex(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function textHasToken(hay, token) {
  const t = String(token || '').toLowerCase();
  if (!t) return false;
  if (t.length <= 4 && /^[a-z0-9_.-]+$/.test(t)) {
    return new RegExp(`(?:^|[^a-z0-9])${escapeRegex(t)}(?:$|[^a-z0-9])`).test(hay);
  }
  return hay.includes(t);
}

function tokenizeQuery(text) {
  const raw = String(text || '');
  const lowered = raw.toLowerCase();
  const tokens = new Set(
    lowered
      .split(/[^a-z0-9_.-]+/)
      .filter((t) => t.length >= 2)
  );
  for (const rule of CJK_QUERY_RULES) {
    if (rule.rx.test(raw)) {
      for (const term of rule.terms) tokens.add(term);
    }
  }
  return [...tokens];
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
      } else if (textHasToken(summaryLower, qt)) {
        score += 1;
      }
    }

    for (const hr of pack.hard) {
      const hay = `${hr.id} ${hr.text}`.toLowerCase();
      let hits = 0;
      for (const qt of qTokens) {
        if (textHasToken(hay, qt)) hits += 1;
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
        if (textHasToken(hay, qt)) hits += 1;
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
        if (textHasToken(hay, qt)) hits += 1;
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
        if (textHasToken(hay, qt)) hits += 1;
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
        if (textHasToken(hay, qt)) hits += 1;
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

const VALID_ASSIGNMENT_STATUSES = ['covered', 'user_supplied', 'searched_approved', 'explicitly_skipped', 'exempt'];
const EXEMPT_TASK_CLASSES = new Set(['read_only', 'trivial_fix', 'small_feature', 'small_refactor']);
const GENERIC_STACK_STOPWORDS = new Set(['app', 'web', 'core', 'backend', 'frontend', 'general', 'service']);
const SECRET_PATTERNS = [
  { name: 'openai_key', regex: /\bsk-[A-Za-z0-9_-]{16,}\b/ },
  { name: 'github_pat', regex: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/ },
  { name: 'aws_access_key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'private_key_block', regex: /BEGIN [A-Z ]*PRIVATE KEY/ },
];

function getAssignmentStatePath(projectRoot) {
  return path.join(path.resolve(projectRoot || process.cwd()), '.cmap', 'exp', 'assignment-state.json');
}

function loadProjectAssignmentState({ projectRoot } = {}) {
  const statePath = getAssignmentStatePath(projectRoot);
  const empty = {
    schema_version: 1,
    active_role: null,
    active_packs: [],
    skipped_gaps: [],
    decisions: [],
    promotion_candidates: [],
    updated_at: null,
  };
  if (!fs.existsSync(statePath)) return { statePath, state: empty };
  try {
    const raw = JSON.parse(readUtf8(statePath));
    return {
      statePath,
      state: {
        ...empty,
        ...raw,
        schema_version: 1,
        active_packs: Array.isArray(raw.active_packs) ? raw.active_packs : [],
        skipped_gaps: Array.isArray(raw.skipped_gaps) ? raw.skipped_gaps : [],
        decisions: Array.isArray(raw.decisions) ? raw.decisions : [],
        promotion_candidates: Array.isArray(raw.promotion_candidates) ? raw.promotion_candidates : [],
      },
    };
  } catch {
    return { statePath, state: empty };
  }
}

function saveProjectAssignmentState(statePath, state) {
  const next = {
    ...state,
    schema_version: 1,
    updated_at: new Date().toISOString(),
  };
  writeUtf8(statePath, `${JSON.stringify(next, null, 2)}\n`);
  return next;
}

function loadRolePersonasSafe(repoRoot) {
  const absRepo = path.resolve(repoRoot || getDefaultRepoRoot());
  const rolePath = path.join(absRepo, 'contracts', 'role-personas.json');
  try {
    if (fs.existsSync(rolePath)) {
      return JSON.parse(readUtf8(rolePath));
    }
  } catch {
    // ignore invalid or missing role-personas.json
  }
  return { lead_roles: [], subagent_functional_roles: [] };
}

function detectProjectStacksSafe({ projectRoot, intent, repoRoot } = {}) {
  const absProject = path.resolve(projectRoot || process.cwd());
  if (!fs.existsSync(absProject)) return [];
  try {
    const radar = require('./skill-radar.js');
    if (typeof radar.fingerprintProject !== 'function') return [];
    const fp = radar.fingerprintProject({
      projectDir: absProject,
      intent: intent || '',
      repoRoot: path.resolve(repoRoot || getDefaultRepoRoot()),
    });
    const stacks = Array.isArray(fp && fp.detected_stacks) ? fp.detected_stacks : [];
    const out = [];
    const seen = new Set();
    for (const st of stacks) {
      const id = String((st && (st.id || st.stack || st.name)) || st || '').trim().toLowerCase();
      if (id && !seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    }
    return out;
  } catch {
    return [];
  }
}

function selectPackEntriesForPlane(pack, plane) {
  if (!pack) return [];
  if (pack.tier === 'L1') {
    return pack.sections.slice(0, 3).map((s) => s.id);
  }
  if (plane === 'catalyst') {
    const catIds = [
      ...pack.catalyst.map((x) => x.id),
      ...pack.heuristics.map((x) => x.id),
      ...pack.anchors.map((x) => x.id),
    ];
    if (catIds.length > 0) return catIds.slice(0, 8);
    return pack.hard.map((x) => x.id).slice(0, 4);
  }
  return [
    ...pack.hard.map((x) => x.id),
    ...pack.rules.map((x) => x.id),
  ].slice(0, 8);
}

function parseSubagentSpec(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  const colonIdx = text.indexOf(':');
  const posture = (colonIdx >= 0 ? text.slice(0, colonIdx) : 'implement').trim().toLowerCase();
  const rhs = (colonIdx >= 0 ? text.slice(colonIdx + 1) : text).trim();
  const slashIdx = rhs.indexOf('/');
  const target = (slashIdx >= 0 ? rhs.slice(0, slashIdx) : rhs).trim();
  const subrole = slashIdx >= 0 ? rhs.slice(slashIdx + 1).trim() : '';
  return {
    posture: ['explore', 'plan', 'implement', 'review', 'verify'].includes(posture) ? posture : 'implement',
    target,
    subrole,
    template: false,
  };
}

function formatPackSummary(pack, score, reasons) {
  return {
    id: pack.id,
    layer: pack.layer,
    tier: pack.tier,
    subrole: pack.subrole || null,
    score: score || 0,
    reasons: reasons || [],
    summary: String((pack.meta && pack.meta.summary) || ''),
    hard_count: pack.hard.length + pack.rules.length,
    catalyst_count: pack.catalyst.length + pack.heuristics.length,
    page_cmd: `node scripts/exp-manager.js page ${pack.id}`,
  };
}

function assignExperience({
  role,
  intent = '',
  stack = '',
  taskClass = '',
  subagents = '',
  projectRoot,
  repoRoot,
  userHome,
} = {}) {
  const roleNum = Number(role);
  if (!Number.isInteger(roleNum) || roleNum < 1 || roleNum > 12) {
    throw new Error(`A valid --role number (1-12) is required; got '${role}'.`);
  }

  const absRepo = path.resolve(repoRoot || getDefaultRepoRoot());
  const absProject = path.resolve(projectRoot || process.cwd());
  const personas = loadRolePersonasSafe(absRepo);
  const leadRole = (personas.lead_roles || []).find((r) => Number(r.number) === roleNum) || {
    number: roleNum,
    id: `role-${roleNum}`,
    title: `Role [${roleNum}]`,
    default_skills: [],
    default_experience_packs: [],
    sub_roles: [],
  };
  const functionalRoles = new Map(
    (personas.subagent_functional_roles || []).map((f) => [String(f.id).toLowerCase(), f])
  );

  const { effective } = discoverPacks({ repoRoot: absRepo, projectRoot: absProject, userHome });
  const packById = new Map(effective.map((p) => [p.id, p]));

  const explicitStacks = parseCsvList(stack).map((s) => s.toLowerCase());
  const detectedStacks = detectProjectStacksSafe({ projectRoot: absProject, intent, repoRoot: absRepo });
  const mergedStacks = [...new Set([...explicitStacks, ...detectedStacks])];

  const routed = routePacks({
    intent,
    role: roleNum,
    stack: mergedStacks.join(','),
    top: 10,
    repoRoot: absRepo,
    projectRoot: absProject,
    userHome,
  });

  // Lead Agent assignment (anti-bloat cap: Top 1-3)
  let leadPacks = routed.matches
    .filter((m) => m.score > 0 && packById.has(m.id))
    .slice(0, 3)
    .map((m) => formatPackSummary(packById.get(m.id), m.score, m.reasons));

  let usedDefaultFallback = false;
  if (leadPacks.length === 0 && Array.isArray(leadRole.default_experience_packs)) {
    const fallbackPacks = leadRole.default_experience_packs
      .filter((id) => packById.has(id))
      .slice(0, 3)
      .map((id) => formatPackSummary(packById.get(id), 0, [`role_default:${roleNum}`]));
    if (fallbackPacks.length > 0) {
      leadPacks = fallbackPacks;
      usedDefaultFallback = true;
    }
  }

  // Subagent specs: explicit --subagents or default templates from role sub_roles + independent-verifier
  const explicitSubSpecs = parseCsvList(subagents).map(parseSubagentSpec).filter(Boolean);
  const subSpecs = explicitSubSpecs.length > 0
    ? explicitSubSpecs
    : [
        ...(Array.isArray(leadRole.sub_roles) ? leadRole.sub_roles.slice(0, 3) : []).map((sr) => ({
          posture: 'implement',
          target: String(roleNum),
          subrole: sr,
          template: true,
        })),
        {
          posture: 'verify',
          target: 'independent-verifier',
          subrole: '',
          template: true,
        },
      ];

  const subagentAssignments = subSpecs.map((spec) => {
    const plane = ['explore', 'plan'].includes(spec.posture) ? 'catalyst' : 'hard';
    const targetLower = String(spec.target || '').toLowerCase();
    const isFunctional = functionalRoles.has(targetLower);

    let resolvedRole = roleNum;
    let boundSkills = [];
    let label = `${spec.posture}:${spec.target}${spec.subrole ? `/${spec.subrole}` : ''}`;

    if (isFunctional) {
      boundSkills = [];
      resolvedRole = roleNum;
    } else {
      const targetNum = Number(spec.target);
      const matchedPersona = Number.isInteger(targetNum)
        ? (personas.lead_roles || []).find((r) => Number(r.number) === targetNum)
        : (personas.lead_roles || []).find((r) => String(r.id).toLowerCase() === targetLower);
      if (matchedPersona) {
        resolvedRole = Number(matchedPersona.number);
        boundSkills = Array.isArray(matchedPersona.default_skills) ? matchedPersona.default_skills : [];
      } else {
        boundSkills = Array.isArray(leadRole.default_skills) ? leadRole.default_skills : [];
      }
    }

    let pickedMatches = [];
    if (targetLower === 'independent-verifier') {
      const qaRouted = routePacks({
        intent: `${intent} test verification qa audit`.trim(),
        role: resolvedRole,
        stack: mergedStacks.join(','),
        top: 6,
        repoRoot: absRepo,
        projectRoot: absProject,
        userHome,
      });
      pickedMatches = qaRouted.matches
        .filter((m) => packById.has(m.id))
        .sort((a, b) => {
          const aQa = /qa|test|verify|reliability|review|pitfall/.test(`${a.id} ${(a.tags || []).join(' ')}`) ? 1 : 0;
          const bQa = /qa|test|verify|reliability|review|pitfall/.test(`${b.id} ${(b.tags || []).join(' ')}`) ? 1 : 0;
          return (bQa - aQa) || (b.score - a.score) || a.id.localeCompare(b.id);
        })
        .slice(0, 2);
      if (pickedMatches.length === 0 && leadPacks.length > 0) {
        pickedMatches = leadPacks.slice(0, 2).map((lp) => ({ id: lp.id, score: lp.score }));
      }
    } else {
      const subRouted = routePacks({
        intent: `${intent} ${spec.subrole || ''}`.trim(),
        role: resolvedRole,
        subrole: spec.subrole || undefined,
        stack: mergedStacks.join(','),
        top: 4,
        repoRoot: absRepo,
        projectRoot: absProject,
        userHome,
      });
      pickedMatches = subRouted.matches.filter((m) => packById.has(m.id)).slice(0, 2);
      if (pickedMatches.length === 0 && spec.subrole) {
        const broad = routePacks({
          intent: `${intent} ${spec.subrole}`.trim(),
          role: resolvedRole,
          stack: mergedStacks.join(','),
          top: 4,
          repoRoot: absRepo,
          projectRoot: absProject,
          userHome,
        });
        pickedMatches = broad.matches.filter((m) => packById.has(m.id)).slice(0, 2);
      }
      if (pickedMatches.length === 0 && leadPacks.length > 0) {
        pickedMatches = leadPacks.slice(0, 1).map((lp) => ({ id: lp.id, score: lp.score }));
      }
    }

    const packs = pickedMatches.map((m) => {
      const p = packById.get(m.id);
      const entries = selectPackEntriesForPlane(p, plane);
      return {
        id: p.id,
        layer: p.layer,
        tier: p.tier,
        subrole: p.subrole || null,
        plane,
        entries,
      };
    });

    const pageCommands = [];
    for (const pk of packs) {
      if (pk.entries.length > 0) {
        for (const eid of pk.entries.slice(0, 3)) {
          pageCommands.push(`node scripts/exp-manager.js page ${pk.id}:${eid}`);
        }
      } else {
        pageCommands.push(`node scripts/exp-manager.js page ${pk.id}`);
      }
    }

    return {
      identity: label,
      posture: spec.posture,
      target: spec.target,
      subrole: spec.subrole || null,
      plane,
      template: spec.template,
      bound_skills: boundSkills,
      packs,
      page_commands: pageCommands.slice(0, 4),
    };
  });

  // Gap detection & small-task exemption
  const exempt = EXEMPT_TASK_CLASSES.has(String(taskClass || '').trim().toLowerCase());
  const { statePath, state } = loadProjectAssignmentState({ projectRoot: absProject });
  const skippedGaps = new Set(state.skipped_gaps || []);

  const uncoveredStacks = [];
  for (const st of mergedStacks) {
    if (GENERIC_STACK_STOPWORDS.has(st)) continue;
    const parts = st.split(/[-_]+/).filter((x) => x.length >= 2 && !GENERIC_STACK_STOPWORDS.has(x) && !['orm', 'sdk', 'cli', 'api'].includes(x));
    const checkTokens = parts.length > 0 ? parts : [st];
    const covered = checkTokens.some((tok) =>
      effective.some((p) => p.tags.includes(tok) || p.id.toLowerCase().includes(tok))
    ) || effective.some((p) => p.tags.includes(st) || p.id.toLowerCase().includes(st));
    if (!covered) uncoveredStacks.push(st);
  }

  const intentTokens = tokenizeQuery(intent);
  const topScore = routed.matches.length > 0 ? routed.matches[0].score : 0;
  const weakOrMissingRoleMatch =
    leadPacks.length === 0 ||
    (intentTokens.length >= 2 && topScore < 6) ||
    (usedDefaultFallback && intentTokens.length >= 2);

  const rawGapKeys = [];
  const reasons = [];
  if (leadPacks.length === 0) {
    rawGapKeys.push(`role:${roleNum}:none`);
    reasons.push(`Role [${roleNum}] has no matching experience packs.`);
  } else if (weakOrMissingRoleMatch) {
    const topTok = intentTokens[0] || 'general';
    rawGapKeys.push(`role:${roleNum}:${topTok}`);
    reasons.push(`Weak experience pack match (topScore=${topScore}) for role [${roleNum}] intent.`);
  }
  for (const st of uncoveredStacks) {
    rawGapKeys.push(`stack:${st}`);
    reasons.push(`Detected stack '${st}' has no covering experience pack.`);
  }

  const previouslySkipped = rawGapKeys.filter((k) => skippedGaps.has(k));
  const activeGapKeys = rawGapKeys.filter((k) => !skippedGaps.has(k));
  const gapNeeded = !exempt && activeGapKeys.length > 0;
  const enforcementStatus = exempt ? 'exempt' : (gapNeeded ? 'gap_requires_decision' : 'covered');

  return {
    role: {
      number: roleNum,
      id: leadRole.id,
      title: leadRole.title,
      default_skills: leadRole.default_skills || [],
      sub_roles: leadRole.sub_roles || [],
    },
    intent: intent || '',
    task_class: taskClass || null,
    stacks: mergedStacks,
    lead_packs: leadPacks,
    subagent_assignments: subagentAssignments,
    gap: {
      needed: gapNeeded,
      exempt,
      reason: exempt
        ? `Task class '${taskClass}' is exempt from pre-dev experience gap prompts.`
        : (gapNeeded ? reasons.join(' ') : (previouslySkipped.length > 0 ? 'All detected gaps were previously skipped for this project.' : 'Covered by existing experience packs.')),
      gap_keys: activeGapKeys,
      uncovered_stacks: uncoveredStacks,
      previously_skipped: previouslySkipped,
      recommended_actions: [
        'ask_user_material',
        'autonomous_search_and_compare',
        'skip_and_record',
      ],
      offline_fallback: 'If offline or search fails, use existing builtin packs, request local user material, or skip and record decision.',
    },
    enforcement_status: enforcementStatus,
    state_path: statePath,
  };
}

function recordAssignmentDecision({
  projectRoot,
  role,
  status,
  packs = [],
  skipGaps = [],
  reason = '',
} = {}) {
  const cleanStatus = String(status || '').trim();
  if (!VALID_ASSIGNMENT_STATUSES.includes(cleanStatus)) {
    throw new Error(`Invalid status '${cleanStatus}'. Allowed: ${VALID_ASSIGNMENT_STATUSES.join(', ')}`);
  }
  const { statePath, state } = loadProjectAssignmentState({ projectRoot });
  const roleNum = role !== undefined && role !== null && String(role).trim() !== '' ? Number(role) : state.active_role;
  const packList = parseCsvList(packs);
  const skipList = parseCsvList(skipGaps);

  state.active_role = Number.isInteger(roleNum) && roleNum >= 1 && roleNum <= 12 ? roleNum : state.active_role;
  if (packList.length > 0) {
    state.active_packs = [...new Set([...state.active_packs, ...packList])];
  }
  if (skipList.length > 0) {
    state.skipped_gaps = [...new Set([...state.skipped_gaps, ...skipList])];
  }
  state.decisions.push({
    status: cleanStatus,
    role: state.active_role,
    packs: packList,
    skip_gaps: skipList,
    reason: String(reason || '').trim(),
    ts: new Date().toISOString(),
  });
  const saved = saveProjectAssignmentState(statePath, state);
  return { statePath, state: saved };
}

function formatComparisonTable({ candidates = [], repoRoot, projectRoot, userHome } = {}) {
  const absRepo = path.resolve(repoRoot || getDefaultRepoRoot());
  const { effective } = discoverPacks({ repoRoot: absRepo, projectRoot, userHome });
  const existingById = new Map(effective.map((p) => [p.id, p]));
  const capped = (Array.isArray(candidates) ? candidates : []).slice(0, 5);

  const rows = capped.map((cand, idx) => {
    const id = slugifyId(cand.id || cand.title || `cand-${idx + 1}`);
    const title = String(cand.title || id).replace(/\|/g, '/');
    const source = String(cand.source || cand.source_type || 'unknown').replace(/\|/g, '/');
    const roles = parseCsvList(cand.roles).join(',') || '-';
    const subrole = String(cand.subrole || '-').trim();
    const hardItems = Array.isArray(cand.hard_summary)
      ? cand.hard_summary.slice(0, 3)
      : parseCsvList(String(cand.hard_summary || '').split(';').join(',')).slice(0, 3);
    const hardText = (hardItems.length > 0 ? hardItems.join('; ') : '-').replace(/\|/g, '/');

    const sample = `${cand.sample_text || ''}\n${Array.isArray(cand.hard_summary) ? cand.hard_summary.join('\n') : (cand.hard_summary || '')}`;
    const sec = scanTextSecurity(sample, absRepo);

    let dedup = 'clear';
    if (existingById.has(id)) {
      dedup = 'duplicate_id';
    } else {
      const candTags = parseCsvList(cand.tags).map((t) => t.toLowerCase());
      if (candTags.length > 0) {
        for (const ex of effective) {
          const overlap = candTags.filter((t) => ex.tags.includes(t)).length;
          if (overlap / candTags.length >= 0.6) {
            dedup = `partial_overlap:${ex.id}`;
            break;
          }
        }
      }
    }

    const licenseRaw = String(cand.license || 'unknown').trim();
    const licenseStatus = /agpl/i.test(licenseRaw) ? 'review_agpl_no_code_import' : 'ok';
    const suggestedLayer = ['project', 'user', 'builtin-candidate'].includes(cand.suggested_layer)
      ? cand.suggested_layer
      : 'project';

    return {
      index: idx + 1,
      id,
      title,
      source,
      roles,
      subrole,
      hard_summary: hardText,
      security_ok: sec.safe,
      security_hits: sec.hits,
      dedup,
      license: licenseRaw,
      license_status: licenseStatus,
      suggested_layer: suggestedLayer,
    };
  });

  const mdLines = [
    '| # | Pack & Source | Role / Subrole | Core @hard Summary (<=3) | Safety / Dedup / License | Target Layer |',
    '| --- | --- | --- | --- | --- | --- |',
  ];
  for (const r of rows) {
    const safety = `${r.security_ok ? 'safe' : 'BLOCKED'} / ${r.dedup} / ${r.license_status}`;
    const layerLabel = r.suggested_layer === 'project'
      ? '.cmap/exp/'
      : (r.suggested_layer === 'user' ? '~/.agentlogic/exp/' : 'exp/builtin/ (approval req)');
    mdLines.push(`| ${r.index} | \`${r.id}\` (${r.title}) — ${r.source} | r=${r.roles} / ${r.subrole} | ${r.hard_summary} | ${safety} | ${layerLabel} |`);
  }
  mdLines.push('');
  mdLines.push('Quick reply: **采用 [编号]** / **全选** / **改用我提供的材料** / **跳过并继续**');

  return {
    count: rows.length,
    truncated: Array.isArray(candidates) && candidates.length > 5,
    rows,
    markdown: mdLines.join('\n'),
  };
}

function scanSecrets(text) {
  const normalized = normalizeLf(text);
  const hits = [];
  for (const pat of SECRET_PATTERNS) {
    if (pat.regex.test(normalized)) hits.push(pat.name);
  }
  return hits;
}

function promoteExperience({
  packId,
  target = 'builtin',
  projectRoot,
  repoRoot,
  userHome,
  approveLogicWrite = false,
  reason = '',
} = {}) {
  const cleanId = slugifyId(packId);
  if (!cleanId) throw new Error('A valid --pack id is required.');
  if (!['user', 'builtin'].includes(target)) {
    throw new Error(`Promotion target must be 'user' or 'builtin', got '${target}'.`);
  }

  const absRepo = path.resolve(repoRoot || getDefaultRepoRoot());
  const absProject = path.resolve(projectRoot || process.cwd());
  const dirs = getLayerDirs({ repoRoot: absRepo, projectRoot: absProject, userHome });

  let sourceLayer = null;
  let sourcePath = null;
  for (const candidateLayer of ['project', 'user']) {
    const p = path.join(dirs[candidateLayer], `${cleanId}.cmap`);
    if (fs.existsSync(p)) {
      sourceLayer = candidateLayer;
      sourcePath = p;
      break;
    }
  }
  if (!sourcePath) {
    throw new Error(`Source experience pack '${cleanId}.cmap' not found in project (.cmap/exp/) or user (~/.agentlogic/exp/) layer.`);
  }

  const pack = parseExpPackFile(sourcePath, sourceLayer);
  if (!pack.validHeader) {
    throw new Error(`Pack '${cleanId}' is missing valid '@cmap/1 kind=exp-pack' header.`);
  }
  if (target === 'builtin' && pack.tier !== 'L2') {
    throw new Error(`Only distilled L2 packs can be promoted to builtin (got tier='${pack.tier}').`);
  }
  if (pack.hard.length === 0 && pack.rules.length === 0 && pack.heuristics.length === 0 && pack.catalyst.length === 0) {
    throw new Error(`Pack '${cleanId}' has no @hard, @rule, @heuristic, or @catalyst entries.`);
  }
  const sec = scanTextSecurity(pack.raw, absRepo);
  if (!sec.safe) {
    const err = new Error(`Security scan blocked promotion of '${cleanId}': ${sec.hits.join(', ')}`);
    err.code = 'SECURITY_BLOCKED';
    throw err;
  }
  const absHits = findAbsolutePaths(pack.raw);
  if (absHits.length > 0) {
    throw new Error(`Promotion blocked: '${cleanId}' contains absolute path at line ${absHits[0].line}.`);
  }
  const secretHits = scanSecrets(pack.raw);
  if (secretHits.length > 0) {
    throw new Error(`Promotion blocked: '${cleanId}' contains potential secret pattern(s): ${secretHits.join(', ')}.`);
  }

  if (target === 'user') {
    const targetPath = path.join(dirs.user, `${cleanId}.cmap`);
    writeUtf8(targetPath, pack.raw);
    return {
      status: 'promoted_to_user',
      packId: cleanId,
      sourceLayer,
      targetPath,
      sanitized: true,
    };
  }

  const { statePath, state } = loadProjectAssignmentState({ projectRoot: absProject });
  if (!approveLogicWrite) {
    const exists = state.promotion_candidates.some((c) => c.pack_id === cleanId && c.target === 'builtin');
    if (!exists) {
      state.promotion_candidates.push({
        pack_id: cleanId,
        source_layer: sourceLayer,
        target: 'builtin',
        sanitized: true,
        reason: String(reason || '').trim(),
        queued_at: new Date().toISOString(),
      });
      saveProjectAssignmentState(statePath, state);
    }
    return {
      status: 'queued_for_user_approval',
      packId: cleanId,
      sourceLayer,
      sanitized: true,
      statePath,
      next_action: 'Re-run with --approve-logic-write after explicit user confirmation inside AgentLogic.',
    };
  }

  const builtinPath = path.join(dirs.builtin, `${cleanId}.cmap`);
  writeUtf8(builtinPath, pack.raw);
  if (fs.existsSync(statePath)) {
    state.promotion_candidates = state.promotion_candidates.filter((c) => c.pack_id !== cleanId);
    saveProjectAssignmentState(statePath, state);
  }
  return {
    status: 'promoted_to_builtin',
    packId: cleanId,
    sourceLayer,
    targetPath: builtinPath,
    sanitized: true,
    next_steps: [
      'node scripts/cmap.js compile-agentlogic',
      'powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validate-package.ps1',
      're-install host',
    ],
  };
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

    if (cmd === 'assign') {
      const res = assignExperience({
        role: flags.role,
        intent: flags.intent || positional.slice(1).join(' '),
        stack: flags.stack || '',
        taskClass: flags['task-class'] || '',
        subagents: flags.subagents || '',
        projectRoot,
        repoRoot,
        userHome,
      });
      if (asJson) {
        console.log(JSON.stringify(res, null, 2));
      } else {
        console.log(`Role [${res.role.number}] ${res.role.title} | status=${res.enforcement_status}`);
        console.log(`Lead packs (${res.lead_packs.length}): ${res.lead_packs.map((p) => p.id).join(', ') || 'none'}`);
        for (const sa of res.subagent_assignments) {
          console.log(`  Subagent ${sa.identity} [${sa.plane}]: ${sa.packs.map((p) => p.id).join(', ') || 'none'}`);
        }
        if (res.gap.needed) {
          console.log(`GAP: ${res.gap.reason} (keys=${res.gap.gap_keys.join(', ')})`);
        }
      }
      return;
    }

    if (cmd === 'record-decision') {
      const res = recordAssignmentDecision({
        projectRoot,
        role: flags.role,
        status: flags.status,
        packs: flags.packs || '',
        skipGaps: flags['skip-gaps'] || '',
        reason: flags.reason || '',
      });
      console.log(JSON.stringify(res, null, 2));
      return;
    }

    if (cmd === 'compare-table') {
      const candFile = flags.candidates;
      if (!candFile) throw new Error('compare-table requires --candidates <json-file>.');
      const raw = JSON.parse(readUtf8(path.resolve(candFile)));
      const candidates = Array.isArray(raw) ? raw : (Array.isArray(raw.candidates) ? raw.candidates : []);
      const res = formatComparisonTable({ candidates, repoRoot, projectRoot, userHome });
      if (asJson) console.log(JSON.stringify(res, null, 2));
      else console.log(res.markdown);
      return;
    }

    if (cmd === 'promote') {
      const res = promoteExperience({
        packId: flags.pack || positional[1],
        target: flags.target || 'builtin',
        projectRoot,
        repoRoot,
        userHome,
        approveLogicWrite: Boolean(flags['approve-logic-write']),
        reason: flags.reason || '',
      });
      console.log(JSON.stringify(res, null, 2));
      return;
    }

    console.log('Usage: node scripts/exp-manager.js <list|route|page|assign|record-decision|compare-table|promote|import|append-entry|check|render-md> ...');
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
  assignExperience,
  recordAssignmentDecision,
  formatComparisonTable,
  promoteExperience,
  loadProjectAssignmentState,
  importExperience,
  importExperienceRemote,
  normalizeRemoteUrl,
  appendExperienceEntry,
  checkPacks,
  renderCatalogMarkdown,
  scanTextSecurity,
  parseExpPackFile,
};
