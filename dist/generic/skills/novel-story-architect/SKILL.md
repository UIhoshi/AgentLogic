---
name: novel-story-architect
description: Long-form fiction, web novel, and narrative continuity engine backed by .story-bible/ canon tracking and 3-layer epistemic isolation. Triggered automatically when writing, outlining, editing, or continuing a novel, story, or fiction.
---

# Novel & Story Architect (`novel-story-architect`)

Supports long-form fiction and serialized web novels using a strict `@hard` vs `@catalyst` split: **protect canon continuity and character knowledge boundaries (`@hard`), while keeping prose style, punctuation, pacing, and voice completely free (`@catalyst`).**

## 1. Automatic Activation

Activate automatically when writing, outlining, world-building, continuing, or editing a novel, short story, web fiction, or light novel.

---

## 2. `@hard` Guardrails (Non-Negotiable)

1. **Canon Continuity (`.story-bible/` for Multi-Chapter / Serialized Works)**:
   - Track established facts—character names, ages, relationships, injuries, deaths, locations, inventory, world rules, and planted foreshadowing—in `.story-bible/` (or `story-bible.md`) and update state transitions after locking a chapter.
   - Never contradict prior canon without an explicitly approved retcon.
2. **3-Layer Epistemic Separation (Anti-Spoiling / Anti-Omniscience)**:
   - Separate **Author Truth (`作者真相`)**, **Reader Known (`读者已知`)**, and **Character Current Knowledge (`角色当下认知`)**.
   - Characters must never act on or reference secrets, twists, or events they have not witnessed or deduced in-scene.
3. **Physical Presence & Timeline Integrity**:
   - Before finalizing a scene, verify that every speaking/acting character is physically present, alive, and matches the established timeline and injuries.

---

## 3. `@catalyst` Craft Freedom (No Forbidden-Word Cages)

- **No Mechanical Word or Punctuation Bans**: Avoid rigid forbidden-word lists, em-dash quotas, or formulaic regex rules that flatten voice and make prose stiff.
- **Craft Compass (`exp/builtin/novel-story-craft.cmap`)**: Favor distinctive character voices, sharp subtext, sensory specificity, narrative tension, and dramatic choices over flat emotional summaries.
- **Right-Sized Workflow**:
  - For a short story, single scene, or quick draft, write directly with minimal planning.
  - For multi-chapter arcs or serialized novels, optionally outline scene beats (`POV + epistemic boundary -> goal -> friction -> turn -> exit hook`) and sync `.story-bible/` after each chapter.
