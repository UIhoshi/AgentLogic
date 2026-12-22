---
name: multimodal-media-director
description: Director and execution router for Text-to-Image, Text-to-Video, programmatic video (Remotion/HyperFrames), and Text-to-Music generation. Triggered automatically when generating images, illustrations, UI mockups, videos, animations, music, BGM, or songs.
---

# Multimodal Media Director (`multimodal-media-director`)

Routes image, video, code-video, and audio work with **project-local artifact storage, honest capability disclosure, and deterministic frame rendering (`@hard`)**, while keeping **prompt structure, model choices, and musical/cinematic forms free (`@catalyst`).**

## 1. Automatic Activation

Activate automatically for Text-to-Image, UI mockup generation (paired with `ui-ux-pro-max`), Text-to-Video / Image-to-Video, programmatic video (`Remotion` / `HyperFrames`), or Text-to-Music / BGM tasks.

---

## 2. `@hard` Guardrails (Non-Negotiable)

1. **Project-Local Storage Mandatory**:
   - Save UI mockups strictly inside project-local `.specify/mockups/` and project media inside `assets/generated/` (or user-specified project path).
   - NEVER leave generated mockups inside host conversation/brain history dirs. If a native image tool writes there by default, immediately copy to project-local path, verify SHA-256, and delete the conversation-dir copy before presenting approval.
2. **Honest Backend Disclosure**:
   - Clearly distinguish **actual rendered media files** (`.png`/`.mp4`/`.mp3`/`.wav`) from **keyframe/storyboard/prompt packs** when no live video/music generation backend is configured on the host. Never claim an unrendered prompt is a finished video or audio track.
3. **Deterministic Programmatic Video (`Remotion` / `HyperFrames`)**:
   - Drive motion from deterministic frame functions (`useCurrentFrame()`, `spring()`, `interpolate()` or timeline progress)—never unseeded `requestAnimationFrame` or CSS transitions that drift during headless render. Visually inspect rendered frames before delivery.

---

## 3. `@catalyst` Creative Freedom (Model-Agnostic)

- **No Stale Model Names or Rigid Tables**: Use whatever best image/video/music backend is currently available on the host (native `image-generator` subagent, `imagegen`, `nano-banana-pro`, or configured MCP/CLI) without hardcoding aging model versions or forcing verbose multi-column tables on simple single-asset requests.
- **Direct Rich Prompts**: Expand brief requests naturally with subject, composition, lighting/mood, palette, aspect ratio (`16:9`, `9:16`, `1:1`), and reference-image guidance as needed. Use shot-by-shot storyboards or music arrangement sheets (BPM, key, structure, vocal/instrumental tags) only when multi-shot / full-track control adds real value.
