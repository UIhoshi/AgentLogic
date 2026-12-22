---
name: chrome-extensions
description: >
  Build and publish Chrome Extensions using Manifest V3. Trigger on mentions of 'Chrome extension',
  'browser extension', 'manifest.json', 'content script', 'service worker' (browser), 'popup',
  'side panel', 'chrome.* API', 'declarativeNetRequest', 'userScripts', or Chrome Web Store publishing.
---

# Chrome Extensions (MV3 Pitfall Card)

Manifest V3 only (`background.service_worker`, `chrome.action`, `chrome.scripting.executeScript`, separate `host_permissions`, no inline `<script>` / event handlers). This entrypoint keeps **only counter-intuitive MV3 traps**; load detailed topic guides under `references/` on demand.

## 1. The 20 Counter-Intuitive MV3 Traps (`@hard`)

| # | Trap | Rule |
| :--- | :--- | :--- |
| 1 | Missing/reused icons | Every size declared in `icons` / `default_icon` must exist as its own PNG at exact dimensions—or omit `icons` entirely. |
| 2 | Side panel unopenable | Declaring `side_panel.default_path` alone does nothing; add `chrome.sidePanel.open()` or `setPanelBehavior({ openPanelOnActionClick: true })` (exact name—NOT `openPanelOnActionIconClick`, which throws silently). Do NOT combine with `default_popup`. |
| 3 | `eval()` / inline script blocked | Run dynamic code only inside manifest `"sandbox": { "pages": [...] }` via `postMessage`, a Blob URL, or `srcdoc`. |
| 4 | `tab.url` silently `undefined` | Accessing `tab.url` or `tab.title` requires the `"tabs"` permission. |
| 5 | Async `onMessage` closes early | Return `true` synchronously from `chrome.runtime.onMessage` listeners that call `sendResponse` asynchronously. |
| 6 | Main-thread content script jank | Batch large DOM edits with `requestAnimationFrame` (and `scheduler.yield()` if available). |
| 7 | Ephemeral service worker (~30s) | Never keep state in SW globals; persist in `chrome.storage` and use `chrome.alarms` instead of `setTimeout`/`setInterval`. |
| 8 | OAuth ID changes dev vs. store | Pin a `"key"` in dev `manifest.json`; remind users to update the OAuth client ID after Chrome Web Store publication. |
| 9 | Silent context menu actions | Confirm save/copy/mutate actions via notification, badge flash, or injected toast. |
| 10 | Prompt API (`LanguageModel`) | Works in SW, popup, and side panel with no extra permissions; extensions expose `LanguageModel.params()`. |
| 11 | `chrome.action` is `undefined` | Add `"action": {}` (even empty) in `manifest.json` before calling `chrome.action.*`. |
| 12 | `activeTab` fails from side panel | `activeTab` only activates on direct gestures (icon/menu/shortcut/omnibox), NOT clicks inside a side panel or popup—use `tabs` + `host_permissions`. |
| 13 | DevTools panel relative paths | `chrome.devtools.panels.create()` resolves panel HTML from the **extension root**, not the `devtools/` folder. |
| 14 | Offscreen doc API limits | `chrome.offscreen` only gets `chrome.runtime` messaging/getURL + Web APIs (NO `chrome.downloads`, `chrome.tabs`, `chrome.action`). Bridge via `sendMessage`. |
| 15 | Notification icon errors | `iconUrl` must reference a real file or runtime `OffscreenCanvas` data URL, or creation fails with `"Unable to download all specified images."` |
| 16 | Double-start tab capture | Lock exclusive resources (`tabCapture`, `desktopCapture`, single `offscreen` doc) with `idle -> starting -> recording -> stopping` stored in `chrome.storage.session`. |
| 17 | `desktopCapture` targetTab error | From a SW, pass `targetTab` populated with `url` (requires `"tabs"` permission). |
| 18 | `chrome.userScripts` (4 traps) | (a) Throws on access unless enabled (check `isUserScriptsAvailable()`); (b) cleared on update (restore in `onInstalled`); (c) call `configureWorld({ messaging: true })` and listen on `onUserScriptMessage`; (d) each `ScriptSource` has `code` OR `file` (not both), `id` cannot start with `_`. |
| 19 | `chrome.windows.query()` missing | Does not exist; use `getAll`, `getLastFocused`, or `getCurrent`. |
| 20 | `permissions.request()` loses gesture | In an SW `onMessage` listener, call `chrome.permissions.request()` **before the first `await`**, or the user gesture expires. |

*(Also note: `"tab"` in `chrome.contextMenus` `contexts` requires Chrome M150+.)*

---

## 2. Chrome Web Store Publishing (On-Demand Only)

Do NOT create `CHROMEWEBSTORE.md` for local prototypes or internal experiments. Only create/update `CHROMEWEBSTORE.md` when the user is **preparing to publish or respond to a Chrome Web Store review**:
- Provide plain-English per-permission justifications (never "needed to work").
- Describe user benefits, not implementation details (no `MutationObserver` / `service worker` jargon).
- Check `references/webstore/review-checklist.md` (live privacy policy matching disclosures, 1280×800 or 640×400 screenshot, exclude `.git/`, `node_modules/`, `.env`, `CHROMEWEBSTORE.md`).

---

## 3. On-Demand Reference Files

| Topic | Path |
| :--- | :--- |
| Permissions / Auth / Storage | `references/extensions/permissions.md` · `auth-identity.md` · `storage.md` |
| Side panels / Popup / DevTools | `references/extensions/side-panel.md` · `popup-ui.md` · `devtools.md` |
| Content scripts / Messaging / SW | `references/extensions/content-scripts.md` · `message-passing.md` · `service-worker.md` |
| CSP Sandbox / API / DNR | `references/extensions/csp-sandbox.md` · `api-calling.md` · `declarative-net-request.md` |
| Context menus / Omnibox / Tabs | `references/extensions/context-menus.md` · `omnibox.md` · `tab-management.md` |
| Media capture / User scripts / Icons / Prompt API | `references/extensions/media-capture.md` · `user-scripts.md` · `icons.md` · `prompt-api.md` |
| Web Store template / Privacy / Review / Copy | `references/webstore/chromewebstore-template.md` · `privacy-policy.md` · `review-checklist.md` · `store-listing.md` |
