#!/usr/bin/env node

// MANDATORY LOGIC GATE
//
// Read `AGENTS.md` and `README.md` before making changes here.
// Then follow the repository-declared logic entry chain.
// Before every new coding round, determine whether this task extends the previous round.
// If not, explicitly ask whether to forget/compress context first.
// This is a blocking gate; do not begin implementation before it is complete.

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const cmap = require('./cmap.js');

const REPO_ROOT = path.resolve(__dirname, '..');

function writeLf(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content.replace(/\r\n|\r/g, '\n'), 'utf8');
}

function writeCrlf(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content.replace(/\r\n|\r/g, '\n').replace(/\n/g, '\r\n'), 'utf8');
}

function runTests() {
  // 1. AgentLogic kernel compilation & compression assertions
  const kernelDir = path.join(REPO_ROOT, 'dist', 'kernel');
  const compiled = cmap.compileAgentLogicKernel({ repoDir: REPO_ROOT, outDir: kernelDir });
  assert(fs.existsSync(path.join(kernelDir, 'agentlogic.cmap')), 'agentlogic.cmap missing');
  assert(fs.existsSync(path.join(kernelDir, 'skills.cmap')), 'skills.cmap missing');
  assert(fs.existsSync(path.join(kernelDir, 'rules.cmap')), 'rules.cmap missing');
  assert.strictEqual(compiled.counts.roles, 12, 'Expected 12 lead roles');
  assert.strictEqual(compiled.counts.routes, 27, 'Expected 27 routes');
  assert.strictEqual(compiled.counts.skills, 165, 'Expected 165 registered skills');
  assert(compiled.compressionPct > 80, `Expected >80% compression, got ${compiled.compressionPct}%`);
  assert(compiled.kernelBytes < 60000, `Expected agentlogic.cmap < 60KB, got ${compiled.kernelBytes}`);
  const compiledAlText = fs.readFileSync(path.join(kernelDir, 'agentlogic.cmap'), 'utf8');
  assert(compiledAlText.includes('@G 0=default-short-loop'), 'agentlogic.cmap @G must include 0=default-short-loop');
  assert(compiledAlText.includes('3=on-demand-cmap-route'), 'agentlogic.cmap @G must include 3=on-demand-cmap-route');
  assert(!compiledAlText.includes('3=readiness-preflight+3s-scan'), 'agentlogic.cmap @G must not retain legacy mandatory readiness-preflight');

  // 1b. Zero logic loss: M01..M55 present in kernel/*.cmap + rules.cmap rk: paging
  const kernelSrcDir = path.join(REPO_ROOT, 'kernel');
  const kernelCorpus = fs.readdirSync(kernelSrcDir)
    .filter((f) => f.endsWith('.cmap'))
    .map((f) => fs.readFileSync(path.join(kernelSrcDir, f), 'utf8'))
    .join('\n');
  for (let m = 1; m <= 55; m++) {
    const tag = `M${String(m).padStart(2, '0')}`;
    assert(new RegExp(`\\b${tag}\\b`).test(kernelCorpus), `kernel/*.cmap missing module tag ${tag}`);
  }
  const rulesText = fs.readFileSync(path.join(kernelDir, 'rules.cmap'), 'utf8');
  assert(!rulesText.includes('MANDATORY LOGIC GATE+6'), 'rules.cmap must not parse # comment headers as H1 sections');
  assert(!rulesText.includes('|preamble+2'), 'rules.cmap preamble must not swallow section headings');
  assert(rulesText.includes('1. Master Architecture & Precedence'), 'rules.cmap must preserve kernel section headings');
  const rk2Match = rulesText.match(/@B\s+(rk:[^\s=]+)=01:12\+/);
  assert(rk2Match, 'rules.cmap missing 01:12+ Startup Gate block');
  const pagedStartup = cmap.pageBlocks({ bids: [rk2Match[1]], kernelDir, rootDir: REPO_ROOT, prefetch: 0 });
  assert(pagedStartup.text.includes('2. Startup Gate & Logic Entry Checklist'), 'paged 01:12+ block must contain Startup Gate checklist');
  const firstRkMatch = rulesText.match(/@B\s+(rk:[^\s=]+)=/);
  assert(firstRkMatch, 'rules.cmap missing rk: rule block');
  const pagedRule = cmap.pageBlocks({ bids: [firstRkMatch[1]], kernelDir, rootDir: REPO_ROOT, prefetch: 0 });
  assert(pagedRule.pagesReturned >= 1 && pagedRule.text.length > 0, 'rules.cmap rk: paging failed');

  // 2. Deterministic route assertions
  const rXlsx = cmap.routeFromKernel('xlsx', kernelDir);
  assert(rXlsx.roles.some((l) => l.startsWith('@L 4=')), 'xlsx must match role [4]');
  assert(rXlsx.routes.some((l) => l.startsWith('@R office-document=')), 'xlsx must match office-document');
  assert(rXlsx.skills.some((l) => l.includes('office-pro-suite')), 'xlsx must match office-pro-suite');
  assert(rXlsx.skillPages.length > 0, 'xlsx must return paged skill section');

  const rUi = cmap.routeFromKernel('net_new_ui', kernelDir);
  assert(rUi.roles.some((l) => l.startsWith('@L 2=')), 'net_new_ui must match role [2]');
  assert(rUi.routes.some((l) => l.startsWith('@R requirements-grilling=')), 'net_new_ui must include requirements-grilling');
  assert(rUi.routes.some((l) => l.startsWith('@R ui-design=')), 'net_new_ui must include ui-design');

  const rSec = cmap.routeFromKernel('appsec', kernelDir);
  assert(rSec.roles.some((l) => l.startsWith('@L 8=')), 'appsec must match role [8]');
  assert(rSec.routes.some((l) => l.startsWith('@R security-review=')), 'appsec must match security-review');

  const rCareer = cmap.routeFromKernel('career japan', kernelDir);
  assert(rCareer.roles.some((l) => l.startsWith('@L 12=')), 'career japan must match role [12]');
  assert(rCareer.routes.some((l) => l.startsWith('@R career-job-search=')), 'career japan must match career-job-search');

  const rDecomp = cmap.routeFromKernel('decompile', kernelDir);
  assert(rDecomp.roles.some((l) => l.startsWith('@L 3=')), 'decompile must match role [3]');
  assert(rDecomp.routes.some((l) => l.startsWith('@R decompile-reconstruction=')), 'decompile must match decompile-reconstruction');

  const rExt = cmap.routeFromKernel('chrome extension', kernelDir);
  assert(rExt.routes.some((l) => l.startsWith('@R chrome-extension-development=')), 'chrome extension must match chrome-extension-development');

  // 2b. Bilingual CJK + disambiguated English routing checks
  const rZhCareer = cmap.routeFromKernel('\u5e2e\u6211\u5199\u4e00\u4efd\u6c42\u804c\u7b80\u5386', kernelDir);
  assert(rZhCareer.roles[0].startsWith('@L 12='), `CJK career query must rank role [12] #1, got: ${rZhCareer.roles[0]}`);
  assert(rZhCareer.skills[0].includes('career-job-search'), 'CJK career query must rank career-job-search #1');

  const rZhViz = cmap.routeFromKernel('\u505a\u4e00\u4e2a\u6570\u636e\u5206\u6790\u4eea\u8868\u76d8', kernelDir);
  assert(rZhViz.roles[0].startsWith('@L 9='), `CJK viz query must rank role [9] #1, got: ${rZhViz.roles[0]}`);
  assert(rZhViz.routes[0].startsWith('@R data-visualization='), 'CJK viz query must match data-visualization');

  const rEval = cmap.routeFromKernel('evaluate audit skill token budget', kernelDir);
  assert(rEval.routes[0].startsWith('@R skill-evaluation='), `skill eval query must rank skill-evaluation #1, got: ${rEval.routes[0]}`);
  assert(rEval.skills[0].includes('skill-evaluator'), `skill eval query must rank skill-evaluator #1, got: ${rEval.skills[0]}`);

  const rDiagram = cmap.routeFromKernel('flowchart architecture diagram drawio', kernelDir);
  assert(rDiagram.roles[0].startsWith('@L 7='), `diagram query must rank role [7] #1, got: ${rDiagram.roles[0]}`);

  const rMedia = cmap.routeFromKernel('generate video music image storyboard', kernelDir);
  assert(rMedia.roles[0].startsWith('@L 5='), `media query must rank role [5] #1, got: ${rMedia.roles[0]}`);

  // 2c. Negative & precision assertions + single-entry pilot suppression
  const rGreet = cmap.routeFromKernel('greeting hello', kernelDir);
  assert.strictEqual(rGreet.roles.length + rGreet.routes.length + rGreet.skills.length + rGreet.experience_packs.length, 0, 'greeting must not match any role/route/skill/pack');

  const rZhGreet = cmap.routeFromKernel('\u4f60\u597d\uff0c\u804a\u804a\u8fd9\u4e2a\u60f3\u6cd5', kernelDir);
  assert.strictEqual(rZhGreet.routes.length + rZhGreet.skills.length, 0, 'CJK chitchat must not match routes/skills');

  const rEvalArch = cmap.routeFromKernel('evaluate local AgentLogic ruleset architecture', kernelDir);
  assert(rEvalArch.routes.some((l) => l.startsWith('@R skill-evaluation=')), `expected skill-evaluation, got ${JSON.stringify(rEvalArch.routes)}`);
  assert(!rEvalArch.routes.some((l) => l.startsWith('@R diagram-flowchart=')), 'must not falsely match diagram-flowchart');
  assert(!rEvalArch.routes.some((l) => l.startsWith('@R web-platform-modernization=')), 'must not falsely match web-platform-modernization');
  assert(!rEvalArch.routes.some((l) => l.startsWith('@R web-game-development=')), 'must not falsely match web-game-development');
  assert(!rEvalArch.roles.some((l) => l.startsWith('@L 7=')), 'must not falsely match Role [7]');
  assert(!rEvalArch.experience_packs.some((e) => e.id === 'diagram-clarity-core'), 'must not falsely match diagram-clarity-core');

  const rExplain = cmap.routeFromKernel('explain the difference between REST and GraphQL', kernelDir);
  assert(!rExplain.routes.some((l) => l.startsWith('@R diagram-flowchart=') || l.startsWith('@R web-game-development=') || l.startsWith('@R office-document=') || l.startsWith('@R multimodal-media=')), 'explanation query must not trigger engineering/media routes');

  const rPilot = cmap.routeFromKernel('refactor simplify legacy code', kernelDir);
  assert(rPilot.experience_packs.some((e) => e.id === 'code-refinement-core'), 'expected code-refinement-core pack');
  assert(!rPilot.routes.some((l) => l.startsWith('@R requirements-grilling=') || l.startsWith('@R design-direction=') || l.startsWith('@R ui-design=')), `refactor must not leak UI routes, got ${JSON.stringify(rPilot.routes)}`);
  assert.strictEqual(rPilot.skillPages.length, 0, 'single-entry pilot must suppress duplicate SKILL.md paging');
  assert(rPilot.single_entry_override && rPilot.single_entry_override.pack === 'code-refinement-core', 'expected single_entry_override metadata');

  const rExtSingle = cmap.routeFromKernel('chrome extension mv3', kernelDir);
  assert(rExtSingle.experience_packs.some((e) => e.id === 'chrome-mv3-pitfalls'), 'expected chrome-mv3-pitfalls pack');
  assert.strictEqual(rExtSingle.skillPages.length, 0, 'chrome-extensions single-entry must suppress duplicate SKILL.md paging');
  assert(rExtSingle.single_entry_override && rExtSingle.single_entry_override.pack === 'chrome-mv3-pitfalls', 'expected chrome-mv3-pitfalls single_entry_override');

  for (const dashUiQuery of [
    'design a new dashboard UI',
    'redesign our admin dashboard',
    'build a new SaaS dashboard',
    'new dashboard',
    '\u8bbe\u8ba1\u4e00\u4e2a\u65b0\u7684\u4eea\u8868\u76d8\u754c\u9762',
    '\u8bbe\u8ba1\u4e00\u4e2a\u4eea\u8868\u76d8',
    '\u505a\u4e00\u4e2a\u4eea\u8868\u76d8 UI',
    '\u6539\u7248\u4eea\u8868\u76d8',
    '\u65b0\u5efa\u4eea\u8868\u76d8',
  ]) {
    const rDashUi = cmap.routeFromKernel(dashUiQuery, kernelDir);
    assert(rDashUi.roles[0].startsWith('@L 2='), `'${dashUiQuery}' must rank Role [2] #1, got ${JSON.stringify(rDashUi.roles)}`);
    const idxDesign = rDashUi.routes.findIndex((l) => l.startsWith('@R design-direction=') || l.startsWith('@R ui-design='));
    const idxViz = rDashUi.routes.findIndex((l) => l.startsWith('@R data-visualization='));
    assert(idxDesign >= 0 && (idxViz === -1 || idxDesign < idxViz), `UI design routes must rank ahead of data-visualization for '${dashUiQuery}', got ${JSON.stringify(rDashUi.routes)}`);
  }

  const rD3Viz = cmap.routeFromKernel('build an analytics chart dashboard with D3', kernelDir);
  assert(rD3Viz.roles[0].startsWith('@L 9='), `analytics chart dashboard with D3 must rank Role [9] #1, got ${JSON.stringify(rD3Viz.roles)}`);

  const rBackendApi = cmap.routeFromKernel('\u505a\u4e00\u4e2a\u540e\u53f0 API', kernelDir);
  assert(rBackendApi.roles[0] && rBackendApi.roles[0].startsWith('@L 1='), `backend API query must rank Role [1] #1, got ${JSON.stringify(rBackendApi.roles)}`);
  assert(!rBackendApi.routes.some((l) => l.startsWith('@R design-direction=') || l.startsWith('@R ui-design=')), `backend API query must not route to UI design, got ${JSON.stringify(rBackendApi.routes)}`);

  const rDashUiCjk = cmap.routeFromKernel('\u505a\u4e00\u4e2a\u4eea\u8868\u76d8 UI', kernelDir);
  assert(rDashUiCjk.roles[0] && rDashUiCjk.roles[0].startsWith('@L 2='), `dashboard UI query must rank Role [2] #1, got ${JSON.stringify(rDashUiCjk.roles)}`);
  assert(!rDashUiCjk.roles.some((l) => l.startsWith('@L 5=')), `dashboard UI query must not bleed Role [5], got ${JSON.stringify(rDashUiCjk.roles)}`);

  const rAdminUi = cmap.routeFromKernel('\u8bbe\u8ba1\u4e00\u4e2a\u540e\u53f0\u754c\u9762', kernelDir);
  assert(rAdminUi.roles[0] && rAdminUi.roles[0].startsWith('@L 2='), `admin UI query must rank Role [2] #1, got ${JSON.stringify(rAdminUi.roles)}`);
  assert(rAdminUi.routes.some((l) => l.startsWith('@R design-direction=') || l.startsWith('@R ui-design=')), `admin UI query must match UI design routes, got ${JSON.stringify(rAdminUi.routes)}`);
  assert(!rAdminUi.experience_packs.some((e) => e.id.startsWith('backend-')), `admin UI query must not bleed backend-* packs, got ${JSON.stringify(rAdminUi.experience_packs)}`);

  const rServerDashUi = cmap.routeFromKernel('\u8bbe\u8ba1\u4e00\u4e2a\u670d\u52a1\u7aef\u76d1\u63a7\u4eea\u8868\u76d8\u754c\u9762', kernelDir);
  assert(rServerDashUi.roles[0] && rServerDashUi.roles[0].startsWith('@L 2='), `server dashboard UI query must rank Role [2] #1, got ${JSON.stringify(rServerDashUi.roles)}`);
  assert(!rServerDashUi.experience_packs.some((e) => e.id.startsWith('backend-')), `server dashboard UI query must not bleed backend-* packs, got ${JSON.stringify(rServerDashUi.experience_packs)}`);

  const rBackendUi = cmap.routeFromKernel('\u8bbe\u8ba1\u4e00\u4e2a\u540e\u7aef\u754c\u9762', kernelDir);
  assert(rBackendUi.roles[0] && rBackendUi.roles[0].startsWith('@L 2='), `backend UI query must rank Role [2] #1, got ${JSON.stringify(rBackendUi.roles)}`);
  assert(!rBackendUi.experience_packs.some((e) => e.id.startsWith('backend-')), `backend UI query must not bleed backend-* packs, got ${JSON.stringify(rBackendUi.experience_packs)}`);

  const rDbAdminUi = cmap.routeFromKernel('\u8bbe\u8ba1\u4e00\u4e2a\u6570\u636e\u5e93\u7ba1\u7406\u754c\u9762', kernelDir);
  assert(rDbAdminUi.roles[0] && rDbAdminUi.roles[0].startsWith('@L 2='), `database admin UI query must rank Role [2] #1, got ${JSON.stringify(rDbAdminUi.roles)}`);
  assert(!rDbAdminUi.experience_packs.some((e) => e.id.startsWith('backend-')), `database admin UI query must not bleed backend-* packs, got ${JSON.stringify(rDbAdminUi.experience_packs)}`);

  const rBackendSvc = cmap.routeFromKernel('\u505a\u4e00\u4e2a\u540e\u7aef\u670d\u52a1', kernelDir);
  assert(rBackendSvc.roles[0] && rBackendSvc.roles[0].startsWith('@L 1='), `backend service query must rank Role [1] #1, got ${JSON.stringify(rBackendSvc.roles)}`);
  assert(rBackendSvc.experience_packs.some((e) => e.id.startsWith('backend-')), `backend service query must keep backend-* packs, got ${JSON.stringify(rBackendSvc.experience_packs)}`);

  // Measure section page vs full skill file token savings
  const excelPageId = rXlsx.skillPages[0].split('=')[0];
  const pagedSkill = cmap.pageBlocks({ bids: [excelPageId], kernelDir, rootDir: REPO_ROOT, prefetch: 0 });
  const fullOfficeBytes = fs.statSync(path.join(REPO_ROOT, 'skills', 'productivity', 'office-pro-suite', 'SKILL.md')).size;
  const fullOfficeTok = Math.ceil(fullOfficeBytes / 3.8);
  assert(pagedSkill.tokUsed < fullOfficeTok, `Paged skill (${pagedSkill.tokUsed} tok) should be smaller than full file (${fullOfficeTok} tok)`);

  // 3. Synthetic multi-file repo: coalescing, >1600 tok sub-paging with Header Stub, CRLF/LF parity, prefetch budget
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'agentlogic-cmap-test-'));
  try {
    const repoLf = path.join(tmpBase, 'repo-lf');
    const repoCrlf = path.join(tmpBase, 'repo-crlf');

    const smallHelpers = [
      'export function add(a, b) {\n  return a + b;\n}\n',
      'export function sub(a, b) {\n  return a - b;\n}\n',
      'export function mul(a, b) {\n  return a * b;\n}\n',
    ].join('\n');

    const bigLines = ['export function processBatchOrder(items, context) {'];
    for (let i = 0; i < 240; i++) {
      bigLines.push(`  const step_${i} = validateLineItem(items[${i}], context, ${i});`);
    }
    bigLines.push('  return true;\n}\n');
    const bigFile = bigLines.join('\n');

    const callerFile = [
      "import { add } from './helpers.js';",
      "import { processBatchOrder } from './order.js';",
      '',
      'export function checkoutOrder(items, ctx) {',
      '  const sum = add(1, 2);',
      '  return processBatchOrder(items, { ...ctx, sum });',
      '}',
      '',
    ].join('\n');

    const readmeDoc = '# Demo Service\n\n## Checkout Flow\nHandles checkout and batch order processing.\n';

    for (const [dir, writer] of [[repoLf, writeLf], [repoCrlf, writeCrlf]]) {
      writer(path.join(dir, 'src', 'helpers.js'), smallHelpers);
      writer(path.join(dir, 'src', 'order.js'), bigFile);
      writer(path.join(dir, 'src', 'checkout.js'), callerFile);
      writer(path.join(dir, 'README.md'), readmeDoc);
    }

    const resLf = cmap.buildRepoIndex({ rootDir: repoLf, outDir: path.join(repoLf, '.cmap'), noGit: true });
    const resCrlf = cmap.buildRepoIndex({ rootDir: repoCrlf, outDir: path.join(repoCrlf, '.cmap'), noGit: true });

    const rootCold = fs.readFileSync(path.join(repoLf, '.cmap', 'root.cmap'), 'utf8');
    const shardLf = fs.readFileSync(path.join(repoLf, '.cmap', 'shards', '00.cmap'), 'utf8');
    const shardCrlf = fs.readFileSync(path.join(repoCrlf, '.cmap', 'shards', '00.cmap'), 'utf8');
    assert.strictEqual(shardLf, shardCrlf, 'CRLF and LF repos must produce identical deterministic shard page tables');
    assert(!rootCold.includes('cacheHits='), 'Tracked root.cmap must not emit volatile cacheHits=');
    assert(resLf.stats.blocks >= 4, 'Expected coalesced helpers + sub-paged order + checkout + README');

    // Cold vs warm cached rebuild determinism
    cmap.buildRepoIndex({ rootDir: repoLf, outDir: path.join(repoLf, '.cmap'), noGit: true });
    const rootWarm = fs.readFileSync(path.join(repoLf, '.cmap', 'root.cmap'), 'utf8');
    const shardWarm = fs.readFileSync(path.join(repoLf, '.cmap', 'shards', '00.cmap'), 'utf8');
    assert.strictEqual(rootWarm, rootCold, 'Cold and warm cached builds must produce identical root.cmap');
    assert.strictEqual(shardWarm, shardLf, 'Cold and warm cached builds must produce identical shard page tables');

    // Verify <200 tok coalescing happened for smallHelpers (3 functions -> 1 coalesced block)
    const idxLf = JSON.parse(fs.readFileSync(path.join(repoLf, '.cmap', 'index.json'), 'utf8'));
    const helperBlocks = Object.values(idxLf.blocks).filter((b) => b.relPath === 'src/helpers.js');
    assert.strictEqual(helperBlocks.length, 1, 'Expected 3 small helpers (<200 tok each) to coalesce into 1 block');

    // Verify >1600 tok sub-paging with #hdr= Header Stub
    const orderBlocks = Object.values(idxLf.blocks).filter((b) => b.relPath === 'src/order.js');
    assert(orderBlocks.length >= 2, `Expected >1600 tok function to split into >=2 sub-pages, got ${orderBlocks.length}`);
    assert(orderBlocks.every((b) => b.hdr && b.hdr.includes('processBatchOrder')), 'Sub-pages must carry Header Stub');
    assert(orderBlocks.every((b) => b.flags.includes('X')), 'Oversized sub-pages must carry X flag');

    // Locate + page + prefetch + impact
    const loc = cmap.locateBlocks({ query: 'checkoutOrder', cmapDir: path.join(repoLf, '.cmap'), kernelDir });
    assert(loc.length >= 1, 'locate must find checkoutOrder');
    const locRule = cmap.locateBlocks({ query: 'rk:002', cmapDir: path.join(repoLf, '.cmap'), kernelDir });
    assert(locRule.some((l) => l.includes('rk:002=')), 'locate must search kernelDir even when .cmap/index.json exists');
    const checkoutBid = loc[0].slice(3).split('=')[0];
    const pagedCode = cmap.pageBlocks({
      bids: [checkoutBid],
      cmapDir: path.join(repoLf, '.cmap'),
      rootDir: repoLf,
      prefetch: 1,
      maxTok: 2000,
    });
    assert(pagedCode.pagesReturned >= 2, 'Expected prefetch=1 to include called neighbor block');
    assert(pagedCode.tokUsed <= 2000, 'Expected token budget clamping <= 2000');

    const helperBid = helperBlocks[0].bid;
    const imp = cmap.impactAnalysis({ bid: helperBid, cmapDir: path.join(repoLf, '.cmap') });
    assert(imp.callers.some((c) => c.includes('checkoutOrder')), 'impact must identify checkoutOrder as caller of helpers');

    // 4. Overlay 3-tier re-attachment + @orphan + @cap rewrite inheritance
    cmap.upsertOverlayPin({
      cmapDir: path.join(repoLf, '.cmap'),
      symAnchor: 'src/checkout.js::checkoutOrder',
      rule: '!keep-idempotency-key',
    });
    cmap.upsertCapability({
      cmapDir: path.join(repoLf, '.cmap'),
      id: 'C01',
      name: 'order.checkout',
      legacy: checkoutBid,
      inv: '!no-double-charge',
      verify: 'T01:idempotent-checkout',
    });
    cmap.buildRepoIndex({ rootDir: repoLf, outDir: path.join(repoLf, '.cmap'), noGit: true });
    const pagedWithPin = cmap.pageBlocks({
      bids: [checkoutBid],
      cmapDir: path.join(repoLf, '.cmap'),
      rootDir: repoLf,
      prefetch: 0,
    });
    assert(pagedWithPin.text.includes('!keep-idempotency-key'), 'Pinned overlay invariant must surface on page read');
    assert(pagedWithPin.text.includes('@cap:C01:!no-double-charge'), 'Capability invariant must surface on page read');

    // Rename/move checkoutOrder -> moved.js::checkoutOrderRenamed (same body -> Tier-2 structHash re-attach!)
    fs.unlinkSync(path.join(repoLf, 'src', 'checkout.js'));
    writeLf(
      path.join(repoLf, 'src', 'moved.js'),
      callerFile.replace('checkoutOrder', 'checkoutOrderRenamed')
    );
    const afterMove = cmap.buildRepoIndex({ rootDir: repoLf, outDir: path.join(repoLf, '.cmap'), noGit: true });
    assert.strictEqual(afterMove.orphans.length, 0, 'Tier-2 structural fingerprint must re-attach moved symbol with 0 orphans');

    // Delete moved.js -> Tier-3 @orphan detection (must NOT silently drop)
    fs.unlinkSync(path.join(repoLf, 'src', 'moved.js'));
    const afterDelete = cmap.buildRepoIndex({ rootDir: repoLf, outDir: path.join(repoLf, '.cmap'), noGit: true });
    assert.strictEqual(afterDelete.orphans.length, 1, 'Deleted symbol must surface explicitly in @orphan queue');

    // 5. Unidirectional render-md (repo docs + --kernel 6-doc output)
    const rendered = cmap.renderMarkdownDocs({ cmapDir: path.join(repoLf, '.cmap') });
    for (const f of rendered.files) {
      const p = path.join(rendered.outDir, f);
      assert(fs.existsSync(p), `Missing rendered markdown: ${f}`);
      const content = fs.readFileSync(p, 'utf8');
      assert(content.includes('GENERATED FROM .cmap'), `Missing generated banner in ${f}`);
    }
    const renderedKernel = cmap.renderMarkdownDocs({
      cmapDir: path.join(repoLf, '.cmap'),
      outDir: path.join(tmpBase, 'docs-md'),
      includeKernel: true,
      repoRoot: REPO_ROOT,
    });
    assert.strictEqual(renderedKernel.files.length, 7, 'Expected 7 Markdown docs with includeKernel=true');
    for (const f of ['PROJECT_MAP.md', 'CODE_MAP.md', 'ERRORS.md', 'ARCHITECTURE.md', 'RULES_REFERENCE.md', 'INSTALL_GUIDE.md', 'EXPERIENCE_CATALOG.md']) {
      const p = path.join(renderedKernel.outDir, f);
      assert(fs.existsSync(p), `Missing kernel rendered markdown: ${f}`);
      const content = fs.readFileSync(p, 'utf8');
      assert(content.includes('GENERATED FROM .cmap'), `Missing generated banner in ${f}`);
    }
    const rulesRef = fs.readFileSync(path.join(renderedKernel.outDir, 'RULES_REFERENCE.md'), 'utf8');
    assert(rulesRef.includes('@cmap/1'), 'RULES_REFERENCE.md must include @cmap/1 kernel source');
    const backendRoute = cmap.routeFromKernel('postgres migration idempotency', path.join(REPO_ROOT, 'dist', 'kernel'));
    assert(Array.isArray(backendRoute.experience_packs) && backendRoute.experience_packs.some((e) => e.id === 'backend-db-migrations'), 'routeFromKernel must return backend-db-migrations in experience_packs');
    assert(backendRoute.experience_packs.some((e) => e.id === 'backend-concurrency-idempotency'), 'routeFromKernel must return backend-concurrency-idempotency in experience_packs');

    // 6. Report measured A/B benchmarks
    console.log('cmap.js regression & A/B benchmark passed:');
    console.log(`- Contracts JSON (${compiled.rawContractBytes} B) -> dist/kernel/agentlogic.cmap (${compiled.kernelBytes} B) [${compiled.compressionPct}% reduction]`);
    console.log(`- office-pro-suite full SKILL.md (~${fullOfficeTok} tok) -> single section page (${pagedSkill.tokUsed} tok)`);
    console.log(`- Synthetic repo CRLF/LF parity, coalescing (<200 tok), sub-paging (>1600 tok), prefetch, 3-tier overlay/orphan, @cap, and render-md all verified.`);
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }
}

runTests();
