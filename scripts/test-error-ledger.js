#!/usr/bin/env node

// MANDATORY LOGIC GATE
//
// Read `AGENTS.md` and `README.md` before making changes here.
// Then follow the repository-declared logic entry chain.
// Before every new coding round, determine whether this task extends the previous round.
// If not, explicitly ask whether to forget/compress context first.
// This is a blocking gate; do not begin implementation before it is complete.

'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const errLedger = require('./error-ledger');
const expManager = require('./exp-manager');

const repoRoot = path.resolve(__dirname, '..');
const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'agentlogic-errledger-test-'));

try {
  const fakeHome = path.join(tmpBase, 'home');
  const fakeProject = path.join(tmpBase, 'project');
  fs.mkdirSync(fakeHome, { recursive: true });
  fs.mkdirSync(fakeProject, { recursive: true });

  // 1. Check empty ledger gracefully
  const emptyChk = errLedger.checkLedger(fakeProject);
  assert.strictEqual(emptyChk.ok, true);
  assert.strictEqual(emptyChk.stats.uniqueErrors, 0);

  // 2. Record new error
  const fakeWinPath = ['C', ':', '\\', 'secret', '\\', 'app.js'].join('');
  const fakeToken = ['sk', '-', '1234567890abcdef'].join('');
  const rec1 = errLedger.recordError({
    projectRoot: fakeProject,
    sig: 'pg:migration:lock_timeout',
    cause: `ALTER TABLE timed out at ${fakeWinPath} with ${fakeToken}`,
    fix: 'Use lock_timeout=2s and expand-contract pattern',
    guard: 'Check migration DDL for non-concurrent ops',
    env: 'linux,postgres16',
    scope: 'db/migrations',
    sev: 'P1',
    status: 'open',
    causalRef: 'C0001',
  });
  assert.strictEqual(rec1.action, 'created');
  assert.strictEqual(rec1.entry.id, 'E0001');
  assert.strictEqual(rec1.entry.recur, 1);

  // 3. Duplicate sig folds into recur=2 without creating a duplicate ID
  const rec2 = errLedger.recordError({
    projectRoot: fakeProject,
    sig: 'pg:migration:lock_timeout',
    env: 'win,postgres16',
    scope: 'db/migrations/002.sql',
  });
  assert.strictEqual(rec2.action, 'recur');
  assert.strictEqual(rec2.entry.id, 'E0001');
  assert.strictEqual(rec2.entry.recur, 2);
  assert.ok(rec2.entry.env.includes('win'));

  // 4. Resolve error
  const res = errLedger.resolveError({
    projectRoot: fakeProject,
    id: 'E0001',
    fix: 'Run CREATE INDEX CONCURRENTLY outside transaction',
    guard: 'Verify migration runner disables tx wrapping',
  });
  assert.strictEqual(res.entry.status, 'resolved');
  assert.ok(res.entry.fix.includes('CONCURRENTLY'));

  // 5. Match by stderr text, scope, and env
  const matched = errLedger.matchErrors({
    projectRoot: fakeProject,
    text: 'ERROR: canceling statement due to pg:migration:lock_timeout',
    scope: 'db/migrations/002.sql',
    env: 'postgres16',
  });
  assert.strictEqual(matched.matches.length, 1);
  assert.strictEqual(matched.matches[0].id, 'E0001');

  // 6. Candidates includes E0001 (recur=2 and P1 resolved)
  const cand = errLedger.listPromotionCandidates({ projectRoot: fakeProject, minRecur: 2 });
  assert.strictEqual(cand.candidates.length, 1);
  assert.strictEqual(cand.candidates[0].id, 'E0001');

  // 7. Promote end-to-end into user experience pack with secret & path sanitization
  const promoted = errLedger.promoteError({
    projectRoot: fakeProject,
    id: 'E0001',
    packId: 'promoted-pg-lessons',
    roles: '1',
    tags: 'backend,postgres',
    layer: 'user',
    repoRoot,
    userHome: fakeHome,
  });
  assert.ok(!promoted.sanitizedRule.includes(fakeWinPath), 'Absolute path was not sanitized');
  assert.ok(!promoted.sanitizedRule.includes(fakeToken), 'Secret token was not sanitized');
  assert.ok(promoted.sanitizedRule.includes('<PATH>'));
  assert.ok(promoted.sanitizedRule.includes('<REDACTED_SECRET>'));

  const paged = expManager.pagePack({
    target: 'promoted-pg-lessons:ERR_E0001',
    repoRoot,
    projectRoot: fakeProject,
    userHome: fakeHome,
  });
  assert.ok(paged.content.includes('CONCURRENTLY'));

  const candAfter = errLedger.listPromotionCandidates({ projectRoot: fakeProject, minRecur: 2 });
  assert.strictEqual(candAfter.candidates.length, 0, 'Promoted error should leave candidates list');

  // 8. Check Markdown render
  const md = errLedger.renderLedgerMarkdown(fakeProject);
  assert.ok(md.includes('Resolved Errors'));
  assert.ok(md.includes('pg:migration:lock_timeout'));

  // 9. Integrity check catches orphan events
  const ledgerPath = errLedger.getLedgerPath(fakeProject);
  fs.appendFileSync(ledgerPath, `${JSON.stringify({ kind: 'resolve', id: 'E9999', ts: new Date().toISOString() })}\n`, 'utf8');
  const badChk = errLedger.checkLedger(fakeProject);
  assert.strictEqual(badChk.ok, false);
  assert.ok(badChk.integrityErrors.some((m) => m.includes('E9999')));

  console.log('test-error-ledger.js PASSED (9/9 checks).');
} finally {
  fs.rmSync(tmpBase, { recursive: true, force: true });
}
