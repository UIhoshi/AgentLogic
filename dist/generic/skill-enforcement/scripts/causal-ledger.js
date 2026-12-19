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
const { execFileSync } = require('child_process');

const VALID_ROLES = [
  'origin_design',
  'outcome',
  'legacy_baseline',
  'migration_design',
  'refactor_design',
  'cleanup_design',
];

const ROOT_ROLES = ['origin_design', 'legacy_baseline'];

const VALID_RELS = ['PRODUCES', 'TRIGGERS', 'PRUNES', 'SUPERSEDES'];

function normalizeLf(text) {
  return String(text || '').replace(/\r\n|\r/g, '\n');
}

function toPosix(p) {
  return String(p || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, (m, offset, str) => {
    // Preserve trailing slash only when explicitly representing a directory prefix (non-root)
    return str.length > 1 ? '/' : '';
  });
}

function normalizeArtifactPath(p) {
  const s = String(p || '').trim().replace(/\\/g, '/').replace(/^\.\//, '');
  if (!s) return '';
  return s;
}

function parseArtifactsInput(input) {
  if (!input) return [];
  const raw = Array.isArray(input) ? input : String(input).split(',');
  const out = [];
  const seen = new Set();
  for (const item of raw) {
    const norm = normalizeArtifactPath(item);
    if (norm && !seen.has(norm)) {
      seen.add(norm);
      out.push(norm);
    }
  }
  return out;
}

function parseParentIds(from) {
  if (!from) return [];
  const raw = Array.isArray(from) ? from : String(from).split(',');
  const out = [];
  const seen = new Set();
  for (const item of raw) {
    const id = String(item || '').trim();
    if (id && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

function getLedgerPath(projectRoot) {
  return path.join(path.resolve(projectRoot || process.cwd()), '.cmap', 'causal.jsonl');
}

function readJsonSafe(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf8');
    if (!raw.trim()) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function readTextHeadSafe(filePath, maxBytes = 8192) {
  try {
    if (!fs.existsSync(filePath)) return null;
    const st = fs.statSync(filePath);
    if (!st.isFile()) return null;
    const fd = fs.openSync(filePath, 'r');
    try {
      const len = Math.min(st.size, maxBytes);
      const buf = Buffer.alloc(len);
      const bytesRead = fs.readSync(fd, buf, 0, len, 0);
      return buf.toString('utf8', 0, bytesRead);
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    return null;
  }
}

function resolveCurrentAgentLogicVersion(explicitVersion) {
  if (explicitVersion && String(explicitVersion).trim()) {
    return String(explicitVersion).trim();
  }
  const repoManifest = readJsonSafe(path.resolve(__dirname, '..', 'manifest.json'));
  if (repoManifest && typeof repoManifest.current_version === 'string' && repoManifest.current_version.trim()) {
    return repoManifest.current_version.trim();
  }
  const kernelHead = readTextHeadSafe(path.resolve(__dirname, '..', 'dist', 'kernel', 'agentlogic.cmap'), 1024);
  if (kernelHead) {
    const m = kernelHead.match(/^@V\s+(V[0-9A-Za-z._-]+)/m);
    if (m) return m[1];
  }
  const bundleHead = readTextHeadSafe(path.resolve(__dirname, '..', '..', 'AGENTS_BUNDLE.md'), 1024);
  if (bundleHead) {
    const m = bundleHead.match(/^- Version:\s*(V[0-9A-Za-z._-]+)/m);
    if (m) return m[1];
  }
  return 'V7.1.4';
}

function parseSemverTuple(ver) {
  if (!ver) return null;
  const m = String(ver).trim().match(/(\d+)\.(\d+)(?:\.(\d+))?/);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3] || 0)];
}

function compareVersions(a, b) {
  const ta = parseSemverTuple(a);
  const tb = parseSemverTuple(b);
  if (!ta || !tb) return null;
  for (let i = 0; i < 3; i++) {
    if (ta[i] < tb[i]) return -1;
    if (ta[i] > tb[i]) return 1;
  }
  return 0;
}

function appendJsonlRecords(ledgerPath, records) {
  fs.mkdirSync(path.dirname(ledgerPath), { recursive: true });
  const lines = records.map((r) => JSON.stringify(r)).join('\n') + '\n';
  fs.appendFileSync(ledgerPath, lines, 'utf8');
}

function nextSequentialId(prefix, existingIds) {
  let maxNum = 0;
  for (const id of existingIds) {
    const m = String(id).match(new RegExp(`^${prefix}(\\d+)$`));
    if (m) {
      const n = Number(m[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(4, '0')}`;
}

const FORWARD_CAUSAL_RELS = new Set(['PRODUCES', 'TRIGGERS']);

function detectCycles(nodeIds, outgoing) {
  // Check acyclicity on forward causal derivation edges (PRODUCES, TRIGGERS)
  // and independently on disposition edges (PRUNES, SUPERSEDES).
  // A node T may TRIGGER a fix N which PRUNES/SUPERSEDES T — that is valid
  // bidirectional provenance, not a causal derivation cycle.
  const errors = [];

  const checkSubset = (label, relFilter) => {
    const state = new Map(); // 0=unvisited, 1=visiting, 2=done
    const dfs = (u, stack) => {
      state.set(u, 1);
      const edges = (outgoing.get(u) || []).filter((e) => relFilter(e.rel));
      for (const e of edges) {
        const v = e.to;
        const st = state.get(v) || 0;
        if (st === 1) {
          const idx = stack.indexOf(v);
          const cyclePath = [...stack.slice(Math.max(0, idx)), v].join(' -> ');
          errors.push(`${label} cycle detected via ${e.id} (${e.rel}): ${cyclePath}`);
        } else if (st === 0) {
          dfs(v, [...stack, v]);
        }
      }
      state.set(u, 2);
    };
    for (const id of nodeIds) {
      if ((state.get(id) || 0) === 0) {
        dfs(id, [id]);
      }
    }
  };

  checkSubset('Causal', (rel) => FORWARD_CAUSAL_RELS.has(rel));
  checkSubset('Disposition', (rel) => !FORWARD_CAUSAL_RELS.has(rel));
  return errors;
}

function loadLedger(projectRoot) {
  const absRoot = path.resolve(projectRoot || process.cwd());
  const ledgerPath = getLedgerPath(absRoot);
  const exists = fs.existsSync(ledgerPath);
  const nodes = [];
  const edges = [];
  const nodeMap = new Map();
  const edgeIds = new Set();
  const incoming = new Map();
  const outgoing = new Map();
  const integrityErrors = [];

  if (exists) {
    const raw = normalizeLf(fs.readFileSync(ledgerPath, 'utf8'));
    const lines = raw.split('\n');
    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      let rec;
      try {
        rec = JSON.parse(trimmed);
      } catch (err) {
        integrityErrors.push(`Line ${idx + 1}: invalid JSON (${err.message})`);
        return;
      }
      if (!rec || typeof rec !== 'object' || Array.isArray(rec)) {
        integrityErrors.push(`Line ${idx + 1}: record must be a JSON object`);
        return;
      }
      if (rec.kind === 'node') {
        if (!rec.id) {
          integrityErrors.push(`Line ${idx + 1}: node missing id`);
          return;
        }
        if (!/^[A-Za-z0-9_-]+$/.test(String(rec.id))) {
          integrityErrors.push(`Line ${idx + 1}: node id '${rec.id}' contains disallowed characters`);
          return;
        }
        if (nodeMap.has(rec.id)) {
          integrityErrors.push(`Duplicate node id: ${rec.id}`);
          return;
        }
        if (!VALID_ROLES.includes(rec.role)) {
          integrityErrors.push(`Node ${rec.id}: invalid role '${rec.role}'`);
        }
        const nodeObj = {
          kind: 'node',
          id: String(rec.id),
          role: String(rec.role || ''),
          summary: String(rec.summary || ''),
          artifacts: parseArtifactsInput(rec.artifacts),
          status: String(rec.status || 'active'),
          ts: String(rec.ts || ''),
          effectiveStatus: 'active',
          dispositions: [],
        };
        if (rec.meta && typeof rec.meta === 'object') {
          nodeObj.meta = rec.meta;
        }
        nodes.push(nodeObj);
        nodeMap.set(nodeObj.id, nodeObj);
        incoming.set(nodeObj.id, []);
        outgoing.set(nodeObj.id, []);
      } else if (rec.kind === 'edge') {
        if (!rec.id) {
          integrityErrors.push(`Line ${idx + 1}: edge missing id`);
          return;
        }
        if (!/^[A-Za-z0-9_-]+$/.test(String(rec.id))) {
          integrityErrors.push(`Line ${idx + 1}: edge id '${rec.id}' contains disallowed characters`);
          return;
        }
        if (edgeIds.has(rec.id)) {
          integrityErrors.push(`Duplicate edge id: ${rec.id}`);
          return;
        }
        edgeIds.add(rec.id);
        if (!VALID_RELS.includes(rec.rel)) {
          integrityErrors.push(`Edge ${rec.id}: invalid rel '${rec.rel}'`);
        }
        const edgeObj = {
          kind: 'edge',
          id: String(rec.id),
          from: String(rec.from || ''),
          to: String(rec.to || ''),
          rel: String(rec.rel || ''),
          reason: String(rec.reason || ''),
          ts: String(rec.ts || ''),
        };
        edges.push(edgeObj);
      } else {
        integrityErrors.push(`Line ${idx + 1}: unknown record kind '${rec.kind}'`);
      }
    });
  }

  for (const e of edges) {
    if (!nodeMap.has(e.from)) {
      integrityErrors.push(`Edge ${e.id}: missing source node '${e.from}'`);
      continue;
    }
    if (!nodeMap.has(e.to)) {
      integrityErrors.push(`Edge ${e.id}: missing target node '${e.to}'`);
      continue;
    }
    if (e.from === e.to) {
      integrityErrors.push(`Edge ${e.id}: self-loop on '${e.from}'`);
      continue;
    }
    outgoing.get(e.from).push(e);
    incoming.get(e.to).push(e);

    if (e.rel === 'PRUNES' || e.rel === 'SUPERSEDES') {
      const targetNode = nodeMap.get(e.to);
      targetNode.dispositions.push({
        rel: e.rel,
        by: e.from,
        reason: e.reason || '',
        edgeId: e.id,
      });
      if (e.rel === 'PRUNES') {
        targetNode.effectiveStatus = 'pruned';
      } else if (e.rel === 'SUPERSEDES' && targetNode.effectiveStatus !== 'pruned') {
        targetNode.effectiveStatus = 'superseded';
      }
    }
  }

  const roots = [];
  const leaves = [];
  for (const n of nodes) {
    const inc = incoming.get(n.id) || [];
    const forwardInc = inc.filter((e) => FORWARD_CAUSAL_RELS.has(e.rel));
    const out = outgoing.get(n.id) || [];
    if (forwardInc.length === 0) {
      roots.push(n.id);
      if (!ROOT_ROLES.includes(n.role)) {
        integrityErrors.push(`Non-root node ${n.id} (${n.role}) has no upstream parent edge`);
      }
    }
    if (out.length === 0) {
      leaves.push(n.id);
    }
  }

  if (nodes.length > 0) {
    const cycleErrors = detectCycles(nodes.map((n) => n.id), outgoing);
    integrityErrors.push(...cycleErrors);
  }

  return {
    exists,
    path: ledgerPath,
    nodes,
    edges,
    nodeMap,
    incoming,
    outgoing,
    roots,
    leaves,
    integrityErrors,
  };
}

function wouldCreateCycle(loaded, fromIds, toId, rel = 'TRIGGERS') {
  const fromSet = new Set(fromIds);
  if (fromSet.has(toId)) return true;
  const isForward = FORWARD_CAUSAL_RELS.has(rel);
  const visited = new Set();
  const queue = [toId];
  while (queue.length > 0) {
    const cur = queue.shift();
    if (visited.has(cur)) continue;
    visited.add(cur);
    if (fromSet.has(cur)) return true;
    for (const e of loaded.outgoing.get(cur) || []) {
      if (FORWARD_CAUSAL_RELS.has(e.rel) !== isForward) continue;
      if (!visited.has(e.to)) queue.push(e.to);
    }
  }
  return false;
}

function initLedger({
  projectRoot,
  mode = 'greenfield',
  summary = '',
  detectedVersion = '',
  artifacts = [],
  migrationSummary = '',
  force = false,
}) {
  const absRoot = path.resolve(projectRoot || process.cwd());
  const ledgerPath = getLedgerPath(absRoot);
  if (!['greenfield', 'legacy-migrate', 'legacy-lightweight'].includes(mode)) {
    throw new Error(`Invalid init mode '${mode}'. Expected greenfield | legacy-migrate | legacy-lightweight.`);
  }
  if (fs.existsSync(ledgerPath) && fs.readFileSync(ledgerPath, 'utf8').trim().length > 0 && !force) {
    throw new Error(`Causal ledger already exists at ${ledgerPath}. Pass force=true to overwrite.`);
  }
  if (force && fs.existsSync(ledgerPath)) {
    fs.unlinkSync(ledgerPath);
  }

  const ts = new Date().toISOString();
  const normArtifacts = parseArtifactsInput(artifacts);
  const createdNodes = [];
  const createdEdges = [];

  if (mode === 'greenfield') {
    const rootNode = {
      kind: 'node',
      id: 'C0001',
      role: 'origin_design',
      summary: summary || 'Initial project architecture and design intent',
      artifacts: normArtifacts,
      status: 'active',
      ts,
    };
    createdNodes.push(rootNode);
    appendJsonlRecords(ledgerPath, [rootNode]);
  } else if (mode === 'legacy-lightweight') {
    const baseNode = {
      kind: 'node',
      id: 'C0001',
      role: 'legacy_baseline',
      summary:
        summary ||
        `Pre-existing project baseline${detectedVersion ? ` (${detectedVersion})` : ''}; mounted lightweight causal ledger without structural rewrite`,
      artifacts: normArtifacts,
      status: 'active',
      ts,
      ...(detectedVersion ? { meta: { detectedVersion } } : {}),
    };
    createdNodes.push(baseNode);
    appendJsonlRecords(ledgerPath, [baseNode]);
  } else if (mode === 'legacy-migrate') {
    const curVer = resolveCurrentAgentLogicVersion();
    const baseNode = {
      kind: 'node',
      id: 'C0001',
      role: 'legacy_baseline',
      summary:
        summary ||
        `Legacy project baseline before ${curVer} onboarding${detectedVersion ? ` (detected: ${detectedVersion})` : ''}`,
      artifacts: [],
      status: 'active',
      ts,
      ...(detectedVersion ? { meta: { detectedVersion, targetVersion: curVer } } : { meta: { targetVersion: curVer } }),
    };
    const migNode = {
      kind: 'node',
      id: 'C0002',
      role: 'migration_design',
      summary: migrationSummary || `Reorganize and onboard project onto AgentLogic ${curVer} with causal traceability`,
      artifacts: normArtifacts,
      status: 'active',
      ts,
    };
    const migEdge = {
      kind: 'edge',
      id: 'E0001',
      from: 'C0001',
      to: 'C0002',
      rel: 'TRIGGERS',
      reason: `User opted to normalize legacy project into ${curVer} governance and track migration causality`,
      ts,
    };
    createdNodes.push(baseNode, migNode);
    createdEdges.push(migEdge);
    appendJsonlRecords(ledgerPath, [baseNode, migNode, migEdge]);
  }

  return {
    path: ledgerPath,
    mode,
    nodes: createdNodes,
    edges: createdEdges,
  };
}

function recordNode({ projectRoot, role, summary, from, rel = 'PRODUCES', reason = '', artifacts = [] }) {
  const absRoot = path.resolve(projectRoot || process.cwd());
  if (!VALID_ROLES.includes(role)) {
    throw new Error(`Invalid node role '${role}'. Valid roles: ${VALID_ROLES.join(', ')}`);
  }
  if (!summary || !String(summary).trim()) {
    throw new Error('Node summary is required.');
  }
  if (!FORWARD_CAUSAL_RELS.has(rel)) {
    throw new Error(`Invalid record edge relation '${rel}'. Use PRODUCES or TRIGGERS (use prune/supersede for disposition edges).`);
  }

  const loaded = loadLedger(absRoot);
  if (!loaded.exists || loaded.nodes.length === 0) {
    if (!ROOT_ROLES.includes(role)) {
      throw new Error(`Causal ledger is empty at ${loaded.path}. Initialize it first with init.`);
    }
  }

  const fromIds = parseParentIds(from);
  if (!ROOT_ROLES.includes(role) && fromIds.length === 0) {
    throw new Error(`Non-root role '${role}' requires at least one upstream parent id via --from.`);
  }
  for (const pid of fromIds) {
    if (!loaded.nodeMap.has(pid)) {
      throw new Error(`Upstream parent node '${pid}' does not exist in ${loaded.path}.`);
    }
  }

  const ts = new Date().toISOString();
  const nodeId = nextSequentialId('C', loaded.nodeMap.keys());
  const nodeObj = {
    kind: 'node',
    id: nodeId,
    role,
    summary: String(summary).trim(),
    artifacts: parseArtifactsInput(artifacts),
    status: 'active',
    ts,
  };

  const existingEdgeIds = new Set(loaded.edges.map((e) => e.id));
  const newEdges = [];
  for (const pid of fromIds) {
    const eid = nextSequentialId('E', existingEdgeIds);
    existingEdgeIds.add(eid);
    newEdges.push({
      kind: 'edge',
      id: eid,
      from: pid,
      to: nodeId,
      rel,
      reason: String(reason || '').trim(),
      ts,
    });
  }

  appendJsonlRecords(loaded.path, [nodeObj, ...newEdges]);
  return { node: nodeObj, edges: newEdges, path: loaded.path };
}

function linkNodes({ projectRoot, from, to, rel, reason = '' }) {
  const absRoot = path.resolve(projectRoot || process.cwd());
  if (!VALID_RELS.includes(rel)) {
    throw new Error(`Invalid relation '${rel}'. Valid relations: ${VALID_RELS.join(', ')}`);
  }
  const loaded = loadLedger(absRoot);
  if (!loaded.exists) {
    throw new Error(`Missing causal ledger at ${loaded.path}.`);
  }
  if (!loaded.nodeMap.has(from)) {
    throw new Error(`Source node '${from}' does not exist.`);
  }
  if (!loaded.nodeMap.has(to)) {
    throw new Error(`Target node '${to}' does not exist.`);
  }
  if (from === to) {
    throw new Error(`Self-loop edge is forbidden ('${from}' -> '${to}').`);
  }
  if (wouldCreateCycle(loaded, [from], to, rel)) {
    throw new Error(`Linking '${from}' --${rel}--> '${to}' would introduce a causal cycle.`);
  }

  const eid = nextSequentialId('E', loaded.edges.map((e) => e.id));
  const edgeObj = {
    kind: 'edge',
    id: eid,
    from,
    to,
    rel,
    reason: String(reason || '').trim(),
    ts: new Date().toISOString(),
  };
  appendJsonlRecords(loaded.path, [edgeObj]);
  return { edge: edgeObj, path: loaded.path };
}

function pruneEffect({ projectRoot, target, summary, reason, from = '', artifacts = [] }) {
  const absRoot = path.resolve(projectRoot || process.cwd());
  if (!target) throw new Error('Target node id (--target) is required for prune.');
  if (!reason || !String(reason).trim()) throw new Error('Prune reason (--reason) is required.');
  const loaded = loadLedger(absRoot);
  if (!loaded.nodeMap.has(target)) {
    throw new Error(`Target node '${target}' does not exist.`);
  }

  const rawFrom = String(from || '').trim();
  const triggerParents = parseParentIds(rawFrom || target);
  if (triggerParents.length === 0) {
    throw new Error('Action requires at least one valid upstream node.');
  }
  for (const pid of triggerParents) {
    if (!loaded.nodeMap.has(pid)) {
      throw new Error(`Upstream node '${pid}' does not exist.`);
    }
  }

  const ts = new Date().toISOString();
  const nodeId = nextSequentialId('C', loaded.nodeMap.keys());
  const cleanupNode = {
    kind: 'node',
    id: nodeId,
    role: 'cleanup_design',
    summary: String(summary || `Prune unwanted outcome ${target}: ${reason}`).trim(),
    artifacts: parseArtifactsInput(artifacts),
    status: 'active',
    ts,
  };

  const existingEdgeIds = new Set(loaded.edges.map((e) => e.id));
  const records = [cleanupNode];
  const createdEdges = [];

  for (const pid of triggerParents) {
    const trigId = nextSequentialId('E', existingEdgeIds);
    existingEdgeIds.add(trigId);
    const trigEdge = {
      kind: 'edge',
      id: trigId,
      from: pid,
      to: nodeId,
      rel: 'TRIGGERS',
      reason: `Unwanted outcome ${target} triggered cleanup`,
      ts,
    };
    records.push(trigEdge);
    createdEdges.push(trigEdge);
  }

  const pruneId = nextSequentialId('E', existingEdgeIds);
  existingEdgeIds.add(pruneId);
  const pruneEdge = {
    kind: 'edge',
    id: pruneId,
    from: nodeId,
    to: target,
    rel: 'PRUNES',
    reason: String(reason).trim(),
    ts,
  };
  records.push(pruneEdge);
  createdEdges.push(pruneEdge);

  appendJsonlRecords(loaded.path, records);
  return { node: cleanupNode, edges: createdEdges, prunedTarget: target, path: loaded.path };
}

function supersedeEffect({
  projectRoot,
  target,
  summary,
  reason,
  from = '',
  role = 'refactor_design',
  artifacts = [],
}) {
  const absRoot = path.resolve(projectRoot || process.cwd());
  if (!target) throw new Error('Target node id (--target) is required for supersede.');
  if (!summary || !String(summary).trim()) throw new Error('Replacement summary (--summary) is required.');
  if (!reason || !String(reason).trim()) throw new Error('Supersede reason (--reason) is required.');
  if (!VALID_ROLES.includes(role) || ROOT_ROLES.includes(role)) {
    throw new Error(`Invalid replacement role '${role}'.`);
  }

  const loaded = loadLedger(absRoot);
  if (!loaded.nodeMap.has(target)) {
    throw new Error(`Target node '${target}' does not exist.`);
  }
  const rawFrom = String(from || '').trim();
  const triggerParents = parseParentIds(rawFrom || target);
  if (triggerParents.length === 0) {
    throw new Error('Action requires at least one valid upstream node.');
  }
  for (const pid of triggerParents) {
    if (!loaded.nodeMap.has(pid)) {
      throw new Error(`Upstream node '${pid}' does not exist.`);
    }
  }

  const ts = new Date().toISOString();
  const nodeId = nextSequentialId('C', loaded.nodeMap.keys());
  const replacementNode = {
    kind: 'node',
    id: nodeId,
    role,
    summary: String(summary).trim(),
    artifacts: parseArtifactsInput(artifacts),
    status: 'active',
    ts,
  };

  const existingEdgeIds = new Set(loaded.edges.map((e) => e.id));
  const records = [replacementNode];
  const createdEdges = [];

  for (const pid of triggerParents) {
    const trigId = nextSequentialId('E', existingEdgeIds);
    existingEdgeIds.add(trigId);
    const trigEdge = {
      kind: 'edge',
      id: trigId,
      from: pid,
      to: nodeId,
      rel: 'TRIGGERS',
      reason: `Superseded outcome ${target} triggered redesign`,
      ts,
    };
    records.push(trigEdge);
    createdEdges.push(trigEdge);
  }

  const supId = nextSequentialId('E', existingEdgeIds);
  existingEdgeIds.add(supId);
  const supEdge = {
    kind: 'edge',
    id: supId,
    from: nodeId,
    to: target,
    rel: 'SUPERSEDES',
    reason: String(reason).trim(),
    ts,
  };
  records.push(supEdge);
  createdEdges.push(supEdge);

  appendJsonlRecords(loaded.path, records);
  return { node: replacementNode, edges: createdEdges, supersededTarget: target, path: loaded.path };
}

function artifactMatches(pattern, candidate) {
  const p = normalizeArtifactPath(pattern);
  const c = normalizeArtifactPath(candidate);
  if (!p || !c) return false;
  if (p === c) return true;
  if (p.endsWith('/') && c.startsWith(p)) return true;
  if (!p.endsWith('/') && c.startsWith(`${p}/`)) return true;
  return false;
}

function traceCausal({ projectRoot, nodeId = '', artifact = '', maxDepth = 10 }) {
  const absRoot = path.resolve(projectRoot || process.cwd());
  const loaded = loadLedger(absRoot);
  if (!loaded.exists || loaded.nodes.length === 0) {
    return {
      exists: loaded.exists,
      seeds: [],
      nodes: [],
      edges: [],
      text: 'No causal ledger entries found.',
    };
  }

  const seeds = [];
  if (nodeId) {
    if (loaded.nodeMap.has(nodeId)) seeds.push(nodeId);
  } else if (artifact) {
    const q = normalizeArtifactPath(artifact);
    for (const n of loaded.nodes) {
      if (n.artifacts.some((a) => artifactMatches(a, q) || artifactMatches(q, a) || a.includes(q))) {
        seeds.push(n.id);
      }
    }
  } else {
    throw new Error('trace requires --id <nodeId> or --artifact <path>.');
  }

  const included = new Set();
  const includedEdges = new Map();

  const walkDirection = (startIds, dir) => {
    const visited = new Set();
    const queue = startIds.map((id) => ({ id, depth: 0 }));
    while (queue.length > 0) {
      const { id, depth } = queue.shift();
      if (visited.has(id)) continue;
      visited.add(id);
      included.add(id);
      if (depth >= maxDepth) continue;
      const adj = dir === 'up' ? loaded.incoming.get(id) || [] : loaded.outgoing.get(id) || [];
      for (const e of adj) {
        includedEdges.set(e.id, e);
        const nextId = dir === 'up' ? e.from : e.to;
        if (!visited.has(nextId)) {
          queue.push({ id: nextId, depth: depth + 1 });
        }
      }
    }
  };

  walkDirection(seeds, 'up');
  walkDirection(seeds, 'down');

  const subNodes = loaded.nodes.filter((n) => included.has(n.id));
  const subEdges = loaded.edges.filter((e) => includedEdges.has(e.id));

  const lines = [`Causal Trace (seeds: ${seeds.join(', ') || 'none'})`];
  for (const n of subNodes) {
    const tag = seeds.includes(n.id) ? ' *SEED*' : '';
    const art = n.artifacts.length ? ` [${n.artifacts.join(', ')}]` : '';
    lines.push(`- ${n.id} [${n.role}|${n.effectiveStatus}]${tag}: ${n.summary}${art}`);
    for (const d of n.dispositions) {
      lines.push(`    ! ${d.rel} by ${d.by}${d.reason ? `: ${d.reason}` : ''}`);
    }
    for (const e of loaded.outgoing.get(n.id) || []) {
      if (includedEdges.has(e.id)) {
        lines.push(`    --${e.rel}--> ${e.to}${e.reason ? ` (${e.reason})` : ''}`);
      }
    }
  }

  return {
    exists: loaded.exists,
    seeds,
    nodes: subNodes,
    edges: subEdges,
    text: lines.join('\n'),
  };
}

function renderTree({ projectRoot, format = 'text' }) {
  const absRoot = path.resolve(projectRoot || process.cwd());
  const loaded = loadLedger(absRoot);

  if (format === 'json') {
    return {
      format: 'json',
      data: {
        exists: loaded.exists,
        path: loaded.path,
        roots: loaded.roots,
        leaves: loaded.leaves,
        integrityErrors: loaded.integrityErrors,
        nodes: loaded.nodes,
        edges: loaded.edges,
      },
      text: JSON.stringify(
        {
          exists: loaded.exists,
          roots: loaded.roots,
          leaves: loaded.leaves,
          integrityErrors: loaded.integrityErrors,
          nodes: loaded.nodes,
          edges: loaded.edges,
        },
        null,
        2
      ),
    };
  }

  if (format === 'mermaid') {
    const lines = ['flowchart TD'];
    for (const n of loaded.nodes) {
      const safeSummary = n.summary.replace(/[\r\n]+/g, ' ').replace(/"/g, "'").slice(0, 72);
      const label = `${n.id}: [${n.role}] ${safeSummary}`;
      const cls =
        n.effectiveStatus === 'pruned'
          ? 'pruned'
          : n.effectiveStatus === 'superseded'
            ? 'superseded'
            : 'active';
      lines.push(`    ${n.id}["${label}"]:::${cls}`);
    }
    for (const e of loaded.edges) {
      lines.push(`    ${e.from} -->|${e.rel}| ${e.to}`);
    }
    lines.push(
      '    classDef active fill:#dcfce7,stroke:#15803d,color:#14532d,stroke-width:1.5px',
      '    classDef pruned fill:#fee2e2,stroke:#b91c1c,color:#7f1d1d,stroke-dasharray:4 2',
      '    classDef superseded fill:#fef3c7,stroke:#b45309,color:#78350f,stroke-dasharray:4 2'
    );
    return { format: 'mermaid', text: lines.join('\n') };
  }

  if (!loaded.exists || loaded.nodes.length === 0) {
    return { format: 'text', text: 'Causal ledger is empty or not initialized.' };
  }

  const lines = [
    `Project Causal Tree (${loaded.nodes.length} nodes, ${loaded.edges.length} edges, roots: ${loaded.roots.join(', ')})`,
  ];
  const expanded = new Set();
  const walk = (nodeId, prefix, edgeLabel, pathVisited) => {
    const n = loaded.nodeMap.get(nodeId);
    if (!n) return;
    const art = n.artifacts.length ? ` [${n.artifacts.join(', ')}]` : '';
    const relTag = edgeLabel ? `${edgeLabel} ` : '';
    if (pathVisited.has(nodeId)) {
      const marker = edgeLabel && /PRUNES|SUPERSEDES/.test(edgeLabel) ? `[${n.role}|${n.effectiveStatus}]` : '(cycle ref)';
      lines.push(`${prefix}${relTag}${n.id} ${marker}`);
      return;
    }
    if (expanded.has(nodeId)) {
      lines.push(`${prefix}${relTag}${n.id} [${n.role}|${n.effectiveStatus}] (see above)`);
      return;
    }
    expanded.add(nodeId);
    lines.push(`${prefix}${relTag}${n.id} [${n.role}|${n.effectiveStatus}]: ${n.summary}${art}`);
    for (const d of n.dispositions) {
      lines.push(`${prefix}  ! ${d.rel} by ${d.by}${d.reason ? `: ${d.reason}` : ''}`);
    }
    const nextPath = new Set(pathVisited);
    nextPath.add(nodeId);
    for (const e of loaded.outgoing.get(nodeId) || []) {
      walk(e.to, `${prefix}  `, `--${e.rel}-->`, nextPath);
    }
  };

  for (const r of loaded.roots) {
    walk(r, '', '', new Set());
  }
  for (const n of loaded.nodes) {
    if (!expanded.has(n.id)) {
      walk(n.id, '', '(disconnected)', new Set());
    }
  }
  if (loaded.integrityErrors.length > 0) {
    lines.push('', 'Integrity Errors:');
    for (const err of loaded.integrityErrors) lines.push(`- ${err}`);
  }
  return { format: 'text', text: lines.join('\n') };
}

function detectProjectLogic({ projectRoot, currentVersion }) {
  const absRoot = path.resolve(projectRoot || process.cwd());
  const curVer = resolveCurrentAgentLogicVersion(currentVersion);
  const existsDir = fs.existsSync(absRoot) && fs.statSync(absRoot).isDirectory();
  const entries = existsDir ? fs.readdirSync(absRoot) : [];
  const meaningfulEntries = entries.filter((name) => name !== '.git');

  let detectedVersion = null;
  let detectedPrecision = 0;
  let hasAgentLogicTraces = false;
  const traceMarkers = [];

  const localManifest = readJsonSafe(path.join(absRoot, 'manifest.json'));
  if (localManifest && localManifest.name === 'AgentLogic' && typeof localManifest.current_version === 'string') {
    hasAgentLogicTraces = true;
    detectedVersion = localManifest.current_version.trim();
    detectedPrecision = 3;
    traceMarkers.push('manifest.json');
  }

  for (const rel of ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', 'AGENTLOGIC.md', '.cmap/root.cmap']) {
    const head = readTextHeadSafe(path.join(absRoot, ...rel.split('/')), 8192);
    if (!head) continue;
    const mentionsAgentLogic = /AgentLogic|@agentlogic\/|MANDATORY LOGIC GATE|@cmap\/1/i.test(head);
    if (mentionsAgentLogic) {
      hasAgentLogicTraces = true;
      traceMarkers.push(rel);
      if (!detectedVersion) {
        const anchoredVer = head.match(/(?:AgentLogic[^\r\n]{0,32}?\b(V\d+\.\d+\.\d+)\b|\bversion\s*=\s*(V\d+\.\d+\.\d+)\b)/i);
        const anchoredMinor = head.match(/(?:AgentLogic[^\r\n]{0,32}?\b(V\d+\.\d+)\b|@agentlogic\/(\d+\.\d+(?:\.\d+)?))/i);
        if (anchoredVer) {
          detectedVersion = (anchoredVer[1] || anchoredVer[2]).toUpperCase();
          detectedPrecision = 3;
        } else if (anchoredMinor) {
          const rawV = anchoredMinor[1] || `V${anchoredMinor[2]}`;
          detectedVersion = rawV.toUpperCase();
          detectedPrecision = rawV.split('.').length >= 3 ? 3 : 2;
        }
      }
    }
  }

  for (const marker of ['.agentlogic', 'PROJECT_MAP.md', 'CODE_MAP.md']) {
    if (fs.existsSync(path.join(absRoot, marker))) {
      hasAgentLogicTraces = true;
      traceMarkers.push(marker);
    }
  }

  const loaded = loadLedger(absRoot);
  const activeCount = loaded.nodes.filter((n) => n.effectiveStatus === 'active').length;
  const prunedCount = loaded.nodes.filter((n) => n.effectiveStatus === 'pruned').length;
  const supersededCount = loaded.nodes.filter((n) => n.effectiveStatus === 'superseded').length;
  const hasCausalLedger = loaded.exists && loaded.nodes.length > 0;

  let projectState = 'non_agentlogic';
  if (!existsDir || meaningfulEntries.length === 0) {
    projectState = 'empty_project';
  } else if (hasAgentLogicTraces) {
    let cmp = -1;
    if (detectedVersion) {
      if (detectedPrecision === 2) {
        const ta = parseSemverTuple(detectedVersion);
        const tb = parseSemverTuple(curVer);
        if (ta && tb) {
          cmp = ta[0] !== tb[0] ? (ta[0] > tb[0] ? 1 : -1) : (ta[1] >= tb[1] ? 0 : -1);
        }
      } else {
        cmp = compareVersions(detectedVersion, curVer);
      }
    }
    if (cmp !== null && cmp >= 0) {
      projectState = 'current_logic';
    } else {
      projectState = 'legacy_agentlogic';
    }
  }

  const needsAdoptionPrompt =
    !hasCausalLedger && (projectState === 'legacy_agentlogic' || projectState === 'non_agentlogic');

  const adoptionOptions = needsAdoptionPrompt
    ? [
        {
          id: 'A',
          mode: 'legacy-migrate',
          label: `Reorganize/upgrade to latest AgentLogic (${curVer}) and record entire migration from legacy_baseline in .cmap/causal.jsonl`,
        },
        {
          id: 'B',
          mode: 'legacy-lightweight',
          label: 'Keep existing project structure as-is and mount lightweight .cmap/causal.jsonl starting from legacy_baseline',
        },
        {
          id: 'C',
          mode: 'skip',
          label: 'Read-only inspection only (do not modify files or initialize causal ledger)',
        },
      ]
    : [];

  return {
    projectRoot: absRoot,
    projectState,
    detectedVersion,
    currentVersion: curVer,
    traceMarkers,
    hasCausalLedger: loaded.exists && loaded.nodes.length > 0,
    ledgerStats: {
      nodes: loaded.nodes.length,
      edges: loaded.edges.length,
      active: activeCount,
      pruned: prunedCount,
      superseded: supersededCount,
      integrityErrors: loaded.integrityErrors.length,
    },
    needsAdoptionPrompt,
    adoptionOptions,
  };
}

function getGitChangedFiles(projectRoot) {
  try {
    const out = execFileSync('git', ['status', '--porcelain', '-uall'], {
      cwd: projectRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const files = [];
    for (const line of normalizeLf(out).split('\n')) {
      if (!line.trim()) continue;
      const body = line.slice(3).trim();
      const arrowIdx = body.indexOf(' -> ');
      const rel = arrowIdx >= 0 ? body.slice(arrowIdx + 4).trim() : body;
      const norm = normalizeArtifactPath(rel.replace(/^"|"$/g, ''));
      if (norm) files.push(norm);
    }
    return files;
  } catch {
    return [];
  }
}

function checkLedger({ projectRoot, changedFiles = [], useGitDiff = false, strict = false }) {
  const absRoot = path.resolve(projectRoot || process.cwd());
  const loaded = loadLedger(absRoot);
  const orphanNodes = loaded.nodes
    .filter((n) => !ROOT_ROLES.includes(n.role) && (loaded.incoming.get(n.id) || []).filter((e) => FORWARD_CAUSAL_RELS.has(e.rel)).length === 0)
    .map((n) => n.id);

  let targets = parseArtifactsInput(changedFiles);
  if (useGitDiff) {
    for (const f of getGitChangedFiles(absRoot)) {
      if (!targets.includes(f)) targets.push(f);
    }
  }
  targets = targets.filter((f) => !f.startsWith('.cmap/'));

  const activeArtifacts = [];
  for (const n of loaded.nodes) {
    if (n.effectiveStatus !== 'active') continue;
    for (const a of n.artifacts) {
      activeArtifacts.push(a);
    }
  }

  const uncoveredFiles = [];
  if (targets.length > 0) {
    for (const file of targets) {
      const covered = activeArtifacts.some((art) => artifactMatches(art, file));
      if (!covered) uncoveredFiles.push(file);
    }
  }

  const hasErrors =
    !loaded.exists ||
    loaded.nodes.length === 0 ||
    loaded.integrityErrors.length > 0 ||
    orphanNodes.length > 0 ||
    uncoveredFiles.length > 0;

  return {
    ok: strict ? !hasErrors : loaded.integrityErrors.length === 0 && orphanNodes.length === 0,
    strict,
    exists: loaded.exists,
    path: loaded.path,
    integrityErrors: loaded.integrityErrors,
    orphanNodes,
    checkedFiles: targets,
    uncoveredFiles,
    stats: {
      nodes: loaded.nodes.length,
      edges: loaded.edges.length,
      active: loaded.nodes.filter((n) => n.effectiveStatus === 'active').length,
      pruned: loaded.nodes.filter((n) => n.effectiveStatus === 'pruned').length,
      superseded: loaded.nodes.filter((n) => n.effectiveStatus === 'superseded').length,
    },
  };
}

function parseCliArgs(argv) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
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

function runCli(argv) {
  const { cmd, flags } = parseCliArgs(argv);
  const projectRoot = path.resolve(flags.project || flags.root || process.cwd());

  if (cmd === 'detect') {
    const res = detectProjectLogic({ projectRoot, currentVersion: flags.version });
    console.log(JSON.stringify(res, null, 2));
    return res;
  }

  if (cmd === 'init') {
    const res = initLedger({
      projectRoot,
      mode: flags.mode || 'greenfield',
      summary: flags.summary || '',
      detectedVersion: flags['detected-version'] || '',
      artifacts: flags.artifacts || '',
      migrationSummary: flags['migration-summary'] || '',
      force: Boolean(flags.force),
    });
    console.log(JSON.stringify(res, null, 2));
    return res;
  }

  if (cmd === 'record') {
    const res = recordNode({
      projectRoot,
      role: flags.role || 'outcome',
      summary: flags.summary || '',
      from: flags.from || '',
      rel: flags.rel || 'PRODUCES',
      reason: flags.reason || '',
      artifacts: flags.artifacts || '',
    });
    console.log(JSON.stringify(res, null, 2));
    return res;
  }

  if (cmd === 'link') {
    const res = linkNodes({
      projectRoot,
      from: flags.from || '',
      to: flags.to || '',
      rel: flags.rel || '',
      reason: flags.reason || '',
    });
    console.log(JSON.stringify(res, null, 2));
    return res;
  }

  if (cmd === 'prune') {
    const res = pruneEffect({
      projectRoot,
      target: flags.target || '',
      summary: flags.summary || '',
      reason: flags.reason || '',
      from: flags.from || '',
      artifacts: flags.artifacts || '',
    });
    console.log(JSON.stringify(res, null, 2));
    return res;
  }

  if (cmd === 'supersede') {
    const res = supersedeEffect({
      projectRoot,
      target: flags.target || '',
      summary: flags.summary || '',
      reason: flags.reason || '',
      from: flags.from || '',
      role: flags.role || 'refactor_design',
      artifacts: flags.artifacts || '',
    });
    console.log(JSON.stringify(res, null, 2));
    return res;
  }

  if (cmd === 'trace') {
    const res = traceCausal({
      projectRoot,
      nodeId: flags.id || '',
      artifact: flags.artifact || '',
      maxDepth: flags['max-depth'] ? Number(flags['max-depth']) : 10,
    });
    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log(res.text);
    }
    return res;
  }

  if (cmd === 'tree') {
    const format = flags.format || (flags.json ? 'json' : 'text');
    const res = renderTree({ projectRoot, format });
    console.log(res.text);
    return res;
  }

  if (cmd === 'check') {
    const res = checkLedger({
      projectRoot,
      changedFiles: flags['changed-files'] || '',
      useGitDiff: Boolean(flags['git-diff']),
      strict: Boolean(flags.strict),
    });
    console.log(JSON.stringify(res, null, 2));
    if (!res.ok) {
      process.exitCode = 1;
    }
    return res;
  }

  console.log(
    'Usage: node scripts/causal-ledger.js <detect|init|record|link|prune|supersede|trace|tree|check> --project <dir> [options]'
  );
  return null;
}

if (require.main === module) {
  try {
    runCli(process.argv.slice(2));
  } catch (err) {
    console.error(`ERROR: ${err.message}`);
    process.exit(1);
  }
}

module.exports = {
  VALID_ROLES,
  ROOT_ROLES,
  VALID_RELS,
  getLedgerPath,
  loadLedger,
  detectProjectLogic,
  initLedger,
  recordNode,
  linkNodes,
  pruneEffect,
  supersedeEffect,
  traceCausal,
  renderTree,
  checkLedger,
  runCli,
};
