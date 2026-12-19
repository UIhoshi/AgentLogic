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
const { execFileSync } = require('child_process');
const causalLedger = require('./causal-ledger.js');
const cmap = require('./cmap.js');

const REPO_ROOT = path.resolve(__dirname, '..');

function writeLf(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content.replace(/\r\n|\r/g, '\n'), 'utf8');
}

function runHookWithInput(inputObj) {
  const hookPath = path.join(REPO_ROOT, 'adapters', 'antigravity', 'session-start-hook.js');
  const out = execFileSync(process.execPath, [hookPath], {
    input: JSON.stringify(inputObj),
    encoding: 'utf8',
  });
  return JSON.parse(out);
}

function runTests() {
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'agentlogic-causal-test-'));
  try {
    // 1. Greenfield init -> PRODUCES -> TRIGGERS -> PRUNES -> SUPERSEDES
    const greenRepo = path.join(tmpBase, 'green-repo');
    writeLf(path.join(greenRepo, 'src', 'app.js'), 'export const v = 1;\n');
    const initRes = causalLedger.initLedger({
      projectRoot: greenRepo,
      mode: 'greenfield',
      summary: 'Design modular billing pipeline',
      artifacts: ['src/app.js'],
    });
    assert.strictEqual(initRes.nodes[0].id, 'C0001');
    assert.strictEqual(initRes.nodes[0].role, 'origin_design');

    const out1 = causalLedger.recordNode({
      projectRoot: greenRepo,
      role: 'outcome',
      from: 'C0001',
      rel: 'PRODUCES',
      summary: 'Implemented retry queue + legacy webhook adapter',
      artifacts: ['src/retry.js', 'src/legacy-webhook.js'],
      reason: 'Initial delivery of billing pipeline',
    });
    assert.strictEqual(out1.node.id, 'C0002');

    const trigDesign = causalLedger.recordNode({
      projectRoot: greenRepo,
      role: 'refactor_design',
      from: 'C0002',
      rel: 'TRIGGERS',
      summary: 'Latency spike in retry queue triggered redesign',
      artifacts: ['src/retry-v2.js'],
    });
    assert.strictEqual(trigDesign.node.id, 'C0003');

    // Prune unwanted effect
    const pruned = causalLedger.pruneEffect({
      projectRoot: greenRepo,
      target: 'C0002',
      from: 'C0002',
      summary: 'Remove unused legacy webhook adapter',
      reason: 'Dead-end webhook integration caused noisy failures',
      artifacts: ['src/legacy-webhook.js'],
    });
    assert.strictEqual(pruned.node.id, 'C0004');
    assert.strictEqual(pruned.node.role, 'cleanup_design');

    // Supersede an outcome cleanly
    const outReplaceable = causalLedger.recordNode({
      projectRoot: greenRepo,
      role: 'outcome',
      from: 'C0003',
      rel: 'PRODUCES',
      summary: 'Draft v1 batching worker',
      artifacts: ['src/batch-v1.js'],
    });
    assert.strictEqual(outReplaceable.node.id, 'C0005');

    const superseded = causalLedger.supersedeEffect({
      projectRoot: greenRepo,
      target: 'C0005',
      from: 'C0005',
      summary: 'Streaming worker v2 replacing batch worker v1',
      reason: 'Batch v1 exceeded memory budget',
      artifacts: ['src/stream-v2.js'],
    });
    assert.strictEqual(superseded.node.id, 'C0006');

    const loadedGreen = causalLedger.loadLedger(greenRepo);
    assert.strictEqual(loadedGreen.integrityErrors.length, 0, `Unexpected integrity errors: ${loadedGreen.integrityErrors.join('; ')}`);
    assert.strictEqual(loadedGreen.nodeMap.get('C0002').effectiveStatus, 'pruned');
    assert.strictEqual(loadedGreen.nodeMap.get('C0002').dispositions[0].reason, 'Dead-end webhook integration caused noisy failures');
    assert.strictEqual(loadedGreen.nodeMap.get('C0005').effectiveStatus, 'superseded');
    assert.strictEqual(loadedGreen.nodeMap.get('C0006').effectiveStatus, 'active');

    // 2. Mandatory parent enforcement & cycle rejection
    assert.throws(
      () =>
        causalLedger.recordNode({
          projectRoot: greenRepo,
          role: 'outcome',
          summary: 'Orphan outcome without parent',
        }),
      /requires at least one upstream parent id/i
    );
    assert.throws(
      () =>
        causalLedger.linkNodes({
          projectRoot: greenRepo,
          from: 'C0003',
          to: 'C0001',
          rel: 'TRIGGERS',
          reason: 'Should fail cycle check',
        }),
      /cycle/i
    );

    // 3. 3-state detectProjectLogic on synthetic temp repos
    const emptyDir = path.join(tmpBase, 'empty-repo');
    fs.mkdirSync(emptyDir, { recursive: true });
    const detEmpty = causalLedger.detectProjectLogic({ projectRoot: emptyDir });
    assert.strictEqual(detEmpty.projectState, 'empty_project');
    assert.strictEqual(detEmpty.needsAdoptionPrompt, false);

    const nonAlRepo = path.join(tmpBase, 'non-al-repo');
    writeLf(path.join(nonAlRepo, 'src', 'index.js'), 'console.log("legacy app");\n');
    const detNonAl = causalLedger.detectProjectLogic({ projectRoot: nonAlRepo });
    assert.strictEqual(detNonAl.projectState, 'non_agentlogic');
    assert.strictEqual(detNonAl.needsAdoptionPrompt, true);
    assert.strictEqual(detNonAl.adoptionOptions.length, 3);

    const legacyV69 = path.join(tmpBase, 'legacy-v69');
    writeLf(path.join(legacyV69, 'AGENTS.md'), '# AgentLogic V6.9.0\n@agentlogic/6.9\n');
    const detV69 = causalLedger.detectProjectLogic({ projectRoot: legacyV69 });
    assert.strictEqual(detV69.projectState, 'legacy_agentlogic');
    assert.strictEqual(detV69.detectedVersion, 'V6.9.0');
    assert.strictEqual(detV69.needsAdoptionPrompt, true);

    const legacyV70 = path.join(tmpBase, 'legacy-v70');
    writeLf(path.join(legacyV70, 'AGENTS.md'), '# AgentLogic V7.0.0\n');
    const detV70 = causalLedger.detectProjectLogic({ projectRoot: legacyV70 });
    assert.strictEqual(detV70.projectState, 'legacy_agentlogic');
    assert.strictEqual(detV70.detectedVersion, 'V7.0.0');
    assert.strictEqual(detV70.needsAdoptionPrompt, true);

    const currentManifest = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'manifest.json'), 'utf8'));
    const currentRepo = path.join(tmpBase, 'current-version');
    writeLf(path.join(currentRepo, 'AGENTS.md'), `# AGENTS.md (AgentLogic ${currentManifest.current_version})\n`);
    const detCurr = causalLedger.detectProjectLogic({ projectRoot: currentRepo });
    assert.strictEqual(detCurr.projectState, 'current_logic');
    assert.strictEqual(detCurr.detectedVersion, currentManifest.current_version);
    assert.strictEqual(detCurr.needsAdoptionPrompt, false);

    // 4. legacy-migrate and legacy-lightweight initialization
    const migInit = causalLedger.initLedger({
      projectRoot: legacyV69,
      mode: 'legacy-migrate',
      detectedVersion: 'V6.9.0',
      artifacts: ['AGENTS.md', '.cmap/causal.jsonl'],
    });
    assert.strictEqual(migInit.nodes.length, 2);
    assert.strictEqual(migInit.nodes[0].role, 'legacy_baseline');
    assert.strictEqual(migInit.nodes[1].role, 'migration_design');
    assert.strictEqual(migInit.edges[0].rel, 'TRIGGERS');

    const migOutcome = causalLedger.recordNode({
      projectRoot: legacyV69,
      role: 'outcome',
      from: 'C0002',
      rel: 'PRODUCES',
      summary: 'Upgraded kernel layout and removed stale prose rules',
      artifacts: ['kernel/01_entry_and_gates.cmap'],
    });
    assert.strictEqual(migOutcome.node.id, 'C0003');

    const lightInit = causalLedger.initLedger({
      projectRoot: nonAlRepo,
      mode: 'legacy-lightweight',
      artifacts: ['src/index.js'],
    });
    assert.strictEqual(lightInit.nodes.length, 1);
    assert.strictEqual(lightInit.nodes[0].role, 'legacy_baseline');

    // 5. Targeted trace and tree formats (text, mermaid, json)
    const traceArtifact = causalLedger.traceCausal({
      projectRoot: greenRepo,
      artifact: 'src/legacy-webhook.js',
    });
    assert(traceArtifact.seeds.includes('C0002'));
    assert(traceArtifact.text.includes('PRUNES by C0004'));
    assert(traceArtifact.text.includes('Dead-end webhook integration'));

    const traceSup = causalLedger.traceCausal({
      projectRoot: greenRepo,
      nodeId: 'C0005',
    });
    assert(traceSup.text.includes('SUPERSEDES by C0006'));
    assert(traceSup.nodes.some((n) => n.id === 'C0001'));

    const treeText = causalLedger.renderTree({ projectRoot: greenRepo, format: 'text' });
    assert(treeText.text.includes('C0001 [origin_design|active]'));
    assert(treeText.text.includes('--PRUNES-->'));

    const treeMermaid = causalLedger.renderTree({ projectRoot: greenRepo, format: 'mermaid' });
    assert(treeMermaid.text.startsWith('flowchart TD'));
    assert(treeMermaid.text.includes('C0004 -->|PRUNES| C0002'));

    const treeJson = causalLedger.renderTree({ projectRoot: greenRepo, format: 'json' });
    assert.strictEqual(treeJson.data.nodes.length, 6);

    // 6. Strict check catches uncovered files, passes after recording
    const checkFail = causalLedger.checkLedger({
      projectRoot: greenRepo,
      changedFiles: ['src/unrecorded-feature.js'],
      strict: true,
    });
    assert.strictEqual(checkFail.ok, false);
    assert.deepStrictEqual(checkFail.uncoveredFiles, ['src/unrecorded-feature.js']);

    causalLedger.recordNode({
      projectRoot: greenRepo,
      role: 'outcome',
      from: 'C0003',
      rel: 'PRODUCES',
      summary: 'Added unrecorded feature into causal ledger',
      artifacts: ['src/unrecorded-feature.js'],
    });
    const checkPass = causalLedger.checkLedger({
      projectRoot: greenRepo,
      changedFiles: ['src/unrecorded-feature.js'],
      strict: true,
    });
    assert.strictEqual(checkPass.ok, true);
    assert.deepStrictEqual(checkPass.uncoveredFiles, []);

    // 7. cmap.js render-md emits CAUSAL_TREE.md iff .cmap/causal.jsonl exists
    const noCausalRepo = path.join(tmpBase, 'no-causal-render');
    writeLf(path.join(noCausalRepo, 'src', 'main.js'), 'export function main() { return 1; }\n');
    cmap.buildRepoIndex({ rootDir: noCausalRepo, outDir: path.join(noCausalRepo, '.cmap'), noGit: true });
    const renderedWithoutCausal = cmap.renderMarkdownDocs({ cmapDir: path.join(noCausalRepo, '.cmap'), repoRoot: noCausalRepo });
    assert.strictEqual(renderedWithoutCausal.files.length, 4, 'Without causal.jsonl render-md must emit exact 4 files');
    assert(!renderedWithoutCausal.files.includes('CAUSAL_TREE.md'));

    cmap.buildRepoIndex({ rootDir: greenRepo, outDir: path.join(greenRepo, '.cmap'), noGit: true });
    const renderedWithCausal = cmap.renderMarkdownDocs({ cmapDir: path.join(greenRepo, '.cmap'), repoRoot: greenRepo });
    assert.strictEqual(renderedWithCausal.files.length, 5, 'With causal.jsonl render-md must emit CAUSAL_TREE.md as 5th file');
    const causalMd = fs.readFileSync(path.join(renderedWithCausal.outDir, 'CAUSAL_TREE.md'), 'utf8');
    assert(causalMd.includes('GENERATED FROM .cmap'));
    assert(causalMd.includes('flowchart TD'));
    assert(causalMd.includes('C0002'));

    // 8. Antigravity SessionStart hook integration
    const hookEmpty = runHookWithInput({});
    assert(hookEmpty.injectSteps[0].systemMessage.systemMessage.includes('AgentLogic Startup Gate Active'));
    assert(!hookEmpty.injectSteps[0].systemMessage.systemMessage.includes('Project Logic & Causal Onboarding'));

    const hookLegacy = runHookWithInput({ cwd: legacyV70 });
    const legacyMsg = hookLegacy.injectSteps[0].systemMessage.systemMessage;
    const legacyBanner = hookLegacy.injectSteps[0].systemMessage.metadata.user_markdown;
    assert(legacyMsg.includes('[Project Logic & Causal Onboarding (legacy_agentlogic, detected=V7.0.0)]'));
    assert(legacyBanner.includes('legacy-logic'));

    const hookSelf = runHookWithInput({ cwd: REPO_ROOT });
    const selfMsg = hookSelf.injectSteps[0].systemMessage.systemMessage;
    assert(!selfMsg.includes('[Project Logic & Causal Onboarding'), 'Current AgentLogic repo must not trigger legacy onboarding prompt');

    // 9. Hardening checks: Option B stops looping, @agentlogic/7.1 is current, Node V22.0 does not spoof V6.x,
    // superseding root C0001 preserves root, null JSONL line does not crash, recordNode rejects PRUNES, whitespace --from safe
    const detAfterLight = causalLedger.detectProjectLogic({ projectRoot: nonAlRepo });
    assert.strictEqual(detAfterLight.hasCausalLedger, true);
    assert.strictEqual(detAfterLight.needsAdoptionPrompt, false, 'Option B lightweight ledger must stop repeating onboarding prompt');

    const hookMinorRepo = path.join(tmpBase, 'hook-minor-71');
    writeLf(path.join(hookMinorRepo, 'AGENTS.md'), '<!-- BEGIN AGENTLOGIC HOOK -->\n@agentlogic/7.1 prio=highest\n');
    const detMinor = causalLedger.detectProjectLogic({ projectRoot: hookMinorRepo });
    assert.strictEqual(detMinor.projectState, 'current_logic', `@agentlogic/7.1 hook must detect as current_logic under ${currentManifest.current_version}`);

    const spoofLegacyRepo = path.join(tmpBase, 'spoof-v69');
    writeLf(path.join(spoofLegacyRepo, 'AGENTS.md'), '# Project Docs\nRuntime: Node V22.0\nAgentLogic V6.9.0\n');
    const detSpoof = causalLedger.detectProjectLogic({ projectRoot: spoofLegacyRepo });
    assert.strictEqual(detSpoof.projectState, 'legacy_agentlogic', 'Node V22.0 must not spoof AgentLogic version');
    assert.strictEqual(detSpoof.detectedVersion, 'V6.9.0');

    const rootSupRepo = path.join(tmpBase, 'root-superseded');
    writeLf(path.join(rootSupRepo, 'src', 'a.js'), 'export const a = 1;\n');
    causalLedger.initLedger({ projectRoot: rootSupRepo, mode: 'legacy-lightweight', artifacts: ['src/a.js'] });
    causalLedger.supersedeEffect({ projectRoot: rootSupRepo, target: 'C0001', from: ' ', summary: 'Modernize baseline', reason: 'Replace legacy' });
    const loadedSupRoot = causalLedger.loadLedger(rootSupRepo);
    assert.strictEqual(loadedSupRoot.integrityErrors.length, 0, 'Superseding root C0001 must keep DAG valid');
    assert(loadedSupRoot.roots.includes('C0001'), 'Root C0001 must remain in roots after being superseded');

    assert.throws(() => {
      causalLedger.recordNode({ projectRoot: rootSupRepo, role: 'outcome', from: 'C0001', rel: 'PRUNES', summary: 'Invalid rel' });
    }, /Invalid record edge relation/i);

    fs.appendFileSync(causalLedger.getLedgerPath(rootSupRepo), 'null\n', 'utf8');
    const loadedNull = causalLedger.loadLedger(rootSupRepo);
    assert(loadedNull.integrityErrors.some((e) => e.includes('must be a JSON object')), 'null JSONL line must report integrityError without crashing');

    const bomHookOut = execFileSync(process.execPath, [path.join(REPO_ROOT, 'adapters', 'antigravity', 'session-start-hook.js')], {
      input: `\uFEFF${JSON.stringify({ workspace: { current_dir: legacyV70 } })}`,
      encoding: 'utf8',
    });
    const bomHookJson = JSON.parse(bomHookOut);
    assert(bomHookJson.injectSteps[0].systemMessage.systemMessage.includes('legacy_agentlogic'), 'Hook must parse BOM + workspace.current_dir');

    console.log('causal-ledger.js regression suite passed (9/9 test groups).');
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }
}

runTests();
