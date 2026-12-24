# Store Listing & Permission Justifications

Reference copy for submitting **Heta - Tab Helper** to **Chrome Web Store**, **Microsoft Edge Add-ons**, and **Firefox Add-ons (AMO)**.

---

## 1. Core Metadata & Single-Purpose Positioning

| Field | Value | Constraints |
| :--- | :--- | :--- |
| **Extension Name** (`__MSG_extName__`) | `Heta - Tab Helper` | `17 / 45` chars (Edge / Firefox cap) |
| **Short Description / Summary** (`__MSG_extDescription__`) | `Manage browser tab sessions and URLs in one workspace—open, export, organize, protect, and route tabs with custom rules.` | `120 / 132` chars (Chrome / Edge cap) |
| **Category** | Productivity → Workflow & Planning / Tab Management | Consistent across all 3 stores |
| **Remote Code** | **No** — all JavaScript/CSS/HTML is bundled locally inside the extension package | Required MV3 declaration |
| **Data Collection** | **None** — 100% local storage (`storage.local`, `storage.session`); zero telemetry or external servers | Matches Firefox `data_collection_permissions: { required: ["none"] }` |
| **Localized Manifests** | 10 locales (`en`, `vi`, `ja`, `ko`, `zh_CN`, `zh_TW`, `ru`, `fr`, `de`, `es`) | Verified by `pnpm verify:i18n` |

### Single Purpose Statement (for Privacy / Review Dashboard)

> Heta helps users manage, organize, and control their browser tabs and URLs within a single workspace—opening and exporting tab lists, saving and restoring workspace sessions, editing active tab URLs, and applying user-defined navigation rules (block, redirect, and tab protection) locally on the device.

*Framing note:* Keep descriptions anchored on **tab & URL workspace management**. Avoid multi-purpose keywords (`toolkit`, `all-in-one`, `utilities`) or presenting features as unrelated standalone products.

---

## 2. Permission Justifications

Each permission below corresponds directly to [`wxt.config.ts`](../wxt.config.ts). Copy the **Store Justification** column into the developer dashboard review form.

| Permission | Scope | Feature(s) Using It | Store Justification (Copy-Ready) |
| :--- | :--- | :--- | :--- |
| **`storage`** | Required (all browsers) | All features, Settings, Theme, i18n, Freeze state | Stores user-created rules, workspace sessions, profiles, preferences (theme, language, context menu layout), and active tab protection states strictly locally in `chrome.storage.local` and `chrome.storage.session`. No data is sent off-device. |
| **`tabs`** | Required (all browsers) | Batch URL, URL Extractor, Instances, Freeze Tab, URL Editor | Reads open tab URLs/titles for exporting and session snapshots, creates/updates/closes tabs when opening URL batches or restoring workspace instances, and applies edited URLs or protection locks to the active tab. |
| **`tabGroups`** | Required (Chrome, Edge) / **Optional** (Firefox MV3) | Instances | Saves and restores Chrome/Edge/Firefox tab group metadata (title, color, collapsed state) when snapshotting or restoring workspace instances. Requested on demand via a user gesture on Firefox MV3 to keep `strict_min_version` at `113.0`. |
| **`declarativeNetRequest`** | Required (all browsers) | Block Site, Redirect, Freeze Tab | Compiles user-configured site block rules (`10000–19999`), URL redirect rules (`20000–29999`), and per-tab session protection rules (`30000–39999`) locally using browser-native network rules. No browsing history is logged or transmitted. |
| **`contextMenus`** | Required (all browsers) | Instances, Freeze Tab | Provides optional right-click menu shortcuts to add/push/pop tabs on a user-linked workspace instance and to protect the current tab or open a link/selected URL in a protected tab. |
| **`webNavigation`** | Required (all browsers) | Freeze Tab (Anti-Redirect), Redirect badge | Detects top-level (`frameId === 0`) navigations and browser-chrome transition types (`typed`, `auto_bookmark`, `forward_back`) so Anti-Redirect mode can distinguish intentional user navigation from automatic redirects, and optionally flashes a temporary badge when a user-defined redirect rule matches. |

---

## 3. Host Permissions & Special Declarations

| Declaration | Value | Store Justification (Copy-Ready) |
| :--- | :--- | :--- |
| **`host_permissions`** | `http://*/*`, `https://*/*` | Required so user-defined Block Site, Redirect, and Freeze/Anti-Redirect rules can operate on any HTTP/HTTPS site chosen by the user, and so the `document_start` protection content script (`freeze-guard.content.ts`) can guard protected tabs against automatic meta-refresh/script redirects. Non-HTTP browser pages (`chrome://`, `edge://`, `about:`) are excluded. |
| **`web_accessible_resources`** | `blocked.html` (`<all_urls>`) | Exposes the extension's local theme-aware blocked page so `declarativeNetRequest` main-frame block rules can redirect blocked requests to it and display the matched rule. |
| **`commands`** | `_execute_action` (`Alt+Shift+H`), `toggle-freeze-active-tab` (`Alt+Shift+F`) | Registers two user-remappable keyboard shortcuts to open the popup and toggle Freeze protection on the active tab. |
| **Content script (`freeze-guard.content.ts`)** | `http://*/*`, `https://*/*`, `allFrames: false`, `runAt: "document_start"` | Active only on tabs explicitly protected by the user (short-circuits locally when no tabs are protected so unprotected browsing never wakes the service worker). Blocks automatic redirects/meta-refresh and reports trusted user gestures for Anti-Redirect mode. Reads `window.getSelection()` / `pageUrl` only if the user explicitly enables **Diagnostic URL Info** in Settings. |

---

## 4. Store Asset Checklist

| Store | Required Assets | Recommended / Optional Assets |
| :--- | :--- | :--- |
| **Chrome Web Store** | Icon `128×128`, ≥ 1 screenshot `1280×800` (up to 5, opaque PNG/JPEG), Small promo tile `440×280` | Marquee promo tile `1400×560` |
| **Microsoft Edge Add-ons** | Store icon `300×300`, ≥ 1 screenshot `1280×800` (up to 5) | Small promo tile `440×280`, Marquee `1400×560` |
| **Firefox Add-ons (AMO)** | ≥ 1 screenshot `1280×800` (or `1200×900` 4:3), source code archive (`heta-<ver>-sources.zip`) | Verified via `pnpm verify:build` |

---

## 5. Pre-Submission Checklist

- Run `pnpm verify` (typecheck, lint, `verify:i18n`, tests, all 3 builds, `verify:build`).
- Run `pnpm test:e2e` against `.output/chrome-mv3`.
- Package zips with `pnpm package:chrome`, `pnpm package:edge`, `pnpm package:firefox`.
- Confirm `heta-<ver>-sources.zip` excludes local dev artifacts (`internal/**`, `coverage/**`, `playwright-report/**`, `test-results/**`, `*.tsbuildinfo`).
- Paste the **Single Purpose Statement** and **Permission Justifications** above into the Chrome Web Store / Edge Add-ons privacy disclosures.
- Verify public Privacy Policy URL (to be added separately when ready) matches the local-only, zero-telemetry behavior described above.
