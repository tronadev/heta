# Feature Specifications Overview

Heta organizes its 8 user-facing features into two popup modes managed by [`src/app/popup/PopupApp.tsx`](../../src/app/popup/PopupApp.tsx) and `src/core/constants/tabs.ts`.

## Mode Map

| Mode | Keyboard | Feature | Spec | Primary Persistence / API |
| :--- | :---: | :--- | :--- | :--- |
| **Workspace** | `1` | Batch URL | [batch-url.md](./batch-url.md) | `currentState.batchUrl`, `batchOpenMode`, `chrome.tabs` |
| **Workspace** | `1` | URL Extractor | [url-extractor.md](./url-extractor.md) | `currentState.exportFormat`, `chrome.tabs.query` |
| **Workspace** | `1` | Block Site | [block-site.md](./block-site.md) | `currentState.blockedDomains`, DNR `10000–19999`, `/blocked.html` |
| **Workspace** | `1` | Redirect | [redirect.md](./redirect.md) | `currentState.redirectRules`, DNR `20000–29999`, `redirectBadgeEnabled` |
| **Workspace** | `1` | Instances | [instances.md](./instances.md) | `instances`, `instanceOpenMode`, `chrome.tabGroups` |
| **Workspace** | `1` | Profiles | [profiles.md](./profiles.md) | `profiles`, `activeProfile`, DNR re-sync |
| **Active Tab** | `2` | Freeze Tab & Anti-Redirect | [freeze-tab.md](./freeze-tab.md) | `freezeTabState`, `chrome.storage.session`, DNR `30000–39999`, content script |
| **Active Tab** | `2` | URL Editor | [url-editor.md](./url-editor.md) | `urlEditorPinned`, `chrome.tabs.update`, Freeze integration |

---

## Cross-Feature Handoff Flows

Features do not cross-import each other's internals. All cross-feature interactions route through `src/core/` domain modules or props wired by `PopupApp`.

```mermaid
flowchart LR
  Batch["Batch URL"] -->|"addMultipleUrlsToInstance /\ncreateNewInstance"| Instances["Instances"]
  Batch -->|"onBlockDomains"| Block["Block Site"]
  Batch -->|"openProtectedTab\n(freeze / anti-redirect)"| Freeze["Freeze Tab"]
  Instances -->|"onOpenInBatch"| Batch
  Profiles["Profiles"] <-->|"capture / apply scopes"| Workspace["currentState + instances\n+ DNR Rules"]
  UrlEditor["URL Editor"] -->|"updateProtectedTabUrlWithResult"| Freeze
  ContextMenu["Context Menu"] -->|"Add / Push / Pop"| Instances
  ContextMenu -->|"pendingProtectedUrl +\nopenPopupWithNavigation"| Freeze
```

| Source | Target | Mechanism |
| :--- | :--- | :--- |
| Batch URL | Instances | `PopupApp` opens `SelectInstanceDialog` or `InstanceFormDialog`, then calls `addMultipleUrlsToInstance` / `createNewInstance` |
| Batch URL | Block Site | `onBlockDomains` merges generated domains into `currentState.blockedDomains` |
| Batch URL | Freeze Tab | When `batchOpenMode` is `"freeze"` or `"anti-redirect"`, `openUrlsWithMode` calls `openProtectedTab` |
| Instances | Batch URL | `onOpenInBatch` populates `currentState.batchUrl.generatedUrls` and switches popup mode to `workspace` → `batch-url` |
| Profiles | `currentState` + Instances + DNR | `applyProfile` merges scoped fields, re-syncs Block/Redirect DNR rules, replaces Instances, and reconciles linked context menus |
| URL Editor | Freeze Tab | `applyUrlToActiveTab` checks `getFreezeEntryById(tab.id)` and updates the locked URL atomically via `updateProtectedTabUrlWithResult` |
| Context Menu | Instances / Freeze Tab | `context-menus/handlers.ts` invokes `core/instances` stack ops or `core/freeze-tab` protection / `pendingProtectedUrl` popup launch |
