# Specification: AgentLogic V7.0.0 Machine-Native `@cmap/1` Kernel & Paged Memory

- **Task**: `v7-machine-native-kernel`
- **Lead Role**: `[1] Principal Systems Architect & Full-Stack Lead`
- **Version Target**: `V7.0.0` (Dual-Track Option A: preserve all existing `V6.9.3` governance gates, `SKILL.md` sources, `contracts/*.json`, and 4-host `dist/` bundle parity while making `dist/kernel/*.cmap` + `scripts/cmap.js` + slimmed machine-native executive hooks the primary fast execution path)
- **Architectural Inspiration**: `MiniMax-AI/MFlashKV` (4 KiB physical page alignment + zero-amplification direct I/O + MSA2 two-layer lookahead prefetching), adapted to LLM Agent virtual-memory paging and universal open code indexing.

---

## 1. Open Self-Describing `@cmap/1` Micro-Protocol Syntax

The `@cmap/1` format is a tool-agnostic, self-describing, plain-text machine-native index language readable directly by any LLM without custom plugins AND parseable deterministically by a zero-dependency Node.js engine (`scripts/cmap.js`).

### Core Primitives & Operators
| Primitive | Role | Syntax |
| :--- | :--- | :--- |
| `@cmap/1` | Self-describing header | `@cmap/1 id=b36 span=dec(line+len) f=E:exp,W:write,N:net,A:auth,T:test,H:hot,X:big,U:untested op=>calls,~>contract,!>overlay,!inv` |
| `@F` | File table (POSIX relPaths) | `@F <fid>=<relPath>` |
| `@B` | Semantic block page | `@B <ShardID:LocalID>=<fid>:<line>+<len>\|<sym>\|<flags>[><adj>][~><contract>][!><overlay>][!<invariant>][#hdr=<stubLine>]` |
| `@C` | Execution / Domain Cluster | `@C <cid>=<name>\|<bids...>\|in=<entryBids>\|out=<exitBids>` |
| `@R` | Compiled Route Entry | `@R <rid>=<ord>:<cap>:<fallback>\|trig=<t1,t2>\|req=<r1,r2>\|pri=<s1>\|cls=<c1,c2>` |
| `@S` | Compact Skill Entry | `@S <b36id>=<skillName>\|<M\|C\|U\|A\|D>\|<mode>\|<entryRelPath>\|<triggers>` |
| `@L` | Lead Role Persona | `@L <num>=<id>\|<skills>` |
| `@P` | Workflow Pipeline DAG | `@P <pid>=<trig>\|<node1>><node2>...` |
| `@fn` | Generative Pattern Rule | `@fn <name>(x)=<pattern>` (compresses repetitive architectural symmetry) |
| `@cap` | Implementation-Agnostic Capability Anchor | `@cap <cid>=<domain.action>\|in=(...)\|out=(...)\|impl=<bid>\|legacy=<bid>\|next=<bid>\|verify=<test>\|!<inv>` |
| `@pin` | Symbol-Anchored Overlay Rule | `@pin <relPath::sym>\|<structHash>\|<rule>` |
| `@O` | Orphan Queue Entry | `@O <oldAnchor>\|<rule>\|cand=<candidateBid>` |

### Operators
- `>` : Static call / import / dependency edge (enables MSA2-style neighbor prefetch)
- `~>` : Contract / schema / doc-link edge (OpenAPI, Protobuf, SQL, Markdown relative refs)
- `!>` : Implicit runtime / cross-service edge recorded in Overlay
- `!` : Hard business invariant / pitfall constraint (surfaces inline on `page` read)

---

## 2. 4-Tier Virtual-Memory Addressing Stack

| Tier | Component | Context Budget | Responsibilities & Storage |
| :--- | :--- | :--- | :--- |
| **L1: Working-Set Root** | `.cmap/root.cmap` / Hook Header | `<= 600 tok` | Active working-set block IDs, global `@pin` invariants, shard directory (`<shard>: <count> blocks`), active `@cap` status. |
| **L2: Cluster & Route Topology** | `dist/kernel/agentlogic.cmap` / `.cmap/shards/*.cmap` | `<= 1,500 tok` | Compiled 12 Lead Roles, 27 Route DAGs, 165 Skill compact index, domain clusters, cross-shard edges, skeleton summaries. |
| **L3: Sharded Page Table + Overlay + `@cap`** | `.cmap/shards/*.cmap` + `.cmap/overlay.jsonl` + `.cmap/caps.jsonl` + `.cmap/index.json` (git-ignored local accelerator) | `0 tok` resident (queried on demand) | Deterministic POSIX `relPath`, normalized LF `line+len`, `contentHash`, `structHash`, inverted symbol/keyword router, symbol-anchored invariants & rewrite capability anchors. |
| **L4: Paged I/O & On-Demand MD Compiler** | `cmap page` / `cmap render-md` | `<= 3,000 tok / turn` | Direct bounded line-slice reads (`1–3` pages + `prefetch` neighbors + Header Stub + inline `@pin`/`@cap` alerts). Unidirectional `render-md` compiles `.cmap/` -> `PROJECT_MAP.md`, `CODE_MAP.md`, `ERRORS.md`, `ARCHITECTURE.md` only when humans need them. |

---

## 3. Semantic Soft-Chunking & Scaling Rules

- **Token estimation**: `Math.ceil(utf8Bytes / 3.8)` (normalized `\n` LF).
- **Golden Page Target**: **`500–1,200 tokens`** (~50–120 lines), aligned to semantic boundaries:
  - Code (`.js/.mjs/.cjs/.ts/.tsx/.jsx/.py/.go/.rs/.ps1/.sh/.java/.cs/.c/.cpp`): top-level functions, classes, methods, exports.
  - Markdown (`.md`): `##` / `###` heading hierarchy with breadcrumb Header Stub (`# Title > ## Section`).
  - Structured Config/Data (`.json/.yaml/.yml/.sql/.toml`): top-level object keys / DDL statements.
- **Min Coalesce Threshold (`< 200 tok`)**: Adjacent small declarations/helpers/constants coalesce into the same logical page until reaching target (~800 tok) to eliminate page-table bloat.
- **Max Split Threshold (`> 1,600 tok`)**: Oversized functions/sections are sub-paged cleanly (`#0`, `#1`, ...) with each sub-page prepending the parent signature/heading Header Stub (`hdr`).
- **Auto-Sharding**:
  - Small projects (`< 300` blocks): single shard `00` (`00:a0`...), directly human/LLM readable in one slice.
  - Tiny projects (`< 20` files and `< 200` total lines or `< 25` blocks): eligible for fast skip (`skip_recommended` metadata flag) so indexing never adds overhead to trivial repos.
  - Large projects (`>= 300` blocks): auto-sharded by top-level domain/package directory (`<shardB36>:<localB36>`) keeping single-shard reads `<= 1,500 tok`.

---

## 4. Full-Lifecycle Guarantees (Brownfield, Evolution, Rewrite)

1. **Brownfield Cold Start (0 LLM Tokens)**:
   - `cmap build` parses any existing repo in milliseconds using 0 LLM tokens, tagging `X` (oversized >1600 tok), `U` (untested), and optional `H` (`git log -n 100` commit frequency hotspot) so Agents focus only on the hot active path.
   - Blocks start `cold` (coordinates + edges only) and warm lazily via `pin` only when touched.
2. **Incremental Dirty Refresh & 3-Tier Overlay Re-Attachment**:
   - Cached by `(relPath, mtimeMs, size, sha1)` in `.cmap/index.json` (git-ignored). Only modified files re-chunk.
   - Durable constraints in `.cmap/overlay.jsonl` re-attach in 3 tiers:
     1. Exact `relPath::symPath` match;
     2. Normalized structural AST/token fingerprint (`structHash`) match across renames/moves;
     3. Explicit `@O` (`@orphan`) queue emission — never silently dropped.
3. **Rewrite Inheritance (`@cap`)**:
   - `.cmap/caps.jsonl` decouples permanent business invariants and verification specs from ephemeral code blocks (`legacy` -> `next` dual-track pointers).

---

## 5. Red-Team Gate (Assumed Risks & Mitigations)

| Risk / Failure Mode | Root Cause | Mitigation Locked in Design |
| :--- | :--- | :--- |
| **Cross-OS `byteOffset` Drift** | Windows CRLF vs Unix LF changes byte offsets for identical code. | Never use `byteOffset` in tracked IDs or cross-machine addresses. Normalize `\r\n` -> `\n` for hashing/token sizing; address by POSIX `relPath` + decimal `line+len`. |
| **BPE Token Inflation from Hex Numbers** | Hex line numbers (`0x1a4`) split into extra BPE tokens and cause LLM arithmetic errors. | Use Base-36 (`0-9a-z`) **only** for lookup IDs (`Shard:LocalID`, Skill IDs), **decimal** `line+len` for spans, and single-char codes (`M/C/U`, `E/W/N/A/T/H/X`) for flags. |
| **PS / Node Hook Parity Failure** | `validate-package.ps1` enforces exact byte-for-byte equality between `install-hook.ps1` and `install.js`. | Keep hook templates strictly synchronized; run `validate-package.ps1` parity test after any hook change. |
| **CP1252 Non-ASCII Crash in `.ps1`** | Literal em-dash `—` or CJK characters in `.ps1` break Windows PowerShell 5.1 under CP1252. | Keep all `.ps1` files 100% pure ASCII without BOM using `[regex]::Unescape('\uXXXX')`; enforce via `check-logic-entry.js`. |
| **Hardcoded `V6.(8\|9)` Regexes Rejecting `V7.0.0`** | `validate-package.ps1` (lines 108, 207, 231) and `check-logic-entry.js` (line 384) check `^V6\.(8\|9)\.`. | Update regexes to match `^(V6\.(8\|9)\.\|V7\.)` and add explicit `V7.0.0` assertions for `cmap.js` and `dist/kernel/*.cmap`. |
| **AgentLogic Hook Exceeding Antigravity 24 KB Cap** | Adding kernel commands could bloat hook if prose isn't slimmed. | Refactor host hook from ~12.5 KB prose into compact ~6 KB machine-native directives while retaining 100% of required Gate 1–4 strings and links. |
