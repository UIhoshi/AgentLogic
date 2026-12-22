---
name: web-game-studio
description: Design, prototype, architect, and playtest 2D and 3D browser games using Phaser, Canvas2D, Three.js, React Three Fiber, glTF asset pipelines, and deterministic playtest loops. Trigger automatically when creating, debugging, or polishing any browser game or interactive game loop.
---

# Web Game Studio (`web-game-studio`)

This skill governs Role `[10]` (`game-graphics-lead`) and synthesizes **MIT** `game-studio` (`openai/plugins`), `threejs-game-skills` (`MIT`), `awesome-gamedev-agent-skills` (`Apache-2.0`), and `godogen` (`MIT`) alongside AgentLogic's visual reference grounding and multi-state browser verification gates.

> For the `design/game-brief.md` template, dual-axis Subagent squad table, cross-engine & external MCP router, Web Audio/Juice standards, and Honest Handover Card format, read [references/game-production-and-qa.md](references/game-production-and-qa.md).

## 1. Mandatory Automatic Activation Rule

Automatically activate this skill whenever the user asks to design, prototype, build, optimize, or playtest a **browser game** (2D Phaser/Canvas2D or 3D Three.js/R3F/WebGL) or requests **cross-engine game architecture/tooling** (`Godot`, `Unity`, `Unreal`).

---

## 2. Stage 1 — One-Page Brief & Kickoff Gate

1. **Vague Pitch Convergence**: If the idea is broad, propose **2–3 one-line hooks**, run **1 concise Q&A round** (feel, visual style, difficulty, goal with defaults), and record `design/game-brief.md` (preserving user phrasing, first-minute hook, challenge curve, win/loss/restart rules, and deferred scope).
2. **Visual Style Direction vs. Small Fix**: For net-new visual/UI styling, pair with `ui-ux-pro-max` / visual concept approval unless explicitly opted out; clearly classified small HUD/tuning tweaks skip new concept mockups.

---

## 3. Stage 2 — Complexity-Tiered Dual-Axis Squad (`max_depth = 1`)

- **Simple 2D Arcade / Puzzle Prototype**: Stay **Lead-only** (`[10] game-graphics-lead`).
- **Complex 3D or Multi-System Game**: Recommend the disjoint-ownership squad in Turn 1 (`[10]` owns `design/game-brief.md` + `core/`; `implement`×`[1]` owns `systems/`/`entities/`; `implement`×`[2]`/`[5]` owns HUD `ui/` + audio/visual `assets/`; `verify`×`independent-verifier` runs read-only Playwright playtests & brief scoring).

---

## 4. Stage 3 — Engine Selection & On-Demand External Tooling Router

1. **Default to 2D Phaser 3 (or Modular Fixed-Timestep Canvas2D)**: Fastest iteration and predictable feel for 2D browser games.
2. **3D Path When Requested**: Use **Three.js** (`WebGPURenderer` + **TSL** node shaders with automatic WebGL2 fallback for high-fidelity lighting, water/refraction, foliage, or custom shaders) or **React Three Fiber + Rapier** for 3D gameplay and physics. For large worlds or thousands of repeatable assets, apply the **PCG Factory Rule**: build a parameterized procedural generator (heightmap/skeleton -> PCG algorithm + GPU `InstancedMesh` -> headless asset scripts such as Blender `--background --python` -> engine lighting/render) rather than hand-coding static objects.
3. **Desktop / External Tooling Boundary (Module 49)**: If the user targets **Godot** (preferred plain-text `.tscn`/`.gd` scenes), **Unity**, or **Unreal**, or needs Blender/Unity/Godot MCPs, `pixelfx`, `TRELLIS.2`, or `ACE-Step 1.5`, check local availability first and request **one scoped consent bundle** before installing—never bundle or silently install external tools.

---

## 5. Stage 4 — Modular Architecture, No-Emoji Visuals & Audio Juice

- **Strict Module Separation**: `core/` (clamped `dt` fixed-timestep loop, seeded PRNG, input buffer, scene lifecycle), `entities/` & `systems/` (hitboxes, pooling, AI), `ui/` (HUD with `>= 44x44px` mobile touch targets), `assets/` (consistent atlases or compressed `KTX2`/`Draco` glTF).
- **No Emoji Art & Reference Grounding**: Never use emoji as stand-ins for characters/entities; author real Canvas/SVG/sprites/3D models, and inspect downloaded real-world reference photos/GIFs via `read_file` for real-world subjects/gaits.
- **Procedural Audio & Juice**: Synthesize Web Audio API SFX (+ mute toggle) and calibrated hitstop/shake/particles when custom audio files are absent.

---

## 6. Stage 5 — Change-Scaled Playtest & Honest Handover Card

1. **Scale Verification to Change**: Small HUD/styling edits require targeted desktop + `390x844` screenshots; full prototypes or core-loop edits require Playwright scripted playtesting via a deterministic hook (`window.__GAME_DEBUG__` or `?seed=&t=`) across **Start -> Active Input -> Scoring/Collision -> Game Over -> Clean Restart** with zero console/page errors or leaked state.
2. **Mandatory Honest Handover Card**: Grade every `design/game-brief.md` line as **`built`**, **`missing`**, **`broken`**, or **`not assessed`**, and conclude explicitly with: **`Not yet played by a person`**.

---

## 7. Attribution
- Synthesized from `openai/plugins` (`plugins/game-studio`, `MIT`), `majidmanzarpour/threejs-game-skills` (`MIT`), `gamedev-skills/awesome-gamedev-agent-skills` (`Apache-2.0`), and `htdt/godogen` (`MIT`).
