---
name: modern-web-guidance
description: |
  On-demand search and reference library for evolving Modern Web Platform APIs, Baseline compatibility, legacy-scan modernization, and browser accessibility (a11y) debugging.
  Consult when using newer/evolving APIs (popover, Anchor Positioning, View Transitions, Scroll-Driven Animations, Container Queries, custom selects, passkeys, built-in AI, WebAssembly, Temporal/dates), when Baseline support is uncertain, or when running legacy-scan / a11y-debugging.
  DO NOT run mandatory network checks for routine HTML/CSS/layout edits, backend code, infra/scripts, or tooling.
---

# Modern Web Guidance (On-Demand)

Use this library **on demand**—not as a mandatory blocker before routine HTML/CSS/JS work.

## 1. When to Consult vs. Skip

- **Consult**:
  - Evolving or newly shipped Web Platform APIs: `<dialog>`, `popover`, Anchor Positioning, Container Queries, View Transitions, Scroll-Driven Animations, customizable `<select>`, passkeys, HTML sanitization, Web Components, Temporal/timezones, built-in AI, WebAssembly.
  - Uncertain **Baseline** compatibility or fallback strategy.
  - Open-ended modernization (`legacy-scan`) or browser accessibility audits (`a11y-debugging`).
- **Skip**:
  - Routine layout/styling tweaks, copy updates, straightforward React/Vue state logic, backend routes, or tooling.

---

## 2. Lookup Order (Local-First — Zero Unnecessary Latency)

1. **Prefer local vendored `guides/` first** (209 curated guides across `accessibility`, `built-in-ai`, `css`, `forms`, `html`, `js`, `performance`, `privacy`, `pwa`, `security`, `ui-atoms`, `ui-behaviors`, `ui-components`, `user-experience`, `visual-design`, `wasm`, `webmcp`) to avoid `npx` startup and network latency.
2. **Online refresh (only when checking newer upstream updates)**:
   ```sh
   npx -y modern-web-guidance@latest search "<2-5 word generic query>"
   npx -y modern-web-guidance@latest retrieve "<id>"
   ```
   On Windows use `npx.cmd`; prefer `pnpx` if `pnpm` is installed.

---

## 3. Codebase Modernization (`legacy-scan`)

Only when explicitly asked for a broad legacy-pattern scan or modernization audit:
```sh
npx -y modern-web-guidance@latest legacy-scan <path> --json
```
Verify each finding against its `keepWhen` / `dropWhen` rubric (drop false positives such as fallbacks and vendor code), retrieve matching guides, modernize, and re-scan. Note that `legacy-scan` checks the curated subset (~20%) of guides with deterministic rules.

---

## 4. Browser Support & Fallbacks

- Default to **Baseline Widely available** APIs without fallbacks; apply guide-recommended fallbacks for newer APIs unless the project specifies a custom browser policy (e.g., Electron/Tauri or Safari 17.4+).
- Adapt vanilla HTML/CSS/JS examples cleanly to the host framework (spread/cast new attributes where types lag; guard `window`/`HTMLElement` in SSR; keep `:root` and `@starting-style` top-level).

---

## 5. Browser Accessibility (`a11y`) Debugging Loop

When verifying interactive pages, modals, forms, or responsive views in a browser, follow the 8-step audit in [references/a11y-debugging-workflow.md](references/a11y-debugging-workflow.md): Lighthouse failing items only, Accessibility Tree vs. visual reading order, `Tab`/`Shift+Tab` focus visibility & modal focus traps, accessible names/labels, `>= 48x48px` tap targets, and WCAG AA contrast.
