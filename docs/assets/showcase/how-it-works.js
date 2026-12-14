(() => {
  'use strict';

  const I18N = {
    en: {
      docTitle: 'How AgentLogic Works — Interactive Workflow & Gate Demo',
      brandSub: 'V7.1.1 Interactive Workflow',
      navProof: 'Design QA Proof',
      navHow: 'How It Works',
      navLive: 'Live Site ↗',
      howTitle: 'How AgentLogic Works in Practice',
      howLead: 'Pick a real scenario below and step through how AgentLogic blocks blind code-dumping—try approving or rejecting the mockup yourself.',
      tabUi: '1. New UI Page (Mockup Gate)',
      tabSkills: '2. Complex Task (Auto-Skills)',
      tabRepo: '3. Large Repo (.cmap/ Memory)',
      btnNext: 'Next Step →',
      btnAuto: 'Auto-Play ▶',
      btnPause: 'Pause ⏸',
      btnReset: 'Reset ↺',
      vanillaTitle: 'Vanilla AI (No Guardrails)',
      vanillaPill: 'NO GATES',
      alTitle: 'With AgentLogic (V7.1.1)',
      gateBlocked: 'CODE WRITE: BLOCKED',
      gateUnlocked: 'CODE WRITE: UNLOCKED',
      gateReady: 'PREFLIGHT: PASSED',
      gateMapped: 'CONTEXT: BOUNDED',
      approveBtn: 'Approve Mockup ✓',
      rejectBtn: 'Ask for Changes ✗',
      seeProofLink: 'Inspect this real P0/P1 capture on Design QA Proof →',
      gatesTitle: 'The 4 Blocking Gates in Plain English',
      gatesDesc: 'Instead of hoping your agent remembers a huge system prompt, AgentLogic enforces four simple checkpoints.',
      g1Title: 'Turn-1 Context & Role Check',
      g1Body: 'Confirms whether you are continuing old work or starting fresh, then assigns the right specialist role before touching files.',
      g1DiffLbl: 'Prevents:',
      g1Diff: 'Mixed stale context and confused generalist edits.',
      g2Title: 'Mockup Sign-Off & Design QA',
      g2Body: 'Locks UI coding behind 1-question requirements, a design spec, and an approved visual mockup—then runs side-by-side QA.',
      g2DiffLbl: 'Prevents:',
      g2Diff: 'Dumping generic purple SaaS templates and costly redos.',
      g3Title: 'Skill Preflight & Auto-Routing',
      g3Body: 'Checks if installed skills are broken or outdated, then auto-activates the matching workflow from 18 built-in skills.',
      g3DiffLbl: 'Prevents:',
      g3Diff: 'Manually typing /commands or relying on stale training habits.',
      g4Title: 'Paged Memory & Real Verification',
      g4Body: 'Reads a 1.4 KB root map and bounded <=3,000-token code pages instead of dumping entire folders, then verifies before closing.',
      g4DiffLbl: 'Prevents:',
      g4Diff: 'Context blow-ups on big repos and claiming "done" untested.',
      installTitle: '92.7% Smaller Rule Engine & 30-Second Non-Destructive Install',
      installDesc: 'Works with your existing Claude Code, OpenAI Codex, or Antigravity setup without bloating prompts or overwriting your rules.',
      footTitle: "Why It Doesn't Bloat Your Context Window",
      footDesc: 'AgentLogic compiles verbose contract Markdown into a compact machine-native routing kernel while keeping human docs on demand.',
      barRawLbl: 'Raw Contract Markdown (56+ files)',
      barKernelLbl: 'Compiled AgentLogic Kernel',
      m1Lbl: 'Antigravity entry hook',
      m2Lbl: 'Auto-triggered skills',
      m3Lbl: 'Repo .cmap/ root map',
      instTitle: 'Install in ~30 Seconds',
      instPromptDesc: 'Easiest way: paste this 1-line prompt into your coding agent (backs up existing rules automatically):',
      copyBtn: 'Copy',
      copied: 'Copied',
      copyFailed: 'Copy failed',
      footerTitle: 'Ready to see what Gate 2 actually caught in production?',
      footerDesc: 'Inspect the real side-by-side screenshots from toolsguides.fyi or try the tool on GitHub.',
      ctaProof: 'See Real Production Proof (toolsguides.fyi) →',
      ctaGithub: 'View AgentLogic on GitHub →'
    },
    zh: {
      docTitle: 'AgentLogic 工作原理解析 — 交互式流程与门禁演示',
      brandSub: 'V7.1.1 交互逻辑演示',
      navProof: '真实案例实证',
      navHow: '逻辑交互演示',
      navLive: '访问线上站 ↗',
      howTitle: 'AgentLogic 到底是怎么拦截 AI 乱写代码的？',
      howLead: '选择下面任意一个真实开发场景单步体验——在“新做 UI 页面”里，你可以亲自点击批准或打回 Mockup 感受门禁放行。',
      tabUi: '1. 新做 UI 页面（画图签字门禁）',
      tabSkills: '2. 复杂任务（自动挂技能 + 体检）',
      tabRepo: '3. 接手大型仓库（.cmap/ 省上下文）',
      btnNext: '下一步 →',
      btnAuto: '自动播放 ▶',
      btnPause: '暂停 ⏸',
      btnReset: '重置 ↺',
      vanillaTitle: '普通 AI（无门禁约束）',
      vanillaPill: '无拦截',
      alTitle: '接入 AgentLogic（V7.1.1）',
      gateBlocked: '代码写入：已锁定 (BLOCKED)',
      gateUnlocked: '代码写入：已放行 (UNLOCKED)',
      gateReady: '技能预检：已通过',
      gateMapped: '上下文：按页精准读取',
      approveBtn: '批准 Mockup ✓',
      rejectBtn: '不满意，打回修改 ✗',
      seeProofLink: '点此查看 toolsguides.fyi 的真实 P0/P1 抓包截图 →',
      gatesTitle: '4 道门禁的人话版说明',
      gatesDesc: '不靠在 System Prompt 里祈祷 AI 记住几百条规矩，AgentLogic 用 4 个硬性检查点兜底。',
      g1Title: '开局定角色 & 清理上下文',
      g1Body: '第 1 轮先确认是延续旧任务还是新任务，然后从 12 个专业角色里选定主责人，再开始干活。',
      g1DiffLbl: '防踩坑：',
      g1Diff: '避免旧上下文串味，防止 AI 用通用话术瞎改代码。',
      g2Title: '先出图签字，再写码 + 截屏 QA',
      g2Body: '做 UI 必须逐题对齐需求 → 推导设计规范 → 生成视觉稿由你签字，写完后自动截屏并排比对抓错。',
      g2DiffLbl: '防踩坑：',
      g2Diff: '彻底告别 AI 一上来就吐廉价紫蓝渐变模板、写完重做。',
      g3Title: '技能体检 + 18 技能自动触发',
      g3Body: '开工前先排查本地技能是否损坏或过期，随后自动匹配 18 套内置专业工作流，无需手动记命令。',
      g3DiffLbl: '防踩坑：',
      g3Diff: '不再漏挂安全/前端规范技能，也不再用过时的旧 API 写法。',
      g4Title: '轻量分片记忆 & 实机验证闭环',
      g4Body: '先读 1.4 KB 的索引根表，再按需翻阅 <=3,000 token 的代码页，改完跑测试和浏览器截图确认。',
      g4DiffLbl: '防踩坑：',
      g4Diff: '大型仓库不会一上来就被全库文件塞爆上下文或假装“已完成”。',
      installTitle: '体积压缩 92.7% · 30 秒无损安装',
      installDesc: '直接兼容你现有的 Claude Code、OpenAI Codex 或 Antigravity，自动备份旧规则，不拖慢对话。',
      footTitle: '为什么不会把提示词塞爆？',
      footDesc: 'AgentLogic 将 515 KB 冗余规则文档无损编译为 36.8 KB 机器原生路由内核，需要人类阅读文档时再按需导出。',
      barRawLbl: '传统 Markdown 规则文档（56+ 文件）',
      barKernelLbl: '编译后的 AgentLogic 规则内核',
      m1Lbl: 'Antigravity 入口钩子',
      m2Lbl: '内置自动触发技能',
      m3Lbl: '仓库 .cmap/ 根索引',
      instTitle: '约 30 秒完成安装',
      instPromptDesc: '最省事的装法：把下面这 1 句话发给你的 Coding Agent 即可（自动备份原规则）：',
      copyBtn: '复制',
      copied: '已复制',
      copyFailed: '复制失败',
      footerTitle: '想看 Gate 2 在真实线上网站抓出了什么错？',
      footerDesc: '点此回到 toolsguides.fyi 真实抓包实证页，或前往 GitHub 仓库试用。',
      ctaProof: '查看真实生产抓包实证 (toolsguides.fyi) →',
      ctaGithub: '查看 AgentLogic GitHub 仓库 →'
    }
  };

  const SCENARIOS = {
    ui: {
      totalSteps: 5,
      vanillaPillKey: 'vanillaPill',
      steps: [
        {
          gate: 1,
          pillState: 'blocked',
          pillKey: 'gateBlocked',
          v: {
            kind: 'user',
            roleEn: 'USER PROMPT',
            roleZh: '用户指令',
            bodyEn: '"Redesign our tool directory homepage so it feels warm and tactile."',
            bodyZh: '“帮我把工具导航首页重做一下，要温暖、有触感。”'
          },
          a: {
            kind: 'user',
            roleEn: 'USER PROMPT',
            roleZh: '用户指令',
            bodyEn: '"Redesign our tool directory homepage so it feels warm and tactile."',
            bodyZh: '“帮我把工具导航首页重做一下，要温暖、有触感。”'
          }
        },
        {
          gate: 1,
          pillState: 'blocked',
          pillKey: 'gateBlocked',
          v: {
            kind: 'bad',
            roleEn: 'VANILLA AI · TURN 1',
            roleZh: '普通 AI · 第 1 轮直接开写',
            bodyEn: 'Skips questions and immediately writes page.tsx with generic dark slate + purple gradient cards.',
            bodyZh: '跳过需求追问与画图，直接往 page.tsx 里灌入 400 行千篇一律的深色紫蓝渐变卡片代码。',
            code: '<div className="bg-slate-950 bg-gradient-to-r from-purple-600 to-indigo-600">\n  {/* Generic AI SaaS boilerplate... */}'
          },
          a: {
            kind: 'gate',
            roleEn: 'GATE 1 · ROLE + CONTEXT RESET',
            roleZh: 'GATE 1 · 上下文与角色门禁',
            bodyEn: 'Asks if this extends the last round, then activates Role [2] UI/UX Design Director. Code writes remain BLOCKED.',
            bodyZh: '先确认是否延续上轮任务，再激活 [2] UI/UX 设计总监角色。此时代码写入处于红灯锁定状态。'
          }
        },
        {
          gate: 2,
          pillState: 'blocked',
          pillKey: 'gateBlocked',
          v: {
            kind: 'bad',
            roleEn: 'USER REACTION',
            roleZh: '用户看到结果后',
            bodyEn: '"That looks nothing like what I wanted. Scrap it and redo the layout."',
            bodyZh: '“这完全不是我想要的风格，全删了重来吧。”（白白浪费一轮 Token 与时间）'
          },
          a: {
            kind: 'gate',
            roleEn: 'GATE 2 · REQUIREMENTS & UI-UX-PRO-MAX',
            roleZh: 'GATE 2 · 逐题澄清 + 设计系统推导',
            bodyEn: 'Asks 1 focused question per turn -> locks Warm Tactile Ceramic tokens (#F6F4EF, #144C52) before generating a mockup.',
            bodyZh: '每次只问 1 个关键决策 → 锁定“温润陶瓷”色板与排版规范，准备生成可视化 Mockup。'
          }
        },
        {
          gate: 2,
          pillState: 'blocked',
          pillKey: 'gateBlocked',
          interactiveMockup: true,
          v: {
            kind: 'bad',
            roleEn: 'VANILLA AI · RETRY #2',
            roleZh: '普通 AI · 盲猜第 2 遍',
            bodyEn: 'Guesses another layout blindly without visual sign-off or pixel QA.',
            bodyZh: '继续靠文字描述盲猜第 2 版代码，依然没有视觉确认也没有截图校验。'
          },
          a: {
            kind: 'gate',
            roleEn: 'GATE 2 · VISUAL MOCKUP SIGN-OFF REQUIRED',
            roleZh: 'GATE 2 · 必须由你点击签字才能写代码',
            bodyEn: 'Generated real mockup preview below. Code writes stay hard-blocked until you approve:',
            bodyZh: '已生成可视化设计稿如下。在你点击“批准 Mockup”之前，禁止写入任何前端代码：'
          }
        },
        {
          gate: 2,
          pillState: 'unlocked',
          pillKey: 'gateUnlocked',
          v: {
            kind: 'bad',
            roleEn: 'RESULT WITHOUT GATE 2',
            roleZh: '无门禁的最终隐患',
            bodyEn: 'Ships unverified UI with blurry WebGL text and clipped bars that only users discover later.',
            bodyZh: '直接交付未经实机对照的界面，文字发糊、按钮边缘裁切全留给线上用户踩坑。'
          },
          a: {
            kind: 'pass',
            roleEn: 'UNLOCKED · CODED + SIDE-BY-SIDE DESIGN QA',
            roleZh: '已放行写码 · 实机截图对比抓取 P0/P1',
            bodyEn: 'Mockup signed off! AgentLogic builds the 3D ceramic tray, runs browser QA against the mockup, catches 9.2% UV text squash + floating tile, fixes both, and verifies clean.',
            bodyZh: 'Mockup 已签字放行！实现 3D 陶瓷托盘后自动截屏对比设计稿，抓出 9.2% 文字压扁与拼图悬空并修复验证。',
            proofLink: true
          }
        }
      ]
    },
    skills: {
      totalSteps: 4,
      vanillaPillKey: 'vanillaPill',
      steps: [
        {
          gate: 1,
          pillState: 'blocked',
          pillKey: 'gateReady',
          v: {
            kind: 'user',
            roleEn: 'USER PROMPT',
            roleZh: '用户指令',
            bodyEn: '"Add a light-dismiss modal dialog and run a security review on our auth diff."',
            bodyZh: '“帮我加一个点击外部可关闭的弹窗，再顺便做一下登录鉴权 diff 的安全审查。”'
          },
          a: {
            kind: 'user',
            roleEn: 'USER PROMPT',
            roleZh: '用户指令',
            bodyEn: '"Add a light-dismiss modal dialog and run a security review on our auth diff."',
            bodyZh: '“帮我加一个点击外部可关闭的弹窗，再顺便做一下登录鉴权 diff 的安全审查。”'
          }
        },
        {
          gate: 3,
          pillState: 'unlocked',
          pillKey: 'gateReady',
          v: {
            kind: 'bad',
            roleEn: 'VANILLA AI · STALE PATTERNS',
            roleZh: '普通 AI · 靠记忆写过时套路',
            bodyEn: 'Forgets to invoke any skill; locks body with overflow:hidden (causing scrollbar jump) and skims auth code superficially.',
            bodyZh: '完全不会主动调用技能：弹窗用旧式 body overflow:hidden 锁定导致页面抖动，安全审查也只看表面。'
          },
          a: {
            kind: 'gate',
            roleEn: 'GATE 3 · 4-STATE SKILL PREFLIGHT',
            roleZh: 'GATE 3 · 四态技能健康预检',
            bodyEn: 'Runs skill-radar.js preflight first (checks broken | missing | outdated | superseded) so no stale skill runs silently.',
            bodyZh: '动手前先跑 skill-radar.js 体检（排查损坏 / 缺失 / 过期 / 已被替代技能），确认全部就绪。'
          }
        },
        {
          gate: 3,
          pillState: 'unlocked',
          pillKey: 'gateReady',
          v: {
            kind: 'bad',
            roleEn: 'VANILLA AI · MISSED DETAILS',
            roleZh: '普通 AI · 遗漏边界条件',
            bodyEn: 'Misses Safari closedby fallback and overlooks an unguarded token edge case.',
            bodyZh: '漏掉 Safari 下的弹窗兜底关闭逻辑，也漏看了一处权限边界校验。'
          },
          a: {
            kind: 'gate',
            roleEn: 'GATE 3 · AUTO-TRIGGERED SKILLS (ZERO /COMMANDS)',
            roleZh: 'GATE 3 · 自动挂载对应技能（零手动命令）',
            bodyEn: '3s intent scan auto-activates [modern-web-guidance] (Dialog + overscroll-behavior) and [appsec-review] (diff threat check).',
            bodyZh: '3 秒意图路由自动激活 [modern-web-guidance]（原生 Dialog 规范）与 [appsec-review]（Diff 安全审计）。'
          }
        },
        {
          gate: 3,
          pillState: 'unlocked',
          pillKey: 'gateReady',
          v: {
            kind: 'bad',
            roleEn: 'USER BURDEN',
            roleZh: '用户心智负担',
            bodyEn: 'You have to remember 10+ slash commands or paste rule checklists into every new chat.',
            bodyZh: '你必须自己背住十几个 /skill 命令，每次开新对话还得重新贴一遍规范清单。'
          },
          a: {
            kind: 'pass',
            roleEn: 'RESULT · CLOSURE VERIFIED',
            roleZh: '结果 · 闭环交付',
            bodyEn: 'Applies <dialog closedby="any"> + Safari fallback + clean auth diff triage automatically.',
            bodyZh: '自动按最新 Web 标准实现轻量关闭弹窗并完成鉴权风险排查。'
          }
        }
      ]
    },
    repo: {
      totalSteps: 4,
      vanillaPillKey: 'vanillaPill',
      steps: [
        {
          gate: 1,
          pillState: 'unlocked',
          pillKey: 'gateMapped',
          v: {
            kind: 'user',
            roleEn: 'USER PROMPT (3,000-FILE REPO)',
            roleZh: '用户指令（3,000 个文件的大型仓库）',
            bodyEn: '"Where does catalog caching happen, and why did the 3D tile text look stretched?"',
            bodyZh: '“目录缓存逻辑写在哪里？另外 3D 拼图文字之前为什么被拉扁了？”'
          },
          a: {
            kind: 'user',
            roleEn: 'USER PROMPT (3,000-FILE REPO)',
            roleZh: '用户指令（3,000 个文件的大型仓库）',
            bodyEn: '"Where does catalog caching happen, and why did the 3D tile text look stretched?"',
            bodyZh: '“目录缓存逻辑写在哪里？另外 3D 拼图文字之前为什么被拉扁了？”'
          }
        },
        {
          gate: 4,
          pillState: 'unlocked',
          pillKey: 'gateMapped',
          v: {
            kind: 'bad',
            roleEn: 'VANILLA AI · FULL-FILE DUMPING',
            roleZh: '普通 AI · 狂读整文件塞爆上下文',
            bodyEn: 'Reads multiple 2,000-line files end-to-end, burns context window, and misses historical lessons.',
            bodyZh: '把几个两千行的大文件从头读到尾，瞬间烧光上下文窗口，还不知道之前修过什么坑。'
          },
          a: {
            kind: 'gate',
            roleEn: 'GATE 4 · READ 1.4 KB .cmap/root.cmap',
            roleZh: 'GATE 4 · 先读 1.4 KB 的 .cmap/root.cmap',
            bodyEn: 'Reads only the compact root index + capability anchors (@cap) and .learnings/ERRORS.md in <1s.',
            bodyZh: '仅读取极小索引根表、能力锚点 (@cap) 与项目避坑账本 (.learnings/ERRORS.md)。'
          }
        },
        {
          gate: 4,
          pillState: 'unlocked',
          pillKey: 'gateMapped',
          v: {
            kind: 'bad',
            roleEn: 'VANILLA AI · CONTEXT COMPACTION LOSS',
            roleZh: '普通 AI · 对话一长就失忆',
            bodyEn: 'After compaction, forgets touched files and re-introduces already-fixed UV aspect bugs.',
            bodyZh: '上下文一旦被压缩就忘记刚刚看过的边界约束，甚至把修好的 Bug 又改回去。'
          },
          a: {
            kind: 'gate',
            roleEn: 'GATE 4 · PAGED LOOKUP (<= 3,000 TOK)',
            roleZh: 'GATE 4 · 按页精准翻阅（<= 3,000 token）',
            bodyEn: 'Runs cmap.js locate "catalog cache" -> page <bid> to read only the exact symbol span + @pin invariants.',
            bodyZh: '执行 cmap.js locate 与 page，只拉取目标函数代码块及不可违背的 @pin 约束。'
          }
        },
        {
          gate: 4,
          pillState: 'unlocked',
          pillKey: 'gateMapped',
          v: {
            kind: 'bad',
            roleEn: 'RESULT',
            roleZh: '结果',
            bodyEn: 'Slow, token-heavy exploration with shaky recall.',
            bodyZh: '耗时长、Token 消耗大，且容易遗漏历史约束。'
          },
          a: {
            kind: 'pass',
            roleEn: 'RESULT · ZERO BLOAT, EXACT CITATIONS',
            roleZh: '结果 · 零废话、精准定位并同步记忆',
            bodyEn: 'Answers with exact files (catalog-cache.ts & CeramicJigsawTray3D.tsx) plus recorded root cause—ready to edit safely.',
            bodyZh: '直接给出精确文件位置、历史根因记录与安全修改边界。'
          }
        }
      ]
    }
  };

  const HOST_CMDS = {
    claude: `git clone https://github.com/UIhoshi/AgentLogic.git\ncd AgentLogic\n./install.sh --host claude   # Windows: .\\install.ps1 -TargetHost claude`,
    codex: `git clone https://github.com/UIhoshi/AgentLogic.git\ncd AgentLogic\n./install.sh --host codex    # Windows: .\\install.ps1 -TargetHost codex`,
    antigravity: `git clone https://github.com/UIhoshi/AgentLogic.git\ncd AgentLogic\n./install.sh --host antigravity   # Windows: .\\install.ps1 -TargetHost antigravity`
  };

  let lang = 'en';
  let scenarioKey = 'ui';
  let stepIndex = 0; // 0-based count shown = stepIndex + 1
  let mockupDecision = 'pending'; // 'pending' | 'rejected' | 'approved'
  let autoTimer = null;

  const langBtns = document.querySelectorAll('.lang-btn');
  const scenarioTabs = [...document.querySelectorAll('#scenario-tablist [role="tab"]')];
  const hostTabs = [...document.querySelectorAll('#host-tablist [role="tab"]')];
  const cliSnippet = document.getElementById('cli-snippet');

  const btnNext = document.getElementById('sim-next');
  const btnAuto = document.getElementById('sim-auto');
  const btnReset = document.getElementById('sim-reset');
  const simCounter = document.getElementById('sim-counter');
  const vanillaStream = document.getElementById('vanilla-stream');
  const alStream = document.getElementById('al-stream');
  const vanillaPill = document.getElementById('vanilla-pill');
  const alPill = document.getElementById('al-pill');
  const gateCards = [...document.querySelectorAll('[data-gate-card]')];

  function t(key) {
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  }

  function applyLang(nextLang) {
    lang = nextLang === 'zh' ? 'zh' : 'en';
    try { sessionStorage.setItem('agentlogic_lang', lang); } catch {}
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t('docTitle');

    for (const btn of langBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    }
    for (const el of document.querySelectorAll('[data-i18n]')) {
      const key = el.getAttribute('data-i18n');
      if (key === 'btnAuto') {
        el.textContent = autoTimer ? t('btnPause') : t('btnAuto');
      } else {
        el.textContent = t(key);
      }
    }
    renderSimulator();
  }

  function stopAutoPlay() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
      btnAuto.setAttribute('aria-pressed', 'false');
      btnAuto.textContent = t('btnAuto');
    }
  }

  function makeMsgEl(cfg, isAgentLogic) {
    const wrap = document.createElement('div');
    wrap.className = `sim-msg sim-msg--${cfg.kind}`;

    const role = document.createElement('span');
    role.className = 'sim-msg-role';
    role.textContent = lang === 'zh' ? cfg.roleZh : cfg.roleEn;
    wrap.appendChild(role);

    const body = document.createElement('p');
    body.className = 'sim-msg-body';
    body.textContent = lang === 'zh' ? cfg.bodyZh : cfg.bodyEn;
    wrap.appendChild(body);

    if (cfg.code) {
      const pre = document.createElement('pre');
      pre.className = 'sim-code-preview';
      pre.textContent = cfg.code;
      wrap.appendChild(pre);
    }

    if (isAgentLogic && cfg.proofLink) {
      const link = document.createElement('a');
      link.href = './index.html';
      link.style.display = 'inline-block';
      link.style.marginTop = '8px';
      link.style.fontWeight = '650';
      link.style.color = 'var(--accent-teal)';
      link.textContent = t('seeProofLink');
      wrap.appendChild(link);
    }

    return wrap;
  }

  function renderSimulator() {
    const sc = SCENARIOS[scenarioKey];
    const maxIdx = sc.steps.length - 1;
    stepIndex = Math.max(0, Math.min(maxIdx, stepIndex));

    const visibleSteps = sc.steps.slice(0, stepIndex + 1);
    const activeStep = sc.steps[stepIndex];

    // Counter
    simCounter.textContent = lang === 'zh'
      ? `第 ${stepIndex + 1} / ${sc.totalSteps} 步`
      : `Step ${stepIndex + 1} / ${sc.totalSteps}`;

    // Gate highlight
    for (const card of gateCards) {
      const g = Number(card.getAttribute('data-gate-card'));
      card.classList.toggle('gate-card--highlight', g === activeStep.gate);
    }

    // Pills
    vanillaPill.textContent = t(sc.vanillaPillKey);
    alPill.className = `gate-pill gate-pill--${activeStep.pillState}`;
    alPill.textContent = t(activeStep.pillKey);

    // Build Left & Right streams
    vanillaStream.innerHTML = '';
    alStream.innerHTML = '';

    for (let i = 0; i < visibleSteps.length; i++) {
      const s = visibleSteps[i];
      vanillaStream.appendChild(makeMsgEl(s.v, false));
      const alEl = makeMsgEl(s.a, true);

      if (s.interactiveMockup) {
        const box = document.createElement('div');
        box.className = 'sim-mockup-box';

        const img = document.createElement('img');
        img.src = './assets/showcase/stage3-ceramic-mockup.webp';
        img.width = 1376;
        img.height = 768;
        img.alt = lang === 'zh' ? '等待签字的 3D 陶瓷设计稿' : 'Generated 3D ceramic mockup awaiting sign-off';
        box.appendChild(img);

        if (mockupDecision === 'rejected') {
          const rev = document.createElement('p');
          rev.className = 'sim-msg-body';
          rev.style.color = 'var(--qa-alert)';
          rev.style.marginBottom = '10px';
          rev.textContent = lang === 'zh'
            ? '已打回：重新调整材质光照后再次提交签字（代码写入仍保持锁定）。'
            : 'Revision requested: updated lighting & glaze preview (code write stays BLOCKED).';
          box.appendChild(rev);
        }

        const actions = document.createElement('div');
        actions.className = 'sim-approval-actions';

        const appBtn = document.createElement('button');
        appBtn.type = 'button';
        appBtn.className = 'approve-btn';
        appBtn.textContent = t('approveBtn');
        appBtn.addEventListener('click', () => {
          stopAutoPlay();
          mockupDecision = 'approved';
          stepIndex = sc.steps.length - 1;
          renderSimulator();
        });

        const rejBtn = document.createElement('button');
        rejBtn.type = 'button';
        rejBtn.className = 'reject-btn';
        rejBtn.textContent = t('rejectBtn');
        rejBtn.addEventListener('click', () => {
          stopAutoPlay();
          mockupDecision = 'rejected';
          stepIndex = i;
          renderSimulator();
        });

        actions.appendChild(appBtn);
        if (mockupDecision !== 'approved') actions.appendChild(rejBtn);
        box.appendChild(actions);
        alEl.appendChild(box);
      }

      alStream.appendChild(alEl);
    }

    // Disable Next if waiting on Scenario 1 mockup approval or at final step
    const waitingMockup = scenarioKey === 'ui' && activeStep.interactiveMockup && mockupDecision !== 'approved';
    btnNext.disabled = stepIndex >= maxIdx || waitingMockup;
  }

  function advanceStep() {
    const sc = SCENARIOS[scenarioKey];
    const active = sc.steps[stepIndex];
    if (scenarioKey === 'ui' && active.interactiveMockup && mockupDecision !== 'approved') {
      stopAutoPlay();
      return;
    }
    if (stepIndex < sc.steps.length - 1) {
      stepIndex += 1;
      renderSimulator();
    } else {
      stopAutoPlay();
    }
  }

  function selectScenario(nextKey) {
    stopAutoPlay();
    scenarioKey = SCENARIOS[nextKey] ? nextKey : 'ui';
    stepIndex = 1; // Open directly on Step 2 so visitors immediately see the divergence!
    mockupDecision = 'pending';

    for (const tab of scenarioTabs) {
      const sel = tab.dataset.scenario === scenarioKey;
      tab.setAttribute('aria-selected', String(sel));
      tab.setAttribute('tabindex', sel ? '0' : '-1');
      if (sel) tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    renderSimulator();
  }

  function selectHost(hostKey) {
    const key = HOST_CMDS[hostKey] ? hostKey : 'claude';
    cliSnippet.textContent = HOST_CMDS[key];
    for (const tab of hostTabs) {
      const sel = tab.dataset.host === key;
      tab.setAttribute('aria-selected', String(sel));
      tab.setAttribute('tabindex', sel ? '0' : '-1');
      if (sel) tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  function bindTabKeyboard(tabs, onSelect) {
    for (let i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('keydown', (e) => {
        let next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (!next) return;
        e.preventDefault();
        next.focus();
        onSelect(next);
      });
    }
  }

  // Copy Button (modern-web-guidance copy-button compliant)
  const copyTimers = new WeakMap();
  let lastAnnouncement = '';

  function reportCopy(button, ok) {
    const tip = button.nextElementSibling; // <span class="copy-tip" role="status">
    clearTimeout(copyTimers.get(button));
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    let msg = ok ? t('copied') : t('copyFailed');
    if (msg === lastAnnouncement) msg += '\u00A0'; // VoiceOver repeated announcement safeguard
    lastAnnouncement = msg;
    tip.textContent = '';
    void button.offsetWidth;
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    requestAnimationFrame(() => { tip.textContent = msg; });
    copyTimers.set(button, setTimeout(() => {
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      tip.textContent = '';
    }, 2000));
  }

  async function copyTarget(button, target) {
    const text = target.matches('input, textarea') ? target.value : target.innerText.trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      reportCopy(button, true);
    } catch {
      reportCopy(button, false);
    }
  }

  document.addEventListener('command', (event) => {
    if (event.command && event.command.startsWith('--copy')) {
      copyTarget(event.source, event.target);
    }
  }, true);

  if (!('CommandEvent' in window)) {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const button = event.target.closest('button[command^="--copy"]');
      if (!button) return;
      const target = document.getElementById(button.getAttribute('commandfor'));
      if (target) copyTarget(button, target);
    });
  }

  // Event bindings
  for (const btn of langBtns) {
    btn.addEventListener('click', () => applyLang(btn.dataset.lang));
  }

  for (const tab of scenarioTabs) {
    tab.addEventListener('click', () => selectScenario(tab.dataset.scenario));
  }
  bindTabKeyboard(scenarioTabs, (tab) => selectScenario(tab.dataset.scenario));

  for (const tab of hostTabs) {
    tab.addEventListener('click', () => selectHost(tab.dataset.host));
  }
  bindTabKeyboard(hostTabs, (tab) => selectHost(tab.dataset.host));

  btnNext.addEventListener('click', () => {
    stopAutoPlay();
    advanceStep();
  });

  btnAuto.addEventListener('click', () => {
    if (autoTimer) {
      stopAutoPlay();
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (stepIndex >= SCENARIOS[scenarioKey].steps.length - 1) {
      stepIndex = 0;
      mockupDecision = 'pending';
      renderSimulator();
    }
    btnAuto.setAttribute('aria-pressed', 'true');
    btnAuto.textContent = t('btnPause');
    autoTimer = setInterval(advanceStep, reduced ? 2400 : 1500);
  });

  btnReset.addEventListener('click', () => {
    stopAutoPlay();
    stepIndex = 0;
    mockupDecision = 'pending';
    renderSimulator();
  });

  // Init
  const queryLang = new URLSearchParams(location.search).get('lang');
  let storedLang = null;
  try { storedLang = sessionStorage.getItem('agentlogic_lang'); } catch {}
  if (queryLang === 'zh' || storedLang === 'zh') lang = 'zh';

  stepIndex = 1; // Start at Step 2 so contrast between Vanilla AI & Gate 1 is immediate
  selectHost('claude');
  applyLang(lang);
})();
