# Heta - Tab Helper Roadmap

This document tracks planned enhancements and long-term ideas beyond the current release (`v2.0.0`).
Transient fixes and local QA checklists live separately in `TODO.md`.

**Status Legend:** `Planned` · `Exploring` · `Deferred` · `In Progress` · `Done`

---

## Next Minor (v2.1)

### Smart Tab Duplication

- **Status:** Planned
- **Scope:** Active Tab / Background
- **Priority:** Medium
- **Summary:** Duplicate the active tab while preserving scroll position and (optionally) safe form inputs, with separate modes for standard pages and lazy-loaded infinite-scroll SPAs.
- **Technical Notes:**
  - **Permissions:** Requires adding `"scripting"` to `manifest.permissions` (no new install warning because `host_permissions` for `http/https` already exist, but store review justification is required on CWS/Edge/AMO).
  - **Privacy & Store Compliance:**
    - User-initiated only; no automatic background injection.
    - No remote code (`executeScript` with inline `func` and `args`).
    - Store transient snapshots in `chrome.storage.session` and delete immediately after restore, tab close, navigation, or timeout.
    - Never snapshot or restore sensitive fields (`input[type="password"]`, `input[type="file"]`, `input[type="hidden"]`, `autocomplete="cc-*"`).
  - **Execution Order:** Snapshot source tab -> `tabs.duplicate(tabId)` -> wait for load -> restore -> clean up (gracefully fall back to standard duplicate on restricted URLs or discarded tabs).
  - **Phased Delivery:**
    - *Phase 1 (Standard):* Restore `window` and scrollable container (`overflow-y: auto/scroll`) positions, plus opt-in safe form restoration using native value setters and `input`/`change` events for framework-controlled inputs.
    - *Phase 2 (Lazy Load — Best-Effort):* Progressive auto-scroll to trigger lazy loading paired with visible-element anchoring (selector, attributes, text snippet). Abort immediately on user interaction, navigation, tab close, or timeout (15–20s).

### Custom Popup Keybinds

- **Status:** Deferred
- **Scope:** Popup
- **Priority:** Low
- **Summary:** Allow users to remap internal popup navigation shortcuts (`1`, `2`, `Q`, `W`, and dialog close) instead of relying solely on defaults.
- **Technical Notes:**
  - **Permissions:** None required (stored in `chrome.storage.local` via `src/core/storage/`).
  - **UX & Safety:**
    - Provide key-capture inputs with duplicate/conflict validation and a one-click reset-to-defaults action.
    - Guard key listeners so shortcuts never fire while focus is inside `input`, `textarea`, `select`, or `contenteditable` elements.
    - Keep browser-level global shortcuts managed separately through `manifest.commands` and the browser's shortcut settings page.

---

## Future Backlog (v2.x+)

- **Manual v1 Migration Tool:** Provide an explicit import/export helper for legacy v1 user data if needed.
- **React 19 Upgrade:** Evaluate upgrading from React `18.2.0` once ecosystem dependencies stabilize.

---

## Completed

- **`v2.0.0`:** Multi-language localization (i18n) using `rosetta` + native WebExtension `_locales` across 10 languages (`en`, `vi`, `ja`, `ko`, `zh-CN`, `zh-TW`, `ru`, `fr`, `de`, `es`) with live switching, lazy UI chunks, and parity verification.
- **`v2.0.0`:** Global extension shortcuts (`_execute_action`, `toggle-freeze-active-tab`) via `manifest.commands` with live display in the Keyboard Shortcuts modal.

---

## Guiding Principles

1. **Protect release stability:** Defer features that introduce new permissions or broad DOM surface area during final release stabilization.
2. **Ship MVPs first:** Split complex ideas into a reliable Phase 1 before investing in best-effort Phase 2 automation.
3. **Keep permissions minimal:** Justify every new browser permission clearly for Chrome Web Store, Edge Add-ons, and Firefox AMO.
