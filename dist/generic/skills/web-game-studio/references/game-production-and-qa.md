# Game Production, Subagent Squads, Engine Routing & Honest QA Reference

Progressive-disclosure reference for Role `[10]` (`game-graphics-lead`) and `web-game-studio`. Synthesizes patterns from:
- `openai/plugins` (`game-studio`, `MIT`)
- `Donchitos/Claude-Code-Game-Studios` (`MIT` — one-page `game-brief.md`, no-emoji visual floor, honest handover card)
- `majidmanzarpour/threejs-game-skills` (`MIT` — change-scaled QA, deterministic Three.js VFX/audio & bot playtest)
- `gamedev-skills/awesome-gamedev-agent-skills` (`Apache-2.0` — 12-engine routing discipline)
- `htdt/godogen` (`MIT` — cross-engine selection & asset/capture workflow)

---

## 1. One-Page Game Brief (`design/game-brief.md`)

For any new game or substantial gameplay overhaul:
1. **Vague Idea Intake**: If the user gives only a broad genre ("a racing game", "a fishing game"), offer **2–3 distinct one-line pitches** first so they can pick a hook.
2. **One Concise Q&A Round**: Ask 1 compact round covering game feel/controls, visual style, challenge/difficulty, and win/loss goal (each with a recommended default so "you pick" works).
3. **Write `design/game-brief.md`** before coding:
   - **Original User Prompt**: Keep the user's exact phrasing verbatim.
   - **Core Fantasy & Visual Direction**: Aesthetic mood, camera/perspective, color/lighting direction.
   - **First-Minute Experience**: Immediate hook within 10–30 seconds of starting.
   - **Core Loop & Challenge Curve**: Controls, risk/reward, and non-trivial difficulty tuning.
   - **Win / Loss & Clean Restart Rules**: Exact end conditions and state reset expectations.
   - **Out-of-Scope / Later**: Features explicitly deferred from the vertical slice.

---

## 2. Complexity-Tiered Dual-Axis Subagent Squads (`max_depth = 1`)

- **Simple 2D Arcade / Puzzle Prototype**: Stay **Lead-only** (`[10] game-graphics-lead`)—do not spawn subagents for single-loop 2D games.
- **Complex 3D or Multi-System Game**: Recommend this disjoint-ownership squad in Turn 1 (Lead `[10]` synthesizes and arbitrates all interfaces):

| Axis A Posture | Axis B Sub-Role | Disjoint Write Ownership | Bound Skills & Responsibility |
| :--- | :--- | :--- | :--- |
| `Lead` | `[10] game-graphics-lead` | `design/game-brief.md`, `src/core/`, entry & handover | Owns brief, fixed-timestep loop, scene lifecycle, final integration & handover card. |
| `implement` | `[1] systems-architect-lead` | `src/systems/`, `src/entities/` | Deterministic PRNG, physics/collision, state machines, save/load logic. |
| `implement` | `[2]` or `[5]` | `src/ui/`, `assets/` | HUD layout (`modern-web-guidance`), Web Audio SFX / Juice, `multimodal-media-director` art/audio. |
| `verify` | `independent-verifier` | Read-only (test scripts/captures only) | Runs Playwright scripted playtests, checks desktop + `390x844` mobile frames, scores brief lines. |

---

## 3. Engine Selection & On-Demand External Tooling Router (Module 49 Boundary)

Select the narrowest engine fitting the target platform:
- **Browser 2D (Default)**: `phaserjs/phaser` (Phaser 3) or modular fixed-timestep Canvas2D.
- **Browser 3D**: `mrdoob/three.js` (Three.js) or React Three Fiber + `dimforge/rapier` (Rapier physics).
- **Desktop / Native Indie**: **Godot** (plain-text `.tscn`/`.gd` scenes—most AI-editable), **Unity**, or **Unreal**.

When a task legitimately needs external MCPs, engine skill packs, or asset generators, check local availability first; if missing, present options and request **one scoped user consent bundle** (NEVER silently install or bundle into AgentLogic):
- **Cross-Engine Skills**: `gamedev-skills/awesome-gamedev-agent-skills` (`Apache-2.0`, 12-engine skill router for Godot/Unity/Unreal/Three.js/Phaser) and `htdt/godogen` (`MIT`, Godot asset & headless capture workflow).
- **Engine / 3D MCP Bridges**: `ahujasid/mcp-for-blender`, `CoplayDev/unity-mcp`, `hi-godot/godot-ai`, `EpicGames/unreal-engine-skills-for-claude-code-plugin`.
- **VFX / 3D / Audio Generators**: `patch-gg/pixelfx` (procedural pixel VFX sprite sheets), `microsoft/TRELLIS.2` (MIT image-to-3D assets), `ACE-Music/ACE-Step-1.5` (local looping BGM).

---

## 4. Visual, Audio & 3D Craft Floor

- **No Emoji Art**: Never use Unicode emoji (`🐟`, `🚀`, `👾`) as stand-ins for player characters, enemies, props, or tiles. Author bespoke Canvas/SVG geometry, sprite sheets, or glTF models, and enforce the **Real-World Visual & Motion Reference Grounding Gate** for real-world animals, vehicles, or anatomy.
- **Procedural Audio & Game Juice**: When custom audio files are unavailable, synthesize crisp **Web Audio API** feedback (hit, jump, pickup, danger, win/lose, plus mute toggle) and calibrated juice (hitstop frames, subtle camera shake, particle bursts/trails, honoring reduced-motion toggles).
- **3D Browser Craft**: Separate render frame rate from fixed-step simulation (`dt` clamped), use object pooling / instanced meshes for projectiles/particles, maintain crisp figure-ground lighting contrast, and expose a lightweight debug hook (`window.__GAME_DEBUG__` or `?seed=&t=`).

---

## 5. Change-Scaled Playtest & Honest Handover Card

- **Scale Verification to Change**:
  - *Small HUD / copy / styling fix*: Capture targeted screenshot(s) at desktop + `390x844` mobile to verify layout and zero clipping.
  - *New prototype or core-loop / physics edit*: Run Playwright scripted playtest covering **Start Screen -> Real Keypress/Pointer Input -> Collision/Scoring -> Game Over -> Clean Restart** (verify zero uncaught console/page errors, non-frozen screen, readable text without overlap/overflow, and full timer/entity cleanup on restart).
- **Mandatory Honest Handover Card**: End delivery by grading every requirement line in `design/game-brief.md` as **`built`**, **`missing`**, **`broken`**, or **`not assessed`** (citing observed evidence or gaps honestly), and conclude with the explicit line:
  > **`Not yet played by a person`**
