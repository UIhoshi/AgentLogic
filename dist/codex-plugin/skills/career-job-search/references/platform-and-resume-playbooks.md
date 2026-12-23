# Regional Platform & Resume Playbooks (`career-job-search`)

Use this reference on demand during Stage 2–4 to recommend best-fit platforms across **Japan**, **Global English**, and **China**, score JDs consistently, and apply region-accurate resume and outreach formats.

---

## 1. Multi-Region Platform Recommendation Matrix

When the user has not locked a platform, match their target region, language profile, seniority, and job type against the matrix below and recommend **2–3 highest-signal platforms** first:

| Region | Platform | Best Fit For | Language / Format Norms | Key Operational Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Japan (`JP`)** | **LinkedIn JP** | Bilingual / English-friendly tech, product, and multinational roles in Tokyo/Osaka | English or JP+EN (`履歴書`/`職務経歴書`) | Strong for global engineering hubs, PMs, and recruiter outreach |
| **Japan (`JP`)** | **Wantedly** | Startups, AI/SaaS startups, product/design/engineering teams emphasizing mission fit | Japanese (`カジュアル面談` request first) | Less salary-upfront; lead with shared mission + concrete product craft |
| **Japan (`JP`)** | **Green / Forkwell / Findy** | Domestic & scale-up IT engineers (`Green`: mid-startup/tech; `Forkwell`/`Findy`: GitHub/skill-indexed SWE) | Japanese `職務経歴書` + GitHub / tech stack details | Highlight ownership, architecture trade-offs, and GitHub artifacts |
| **Japan (`JP`)** | **BizReach / Daijob** | Mid-to-senior / bilingual leadership & consulting roles via headhunters | Japanese `職務経歴書` (+ EN CV for `Daijob`) | Expect agent screening; crisp quantitative achievements stand out |
| **Global (`EN`)** | **LinkedIn / Indeed / Wellfound** | North America, Europe, APAC remote, and venture startups (`Wellfound`) | 1-page (2-page max senior) single-column EN ATS resume | Verify posting freshness (`< 14 days`) to filter stale reposts |
| **Global (`EN`)** | **Greenhouse / Lever / Ashby / Workday** | Direct company career portals (highest response quality vs aggregator spam) | Clean `.pdf`/`.docx` without multi-column tables/textboxes | Answer custom screening prompts thoughtfully from `experience-bank.md` |
| **China (`CN`)** | **Boss 直聘** | High-velocity startup, internet, game, AI, and engineering direct-chat hiring | Concise CN resume + 3-line tailored `开场招呼语` | Check HR `刚刚活跃`/`今日活跃` and `双休/五险一金`; strict rate-limit caution |
| **China (`CN`)** | **猎聘 / 智联 / 大厂官网内推** | Mid-senior roles (`猎聘`), traditional enterprise (`智联`), and big-tech referrals | Structured CN resume + quantified project ROI | Prefer direct referrals (`内推`) and official career portals alongside aggregators |

---

## 2. Regional Resume & Outreach Format Standards

### 2.1 Japan (`JP`) — Dual-Document Culture
- **`履歴書` (Rirekisho)**: Standardized chronological education, work dates (`YYYY年MM月 入社 / 退社`), certifications/JLPT/TOEIC, commute/preferences. Keep strictly accurate and date-aligned.
- **`職務経歴書` (Shokumu-keirekisho)**:
  - **職務要約** (3–4 line executive summary matching target role).
  - **活かせる経験・スキル** (skills/domains aligned with JD).
  - **職務経歴** (reverse-chronological per company: company overview/scale -> project role & team size -> concrete deliverables -> quantified impact -> tools/stack).
  - **自己PR** (2 concise evidence-backed strengths tied to business outcomes).
- **Outreach (`カジュアル面談` / `応募メッセージ`)**: Polite (`です・ます` / business keigo), cite 1 specific product or engineering detail of the company, attach 2 matching verified achievements, and propose casual talk or formal screening clearly.

### 2.2 Global English (`EN`) — Single-Column ATS & XYZ Bullets
- Single-column layout, standard section headers (`Summary`, `Experience`, `Skills`, `Education`, `Projects`), selectable PDF text (no rasterized text boxes, decorative progress bars, or skill-star ratings).
- **Google XYZ Bullet Formula**: *Accomplished `[X]` as measured by `[Y]`, by doing `[Z]`* — populated strictly from `experience-bank.md`.
- Mirror exact JD phrasing for required skills/tools naturally where truthful (e.g., if JD writes `Kubernetes` and fact bank only lists `K8s`, write `Kubernetes (K8s)` once).

### 2.3 China (`CN`) — Direct-Impact Technical / Business Resume & `开场招呼语`
- Lead with **核心优势** (3–4 punchy bullets mapping years/domain + signature systems + metrics) -> **工作经历** (per role: 职责范围 + 重点项目按背景-行动-量化结果组织).
- **`开场招呼语` Template (3 sentences, under ~120 chars for chat previews)**:
  1. Role match + years/domain (`看到贵司在招 <岗位>，我有 X 年 <核心领域> 经验`).
  2. Top verified proof point matching JD (`曾负责 <相似系统/项目>，实现 <真实量化结果>`).
  3. Actionable close (`如团队仍在推进该方向，希望能发一份详细简历进一步沟通。`).

---

## 3. 1–5 JD Fit Scoring Rubric & Ghost-Job Filter

Score every candidate JD before investing tailoring time:

| Dimension | Weight | What 5/5 Looks Like |
| :--- | :--- | :--- |
| **Core Stack & Role Alignment** | 35% | >= 80% of must-have skills exist verbatim in `experience-bank.md` |
| **Domain & Seniority Fit** | 25% | Scope matches target level without severe under-leveling or unrealistic leaps |
| **Language / Visa / Location** | 20% | Meets language requirement (`JP/EN/CN`) & work-mode/visa constraints cleanly |
| **Compensation & Team Health** | 10% | Transparent band above floor, healthy benefits (e.g., `双休`, clear ownership) |
| **Freshness & Authenticity** | 10% | Recent post, specific project problems, real hiring manager/active HR |

- **Score Tiers**: `4.0–5.0` = Priority Tailored Packet (`experience-bank` + custom cover/greeting + `office-pro-suite` export); `3.0–3.9` = Conditional / Gap-Interview first; `< 3.0` = Skip unless user overrides.
- **Ghost-Job Red Flags**: Vague evergreen responsibilities across 10+ generic buzzwords, continuously reposted `30+ days` with no active HR/recruiter response, contradictory seniority vs compensation.

---

## 4. Optional Local Companion Open-Source Tools (User-Approved Only)

If the user explicitly asks to set up local automation scripts/CLI companions in their **private** job workspace, recommend from these vetted open-source references with strict compliance warnings:

- **Claude/CLI Job Pipeline**: `career-ops-hq/career-ops` (local scoring, ATS resume PDF pipeline, interview story bank, pauses before final submit).
- **Truthful Markdown Tailoring**: `qazmataz/resume-tailor` (fact-bench contract) or `varunr89/resume-tailoring-skill`.
- **ATS Analysis & Resume Builder**: `srbhr/Resume-Matcher` (local ATS keyword/semantic score), `AmruthPillai/Reactive-Resume` (open-source resume studio).
- **Job Aggregation / CN CLI**: `speedyapply/JobSpy` (multi-board Python scraper for public listings), `can4hou6joeng4/boss-agent-cli` / `loks666/get_jobs` (Boss直聘 filtering/greeting helpers).
- **Mandatory Safety Notice**: Always advise the user to obey platform Terms of Service, keep human-in-the-loop delays and conservative daily caps if using local browser helpers, never bypass CAPTCHAs/anti-bot gates, and never commit personal credentials or cookies.
