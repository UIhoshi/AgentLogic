# Browser Accessibility (`a11y`) Debugging Workflow

Synthesized from Apache-2.0 `ChromeDevTools/chrome-devtools-mcp` (`a11y-debugging`) for verifying semantic HTML, ARIA labels, keyboard focus, tap targets, and contrast in a real browser.

## Core Principles
- **Accessibility Tree vs. DOM**: Visually hiding elements with `opacity: 0` or CSS positioning leaves them exposed to assistive technology, unlike `display: none` or `aria-hidden="true"`. Inspect the browser's Accessibility Tree (`take_snapshot` / Playwright accessibility snapshot) rather than relying solely on raw DOM reads.
- **Clean `web.dev` reference lookup**: When checking specific `web.dev` accessibility guides, append `.md.txt` to the article URL (when network lookup is permitted) for clean Markdown output.

## 8-Step Browser Accessibility Audit

1. **Lighthouse Baseline (Filtered Output Only)**
   - Run a Lighthouse accessibility audit in navigation mode so initial load issues are captured.
   - Never load a raw multi-megabyte `report.json` into context; filter only failing audits (`score !== null && score < 1`):
     ```bash
     node -e "const r=require('<path/to/report.json>'); Object.values(r.audits).filter(a=>a.score!==null && a.score<1).forEach(a=>console.log(JSON.stringify({id:a.id,title:a.title,items:a.details?.items})))"
     ```
2. **Native Browser Console Audits**
   - Inspect browser `issue` console messages with preserved messages enabled to catch load-time missing labels, invalid ARIA attributes, and form warnings.
3. **Semantics, Heading Levels & Reading Order**
   - Capture the Accessibility Tree alongside a rendered screenshot.
   - Verify logical `h1` -> `h2` -> `h3` progression (no skipped levels) and confirm DOM/Accessibility Tree order matches visual reading order (catch CSS floats/flex `order`/absolute positioning mismatches).
4. **Accessible Names, Alt Text & Orphaned Form Inputs**
   - Ensure icon-only buttons and links expose non-empty accessible names.
   - Verify all `<img>` elements have appropriate `alt` text (empty `alt=""` only for purely decorative images).
   - Confirm every form control (`<input>`, `<select>`, `<textarea>`) has an associated `<label for>`, wrapping `<label>`, `aria-label`, or `aria-labelledby`.
5. **Keyboard Navigation & Modal Focus Traps**
   - Exercise real `Tab` and `Shift+Tab` traversal across interactive controls and confirm visible `:focus-visible` indicators.
   - Verify modals/dialogs move focus inside on open, trap `Tab` focus while open (or use native `<dialog>.showModal()`), and restore focus to the trigger on close.
6. **Tap Targets & Spacing (`>= 48x48px`)**
   - Measure rendered bounding boxes (`getBoundingClientRect()`) of interactive mobile targets; verify `>= 48x48px` (or `>= 44x44px` minimum with adequate non-overlapping spacing per WCAG 2.2 / `web.dev/articles/accessible-tap-targets`).
7. **Color Contrast Verification**
   - Check foreground/background contrast ratios against WCAG AA (`4.5:1` normal text, `3:1` large text & UI components).
   - For text overlaid on gradients or photography where computed CSS checks cannot resolve background pixels, inspect the rendered screenshot directly for legibility.
8. **Global Document Checks**
   - Confirm `<html lang="...">`, descriptive `<title>`, viewport meta does not block zoom (`user-scalable=no` / `maximum-scale=1` prohibited), and proper landmark regions (`<header>`, `<nav>`, `<main>`, `<footer>`).
