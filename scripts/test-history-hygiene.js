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
const path = require('path');
const os = require('os');
const http = require('http');
const { execFile } = require('child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const HYGIENE_SCRIPT = path.join(REPO_ROOT, 'scripts', 'history-hygiene.js');
const SESSION_HOOK_SOURCE = path.join(REPO_ROOT, 'adapters', 'antigravity', 'session-start-hook.js');

function setFileMtimeDaysAgo(filePath, daysAgo) {
  const dt = new Date(Date.now() - daysAgo * 86400 * 1000);
  fs.utimesSync(filePath, dt, dt);
}

function writeAndAge(filePath, content, daysAgo) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  setFileMtimeDaysAgo(filePath, daysAgo);
}

function runHygiene(args, extraEnv) {
  return new Promise((resolve, reject) => {
    execFile(
      process.execPath,
      [HYGIENE_SCRIPT, ...args],
      {
        cwd: REPO_ROOT,
        env: { ...process.env, ...(extraEnv || {}) },
        encoding: 'utf8',
      },
      (err, stdout, stderr) => {
        if (err) {
          reject(new Error(`${err.message}\n${stderr || ''}`));
          return;
        }
        resolve(stdout);
      }
    );
  });
}

function runNodeScript(scriptPath, inputText) {
  return new Promise((resolve, reject) => {
    const child = execFile(
      process.execPath,
      [scriptPath],
      { cwd: REPO_ROOT, encoding: 'utf8' },
      (err, stdout, stderr) => {
        if (err) {
          reject(new Error(`${err.message}\n${stderr || ''}`));
          return;
        }
        resolve(stdout);
      }
    );
    if (inputText) child.stdin.write(inputText);
    child.stdin.end();
  });
}

async function runTests() {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'agentlogic-hygiene-test-'));
  let server;
  try {
    const userHome = path.join(tmpRoot, 'user home');
    const fakeProject = path.join(tmpRoot, 'my-ui-project');
    fs.mkdirSync(fakeProject, { recursive: true });

    const agyRoot = path.join(userHome, '.gemini', 'antigravity-cli');
    const brainDir = path.join(agyRoot, 'brain');
    const convsDir = path.join(agyRoot, 'conversations');
    const tmpCache = path.join(userHome, '.gemini', 'tmp');
    const codexSessions = path.join(userHome, '.codex', 'sessions');

    const ids = {
      self: 'conv-self-0001',
      pinnedOld: 'conv-pin-0002',
      oldWithDesign: 'conv-old-design-0003',
      old12d: 'conv-12d-0004',
      old45d: 'conv-45d-0005',
      old100d: 'conv-100d-0006',
    };

    // Populate brain + .pb files
    writeAndAge(path.join(brainDir, ids.self, 'notes.md'), 'self', 1);
    writeAndAge(path.join(convsDir, `${ids.self}.pb`), 'pb-self', 1);

    writeAndAge(path.join(brainDir, ids.pinnedOld, 'notes.md'), 'pinned', 60);
    writeAndAge(path.join(convsDir, `${ids.pinnedOld}.pb`), 'pb-pin', 60);

    // oldWithDesign: 40d old, contains a mockup png, a pdf, and a process screenshot, plus transcript pointing to fakeProject
    writeAndAge(path.join(brainDir, ids.oldWithDesign, 'dashboard_ui_mockup.png'), 'FAKE_PNG_DATA', 40);
    writeAndAge(path.join(brainDir, ids.oldWithDesign, 'spec_review.pdf'), 'FAKE_PDF_DATA', 40);
    writeAndAge(path.join(brainDir, ids.oldWithDesign, 'screenshot_step_1.png'), 'FAKE_SCREENSHOT', 40);
    writeAndAge(
      path.join(brainDir, ids.oldWithDesign, '.system_generated', 'logs', 'transcript.jsonl'),
      JSON.stringify({ content: `Active Workspaces:\n- ${fakeProject}\n` }) + '\n',
      40
    );
    writeAndAge(path.join(convsDir, `${ids.oldWithDesign}.pb`), 'pb-design', 40);

    writeAndAge(path.join(brainDir, ids.old12d, 'notes.md'), '12d', 12);
    writeAndAge(path.join(convsDir, `${ids.old12d}.pb`), 'pb-12d', 12);

    writeAndAge(path.join(brainDir, ids.old45d, 'notes.md'), '45d', 45);
    writeAndAge(path.join(convsDir, `${ids.old45d}.pb`), 'pb-45d', 45);

    writeAndAge(path.join(brainDir, ids.old100d, 'notes.md'), '100d', 100);
    writeAndAge(path.join(convsDir, `${ids.old100d}.pb`), 'pb-100d', 100);

    // Populate .gemini/tmp & .codex/sessions
    writeAndAge(path.join(tmpCache, 'old', 'stale.tmp'), 'stale-tmp', 40);
    writeAndAge(path.join(tmpCache, 'fresh', 'recent.tmp'), 'fresh-tmp', 2);
    writeAndAge(path.join(codexSessions, '2026', 'old.jsonl'), 'stale-codex', 40);
    writeAndAge(path.join(codexSessions, '2026', 'fresh.jsonl'), 'fresh-codex', 3);

    // Mock ConversationService HTTP server
    const deletedViaApi = [];
    const now = Date.now();
    const daysIso = (d) => new Date(now - d * 86400 * 1000).toISOString();
    const apiConversations = [
      { id: ids.self, annotations: {}, state: { updateTime: daysIso(1), summary: 'Current' } },
      { id: ids.pinnedOld, annotations: { pinned: true }, state: { updateTime: daysIso(60), summary: 'Pinned Old' } },
      { id: ids.oldWithDesign, annotations: {}, state: { updateTime: daysIso(40), summary: 'UI Design' } },
      { id: ids.old12d, annotations: {}, state: { updateTime: daysIso(12), summary: 'Twelve Days' } },
      { id: ids.old45d, annotations: {}, state: { updateTime: daysIso(45), summary: 'Forty Five Days' } },
      { id: ids.old100d, annotations: {}, state: { updateTime: daysIso(100), summary: 'Hundred Days' } },
    ];

    server = http.createServer((req, res) => {
      if (req.headers['x-antigravity-csrf-token'] !== 'test-csrf') {
        res.statusCode = 403;
        res.end('forbidden');
        return;
      }
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
        res.setHeader('Content-Type', 'application/json');
        if (req.url === '/product.v1.ConversationService/ListConversations') {
          res.end(JSON.stringify({ conversations: apiConversations, nextPageToken: '' }));
          return;
        }
        if (req.url === '/product.v1.ConversationService/DeleteConversation') {
          deletedViaApi.push(body.conversationId);
          res.end(JSON.stringify({}));
          return;
        }
        res.statusCode = 404;
        res.end('{}');
      });
    });

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;
    const apiEnv = {
      ANTIGRAVITY_LS_ADDRESS: `127.0.0.1:${port}`,
      ANTIGRAVITY_CSRF_TOKEN: 'test-csrf',
      ANTIGRAVITY_CONVERSATION_ID: ids.self,
    };

    // 1. Test scan multi-buckets & artifact classification & transcript workspace detection
    const scan30 = JSON.parse(await runHygiene(['scan', '--user-home', userHome, '--days', '30', '--json'], apiEnv));
    assert.strictEqual(scan30.antigravitySource, 'api');
    assert.strictEqual(scan30.totalSessions, 6);
    assert.strictEqual(scan30.protectedCount, 2, 'self + pinnedOld must be protected');
    assert.strictEqual(scan30.buckets['7'].count, 4);
    assert.strictEqual(scan30.buckets['15'].count, 3);
    assert.strictEqual(scan30.buckets['30'].count, 3);
    assert.strictEqual(scan30.buckets['90'].count, 1);
    assert.strictEqual(scan30.designArtifactsCount, 2, 'dashboard_ui_mockup.png + spec_review.pdf');
    assert.strictEqual(scan30.processMediaCount, 1, 'screenshot_step_1.png');
    assert.strictEqual(scan30.artifactConversations.length, 1);
    assert.strictEqual(
      path.resolve(scan30.artifactConversations[0].suggestedDestDir),
      path.resolve(path.join(fakeProject, 'mockups'))
    );

    const scan10 = JSON.parse(await runHygiene(['scan', '--user-home', userHome, '--days', '10', '--json'], apiEnv));
    assert.strictEqual(scan10.candidatesCount, 4, 'custom 10d retention includes 12d conversation');

    // 2. Test rescue-artifacts dry-run vs --apply
    const rescueDry = JSON.parse(await runHygiene(['rescue-artifacts', '--user-home', userHome, '--days', '30', '--json'], apiEnv));
    assert.strictEqual(rescueDry.applied, false);
    assert.strictEqual(rescueDry.totalFiles, 2);
    assert.strictEqual(fs.existsSync(path.join(fakeProject, 'mockups', 'dashboard_ui_mockup.png')), false);

    const rescueApply = JSON.parse(await runHygiene(['rescue-artifacts', '--user-home', userHome, '--days', '30', '--apply', '--json'], apiEnv));
    assert.strictEqual(rescueApply.applied, true);
    assert.strictEqual(rescueApply.verifiedCount, 2);
    assert.strictEqual(fs.existsSync(path.join(fakeProject, 'mockups', 'dashboard_ui_mockup.png')), true);
    assert.strictEqual(fs.existsSync(path.join(fakeProject, 'mockups', 'spec_review.pdf')), true);
    assert.strictEqual(fs.existsSync(path.join(fakeProject, 'mockups', 'screenshot_step_1.png')), false, 'process media excluded by default');

    // 3. Test prune dry-run vs --apply
    const pruneDry = JSON.parse(await runHygiene(['prune', '--user-home', userHome, '--days', '30', '--json'], apiEnv));
    assert.strictEqual(pruneDry.applied, false);
    assert.strictEqual(deletedViaApi.length, 0);
    assert.strictEqual(fs.existsSync(path.join(tmpCache, 'old', 'stale.tmp')), true);

    const pruneApply = JSON.parse(await runHygiene(['prune', '--user-home', userHome, '--days', '30', '--version', 'V7.1.1', '--apply', '--json'], apiEnv));
    assert.strictEqual(pruneApply.applied, true);
    assert.strictEqual(pruneApply.antigravity.deletedCount, 3);
    assert.strictEqual(deletedViaApi.includes(ids.self), false, 'current session must never be deleted');
    assert.strictEqual(deletedViaApi.includes(ids.pinnedOld), false, 'pinned session must never be deleted');
    assert.strictEqual(pruneApply.geminiTmp.deletedFiles, 1);
    assert.strictEqual(fs.existsSync(path.join(tmpCache, 'fresh', 'recent.tmp')), true);
    assert.strictEqual(pruneApply.codexSessions.deletedFiles, 1);
    assert.strictEqual(fs.existsSync(path.join(codexSessions, '2026', 'fresh.jsonl')), true);

    // 4. Test mark-state + session-start-hook.js conditional prompt injection
    const hookDir = path.join(agyRoot, 'AgentLogic', 'hooks');
    const bundlePath = path.join(agyRoot, 'AgentLogic', 'AGENTS_BUNDLE.md');
    const deployedHookPath = path.join(hookDir, 'session-start.js');
    fs.mkdirSync(hookDir, { recursive: true });
    fs.writeFileSync(bundlePath, '# TEST\n- Version: V7.1.1\n', 'utf8');
    fs.copyFileSync(SESSION_HOOK_SOURCE, deployedHookPath);

    await runHygiene(['mark-state', '--user-home', userHome, '--version', 'V7.1.1', '--action', 'pending-upgrade', '--json'], {});
    const hookDueOut = JSON.parse(
      await runNodeScript(deployedHookPath, JSON.stringify({ cwd: fakeProject }))
    );
    const dueMsg = hookDueOut.injectSteps[0].systemMessage.systemMessage;
    assert.strictEqual(dueMsg.includes('[History Hygiene Due (upgrade'), true, 'pending-upgrade must inject hygiene addendum');

    await runHygiene(['mark-state', '--user-home', userHome, '--version', 'V7.1.1', '--action', 'skipped', '--retention-days', '30', '--json'], {});
    const hookQuietOut = JSON.parse(
      await runNodeScript(deployedHookPath, JSON.stringify({ cwd: fakeProject }))
    );
    const quietMsg = hookQuietOut.injectSteps[0].systemMessage.systemMessage;
    assert.strictEqual(quietMsg.includes('[History Hygiene Due'), false, 'skipped state must stop prompting');

    // 5. Test interactive-install-check --non-interactive
    const installCheckOut = await runHygiene(
      ['interactive-install-check', '--user-home', userHome, '--version', 'V7.1.2', '--install-kind', 'upgrade', '--non-interactive'],
      { ANTIGRAVITY_LS_ADDRESS: '', ANTIGRAVITY_CSRF_TOKEN: '' }
    );
    assert.strictEqual(installCheckOut.includes('History Hygiene:'), true);
    const stateAfterInstall = JSON.parse(
      fs.readFileSync(path.join(agyRoot, 'AgentLogic', 'hygiene-state.json'), 'utf8')
    );
    assert.strictEqual(stateAfterInstall.pendingPrompt, true);
    assert.strictEqual(stateAfterInstall.installedVersion, 'V7.1.2');

    console.log('test-history-hygiene.js: all 5 suites passed.');
  } finally {
    if (server) server.close();
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
