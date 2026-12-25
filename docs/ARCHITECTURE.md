# Architecture Specification

## 1. Overview

**Heta: Tab Helper** is a Manifest V3 browser extension built with **WXT (Vite 8)**, **React 18**, **TypeScript 5 (strict)**, and **Tailwind CSS v4** (`@tailwindcss/vite`). It targets **Chrome**, **Edge**, and **Firefox MV3** from a single codebase.

Design goals:
- **Zero-dependency bloat**: fast popup cold start (`520×590`), system font stack, lazy-loaded locale dictionaries, and minimal runtime dependencies (`react`, `lucide-react`, `rosetta`, `clsx`, `tailwind-merge`).
- **Strict layer isolation**: Feature-First organization with explicit import boundaries.
- **Cross-browser MV3 safety**: all WebExtension APIs are wrapped in defensive adapters under `src/core/browser/` with Firefox MV3 compatibility guards.
- **100% local execution**: no remote telemetry, no external backend calls; all state lives in `chrome.storage.local` and `chrome.storage.session`.

---

## 2. Directory & Layer Architecture

```text
public/
└── _locales/<locale>/messages.json   # Native manifest __MSG_*__ entries (10 locales)

src/
├── entrypoints/                      # WXT runtime entrypoints
│   ├── background.ts                 # MV3 Service Worker / Event Page
│   ├── freeze-guard.content.ts       # document_start content script (http/https)
│   ├── popup/                        # 520x590 React popup entrypoint
│   ├── blocked/                      # Full-page /blocked.html entrypoint
│   └── import-profiles/              # Standalone /import-profiles.html entrypoint
├── app/                              # Application shells (compose core + features + ui)
│   ├── popup/                        # PopupApp, PopupToolbar, Settings/Shortcuts/About/Donate
│   ├── blocked/                      # BlockedPage view & DNR param parser
│   └── import-profiles/              # Standalone profile JSON import view (file/drop/paste)
├── features/                         # Isolated business domains (8 modules)
│   ├── batch-url/
│   ├── block-site/
│   ├── extractor/
│   ├── freeze-tab/
│   ├── instances/
│   ├── profiles/
│   ├── redirect/
│   └── url-editor/
├── core/                             # Domain-agnostic foundation & shared cross-feature models
│   ├── assets/                       # Static asset exports
│   ├── browser/                      # Chrome/Firefox API adapters (tabs, DNR, commands, contextMenus, permissions, badges)
│   ├── constants/                    # App metadata, tab/mode registry, shortcuts, links, attributions
│   ├── freeze-tab/                   # Shared Freeze domain, repository, session state, operations, background controller
│   ├── i18n/                         # rosetta engine, locale registry, UI & background runtimes
│   ├── instances/                    # Shared Instances domain, repository, operations
│   ├── storage/                      # Typed storage wrapper, hooks, stateStore, migrations/
│   ├── theme/                        # System/Light/Dark resolver, zero-FOUC cache, hook
│   ├── types/                        # Shared TypeScript models
│   └── utils/                        # Pure helpers (url, date, id)
├── locales/                          # Modular runtime dictionaries (10 locales + lazy loaders)
├── styles/globals.css                # Tailwind v4 @theme & Light/Dark CSS custom properties
└── ui/                               # Pure flat design system primitives & generic hooks
```

### Dependency Boundaries

```mermaid
flowchart TD
  Entrypoints["src/entrypoints/"] --> App["src/app/"]
  Entrypoints --> Core["src/core/"]
  App --> Features["src/features/"]
  App --> Core
  App --> UI["src/ui/"]
  Features --> Core
  Features --> UI
  Core -. "NEVER imports" .-> Features
  Core -. "NEVER imports" .-> UI
  UI -. "NEVER imports" .-> Core
  UI -. "NEVER imports" .-> Features
```

1. **`src/ui/`** is strictly domain-agnostic: no imports from `src/core/` or `src/features/`. Styling uses semantic tokens and `cn()`.
2. **`src/core/`** provides low-level adapters, storage, i18n, theme, and shared cross-cutting domains (`freeze-tab`, `instances`) needed by multiple entrypoints (`background`, `popup`, `contextMenus`, `url-editor`, `batch-url`, `profiles`). It never imports `src/features/` or `src/ui/`.
3. **`src/features/`** encapsulates each feature's UI, hooks, and business service. Features never cross-import each other's internals; cross-feature handoffs flow through `src/core/` or props orchestrated by `src/app/popup/PopupApp.tsx`.

---

## 3. MV3 Runtime Topology

Heta runs across **five distinct browser execution contexts**:

```mermaid
flowchart LR
  subgraph Pages["Web Pages (http/https)"]
    CS["freeze-guard.content.ts\n(document_start, allFrames: false)"]
  end

  subgraph ExtensionUI["Extension Views"]
    Popup["popup/index.html\n(PopupApp 520x590)"]
    Blocked["blocked/index.html\n(BlockedPage)"]
    Import["import-profiles/index.html\n(ImportProfilesPage)"]
  end

  subgraph Worker["Background Context"]
    BG["background.ts\n(MV3 Service Worker)"]
  end

  subgraph BrowserAPIs["Browser Persistence & Rules"]
    Local["chrome.storage.local"]
    Session["chrome.storage.session"]
    DynDNR["DNR Dynamic Rules\n(10000-29999)"]
    SesDNR["DNR Session Rules\n(30000-39999)"]
  end

  CS <-->|"USER_GESTURE, GET_TAB_STATE,\nCONTEXT_MENU_TARGET"| BG
  CS -. "Idle short-circuit read" .-> Local
  Popup <-->|"HETA_OPEN_PROTECTED_TAB,\nHETA_OPEN_INSTANCE_TABS"| BG
  Popup <-->|"useExtensionStorage & onChanged"| Local
  Popup -->|"updateDynamicRules"| DynDNR
  BG -->|"updateDynamicRules"| DynDNR
  BG -->|"updateSessionRules"| SesDNR
  BG <--> Local
  BG <--> Session
  DynDNR -. "Main-frame redirect" .-> Blocked
  Blocked -->|"openPopupWithNavigation"| Popup
  Popup -->|"openImportProfilesPage"| Import
  Import -->|"importProfilesFromJson"| Local
```

### Key Architectural Invariants
- **Popup-teardown resilience**: Actions that open or focus tabs (launching a protected tab or opening an instance) delegate to `background.ts` via `chrome.runtime.sendMessage` (`HETA_OPEN_PROTECTED_TAB`, `HETA_OPEN_INSTANCE_TABS`) so focusing a new tab never aborts an in-progress async sequence when the browser closes the popup. Profile file import opens a standalone `/import-profiles.html` tab for the same reason, since OS file pickers close extension popups on focus loss.
- **Idle Service Worker preservation**: `freeze-guard.content.ts` checks `chrome.storage.local[freezeTabState]` before calling `runtime.sendMessage(HETA_GET_TAB_FREEZE_STATE)`. When no tabs are protected, browsing does not wake the background worker.
- **bfcache preservation**: `beforeunload` listeners in `freeze-guard.content.ts` are attached only while a tab has active protection, keeping unprotected pages eligible for Back/Forward Cache.

---

## 4. Permissions & Cross-Browser Matrix

Configured in [`wxt.config.ts`](../wxt.config.ts):

| Capability | Chrome MV3 | Edge MV3 | Firefox MV3 (`gecko`) |
| :--- | :--- | :--- | :--- |
| Manifest `author` | `{ email: "tronadev@gmail.com" }` | `"TronaDev <tronadev@gmail.com>"` | `"TronaDev <tronadev@gmail.com>"` |
| Required permissions | `storage`, `tabs`, `tabGroups`, `declarativeNetRequest`, `contextMenus`, `webNavigation` | Same as Chrome | `storage`, `tabs`, `declarativeNetRequest`, `contextMenus`, `webNavigation` |
| Optional permissions | None | None | `tabGroups` (requested on demand via user gesture) |
| Host permissions | `http://*/*`, `https://*/*` | `http://*/*`, `https://*/*` | `http://*/*`, `https://*/*` (user-grantable in MV3) |
| `web_accessible_resources` | `blocked.html` (`<all_urls>`) | `blocked.html` (`<all_urls>`) | `blocked.html` (`<all_urls>`) |
| Global commands | `_execute_action` (`Alt+Shift+H`), `toggle-freeze-active-tab` (`Alt+Shift+F`) | Same | Same + native `commands.openShortcutSettings()` |
| Gecko settings | N/A | N/A | `id: "heta@tronadev.com"`, `strict_min_version: "113.0"`, `data_collection_permissions: { required: ["none"] }` |

### Cross-Browser Safeguards
- **Firefox `tabGroups` optional permission**: Keeping `tabGroups` in `optional_permissions` allows `strict_min_version` to remain `113.0` while supporting Tab Groups on newer Firefox builds. `src/core/browser/permissions.ts` checks/requests `tabGroups` synchronously inside user-gesture handlers, and exposes `getDeclaredManifestPermissions()` so `AboutModal` displays required/optional/host permissions accurately from the runtime manifest.
- **Firefox DNR enum fallback**: `src/core/browser/freezeTabDnr.ts` falls back to string literals (`"redirect"`, `"allow"`, `"main_frame"`) when `chrome.declarativeNetRequest.RuleActionType` / `ResourceType` enum objects are absent.
- **Storage API portability**: `src/core/storage/extensionStorage.ts` prefers `globalThis.browser?.storage ?? globalThis.chrome?.storage` and preserves compatibility with legacy JSON-stringified values written by `@plasmohq/storage`.

---

## 5. Build, Verification & Packaging

| Command | Purpose |
| :--- | :--- |
| `pnpm typecheck` | Strict TypeScript check (`tsc --noEmit`) |
| `pnpm lint` | ESLint across source and scripts |
| `pnpm verify:i18n` | Validates 10-locale dictionary key/type/placeholder parity and store manifest length caps (`extName ≤ 45`, `extDescription ≤ 132`) |
| `pnpm test` | Vitest unit & component tests (`happy-dom` + Testing Library) |
| `pnpm test:e2e` | Playwright E2E smoke tests against `.output/chrome-mv3` |
| `pnpm verify` | Runs `check` + builds all 3 targets + `scripts/verify-build.mjs` (manifest & artifact assertions) |
| `pnpm package:{chrome,edge,firefox}` | Generates distributable zips (`heta-<ver>-<browser>.zip` and `heta-<ver>-sources.zip`) |
