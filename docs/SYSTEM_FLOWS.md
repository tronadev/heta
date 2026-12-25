# System Flows Specification

This document specifies cross-cutting runtime flows shared across entrypoints and features.

---

## 1. Extension Startup & Storage Migration (`v1.1 → v2.0`)

Triggered in [`src/entrypoints/background.ts`](../src/entrypoints/background.ts) on `chrome.runtime.onInstalled` and `chrome.runtime.onStartup`.

```mermaid
sequenceDiagram
  participant Browser
  participant BG as background.ts
  participant Runner as migrations/runner.ts
  participant V2 as v2Migration.ts
  participant Storage as chrome.storage.local
  participant Sub as Subsystems

  Browser->>BG: onInstalled / onStartup
  BG->>Runner: runAppStorageMigrations()
  Runner->>Storage: get(storageSchemaVersion)
  alt version < 2
    Runner->>V2: up(storagePort)
    V2->>Storage: Merge legacy blockedDomains & redirectRules into currentState
    V2->>Storage: Convert instanceAppendMode (bool) to instanceOpenMode
    V2->>Storage: Remap legacy MUI instance icons & colors
    V2->>Storage: Unwrap legacy profile.data.instances wrappers
    V2->>Storage: Remove legacy top-level keys (after write succeeds)
    Runner->>Storage: set(storageSchemaVersion = 2)
  end
  par Post-migration sync
    BG->>Sub: updateContextMenus()
    BG->>Sub: handleFreezeStartup() -> reconcileFreezeState()
    BG->>Sub: syncDnrRulesFromStorage() (onInstalled)
  end
```

### Backward-Compatibility Guarantees
- **Legacy `@plasmohq/storage` deserialization**: `src/core/storage/extensionStorage.ts` (`deserializeStoredValue`) transparently parses legacy JSON-stringified strings while accepting native objects.
- **Sync-to-Local fallback**: `SYNC_FALLBACK_KEYS` (`ACTIVE_TAB` and `CURRENT_STATE`) check `chrome.storage.sync` once if missing from `chrome.storage.local`, automatically copying found data into `local`.
- **Idempotency**: Migrations only remove legacy keys (`blockedDomains`, `redirectRules`, `instanceAppendMode`) after the new schema is confirmed persisted.

---

## 2. Declarative Net Request (DNR) Rule Partitioning

To prevent ID collisions across features and allow atomic updates, DNR rule IDs are strictly partitioned into disjoint `10,000`-ID blocks:

| Partition | Scope | ID Range | Priority | Managed By |
| :--- | :--- | :---: | :---: | :--- |
| **Block Site** | Dynamic (`updateDynamicRules`) | `10000 – 19999` | `2` (main-frame redirect), `1` (sub-resource block) | `src/core/browser/dnr.ts` (`applyBlockRules`) |
| **Redirect** | Dynamic (`updateDynamicRules`) | `20000 – 29999` | `1` (redirect) | `src/core/browser/dnr.ts` (`applyRedirectRules`) |
| **Freeze Tab** | Session (`updateSessionRules`) | `30000 – 39999` | `4` (exact-URL allow), `3` (catch-all redirect) | `src/core/browser/freezeTabDnr.ts` |
| *Legacy v1 cleanup* | Dynamic (removed on sync) | `< 10000` & `≥ 100000` | — | Cleared automatically during `applyBlockRules` / `applyRedirectRules` |

### Priority Hierarchy
`Freeze exact ALLOW (4)` > `Freeze catch-all REDIRECT (3)` > `Block Site main-frame REDIRECT (2)` > `Block Site sub-resource BLOCK / Redirect rules (1)`.

Every dynamic update computes `removeRuleIds` scoped exclusively to its own range (plus legacy range cleanup) and submits `{ removeRuleIds, addRules }` in a single atomic `updateDynamicRules` call.

---

## 3. Storage Schema & Reactivity

All persistent keys are centralized in [`src/core/storage/keys.ts`](../src/core/storage/keys.ts) (19 keys):

| Key | Type / Owner | Purpose |
| :--- | :--- | :--- |
| `profiles` | `ProfileRecord[]` | Saved configuration profiles |
| `activeProfile` | `string \| null` | Currently active profile ID |
| `currentState` | `PersistedCurrentState` | Active workspace state: `batchUrl`, `exportFormat`, `blockedDomains`, `redirectRules` |
| `activeTab` | `AppTabId` | Last visited popup tab |
| `activeMode` | `AppMode` | Last active popup mode (`workspace` \| `active-tab`) |
| `instanceAppendMode` | *legacy boolean* | Legacy key migrated into `instanceOpenMode` |
| `instanceOpenMode` | `"replace" \| "append" \| "group" \| "new-window"` | Preferred instance restore mode |
| `instances` | `InstanceRecord[]` | Saved tab/group workspace snapshots |
| `instancesInitialized` | `boolean` | Tracks initial onboarding state for Instances |
| `urlEditorPinned` | `boolean` | Pinned preview state in URL Editor |
| `linkedContextMenuInstance` | `string \| null` | Instance ID exposed in the browser right-click menu |
| `freezeTabState` | `Record<string, FreezeEntry>` | Active Freeze / Anti-Redirect tab map keyed by `tabId` |
| `pendingProtectedUrl` | `string \| null` | One-shot URL handed from context menu to Freeze Tab popup dialog |
| `showContextMenuUrlInfo` | `boolean` | Privacy toggle for diagnostic URL items in right-click menu |
| `contextMenuSettings` | `ContextMenuSettings` | Per-section layout (`cascading` \| `flat` \| `hidden`) |
| `batchOpenMode` | `"normal" \| "anti-redirect" \| "freeze"` | Default opening mode in Batch URL |
| `themePreference` | `"system" \| "light" \| "dark"` | UI theme preference |
| `localePreference` | `"auto" \| SupportedLocale` | Active language preference |
| `redirectBadgeEnabled` | `boolean` | Toggle temporary toolbar badge on matched redirect navigations |
| `storageSchemaVersion` | `number` | Completed migration version (`2`) |

> Note: `instanceAppendMode` is listed in `STORAGE_KEYS` for backward compatibility / migration cleanup alongside the 19 active v2 keys.

### React Binding Flow
`useExtensionStorage<T>(key, defaultValue)` loads initial state via `getFromStorage`, writes via `saveToStorage`, and subscribes to `chrome.storage.onChanged` (`areaName === "local"`) so mutations from `background.ts`, context menus, or another extension page propagate immediately into open React views.

---

## 4. Internationalization (i18n) Flow

Heta combines **native WebExtension `_locales`** (for manifest name, description, and command labels) with a **rosetta runtime engine** (`src/core/i18n/`) supporting 10 locales: `en`, `vi`, `ja`, `ko`, `zh-CN`, `zh-TW`, `ru`, `fr`, `de`, `es`.

```mermaid
flowchart LR
  Pref["localePreference (auto | locale)"] --> Resolve["resolveEffectiveLocale()"]
  BrowserLang["chrome.i18n.getUILanguage()"] --> Resolve
  Resolve --> Loader["Lazy Chunk Loader (src/locales/loaders.ts)"]
  Loader --> Engine["createI18nEngine (rosetta + Intl.PluralRules)"]
  Engine --> UI["I18nProvider -> useTranslation()"]
  Engine --> BG["backgroundRuntime -> Context Menus"]
```

- **Fallback chain**: Active locale → `en` (bundled synchronously as fallback) → raw translation key.
- **Pluralization**: Uses `Intl.PluralRules(locale)` (`zero`, `one`, `two`, `few`, `many`, `other`).
- **Domain localization**: Core & feature services return structured `LocalizedMessage` (`{ message, messageKey, messageParams }`) or throw `LocalizedError`, keeping services decoupled from React while UI layers resolve localized strings via `resolveLocalizedMessage()`.
- **Live background sync**: When `localePreference` changes in `chrome.storage.local`, `background.ts` automatically triggers `updateContextMenus()` so right-click menus re-render in the new language immediately.

---

## 5. Theme Resolution Flow

Managed by `src/core/theme/theme.ts` and `useTheme.ts`:
1. **Before React hydration**: `applyInitialThemeFromCache()` reads `localStorage["heta:themePreference"]` synchronously and applies `.dark`, `data-theme`, and `color-scheme` to `document.documentElement` to eliminate FOUC on both `popup` and `blocked.html`.
2. **Async sync**: `useTheme()` loads authoritative `STORAGE_KEYS.THEME_PREFERENCE` from `chrome.storage.local`, listens to `chrome.storage.onChanged`, and subscribes to `window.matchMedia("(prefers-color-scheme: dark)")` when preference is `"system"`.

---

## 6. Context Menu Orchestration

Managed by `src/core/browser/context-menus/{builder,handlers,debugState,constants}.ts`:
- **Coalescing single-flight rebuild queue**: `updateContextMenus()` serializes overlapping calls via `inFlightUpdate` + `pendingUpdate` so concurrent `removeAll()` and `create()` calls never race or produce duplicate menu ID errors.
- **Dynamic structure**:
  1. Linked Instance section (`Add`, `Push`, `Pop` with live tab count) — rendered only when an instance is linked, in `cascading` or `flat` mode.
  2. Tab Protection section (`Protect current tab`, `Open URL in protected tab`, `Open selected URL in protected tab`) — each configurable as `cascading`, `flat`, or `hidden`.
  3. Open Heta Popup item.
  4. Optional Diagnostic URL section (disabled non-clickable rows showing detected link/selection).
- **Privacy-gated URL reporting**: In `freeze-guard.content.ts`, `window.getSelection()` and `pageUrl` are **never read** unless `showContextMenuUrlInfo` is explicitly enabled in Settings. By default, only anchor text that itself looks like a URL (`isUrlText`) is forwarded on `contextmenu`.

---

## 7. Keyboard Shortcuts Flow

Heta separates shortcuts into two layers (`src/core/constants/shortcuts.ts`, `src/core/browser/commands.ts`):

1. **In-Popup Navigation (`useKeyboardShortcuts`)**:
   - `1` → Switch to **Workspace** mode (`Batch`)
   - `2` → Switch to **Active Tab** mode (`Freeze`)
   - `Q` / `W` → Previous / Next tab within the active mode
   - `` ` `` (backtick) → Close active modal (`Modal` capture listener)
   - Ignored automatically while typing inside `<input>`, `<textarea>`, or when another modal is open (for `1`/`2`/`Q`/`W`).
2. **Global Extension Commands (`manifest.commands`)**:
   - `_execute_action` (`Alt+Shift+H`) → Open popup.
   - `toggle-freeze-active-tab` (`Alt+Shift+F`) → Handled in `background.ts` via `handleExtensionCommand()` → `toggleTabProtection(tabId, url, title, "freeze")`.
   - **Remapping**: `ShortcutsModal` reads live bindings via `commands.getAll()` and opens native shortcut settings via `commands.openShortcutSettings()` on Firefox or `chrome://extensions/shortcuts` / `edge://extensions/shortcuts` on Chromium.
