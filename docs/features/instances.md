# Instances — Technical Flow

## 1. Module Structure
- `src/core/instances/` — Shared domain layer used by Popup, Background, Context Menus, Batch URL, and Profiles:
  - `instanceDomain.ts` — Normalization, icon/color helpers, `buildTabsFromUrls`
  - `instanceRepository.ts` — Serialized CRUD (`mutateInstances`) over `STORAGE_KEYS.INSTANCES`
  - `instanceOperations.ts` — Snapshot, restore delegation, stack operations (`add`, `push`, `pop`), context-menu linking
- `src/core/browser/tabsApi.ts` — `captureCurrentWindowSnapshot`, `openTabsWithMode`, `OPEN_TABS_STRATEGIES`
- `src/core/browser/permissions.ts` — Optional `tabGroups` permission check/request (Firefox MV3)
- `src/features/instances/` — UI (`InstancesFeature.tsx`, `useInstances.ts`, `instanceService.ts`, `components/*`)

## 2. Snapshot Capture Flow (`captureCurrentWindowSnapshot`)
1. Queries current window tabs via `chrome.tabs.query`, filters to `http://`/`https://`, and sorts by `index`.
2. If `chrome.tabGroups?.query` is available, fetches group metadata (`title`, `color`, `collapsed`) for the target window.
3. Maps each unpinned grouped tab's live Chrome `groupId` to a deterministic snapshot key (`group-1`, `group-2`, ...).
4. Saves `{ tabs, groups }` onto the `InstanceRecord` along with `modifiedAt` and `lastSavedAt`.

## 3. Restore Flow & 4 Strategies (`openTabsWithMode`)

Because focusing a new tab or window can close the extension popup mid-operation, restores delegate to `background.ts`:

```mermaid
sequenceDiagram
  participant Popup as Instances UI
  participant BG as background.ts
  participant Tabs as tabsApi.ts
  participant Repo as instanceRepository.ts

  Popup->>BG: runtime.sendMessage(HETA_OPEN_INSTANCE_TABS, { instanceId, mode, windowId })
  BG->>Repo: loadInstances()
  BG->>Tabs: openTabsWithMode({ tabs, groups, mode, windowId })
  Tabs-->>BG: boolean
  BG->>Repo: mutateInstances() -> update lastOpenedAt
  BG-->>Popup: { result }
```

*(Falls back to direct in-context execution if background messaging is unavailable, e.g. in unit tests.)*

| Mode | Behavior (`OPEN_TABS_STRATEGIES`) |
| :--- | :--- |
| **`append`** | Creates all tabs inactive in the target window, then calls `restoreSavedGroups()`. |
| **`replace`** | Snapshots existing unpinned HTTP(S) tab IDs, creates new tabs + restores groups, activates the first new tab, then closes old unpinned tabs. |
| **`group`** | Creates all tabs with `ignorePinned: true`, then wraps them into one group titled with `instanceName` and color mapped via `mapInstanceColorToTabGroupColor`. |
| **`new-window`** | Creates a new window unfocused with the first valid tab, creates remaining tabs inside it, restores groups, then focuses the new window. |

## 4. Optional `tabGroups` Permission Flow (Firefox MV3)
- Chrome & Edge declare `tabGroups` in required `permissions`.
- Firefox MV3 places `tabGroups` in `optional_permissions` so `strict_min_version` remains `113.0`.
- Before saving or restoring grouped tabs, UI handlers call `hasTabGroupsPermission()` and, if missing, invoke `requestTabGroupsPermission()` **synchronously inside the user-gesture handler**.

## 5. Stack Operations & Context Menu Linking
- **Add (`addTabToInstance`)**: prepends active/target HTTP(S) tab to `target.tabs`, updates `modifiedAt` and `lastSavedAt`.
- **Push (`closeTabAfter: true`)**: same as Add, then closes the source tab via `closeTabs([targetTab.id])`.
- **Pop (`popTabFromInstance`)**: removes the first tab from `target.tabs` (serialized via `mutateInstances`), updates `modifiedAt`, opens the popped URL active, and refreshes the context menu count.
- **Empty (`emptyInstanceTabs`)**: clears `tabs` and `groups` (updates `modifiedAt` without overwriting `lastSavedAt`).
- **Context Menu Sync**: `toggleLinkedContextMenuInstance` persists `STORAGE_KEYS.LINKED_CONTEXT_MENU_INSTANCE` and calls `updateContextMenus()`. Any mutation affecting the linked instance triggers `syncContextMenuForInstance(instanceId)`. After a Profile bulk replace, `reconcileLinkedInstanceAfterBulkReplace()` unlinks the ID if it no longer exists.
