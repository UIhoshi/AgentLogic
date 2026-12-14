(() => {
  'use strict';

  const SLIDES = [
    {
      src: './assets/showcase/stage1-dark-saas.webp',
      w: 1376,
      h: 768,
      titleEn: 'Stage 1A · Early Dark Sidebar Directory Mockup',
      titleZh: '阶段 1A · 早期暗色侧边栏导航概念图',
      capEn: 'Early exploration testing a standard dark developer directory layout.',
      capZh: '早期方案 A：测试常规深色开发者导航布局，随后因缺乏辨识度被淘汰。'
    },
    {
      src: './assets/showcase/stage1-dark-puzzle.webp',
      w: 1376,
      h: 768,
      titleEn: 'Stage 1B · Early Dark Kinetic Bento Puzzle Mockup',
      titleZh: '阶段 1B · 早期暗色动态拼图概念图',
      capEn: 'First puzzle metaphor exploration before pivoting to Warm Tactile Paper.',
      capZh: '最早引入“拼图”隐喻的深色 Bento 概念稿，之后转向温润纸质工艺方向。'
    },
    {
      src: './assets/showcase/stage2-paper-mockup.webp',
      w: 1376,
      h: 768,
      titleEn: 'Stage 2A · Approved 2D Warm Paper Jigsaw Mockup',
      titleZh: '阶段 2A · 批准的 2D 温润纸质拼图设计稿',
      capEn: 'Approved visual direction establishing warm paper tones and clean jigsaw grouping.',
      capZh: '确立“温润纸质 & 工作室手作”主色调与拼图分组逻辑的批准稿。'
    },
    {
      src: './assets/showcase/stage2-paper-build.webp',
      w: 1440,
      h: 900,
      titleEn: 'Stage 2B · Shipped 2D Multi-Layer SVG Jigsaw Build',
      titleZh: '阶段 2B · 已上线的 2D 多层 SVG 拼图实现',
      capEn: 'Shipped 2D SVG relief tiles before upgrading to molded 3D ceramic geometry.',
      capZh: '升级真实 3D 陶瓷建模前已上线的 2D 多层 SVG 浮雕拼图版本。'
    },
    {
      src: './assets/showcase/stage3-ceramic-mockup.webp',
      w: 1376,
      h: 768,
      titleEn: 'Stage 3A · Approved 3D Molded Ceramic Tray Mockup',
      titleZh: '阶段 3A · 批准的 3D 陶瓷模塑托盘设计稿',
      capEn: 'Target design direction: crisp typography, porcelain glaze, and flush tray seating.',
      capZh: '目标设计稿：清晰锐利的字形、温润瓷釉质感、以及平齐落座的托盘拼图。'
    },
    {
      src: './assets/showcase/stage3-css-build.webp',
      w: 1440,
      h: 900,
      titleEn: 'Stage 3B · Intermediate CSS 2.5D Ceramic Tray',
      titleZh: '阶段 3B · CSS 2.5D 过渡实现版',
      capEn: 'CSS 2.5D elevation experiment prior to introducing the continuous Three.js WebGL tray.',
      capZh: '切换至 Three.js 连续 3D 陶瓷托盘前的 CSS 2.5D 立体尝试。'
    },
    {
      src: './assets/showcase/stage3-webgl-qa-caught.webp',
      w: 1440,
      h: 900,
      titleEn: 'Stage 3C · First WebGL Build (3 Real QA Catches)',
      titleZh: '阶段 3C · WebGL 3D 初版（被 QA 抓包的 3 处真实缺陷）',
      capEn: 'Caught on capture: 9.2% squashed UV text, bumpMap grain blur, floating tile #2, and clipped subtitles.',
      capZh: '实机截图抓包：贴图 UV 垂直压扁 9.2%、文字面受 bumpMap 噪点模糊、2 号块未悬浮误抬起。'
    },
    {
      src: './assets/showcase/stage3-l3-qa-caught.webp',
      w: 1440,
      h: 900,
      titleEn: 'Stage 3D · Level-3 Drill-Down Capture (QA Caught)',
      titleZh: '阶段 3D · L3 三级钻取层抓包（栏位裁切 + 模糊浮牌）',
      capEn: 'Caught on capture: redundant pill bar clipped "GPU 算..." on right edge and 3D plaque looked soft.',
      capZh: '实机截图抓包：顶部冗余子分类栏最右 “GPU 算...” 被裁切，且 3D 详情牌文字发糊。'
    },
    {
      src: './assets/showcase/stage4-l1-fixed.webp',
      w: 1440,
      h: 900,
      titleEn: 'Stage 4A · Post-QA Clean L1 Ceramic Build',
      titleZh: '阶段 4A · QA 修复后的纯净 L1 陶瓷首页',
      capEn: '2x square-texel textures, bump-free top face, satin clearcoat glaze, and flush tile seating.',
      capZh: '修复为 2x 等比纹理、去除了文字面凹凸噪点、瓷釉更通透，且首屏全块平齐落座。'
    },
    {
      src: './assets/showcase/stage4-l3-fixed.webp',
      w: 1440,
      h: 900,
      titleEn: 'Stage 4B · Post-QA Clean L3 Ceramic Blocks & 2048px Plaque',
      titleZh: '阶段 4B · QA 修复后的 L3 陶瓷块与 2048px 锐利浮牌',
      capEn: 'Clipped pill bar removed; 2048x1024 un-tonemapped plaque stays razor-sharp and flips near bottom.',
      capZh: '移除裁切溢出栏，升级 2048x1024 锐利详情牌并支持底部自动向上翻转防遮挡。'
    },
    {
      src: './assets/showcase/stage4-live-current.webp',
      w: 1440,
      h: 900,
      titleEn: 'Stage 4C · Current Live Production Homepage (toolsguides.fyi)',
      titleZh: '阶段 4C · 当前线上最新首页（toolsguides.fyi）',
      capEn: 'Live production capture featuring the Top-10 Websites + Top-5 Tools strip above the 3D ceramic tray.',
      capZh: '当前线上真实截图：3D 陶瓷托盘上方新增按真实点击排名的 Top-10 网站与 Top-5 工具双行快捷条。'
    }
  ];

  const I18N = {
    en: {
      docTitle: 'AgentLogic Design QA Proof — Side-by-Side Check on toolsguides.fyi',
      brandSub: 'Gate 2 Design QA Proof',
      navProof: 'Design QA Proof',
      navHow: 'How It Works',
      navLive: 'Live Site ↗',
      heroTitle: 'Side-by-Side Design QA on a Real Production Homepage',
      heroLead: 'From toolsguides.fyi: what the approved 3D ceramic mockup looked like, what the first WebGL build broke, and what shipped after QA.',
      mode3Way: '3-Way Side-by-Side',
      modeSlider: 'Before / After Slider',
      pairLabel: 'Comparison pair',
      pair1: 'L1: First WebGL (QA Caught) vs. Current Live',
      pair2: 'L1: Approved Mockup vs. Current Live',
      pair3: 'L3: Clipped Pill Bar & Blur vs. Fixed Plaque',
      toggleCallouts: 'QA Callouts (P0/P1)',
      p1Title: 'Approved Mockup',
      p1Foot: 'Molded porcelain tray, crisp glyphs, and clean flush seating target.',
      p2Title: 'First WebGL Build (QA Caught)',
      p2Foot: 'Caught 9.2% vertical UV squash, bumpMap text blur, and unseated tile on load.',
      p3Title: 'Current Shipped Homepage',
      p3Meta: 'LIVE',
      p3Foot: '2x square-texel textures, bump-free top face, flush seating, plus Top-10 & Top-5 strip.',
      zoomHint: 'Click to inspect',
      leg1Title: 'P0 · 9.2% Squashed & Blurry Text',
      leg1Desc: '1024×768 texture stretched onto 2.32:1.90 UV domain + grain bumpMap polluted text face. Fixed with 2048×1678 2× square texels.',
      leg2Title: 'P1 · Unseated Floating Tile on Load',
      leg2Desc: 'Tile #2 spawned pre-lifted above the tray without hover. Fixed by defaulting activeShowcaseLiftIndex to null (commit 312e8bc).',
      leg3Title: 'P1 · Dull Glaze & Ellipsis Clutter',
      leg3Desc: 'Low glaze contrast and clipped "..." subtitles crowded tiles. Fixed with physical clearcoat shader and sticky detail plaque.',
      l3Title: 'Second Real QA Catch: Level-3 Ceramic Drill-Down',
      l3Desc: 'Side-by-side capture inspection caught a horizontally clipped pill switcher and a soft off-center 3D detail plaque before release.',
      l3BeforeTitle: 'L3 Capture — Clipped Bar & Soft Plaque',
      l3BeforeFoot: 'Redundant subcategory strip clipped "GPU 算..." on the right; 1024px plaque rendered soft over neighbor tiles.',
      l3AfterTitle: 'L3 Post-QA — Clean Header & 2048px Plaque',
      l3AfterFoot: 'Removed clipped pill bar in favor of breadcrumb navigation; upgraded plaque to 2048×1024 POT with viewport-aware flip.',
      leg4Title: 'P0 · Clipped Subcategory Pill Strip ("GPU 算...")',
      leg4Desc: 'Redundant secondary pill strip overflowed the 1440px tray width and sliced text mid-glyph. Removed cleanly in commit e40fcaf.',
      leg5Title: 'P1 · Soft Detail Plaque & Viewport Clip Risk',
      leg5Desc: 'Upgraded detailCanvas to 2048×1024 un-tonemapped MeshBasicMaterial and added automatic upward flip near viewport bottom (commit c681996).',
      timelineTitle: 'Full Homepage Evolution: Earliest Concept to Live Production',
      timelineDesc: 'Every step of the toolsguides.fyi homepage was driven by approved mockups followed by real browser verification captures.',
      era1Title: 'Stage 1 · Early Dark SaaS & Kinetic Puzzle Concepts',
      era1Desc: 'Initial explorations tested a dark sidebar directory and a dark kinetic mosaic before rejecting dark generic SaaS tropes under Gate 2 design review.',
      e1aTitle: 'Dark Sidebar Directory Mockup',
      e1bTitle: 'Dark Kinetic Bento Puzzle Mockup',
      era2Title: 'Stage 2 · Warm Tactile Paper & 2D SVG Jigsaw',
      era2Desc: 'Pivoted to Warm Tactile Paper & Studio Craft. Approved the 2D jigsaw mockup and shipped the first multi-layer SVG jigsaw board across 5 themes.',
      e2aTitle: 'Approved 2D Warm Paper Mockup',
      e2bTitle: 'Shipped 2D SVG Jigsaw Build',
      era3Title: 'Stage 3 · Sculpted 3D Ceramic Tray & First WebGL QA Gate',
      era3Desc: 'Approved the molded ceramic tray mockup, tested CSS 2.5D extrusion, moved to Three.js WebGL, and caught UV text squash + floating tile bugs during side-by-side QA.',
      e3aTitle: 'Approved 3D Ceramic Mockup',
      e3bTitle: 'Intermediate CSS 2.5D Tray',
      e3cTitle: 'First WebGL Build (QA Caught)',
      era4Title: 'Stage 4 · Post-QA Ceramic Engine & Current Live Homepage',
      era4Desc: 'Resolved all P0/P1 findings with 2× square-texel CanvasTextures, procedural satin porcelain glaze, and added the live click-ranked Top-10 Websites + Top-5 Tools strip.',
      e4aTitle: 'Post-QA Clean 3D Ceramic Build',
      e4bTitle: 'Current Live Production (toolsguides.fyi)',
      logTitle: 'Verified QA Diff & Commit Log',
      logDesc: 'Every mismatch highlighted above corresponds to a real root cause recorded in .learnings/ERRORS.md and resolved in Git history.',
      thId: 'ID',
      thSev: 'Severity',
      thObs: 'Observed Mismatch vs. Mockup',
      thRoot: 'Root Cause & Fix',
      thCommit: 'Commit',
      row1Obs: 'Tile text looked blurry, soft, and ~9.2% vertically squashed compared to mockup.',
      row1Fix: '1024×768 texture mapped to 2.32:1.90 UV + bumpMap on text face. Switched to 2048×1678 square-texel textures + bump-free topMat + document.fonts.ready re-bake.',
      row2Obs: 'Second tile floated elevated above the ceramic tray on initial page load.',
      row2Fix: 'activeShowcaseLiftIndex defaulted to a lifted index. Reset default to null so all tiles seat flush until hovered.',
      row3Obs: 'Dull stoneware surface and truncated "..." subtitles cluttered jigsaw faces.',
      row3Fix: 'Replaced per-tile backgrounds with MeshPhysicalMaterial satin porcelain clearcoat (0.48) and moved previews out of tile centers.',
      row4Obs: 'Level-3 subcategory pill bar overflowed right edge ("GPU 算..." clipped mid-character).',
      row4Fix: 'Removed redundant pill bar in favor of clean breadcrumb hierarchy with zero horizontal truncation.',
      row5Obs: 'Level-3 3D detail plaque looked soft and risked clipping past the viewport bottom.',
      row5Fix: 'Upgraded detailCanvas to 2048×1024 MeshBasicMaterial (toneMapped: false) and added automatic upward flip near viewport bottom.',
      footerTitle: 'Verify the live production result yourself',
      footerDesc: 'Everything on this page comes from real artifacts in toolsguides.fyi and AgentLogic V7.1.',
      ctaLive: 'Open Live Site (toolsguides.fyi) →',
      ctaHow: 'See How the 4 Gates Work →',
      ctaGithub: 'View AgentLogic on GitHub →',
      lbPrev: '← Prev',
      lbNext: 'Next →',
      lbClose: 'Close ✕',
      altMockup: 'Approved 3D ceramic jigsaw tray mockup for toolsguides.fyi',
      altFirstBuild: 'First WebGL 3D homepage build showing squashed blurry text and floating tile',
      altLive: 'Current live production homepage of toolsguides.fyi',
      altL3Before: 'Level 3 drill-down capture showing clipped GPU pill on right edge and soft plaque',
      altL3After: 'Fixed Level 3 drill-down view with clean breadcrumb header and sharp 2048px 3D plaque'
    },
    zh: {
      docTitle: 'AgentLogic Design QA 实证 — toolsguides.fyi 主页全演进与抓包对照',
      brandSub: 'Gate 2 Design QA 实证',
      navProof: '真实案例实证',
      navHow: '逻辑交互演示',
      navLive: '访问线上站 ↗',
      heroTitle: '真实生产主页的 Side-by-Side Design QA 对照',
      heroLead: '基于真实上线站点 toolsguides.fyi：从批准的 3D 陶瓷设计稿，到初版 WebGL 被 QA 抓包的真实缺陷，再到如今线上终版的全过程。',
      mode3Way: '三联并排对照',
      modeSlider: '前后拖动对比',
      pairLabel: '选择对比组',
      pair1: 'L1：WebGL 初版（QA 抓包） vs. 当前线上',
      pair2: 'L1：批准 Mockup vs. 当前线上',
      pair3: 'L3：溢出裁切栏与模糊浮牌 vs. 修复终版',
      toggleCallouts: '显示 QA 标注框 (P0/P1)',
      p1Title: '批准设计稿（Mockup）',
      p1Foot: '模塑陶瓷托盘、锐利文字层级，以及所有拼图块平齐落座的目标视觉。',
      p2Title: 'WebGL 初版（QA 抓包）',
      p2Foot: '实机截屏抓出：9.2% 垂直 UV 压扁、噪点糊字，以及首屏 2 号块悬空未落座。',
      p3Title: '当前线上首页',
      p3Meta: '线上运行中',
      p3Foot: '2× 等比超采样纹理、无噪点文字面、平齐落座，并新增 Top-10 网站 + Top-5 工具条。',
      zoomHint: '点击查看大图',
      leg1Title: 'P0 · 文字模糊且垂直压扁约 9.2%',
      leg1Desc: '1024×768 纹理强行拉伸到 2.32:1.90 UV 域，且颗粒 bumpMap 污染文字表面；已修复为 2048×1678 等比超采样纹理。',
      leg2Title: 'P1 · 首屏未悬停却有拼图块悬空',
      leg2Desc: 'activeShowcaseLiftIndex 默认值导致 2 号块加载即抬起；在提交 312e8bc 中改为默认 null 平齐落座。',
      leg3Title: 'P1 · 瓷釉发灰且小字省略号杂乱',
      leg3Desc: '初始材质光泽偏暗且拼图块中部小字被 "..." 截断；后升级为物理清漆瓷釉并将详尽预览移出块面中心。',
      l3Title: '第二个真实 QA 抓包：L3 三级钻取陶瓷块视角',
      l3Desc: 'Side-by-Side 实机截图对比在发布前及时抓出顶部子分类栏最右文字溢出裁切，以及 3D 悬浮详情牌发糊的问题。',
      l3BeforeTitle: 'L3 抓包 — 栏位溢出裁切 & 浮牌偏糊',
      l3BeforeFoot: '顶部冗余子分类栏最右 “GPU 算...” 被截断；1024px 悬浮牌遮挡邻居且字迹偏软。',
      l3AfterTitle: 'L3 修复后 — 精简面包屑 & 2048px 锐利浮牌',
      l3AfterFoot: '移除冗余裁切栏保留清晰面包屑；浮牌升级 2048×1024 POT 纹理并支持底部自动向上翻转。',
      leg4Title: 'P0 · 顶部子分类栏溢出裁切（“GPU 算...”）',
      leg4Desc: 'L3 顶部二次筛选条超出 1440px 托盘宽度导致汉字被腰斩；已在提交 e40fcaf 中彻底清除。',
      leg5Title: 'P1 · 3D 详情牌偏糊与视口底边遮挡风险',
      leg5Desc: '将 detailCanvas 升级为 2048×1024 无色调映射材质，并增加临近视口底边自动向上翻转（提交 c681996）。',
      timelineTitle: '主页完整演进时间轴：从最早概念到当前线上版本',
      timelineDesc: 'toolsguides.fyi 主页的每一次视觉跃迁，均先经 Mockup 评审再通过真实浏览器截屏验收。',
      era1Title: '阶段 1 · 早期深色导航与暗黑动态拼图探索',
      era1Desc: '早期先尝试了传统深色侧边栏与暗色动态拼图，但在 Gate 2 评审中被判定同质化偏高，随后转向差异化路线。',
      e1aTitle: '深色侧边栏目录 Mockup',
      e1bTitle: '暗色动态 Bento 拼图 Mockup',
      era2Title: '阶段 2 · 温润纸质 & 2D 多层 SVG 拼图',
      era2Desc: '确立“温润纸质与工作室手作”设计语言，批准 2D 拼图稿并上线首版支持 5 套主题的多层 SVG 浮雕桌面。',
      e2aTitle: '批准的 2D 温润纸质 Mockup',
      e2bTitle: '已上线的 2D SVG 拼图桌面',
      era3Title: '阶段 3 · 3D 陶瓷托盘设计稿与 WebGL 初版 QA 抓包',
      era3Desc: '批准模塑陶瓷托盘方向后，先验证 CSS 2.5D 立体效果，再引入 Three.js WebGL 连续托盘并经历严格的多轮截屏 QA。',
      e3aTitle: '批准的 3D 陶瓷托盘 Mockup',
      e3bTitle: 'CSS 2.5D 立体过渡版',
      e3cTitle: 'WebGL 3D 初版（QA 抓包）',
      era4Title: '阶段 4 · QA 修复完成与当前线上生产首页',
      era4Desc: '修复全部 P0/P1 问题（2× 等比文字、光泽瓷釉、全块落座），并在托盘上方叠加按真实点击排序的 Top-10 网站 + Top-5 工具条。',
      e4aTitle: 'QA 修复后的纯净 L1 陶瓷版',
      e4bTitle: '当前线上真实生产首页（toolsguides.fyi）',
      logTitle: '已核验的 QA 缺陷与真实 Commit 记录',
      logDesc: '上方标出的每一处视觉不匹配，均可在 .learnings/ERRORS.md 与仓库真实 Git 提交历史中一一查证。',
      thId: '编号',
      thSev: '严重度',
      thObs: '与 Mockup 对比抓出的差异',
      thRoot: '真实根因与修复方案',
      thCommit: '提交 SHA',
      row1Obs: '陶瓷块文字发糊发虚，且相比设计稿纵向压扁约 9.2%。',
      row1Fix: '1024×768 贴图拉伸映射到 2.32:1.90 UV 且文字面叠加了颗粒 bumpMap；升级 2048×1678 等比纹理与无噪点顶面材质，并在字体加载后重绘。',
      row2Obs: '页面初次加载时第二块拼图莫名悬浮抬起，未能平齐落座。',
      row2Fix: 'activeShowcaseLiftIndex 初始化默认选中某块；改为默认 null，仅在用户悬停/聚焦时优雅抬起。',
      row3Obs: '初版瓷釉偏灰暗，且块内小字被 "..." 截断显得杂乱。',
      row3Fix: '升级 MeshPhysicalMaterial 物理缎面清漆瓷釉（clearcoat 0.48），精简块面信息层级并将详尽预览移出居中文字区。',
      row4Obs: 'L3 三级视图顶部子分类条最右溢出（“GPU 算...” 被半截裁切）。',
      row4Fix: '移除冗余子分类条，仅保留清晰的面包屑导航，彻底消除横向溢出裁切。',
      row5Obs: 'L3 3D 悬浮详情牌清晰度不足，且底行块悬停时可能超出视口底边。',
      row5Fix: 'detailCanvas 升级至 2048×1024 无色调映射材质，并新增贴近视口底边时自动向上翻转展开逻辑。',
      footerTitle: '欢迎打开线上真实页面亲自核验',
      footerDesc: '本展示页全部素材与修复记录均来自 toolsguides.fyi 与 AgentLogic V7.1 真实工程沉淀。',
      ctaLive: '访问线上真实站点 (toolsguides.fyi) →',
      ctaHow: '体验 4 道门禁逻辑演示 →',
      ctaGithub: '查看 AgentLogic GitHub 仓库 →',
      lbPrev: '← 上一张',
      lbNext: '下一张 →',
      lbClose: '关闭 ✕',
      altMockup: 'toolsguides.fyi 批准的 3D 陶瓷拼图设计稿',
      altFirstBuild: 'WebGL 3D 初版首页截图：可见文字压扁模糊与 2 号块误悬浮',
      altLive: 'toolsguides.fyi 当前线上真实生产首页截图',
      altL3Before: 'L3 钻取层抓包截图：右侧 GPU 算... 溢出裁切与模糊详情牌',
      altL3After: 'L3 修复后截图：简洁面包屑与 2048px 锐利 3D 详情牌'
    }
  };

  const PAIRS = {
    'l1-qa-vs-live': {
      before: './assets/showcase/stage3-webgl-qa-caught.webp',
      after: './assets/showcase/stage4-live-current.webp',
      leftEn: 'Before: First WebGL Build (QA Caught)',
      rightEn: 'After: Current Live Production',
      leftZh: '修复前：WebGL 初版（QA 抓包）',
      rightZh: '修复后：当前线上生产首页'
    },
    'l1-mockup-vs-live': {
      before: './assets/showcase/stage3-ceramic-mockup.webp',
      after: './assets/showcase/stage4-live-current.webp',
      leftEn: 'Target: Approved 3D Ceramic Mockup',
      rightEn: 'Shipped: Current Live Production',
      leftZh: '目标设计稿：批准的 3D 陶瓷 Mockup',
      rightZh: '最终上线：当前线上生产首页'
    },
    'l3-qa-vs-fixed': {
      before: './assets/showcase/stage3-l3-qa-caught.webp',
      after: './assets/showcase/stage4-l3-fixed.webp',
      leftEn: 'Before: L3 Clipped Pill Bar & Soft Plaque',
      rightEn: 'After: L3 Clean Header & 2048px Plaque',
      leftZh: '修复前：L3 裁切溢出版',
      rightZh: '修复后：L3 锐利浮牌终版'
    }
  };

  let lang = 'en';
  let currentPair = 'l1-qa-vs-live';
  let splitPct = 50;
  let lbIndex = 0;

  const langBtns = document.querySelectorAll('.lang-btn');
  const modeBtns = document.querySelectorAll('[data-mode]');
  const panel3Way = document.getElementById('panel-3way');
  const panelSlider = document.getElementById('panel-slider');
  const pairSelect = document.getElementById('slider-pair');
  const toggleCallouts = document.getElementById('toggle-callouts');
  const compareStage = document.getElementById('compare-stage');
  const compareHandle = document.getElementById('compare-handle');
  const sliderBeforeImg = document.getElementById('slider-before-img');
  const sliderAfterImg = document.getElementById('slider-after-img');
  const sliderLeftLabel = document.getElementById('slider-left-label');
  const sliderRightLabel = document.getElementById('slider-right-label');
  const sliderPctEl = document.getElementById('slider-pct');

  const lightbox = document.getElementById('lightbox');
  const lbTitle = document.getElementById('lightbox-title');
  const lbImg = document.getElementById('lb-img');
  const lbCaption = document.getElementById('lb-caption');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  const lbClose = document.getElementById('lb-close');

  function applyLang(nextLang) {
    lang = nextLang === 'zh' ? 'zh' : 'en';
    try { sessionStorage.setItem('agentlogic_lang', lang); } catch {}
    const dict = I18N[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = dict.docTitle;

    for (const btn of langBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    }
    for (const el of document.querySelectorAll('[data-i18n]')) {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    }
    for (const el of document.querySelectorAll('[data-i18n-alt]')) {
      const key = el.getAttribute('data-i18n-alt');
      if (dict[key]) el.setAttribute('alt', dict[key]);
    }
    updatePairLabels();
    if (lightbox.open) renderLightbox();
  }

  function updatePairLabels() {
    const p = PAIRS[currentPair];
    sliderLeftLabel.textContent = lang === 'zh' ? p.leftZh : p.leftEn;
    sliderRightLabel.textContent = lang === 'zh' ? p.rightZh : p.rightEn;
  }

  function applyPair(pairKey) {
    currentPair = PAIRS[pairKey] ? pairKey : 'l1-qa-vs-live';
    const p = PAIRS[currentPair];
    sliderBeforeImg.src = p.before;
    sliderAfterImg.src = p.after;
    updatePairLabels();
  }

  function setSplit(pct) {
    splitPct = Math.max(0, Math.min(100, Math.round(pct)));
    compareStage.style.setProperty('--split', `${splitPct}%`);
    compareHandle.setAttribute('aria-valuenow', String(splitPct));
    sliderPctEl.textContent = `${splitPct}%`;
  }

  function setMode(mode) {
    const isSlider = mode === 'slider';
    panel3Way.hidden = isSlider;
    panelSlider.hidden = !isSlider;
    pairSelect.hidden = !isSlider;
    toggleCallouts.hidden = isSlider;

    for (const btn of modeBtns) {
      btn.setAttribute('aria-selected', String(btn.dataset.mode === mode));
    }
  }

  function renderLightbox() {
    const item = SLIDES[lbIndex];
    lbImg.src = item.src;
    lbImg.width = item.w;
    lbImg.height = item.h;
    lbTitle.textContent = lang === 'zh' ? item.titleZh : item.titleEn;
    lbImg.alt = lbTitle.textContent;
    lbCaption.textContent = lang === 'zh' ? item.capZh : item.capEn;
  }

  function openLightbox(idx) {
    lbIndex = ((idx % SLIDES.length) + SLIDES.length) % SLIDES.length;
    renderLightbox();
    if (!lightbox.open) lightbox.showModal();
  }

  // Event bindings
  for (const btn of langBtns) {
    btn.addEventListener('click', () => applyLang(btn.dataset.lang));
  }

  for (const btn of modeBtns) {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  }

  pairSelect.addEventListener('change', (e) => applyPair(e.target.value));

  toggleCallouts.addEventListener('click', () => {
    const on = document.body.getAttribute('data-callouts') !== 'off';
    const next = !on;
    document.body.setAttribute('data-callouts', next ? 'on' : 'off');
    toggleCallouts.setAttribute('aria-checked', String(next));
  });

  // Pointer & keyboard split slider
  let dragging = false;
  const updateFromClientX = (clientX) => {
    const rect = compareStage.getBoundingClientRect();
    if (!rect.width) return;
    setSplit(((clientX - rect.left) / rect.width) * 100);
  };

  compareStage.addEventListener('pointerdown', (e) => {
    dragging = true;
    compareStage.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  });
  compareStage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  });
  compareStage.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    if (compareStage.hasPointerCapture(e.pointerId)) {
      compareStage.releasePointerCapture(e.pointerId);
    }
  });
  compareStage.addEventListener('pointercancel', () => { dragging = false; });

  compareHandle.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); setSplit(splitPct - 4); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); setSplit(splitPct + 4); }
    else if (e.key === 'Home') { e.preventDefault(); setSplit(0); }
    else if (e.key === 'End') { e.preventDefault(); setSplit(100); }
  });

  // Lightbox triggers
  for (const trigger of document.querySelectorAll('[data-lightbox-index]')) {
    trigger.addEventListener('click', () => {
      const idx = Number(trigger.getAttribute('data-lightbox-index')) || 0;
      openLightbox(idx);
    });
  }

  lbPrev.addEventListener('click', () => openLightbox(lbIndex - 1));
  lbNext.addEventListener('click', () => openLightbox(lbIndex + 1));
  lbClose.addEventListener('click', () => lightbox.close());

  // Mandatory Safari fallback for <dialog closedby="any">
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    lightbox.addEventListener('click', (event) => {
      if (event.target !== lightbox) return;
      const rect = lightbox.getBoundingClientRect();
      const isDialogContent = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      );
      if (isDialogContent) return;
      lightbox.close();
    });
  }

  const queryLang = new URLSearchParams(location.search).get('lang');
  let storedLang = null;
  try { storedLang = sessionStorage.getItem('agentlogic_lang'); } catch {}
  if (queryLang === 'zh' || storedLang === 'zh') applyLang('zh');

  applyPair('l1-qa-vs-live');
  setSplit(50);
})();
