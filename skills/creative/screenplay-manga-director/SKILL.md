---
name: screenplay-manga-director
description: Director for manga/webtoon panel scripts, short-video & micro-drama shooting scripts, and film/animation screenplays. Trigger automatically when creating, outlining, adapting, or polishing comic/manga scripts, vertical webtoon storyboards, short-video scripts, micro-drama scripts, or screenplays.
---

# Screenplay, Manga-Script & Short-Video Director (`screenplay-manga-director`)

Focuses on **visual-narrative continuity engineering (`@hard`)** for multi-episode comics, AI dramas, and screenplays, while keeping **panel counts, bubble lengths, cut timers, and creative pacing completely free (`@catalyst`).**

For optional multi-episode templates and review rubrics, see [production-checklists.md](references/production-checklists.md).

## 1. Automatic Activation

Activate automatically for manga/webtoon scripts, short-video/micro-drama scripts, or `INT./EXT.` film/animation screenplays. *(Pure prose novels route to `novel-story-architect`; live asset rendering hands off to `multimodal-media-director`.)*

---

## 2. `@hard` Continuity Guardrails (Serialized / Multi-Shot AI Production)

1. **Single-Root Character Anchor (`character-refs`)**: Generate ONE root anchor per character (**Tier 1: Front Full-Body**). Derive secondary views (headshot, side, back, crops) strictly from the Tier 1 root anchor—never chain-reference derived views, preventing cascading identity drift.
2. **Asset-ID Reference Chain**: Assign stable IDs (`CHAR-xx`, `LOC-xx`, `PROP-xx`, `REF-xx` / `PLAN-xx`) and reference them consistently across prompts instead of re-paraphrasing appearances. Split **Identity Invariants** (locked face/voice/personality) from **State Variables** (episode outfit, injuries, held props).
3. **Opening Spatial Blocking & 180° Axis**: Before storyboarding a complex scene, lock who is present, seated/standing, prop positions, and a concise opening blocking sentence so downstream image/video shots do not hallucinate extra people, swap seats, or break sightlines / 180° axis.
4. **Independent Cross-Shot Review (When Multi-Episode)**: Audit continuity (`Script -> Assets -> Blocking -> Keyframes -> Video -> Cuts`) with `REV-xxx` cards without silently deleting strong narrative hooks.

---

## 3. `@catalyst` Creative Freedom (No Mechanical Timers)

- **No Rigid Quotas**: Panel count per page, dialogue bubble length, cut intervals, and reversal cadence are creative choices dictated by genre and tone—not fixed numeric rules.
- **Right-Sized Scope**:
  - **Single short / 1–2 scenes**: Write directly using a clean panel table, shooting table, or `INT./EXT.` screenplay format.
  - **Serialized multi-episode production**: Opt into the full 5-document episode spine (`剧本` -> `视觉设定` -> `站位/分镜` -> `图片提示词` -> `视频提示词`) and dual-axis crew subagents as needed.
