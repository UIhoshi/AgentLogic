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

const expManager = require('./exp-manager');

const VALID_SEVERITIES = new Set(['P0', 'P1', 'P2']);
const VALID_STATUSES = new Set(['open', 'resolved']);
const VALID_KINDS = new Set(['error', 'recur', 'resolve', 'promote']);

function normalizeLf(text) {
  return String(text || '').replace(/\r\n|\r/g, '\n');
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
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

function getLedgerPath(projectRoot) {
  return path.join(path.resolve(projectRoot || process.cwd()), '.cmap', 'errors.jsonl');
}

function sanitizeForPromotion(text) {
  let out = String(text || '');
  // Mask Windows drive paths and POSIX user/home paths without embedding literal prefixes
  const winRx = new RegExp('(?<![A-Za-z0-9])[A-Za-z]:[\\\\/][^\\s"\'`|;]+', 'g');
  const macRx = new RegExp('(?:^|[\\s"\'`])(\\/' + 'Users' + '\\/[^\\s"\'`|;]+)', 'g');
  const linRx = new RegExp('(?:^|[\\s"\'`])(\\/' + 'home' + '\\/[^\\s"\'`|;]+)', 'g');
  out = out.replace(winRx, '<PATH>');
  out = out.replace(macRx, (m, p1) => m.replace(p1, '<PATH>'));
  out = out.replace(linRx, (m, p1) => m.replace(p1, '<PATH>'));
  // Mask common credential/token patterns
  out = out.replace(/\b(sk-[A-Za-z0-9_-]{8,})\b/g, '<REDACTED_SECRET>');
  out = out.replace(/\b(gh[pousr]_[A-Za-z0-9]{12,})\b/g, '<REDACTED_TOKEN>');
  out = out.replace(/\b(Bearer\s+)[A-Za-z0-9._~+/=-]{8,}/gi, '$1<REDACTED>');
  out = out.replace(/\b((?:password|passwd|secret|api_key|apikey|token)\s*[:=]\s*)([^\s,;|"']+)/gi, '$1<REDACTED>');
  out = out.replace(/\|/g, '/').replace(/[\r\n]+/g, ' ').trim();
  return out;
}

function detectSensitivePatterns(text) {
  const s = String(text || '');
  const hits = [];
  if (/\b(?:sk-[A-Za-z0-9_-]{12,}|gh[pousr]_[A-Za-z0-9]{16,})\b/.test(s)) {
    hits.push('possible_secret_token');
  }
  const winRx = new RegExp('(?<![A-Za-z0-9])[A-Za-z]:[\\\\/]');
  const macRx = new RegExp('[\\\\/]' + 'Users' + '[\\\\/]');
  const linRx = new RegExp('[\\\\/]' + 'home' + '[\\\\/]');
  if (winRx.test(s) || macRx.test(s) || linRx.test(s)) {
    hits.push('absolute_path');
  }
  return hits;
}

function readRawEvents(projectRoot) {
  const ledgerPath = getLedgerPath(projectRoot);
  if (!fs.existsSync(ledgerPath)) {
    return { ledgerPath, exists: false, events: [], parseErrors: [] };
  }
  const lines = normalizeLf(fs.readFileSync(ledgerPath, 'utf8')).split('\n');
  const events = [];
  const parseErrors = [];
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (!trimmed) continue;
    try {
      const obj = JSON.parse(trimmed);
      events.push({ line: i + 1, event: obj });
    } catch (err) {
      parseErrors.push(`line ${i + 1}: invalid JSON (${err.message})`);
    }
  }
  return { ledgerPath, exists: true, events, parseErrors };
}

function appendEvent(projectRoot, eventObj) {
  const ledgerPath = getLedgerPath(projectRoot);
  ensureDir(path.dirname(ledgerPath));
  const line = `${JSON.stringify(eventObj)}\n`;
  fs.appendFileSync(ledgerPath, line, 'utf8');
  return ledgerPath;
}

function loadLedger(projectRoot) {
  const raw = readRawEvents(projectRoot);
  const byId = new Map();
  const bySig = new Map();
  const integrityErrors = [...raw.parseErrors];

  for (const { line, event } of raw.events) {
    if (!event || !VALID_KINDS.has(event.kind)) {
      integrityErrors.push(`line ${line}: invalid or missing event kind '${event && event.kind}'`);
      continue;
    }
    if (!event.id || typeof event.id !== 'string') {
      integrityErrors.push(`line ${line}: missing string id`);
      continue;
    }

    if (event.kind === 'error') {
      if (!event.sig || typeof event.sig !== 'string') {
        integrityErrors.push(`line ${line}: error event '${event.id}' missing sig`);
        continue;
      }
      if (byId.has(event.id)) {
        integrityErrors.push(`line ${line}: duplicate error id '${event.id}'`);
        continue;
      }
      const folded = {
        id: event.id,
        sig: event.sig,
        env: parseCsvList(event.env),
        scope: parseCsvList(event.scope),
        cause: event.cause || '',
        fix: event.fix || '',
        guard: event.guard || '',
        sev: VALID_SEVERITIES.has(event.sev) ? event.sev : 'P1',
        status: VALID_STATUSES.has(event.status) ? event.status : 'open',
        causalRef: event.causalRef || null,
        note: event.note || '',
        recur: 1,
        promotedTo: [],
        firstSeen: event.ts || null,
        lastSeen: event.ts || null,
      };
      byId.set(folded.id, folded);
      bySig.set(folded.sig, folded.id);
    } else if (event.kind === 'recur') {
      const target = byId.get(event.id);
      if (!target) {
        integrityErrors.push(`line ${line}: orphan recur event referencing unknown id '${event.id}'`);
        continue;
      }
      target.recur += 1;
      target.lastSeen = event.ts || target.lastSeen;
      if (Array.isArray(event.env)) {
        target.env = [...new Set([...target.env, ...parseCsvList(event.env)])];
      }
      if (Array.isArray(event.scope)) {
        target.scope = [...new Set([...target.scope, ...parseCsvList(event.scope)])];
      }
      if (event.fix) target.fix = event.fix;
      if (event.guard) target.guard = event.guard;
      if (VALID_STATUSES.has(event.status)) target.status = event.status;
      if (event.note) target.note = event.note;
    } else if (event.kind === 'resolve') {
      const target = byId.get(event.id);
      if (!target) {
        integrityErrors.push(`line ${line}: orphan resolve event referencing unknown id '${event.id}'`);
        continue;
      }
      target.status = 'resolved';
      if (event.fix) target.fix = event.fix;
      if (event.guard) target.guard = event.guard;
      if (event.note) target.note = event.note;
      target.lastSeen = event.ts || target.lastSeen;
    } else if (event.kind === 'promote') {
      const target = byId.get(event.id);
      if (!target) {
        integrityErrors.push(`line ${line}: orphan promote event referencing unknown id '${event.id}'`);
        continue;
      }
      const ref = `${event.layer || 'user'}:${event.pack || ''}`;
      if (!target.promotedTo.includes(ref)) {
        target.promotedTo.push(ref);
      }
      target.lastSeen = event.ts || target.lastSeen;
    }
  }

  const entries = [...byId.values()].sort((a, b) => a.id.localeCompare(b.id));
  return {
    ledgerPath: raw.ledgerPath,
    exists: raw.exists,
    eventCount: raw.events.length,
    entries,
    byId,
    bySig,
    integrityErrors,
  };
}

function nextErrorId(entries) {
  let maxNum = 0;
  for (const e of entries) {
    const m = String(e.id).match(/^E(\d+)$/);
    if (m) maxNum = Math.max(maxNum, Number(m[1]));
  }
  return `E${String(maxNum + 1).padStart(4, '0')}`;
}

function recordError({
  projectRoot,
  sig,
  cause = '',
  fix = '',
  guard = '',
  env = [],
  scope = [],
  sev = 'P1',
  status = 'open',
  causalRef = null,
  note = '',
} = {}) {
  const cleanSig = String(sig || '').trim();
  if (!cleanSig) throw new Error('--sig is required.');
  const ledger = loadLedger(projectRoot);
  const ts = new Date().toISOString();
  const envList = parseCsvList(env);
  const scopeList = parseCsvList(scope);

  if (ledger.bySig.has(cleanSig)) {
    const existingId = ledger.bySig.get(cleanSig);
    const event = {
      kind: 'recur',
      id: existingId,
      env: envList,
      scope: scopeList,
      ...(fix ? { fix } : {}),
      ...(guard ? { guard } : {}),
      ...(VALID_STATUSES.has(status) ? { status } : {}),
      ...(note ? { note } : {}),
      ts,
    };
    const ledgerPath = appendEvent(projectRoot, event);
    const updated = loadLedger(projectRoot).byId.get(existingId);
    return { action: 'recur', ledgerPath, entry: updated };
  }

  const id = nextErrorId(ledger.entries);
  const event = {
    kind: 'error',
    id,
    sig: cleanSig,
    env: envList,
    scope: scopeList,
    cause: String(cause || '').trim(),
    fix: String(fix || '').trim(),
    guard: String(guard || '').trim(),
    sev: VALID_SEVERITIES.has(sev) ? sev : 'P1',
    status: VALID_STATUSES.has(status) ? status : 'open',
    ...(causalRef ? { causalRef: String(causalRef).trim() } : {}),
    ...(note ? { note: String(note).trim() } : {}),
    ts,
  };
  const ledgerPath = appendEvent(projectRoot, event);
  const created = loadLedger(projectRoot).byId.get(id);
  return { action: 'created', ledgerPath, entry: created };
}

function resolveError({ projectRoot, id, fix = '', guard = '', note = '' } = {}) {
  const cleanId = String(id || '').trim();
  if (!cleanId) throw new Error('--id is required.');
  const ledger = loadLedger(projectRoot);
  if (!ledger.byId.has(cleanId)) {
    throw new Error(`Error ID not found in ledger: ${cleanId}`);
  }
  const event = {
    kind: 'resolve',
    id: cleanId,
    ...(fix ? { fix: String(fix).trim() } : {}),
    ...(guard ? { guard: String(guard).trim() } : {}),
    ...(note ? { note: String(note).trim() } : {}),
    ts: new Date().toISOString(),
  };
  const ledgerPath = appendEvent(projectRoot, event);
  const updated = loadLedger(projectRoot).byId.get(cleanId);
  return { action: 'resolved', ledgerPath, entry: updated };
}

function tokenize(text) {
  return [...new Set(
    String(text || '')
      .toLowerCase()
      .split(/[^a-z0-9_.:/-]+/)
      .filter((t) => t.length >= 2)
  )];
}

function matchErrors({ projectRoot, text = '', scope = '', env = '', top = 5 } = {}) {
  const ledger = loadLedger(projectRoot);
  const queryTokens = tokenize(text);
  const textLower = String(text || '').toLowerCase();
  const scopeLower = String(scope || '').toLowerCase().replace(/\\/g, '/');
  const envTokens = parseCsvList(env).map((e) => e.toLowerCase());

  const scored = [];
  for (const e of ledger.entries) {
    let score = 0;
    const reasons = [];
    const sigLower = e.sig.toLowerCase();
    const hay = `${e.sig} ${e.cause} ${e.fix} ${e.guard} ${e.note} ${e.scope.join(' ')} ${e.env.join(' ')}`.toLowerCase();

    if (textLower && sigLower === textLower.trim()) {
      score += 20;
      reasons.push('exact_sig');
    } else if (textLower && textLower.includes(sigLower)) {
      score += 12;
      reasons.push('sig_substring');
    } else if (textLower && sigLower.includes(textLower.trim()) && textLower.trim().length >= 4) {
      score += 8;
      reasons.push('partial_sig');
    }

    let tokenHits = 0;
    for (const qt of queryTokens) {
      if (hay.includes(qt)) tokenHits += 1;
    }
    if (tokenHits > 0) {
      score += Math.min(tokenHits * 2, 10);
      reasons.push(`tokens:${tokenHits}`);
    }

    if (scopeLower) {
      for (const sc of e.scope) {
        const scNorm = sc.toLowerCase().replace(/\\/g, '/');
        if (scopeLower.includes(scNorm) || scNorm.includes(scopeLower)) {
          score += 5;
          reasons.push(`scope:${sc}`);
          break;
        }
      }
    }

    for (const ev of envTokens) {
      if (e.env.map((x) => x.toLowerCase()).includes(ev)) {
        score += 3;
        reasons.push(`env:${ev}`);
      }
    }

    if (score > 0) {
      scored.push({ ...e, score, reasons });
    }
  }

  scored.sort((a, b) => b.score - a.score || b.recur - a.recur || a.id.localeCompare(b.id));
  return {
    matches: scored.slice(0, Math.max(1, Number(top) || 5)),
  };
}

function listPromotionCandidates({ projectRoot, minRecur = 2 } = {}) {
  const ledger = loadLedger(projectRoot);
  const threshold = Math.max(1, Number(minRecur) || 2);
  const candidates = ledger.entries.filter((e) => {
    if (e.promotedTo.length > 0) return false;
    if (e.recur >= threshold) return true;
    if ((e.sev === 'P0' || e.sev === 'P1') && e.status === 'resolved' && e.fix) return true;
    return false;
  });
  candidates.sort((a, b) => b.recur - a.recur || a.sev.localeCompare(b.sev) || a.id.localeCompare(b.id));
  return { minRecur: threshold, candidates };
}

function promoteError({
  projectRoot,
  id,
  packId,
  roles = '1',
  tags = 'lessons',
  layer = 'user',
  repoRoot,
  userHome,
} = {}) {
  const cleanId = String(id || '').trim();
  const cleanPack = String(packId || '').trim();
  if (!cleanId) throw new Error('--id is required.');
  if (!cleanPack) throw new Error('--pack is required.');

  const ledger = loadLedger(projectRoot);
  const entry = ledger.byId.get(cleanId);
  if (!entry) throw new Error(`Error ID not found: ${cleanId}`);

  const ruleId = `ERR_${entry.id}`;
  const symptom = sanitizeForPromotion(entry.sig);
  const cause = sanitizeForPromotion(entry.cause || 'unknown');
  const fix = sanitizeForPromotion(entry.fix || 'pending');
  const guard = sanitizeForPromotion(entry.guard || 'verify before retry');
  const ruleBody = `${ruleId}|symptom=${symptom}|cause=${cause}|fix=${fix}|guard=${guard}`;

  const appended = expManager.appendExperienceEntry({
    packId: cleanPack,
    roles,
    tags,
    rule: ruleBody,
    layer,
    repoRoot,
    projectRoot,
    userHome,
  });

  const promoteEvent = {
    kind: 'promote',
    id: cleanId,
    pack: appended.packId,
    layer,
    ts: new Date().toISOString(),
  };
  appendEvent(projectRoot, promoteEvent);

  return {
    id: cleanId,
    pack: appended.packId,
    layer,
    packPath: appended.packPath,
    sanitizedRule: appended.entry,
  };
}

function checkLedger(projectRoot) {
  const ledger = loadLedger(projectRoot);
  const warnings = [];
  for (const e of ledger.entries) {
    const combined = `${e.sig} ${e.cause} ${e.fix} ${e.guard} ${e.note}`;
    const sens = detectSensitivePatterns(combined);
    if (sens.length > 0) {
      warnings.push(`${e.id}: ${sens.join(', ')} (sanitize before promote)`);
    }
  }
  const openCount = ledger.entries.filter((e) => e.status === 'open').length;
  const resolvedCount = ledger.entries.filter((e) => e.status === 'resolved').length;
  return {
    ok: ledger.integrityErrors.length === 0,
    ledgerPath: ledger.ledgerPath,
    exists: ledger.exists,
    stats: {
      events: ledger.eventCount,
      uniqueErrors: ledger.entries.length,
      open: openCount,
      resolved: resolvedCount,
      promoted: ledger.entries.filter((e) => e.promotedTo.length > 0).length,
    },
    integrityErrors: ledger.integrityErrors,
    warnings,
  };
}

function renderLedgerMarkdown(projectRoot) {
  const ledger = loadLedger(projectRoot);
  const open = ledger.entries.filter((e) => e.status === 'open');
  const resolved = ledger.entries.filter((e) => e.status === 'resolved');
  const esc = (s) => String(s || '-').replace(/\|/g, '/').replace(/[\r\n]+/g, ' ');

  const lines = [
    '## Structured Error Ledger (`.cmap/errors.jsonl`)',
    '',
    `- **Unique Errors**: ${ledger.entries.length} | **Open**: ${open.length} | **Resolved**: ${resolved.length}`,
    '',
  ];

  const renderTable = (title, rows) => {
    lines.push(`### ${title}`, '');
    if (rows.length === 0) {
      lines.push('- None.', '');
      return;
    }
    lines.push('| ID | Sev | Recur | Signature | Cause | Fix | Guard | Promoted |');
    lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const r of rows) {
      lines.push(`| \`${r.id}\` | \`${r.sev}\` | ${r.recur} | \`${esc(r.sig)}\` | ${esc(r.cause)} | ${esc(r.fix)} | ${esc(r.guard)} | \`${esc(r.promotedTo.join(', '))}\` |`);
    }
    lines.push('');
  };

  renderTable('Open Errors', open);
  renderTable('Resolved Errors', resolved);
  return `${lines.join('\n').trimEnd()}\n`;
}

function renderLedgerCompact(projectRoot) {
  const ledger = loadLedger(projectRoot);
  if (ledger.entries.length === 0) return 'No errors recorded in .cmap/errors.jsonl.';
  return ledger.entries
    .map((e) => `${e.id} [${e.status}/${e.sev} x${e.recur}] ${e.sig} :: cause=${e.cause} | fix=${e.fix || '-'} | guard=${e.guard || '-'}`)
    .join('\n');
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
  const projectRoot = flags.project || process.cwd();
  const userHome = flags.home || os.homedir();
  const repoRoot = flags.repo || path.resolve(__dirname, '..');

  try {
    if (cmd === 'record') {
      const res = recordError({
        projectRoot,
        sig: flags.sig,
        cause: flags.cause,
        fix: flags.fix,
        guard: flags.guard,
        env: flags.env,
        scope: flags.scope,
        sev: flags.sev,
        status: flags.status,
        causalRef: flags.causal,
        note: flags.note,
      });
      console.log(JSON.stringify(res, null, 2));
      return;
    }

    if (cmd === 'resolve') {
      const res = resolveError({
        projectRoot,
        id: flags.id,
        fix: flags.fix,
        guard: flags.guard,
        note: flags.note,
      });
      console.log(JSON.stringify(res, null, 2));
      return;
    }

    if (cmd === 'match') {
      const res = matchErrors({
        projectRoot,
        text: flags.text || positional.slice(1).join(' '),
        scope: flags.scope,
        env: flags.env,
        top: flags.top,
      });
      if (flags.json) {
        console.log(JSON.stringify(res, null, 2));
      } else if (res.matches.length === 0) {
        console.log('No matching errors in .cmap/errors.jsonl.');
      } else {
        for (const m of res.matches) {
          console.log(`${m.id} (score=${m.score}, ${m.status}/${m.sev} x${m.recur}) ${m.sig} | fix=${m.fix || '-'} | guard=${m.guard || '-'}`);
        }
      }
      return;
    }

    if (cmd === 'candidates') {
      const res = listPromotionCandidates({ projectRoot, minRecur: flags['min-recur'] });
      console.log(JSON.stringify(res, null, 2));
      return;
    }

    if (cmd === 'promote') {
      const res = promoteError({
        projectRoot,
        id: flags.id,
        packId: flags.pack,
        roles: flags.role || '1',
        tags: flags.tags || 'lessons',
        layer: flags.layer || 'user',
        repoRoot,
        userHome,
      });
      console.log(JSON.stringify(res, null, 2));
      return;
    }

    if (cmd === 'check') {
      const res = checkLedger(projectRoot);
      console.log(JSON.stringify(res, null, 2));
      if (!res.ok) process.exitCode = 1;
      return;
    }

    if (cmd === 'render') {
      const fmt = flags.format || 'md';
      console.log(fmt === 'compact' ? renderLedgerCompact(projectRoot) : renderLedgerMarkdown(projectRoot));
      return;
    }

    console.log('Usage: node scripts/error-ledger.js <record|resolve|match|candidates|promote|check|render> ...');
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
  getLedgerPath,
  loadLedger,
  recordError,
  resolveError,
  matchErrors,
  listPromotionCandidates,
  promoteError,
  checkLedger,
  renderLedgerMarkdown,
  renderLedgerCompact,
  sanitizeForPromotion,
};
