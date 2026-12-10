# V7.0 Machine-Native `@cmap/1` Kernel & Paged Memory Governance

Status: **Current Active V7.0.0 Line**.

Inspired by `MiniMax-AI/MFlashKV` (4 KiB page-aligned direct storage I/O and lookahead prefetching; [https://github.com/MiniMax-AI/MFlashKV](https://github.com/MiniMax-AI/MFlashKV)), AgentLogic V7.0.0 separates **AI working memory** from **human prose documentation** without changing any underlying Gate 1–4, SDD, SRA, or Verification Matrix rules.

---

## 1. Core Principle: Machine-Native Kernel First, Markdown On Demand

1. **Zero Governance Dilution**: All 4 blocking gates, 12 Lead Roles, Dual-Axis Subagents, 27 deterministic auto-routes, and 18 first-party auto-triggered skills remain 100% intact.
2. **Self-Describing Open Protocol (`@cmap/1`)**: A tool-agnostic, plain-text machine index readable directly by any LLM without plugins and built deterministically by zero-dependency `scripts/cmap.js`.
   - Identifiers (`@B`, `@S`, `@C`): Base-36 (`0-9a-z`) compact keys.
   - Line Spans: decimal `line+len` (zero hex-arithmetic hallucinations, direct `read_file` compatibility).
   - Single-char flags (`E:exp,W:write,N:net,A:auth,T:test,H:hot,X:big,U:untested`; Skill lifecycle `M/C/U/A/D`).
   - Operators: `>` static call/import edge, `~>` contract/schema/doc edge, `!>` overlay edge, `!` invariant.
3. **Unidirectional Human Documentation (`cmap render-md`)**: Process Markdown (`PROJECT_MAP.md`, `CODE_MAP.md`, `ERRORS.md`, `ARCHITECTURE.md`) is treated as a **read-only compiled projection**, generated only when humans need to inspect, review, or hand over a repository.

---

## 2. 4-Tier Virtual-Memory Paging Stack

| Tier | Carrier | Budget | Contract |
| :--- | :--- | :--- | :--- |
| **L1: Working-Set Root** | `.cmap/root.cmap` / slimmed Host Hook | `<= 600 tok` | Active working-set shards, global `@pin` invariants, `@cap` anchors, orphan alerts. |
| **L2: Route & Cluster Topology** | `dist/kernel/agentlogic.cmap` / `.cmap/shards/*.cmap` | `<= 1,500 tok` | 12 Lead Roles, 27 Routes, 165 Skills, domain shards, skeleton edges. |
| **L3: Sharded Page Table + Overlay + `@cap`** | `.cmap/shards/*.cmap`, `.cmap/overlay.jsonl`, `.cmap/caps.jsonl`, `.cmap/index.json` (git-ignored) | `0 tok` resident | Cross-OS deterministic POSIX `relPath` + normalized LF line spans, symbol-anchored invariants, implementation-agnostic `@cap` anchors. |
| **L4: Paged I/O & Compiler** | `scripts/cmap.js` (`route`, `locate`, `page`, `impact`, `render-md`) | `<= 3,000 tok / turn` | Reads 1–3 semantic pages (`500–1,200 tok` target, `<200 tok` coalesced, `>1,600 tok` sub-paged with `#hdr=` stub) + neighbor prefetch. |

---

## 3. AgentLogic Self-Compilation (`dist/kernel/*.cmap`)

`node scripts/cmap.js compile-agentlogic` compiles:
- **`dist/kernel/agentlogic.cmap`**: Compresses `contracts/*.json` (513 KB -> ~37 KB, >90% reduction) into `@V`, `@G`, `@FP`, `@L`, `@LS`, `@R`, `@P`, `@S` primitives.
- **`dist/kernel/skills.cmap`**: Read-only section page table over all `SKILL.md` and `references/*.md` files (zero edits to any `SKILL.md`).
- **`dist/kernel/modules.cmap`**: Read-only section page table over `modules/*.md` and active `versions/AgentLogic_*.md`.

Fast dispatch workflow:
```bash
node scripts/cmap.js route "<intent or file ext>"
node scripts/cmap.js page <skill_section_bid> --prefetch 0
```

---

## 4. Business Project Lifecycle (Greenfield, Brownfield, Rewrite)

1. **Auto-Skip Threshold for Tiny Repos**: Repos with `< 20` files and (`< 200` total lines or `< 25` blocks) carry `tinySkip=true` and may be read directly without index overhead.
2. **Brownfield Cold Start (0 LLM Tokens)**: Run `node scripts/cmap.js build --root <project>` to generate sharded page tables, `H` Git hotspots (`git log -n 100`), `X` oversized warnings, and `U` untested flags with zero LLM tokens; warm only touched blocks lazily via `cmap pin`.
3. **Incremental Dirty Refresh & 3-Tier Overlay Re-Attachment**: Rebuilds only files whose `(mtime, size)` changed. Overlay rules re-attach via: (1) `relPath::sym`, (2) normalized structural fingerprint `structHash`, or (3) explicit `@O` orphan queue (never silently dropped).
4. **Rewrite Inheritance (`@cap`)**: Store domain invariants and verification contracts in `.cmap/caps.jsonl` (`legacy` -> `next` pointers) so full codebase rewrites inherit all business rules without loss.
5. **On-Demand Human Doc Library**: Run `node scripts/cmap.js render-md` whenever human stakeholders request `PROJECT_MAP.md`, `CODE_MAP.md`, `ERRORS.md`, or `ARCHITECTURE.md`.
