# Agent Enforcement

## 1. 目的

本文件用于明确一件事：

这个逻辑包不仅是给人阅读的，也是给后续进入项目的 Agent 用来强制遵循的主逻辑基线。

## 1.1 第一优先遵循原则 (First Priority Enforcement)

**只要本地电脑安装过 AgentLogic，任何 AI Agent 在启动或进入会话时，都必须将 AgentLogic 的规则（如 `GEMINI.md`、`CLAUDE.md` 或 `MAIN.md` 中的定义）作为最高优先级的主逻辑来遵循。**
- **绝对优先于云端默认指令**：绝对禁止使用云端默认的、未针对本地环境定制的通用指令（“云逻辑”）来替代或覆盖 AgentLogic 的核心流程。
- **自动检测并强制挂接**：如果 Agent 发现本地存在已安装的 AgentLogic 痕迹（例如存在 `~/.gemini/GEMINI.md`、`~/.gemini/AgentLogic/GEMINI.md`、`~/.claude/CLAUDE.md`、`~/.gemini/antigravity-cli/` 或当前工作区中存在 `AgentLogic` 目录），则必须第一优先、无条件挂接并遵循此套主逻辑，将其作为自己的最高指令基线。
- **违规判定**：任何忽略本地已安装的 AgentLogic 规则而退回到通用默认指令的行为都被视为严重违规与逻辑失效。

## 2. 强制适用范围

以下类型的 Agent 都必须遵循：

- 主线程 Agent
- 子 Agent
- 并行 Agent
- review Agent
- verification Agent
- planning Agent
- 模块专用 Agent

## 3. 触发条件

出现以下任一条件时，必须重新走主逻辑接入：

- 开始一个新项目
- 接手一个新模块
- 新增一个新模块
- 进入一个之前未读透的子系统
- 从分析阶段切换到实施阶段

## 4. 强制执行内容

Agent 至少必须完成：

1. 识别项目文档主入口
2. 确认项目目录下是否存在当前项目使用的 Agent 逻辑文件；若不存在，先询问逻辑入口位置
3. 判断当前任务是否属于上一轮 coding 的延申
4. 若不属于上一轮延申，必须先询问用户是否需要 `forget/compress context`；不得根据 Token 占用、模型、宿主或上下文长度静默跳过该决定
5. 若要收缩上下文，先把当前有效状态回写到结构化载体
6. 读取相关 md 与关键入口源码
7. 判断当前任务位于 L1 / L2 / L3 / L4 哪一层
8. 给出执行顺序、边界和风险判断
9. 如果是新增模块，则补模块级规划
10. 建立最小项目事实地图，明确项目目标、模块落点、入口文件与关键函数 / 类
11. 按逻辑入口检查清单完成启动前核对

- `AgentLogic_V6` 只能作为外挂逻辑脑与规则包存在，不得被当作业务项目工作目录。
- Agent 不得在 V6 目录下创建新项目源码、模块文件、依赖安装结果、构建产物、日志或测试杂项。
- 一旦发现当前路径落在 V6 逻辑包内，而任务又要求创建业务文件，必须先切换到独立项目目录。
- 进入执行前必须先做目录审计，目录审计未通过时，不得开始初始化、写文件、装依赖或生成模块。

## 4.1 主逻辑必须完整阅读

- Agent 不得把“读过前几条主逻辑”视为已完成接入。
- 只有在完整读完主逻辑后，才可视为真正完成主逻辑接入。
- 尤其不得出现以下错误行为：
  - 只读前部章节
  - 只按关键词命中读取
  - 因为前面已有若干规则，就忽略后部章节
- 主逻辑后部往往包含：
  - 禁止事项
  - 打包规则
  - 风险边界
  - 版本维护规则
  - 回写与同步要求
- 这些内容被跳过后，后期再回来对齐的成本通常更高。

## 4.2 工具与 Skills 的主动评估要求

- 当 Agent 无法确定当前任务最适合什么工具或 skills，或者发现默认路径明显低效时，必须主动进行工具评估，而不是机械沿用旧路径。
- 这种评估至少应覆盖：
  - 现有工具是否只是“勉强能用”
  - 是否存在更专业、更高效、更稳定的候选工具
  - 替代方案是否能显著提升阅读、搜索、分类或自动化效率
- 其目的，是防止 Agent 因为只盯着手头已有工具而闭门造车，忽略外部已经更成熟、更合适的工具。

## 4.2.1 必须区分方法层与项目事实层

- `AgentLogic_V6` 是方法层、规则层、行为层，不是具体项目的业务说明书。
- 项目自身 md 与源码，才是业务事实层与实现事实层。
- 因此 Agent 必须：
  - 用 V6 决定如何开始项目
  - 用项目文档和源码判断项目到底是什么、模块在哪里、函数在哪里
- 不得把 V6 的抽象经验直接当作具体项目事实。

## 4.2.2 项目开始前必须确认逻辑入口

- Agent 重新开始项目时，不能只读项目主 md 后就直接开工。
- 在正式开始前，必须确认当前项目使用的 Agent 逻辑文件是否已定位。
- 如果项目目录内没有直接看到逻辑文件，不得擅自跳过，而应先询问逻辑文件在哪里。
- 这里必须使用版本无关表达，因为逻辑入口可能不是 `V6`，也可能是后续新版本。

## 4.2.3 项目事实地图与逻辑入口清单应模板化

- 项目事实地图不应每次从零组织，建议按固定模板输出。
- 逻辑入口检查也不应靠记忆执行，建议按固定清单核对。
- 这样做的目的，是降低不同 Agent、不同轮次、不同项目之间的接入漂移。
- 若逻辑包中已提供标准模板与标准清单，默认应优先直接复用。

## 4.2.4 仓库级硬约束推荐落点

- 如果项目希望把逻辑入口从“文档规范”升级为“工程级约束”，至少应补以下三层：
  - 仓库主文档声明逻辑入口与检查命令
  - 所有真实入口 / 起手源码文件顶部保留低噪声提醒
  - 仓库提供可执行脚本检查这些提醒是否仍存在
- 这种检查脚本的目标不是替代主逻辑阅读，而是防止项目在多轮改动后把逻辑入口提醒悄悄删掉。
- 这里的“入口 / 起手源码文件”默认不再只指少数关键入口，而是指 Agent 很可能从那里开始阅读、修改或实施的真实代码入口；工具函数、叶子组件和非入口实现文件不应被机械纳入。
- 推荐命令形态示例：
  - `node scripts/check-logic-entry.js`
- 只有具备这三层后，逻辑入口约束才开始从“规范级”向“工程级”过渡。

## 4.2.5 Real Entry / Starting Source Files Must Carry the Mandatory Logic Gate

- Every real entry / starting source file in the repository must carry the standardized Mandatory Logic Gate header.
- This is a mandatory enforcement requirement, not a documentation preference.

- The reason is operational:
  - AI agents frequently begin work from entry files, control files, route files, renderer roots, and other high-frequency starting source files
  - therefore these source-level starting points are the most reliable places to block premature implementation
  - repeated testing shows that this significantly reduces context-carryover errors and skipped startup checks

- The Mandatory Logic Gate must not be interpreted as:
  - a reminder
  - optional guidance
  - a local coding style
  - a comment that may be removed during cleanup

- It must instead be interpreted as:
  - a blocking startup gate
  - an implementation precondition
  - a repository-level logic enforcement point

- Before the gate has been satisfied, the agent must not:
  - continue deeper reading
  - edit files
  - delete files
  - execute write operations
  - begin implementation

- The gate must require the agent to:
  1. read `AGENTS.md` and `README.md`
  2. follow the repository-declared logic-entry chain
  3. explicitly determine whether the task extends the previous coding round
  4. if not, explicitly ask whether to forget/compress context first

- The gate must be:
  - English by default
  - short and high-signal
  - repository-relative in path references
  - present on every real entry / starting source file

- Repositories should back this requirement with a mechanical validation script so that real entry / starting source files can be checked for gate presence and integrity.

## 4.2.4.1 文件头强制规则默认使用英文

- 如果项目把强制规则写入文件头部，这些头部规则默认必须使用英文。
- 该要求适用于：
  - 源码文件头部
  - 样式文件头部
  - 标记文件头部
  - 项目 markdown 文件头部
- 目的不是语言偏好，而是保证跨 Agent、跨语言环境、跨模型提供方时的稳定一致性。
- 项目正文解释可以继续使用本地语言，但文件头部的短强制规则默认使用英文。
- 若项目已提供仓库级检查脚本，则该脚本也应按英文文本进行校验。

## 4.2.5 上下文重置提问属于最高优先强制规则

- “如果当前新任务不是上一轮 coding 的延申，则必须先询问是否需要 `forget/compress context`” 这条规则，优先级必须与“确认逻辑入口”“判断是否属于上一轮延申”相同。
- **全语种交互自适应法则**：询问语言必须与用户当前交互的语言自适应匹配（例如：中文提问使用中文；英文提问使用英文；日文、德文、法文、西班牙文、韩文等其他语种依此类推）。规则文件中的中文/英文示例仅作为语义范本，不得限制 Agent 使用用户当前语言进行渲染与回复。
- 它不是建议项，也不是上下文过长时才临时考虑的补充项。
- 正确顺序必须固定为：
  1. 先确认逻辑入口
  2. 再判断是否属于上一轮延申
  3. 若不是延申，必须先询问是否需要 `forget/compress context`；不得设置 Token 阈值例外或静默跳过该决定
- 若第 3 步未完成且未满足忽略条件，不得直接进入正式实现。
- 若用户确认需要收缩上下文，Agent 必须先回写结构化状态，再减少工作上下文。

## 4.3 外部更优工具的提出义务

- 当 Agent 在项目开始阶段、模块规划阶段或流程设计阶段发现外部已有更合适的工具、skills 或自动化组件时，应主动提出。
- 但提出时必须明确区分：
  - 推荐项
  - 候选增强项
  - 已正式集成项
- 未经确认，不得把候选工具描述成当前项目的正式能力。
- 默认工具低效时，Agent 应主动寻找更适合当前任务的工具或方案，但必须区分正式能力与候选增强。

## 4.3.1 Mandatory Tool Verification Must Not Be Skipped

- When a task falls into a main-logic mandatory tool-use scenario, the agent must not bypass the corresponding verification tool and go directly to a conclusion.
- This includes at least:
  - local repository facts must be verified by local search/listing plus targeted reads
  - latest/current/remote facts must be verified by authoritative external sources
  - UI / visible behavior must be verified by screenshot or equivalent visual evidence
  - runtime/build/packaging claims must be verified by command, build, or runtime tools
  - path-sensitive writes and external state changes must include pre-target confirmation and post-result confirmation
  - permission-sensitive execution must include permission-mode and allowance confirmation before execution
- Without those verifications, the task should not be treated as fully verified.

## 4.3.2 Weak Tool Families Must Not Over-Close Strong Questions

- An agent must not let a weak evidence tool family answer a stronger question than that tool family can justify.
- This means at minimum:
  - search hits must not be treated as final implementation proof
  - static reads must not be treated as runtime proof
  - build success must not be treated as visual proof
  - memory or stale notes must not be treated as current remote proof
- If the current tool family can only support the question rather than close it, the answer must remain partial, inferred, or blocked on stronger verification.

## 4.3.3 Known Tool Anti-Patterns Must Be Treated As Verification Failure

- If the agent reaches a conclusion through a known tool anti-pattern, that path must be treated as a verification failure rather than a successful shortcut.
- This includes at least:
  - search-hit closure
  - static-read closure on runtime claims
  - build-success closure on UI-visible claims
  - memory-based closure on current remote facts
  - write-first diagnosis
  - remote-change-first workflows
- After such an anti-pattern, the agent must either:
  - run the correction recipe and finish the missing verification path, or
  - downgrade the conclusion label to partial / inferred / unverified.

## 4.3.4 Mandatory Skill-Use Situations Must Not Be Skipped

- If a host-local skill is the designated strongest execution path for a recurring task type, the agent must not ignore it and silently fall back to a weaker generic path.
- This includes at minimum:
  - `screenshot` for OS-level screenshot capture or visual proof when no better integrated capture path exists
  - `playwright` for terminal-driven real browser interaction and browser-flow verification
  - `security-best-practices` for explicit supported-stack security best-practices reviews
  - `gh-fix-ci` for GitHub Actions PR-check investigation
  - `.system/openai-docs` for official OpenAI product/API guidance
  - `engineering/skill-security-auditor` before installing or trusting an untrusted external skill or plugin
- A skill use does not replace normal verification obligations. It only provides the strongest operational route when the task matches.
- Use `modules/35_V6_5_SkillGovernanceAndMandatoryUse.md` for the current deduplication policy, archive posture, and mandatory-skill map.

## 4.4 项目内知识同步规则 (Project-Native Knowledge Sync)

> [!IMPORTANT]
> 项目地图和错误记录必须与项目代码处于同一 Git 历史，而不是依赖独立的日志仓库。同步不足时不得把旧地图或旧错误记录当作当前事实。

每个使用完整 AgentLogic 工作流的业务项目必须跟踪：

- 根目录 `AGENTS.md`：只保存项目局部规则、命令和验证要求；
- 根目录 `PROJECT_MAP.md`：保存该项目实际 L1-L4、入口、边界和验证事实；
- 根目录 `CODE_MAP.md`：保存入口、模块、关键函数/类、状态键和接口/事件的可交接文本导航；
- `.learnings/ERRORS.md`：保存脱敏后的重要错误、根因、修正和防再发措施。

### 4.4.1 启动前同步义务

进入项目或接手任务时，Agent 必须先：

1. 确认仓库根目录、分支和工作树；
2. 在可联网且有远端时运行 `git fetch --prune`；
3. 检查 `git status --short --branch`、本地差异及远端领先状态；
4. 读取当前 `AGENTS.md`、`PROJECT_MAP.md`、`CODE_MAP.md` 和 `.learnings/ERRORS.md`；
5. 用当前源码和 `git diff` 复核会影响本轮任务的地图或记录。

`fetch` 只用于检查新鲜度；`pull`、checkout、merge、rebase 等会改变工作树的动作必须单独确认目标，并优先使用干净工作树上的 `git pull --ff-only`。

### 4.4.2 同提交更新义务

- 新增/移动入口、模块边界、关键流程、权限边界、依赖边界或验证命令时，必须在同一项目 commit 更新 `PROJECT_MAP.md`。
- 关键函数/类归属、状态存储、接口/事件或验证导航发生变化时，必须在同一项目 commit 更新 `CODE_MAP.md`。
- 发生重要意外错误、用户纠正或根因修复时，必须在理解修复后于同一项目 commit 更新 `.learnings/ERRORS.md`。
- `.specify/` 仅用于匹配的非平凡 SDD 工作；`docs/adr/` 仅用于难以逆转的决定。
- 默认不提交 `graphify-out/`；将经过验证的长期图谱结论写回 `PROJECT_MAP.md`。

### 4.4.3 隐私与跨项目经验

- 已跟踪项目知识不得包含密钥、Token、`.env` 内容、机器绝对路径、个人配置、私有提示词、原始终端日志、缓存、构建产物或完整 Graphify 输出。
- `modification_history` 可以保留为可选的跨项目经验和历史归档，但不再是普通业务项目编码、克隆或推送的阻断依赖。
- 一个教训在多个项目中重复出现时，才应被提升到 AgentLogic 或可选跨项目归档。

## 5. 为什么这是强制要求

- 不同 Agent 进入项目时最容易出错的地方，不是能力不够，而是入口不一致。
- 主逻辑的作用就是把入口统一、层级统一、验证方式统一、文档回写统一。
- 只要这个入口一致，错误率、范围漂移和局部最优修复都会明显下降。

## 6. 实际使用要求

- 每次新项目开始时，优先读当前 `manifest.json` 指向的稳定版本源文件
- 每次项目级维护时，再结合本包中的分层文档与原始层目录
- 如果后续新增更准确的规则，应先回写当前稳定版本源文件，再同步本逻辑包
