# Freeze Tab & Anti-Redirect — Technical Flow

## 1. Module Structure
- **Shared Core Domain (`src/core/freeze-tab/`)**:
  - `freezeModes.ts` — Mode metadata (`freeze`, `anti-redirect`), message constants (`FREEZE_MESSAGES`), timing constants
  - `freezeDomain.ts` — URL normalization, hash stripping, equivalence & related-host checks, 2-ID DNR slot allocator, transition classification
  - `freezeRepository.ts` — Serialized CRUD over `STORAGE_KEYS.FREEZE_TAB_STATE`
  - `freezeSessionState.ts` — Serialized ephemeral state in `chrome.storage.session` (with in-memory fallback)
  - `freezeOperations.ts` — Protect, two-phase open, editable locked URL update, unlock/unlock-all, toggle, and startup reconciliation
  - `freezeBackgroundController.ts` — Message router, `webNavigation` handlers, `tabs.onUpdated` guard, suspend/restore timers
- **Browser Adapters (`src/core/browser/`)**:
  - `freezeTabDnr.ts` — Session-scoped DNR rules (`30000–39999`) with Firefox enum string-literal fallbacks
  - `freezeTabBadge.ts` — Toolbar badge sync (`"F"` / `#f97316` for Freeze, `"A"` / `#8b5cf6` for Anti-Redirect)
- **Content Script**: `src/entrypoints/freeze-guard.content.ts` (`runAt: "document_start"`, `allFrames: false`)
- **UI**: `src/features/freeze-tab/` (`FreezeTabFeature.tsx`, `useFreezeTabs.ts`, `components/*`)

## 2. Protection Modes (`FREEZE_MODE_DEFINITIONS`)

| Mode | Badge | Color | Behavior |
| :--- | :---: | :---: | :--- |
| **`freeze`** | `F` | `#f97316` | **Strict lock**: blocks link clicks, form submissions, meta-refresh, script redirects, and cross/same-domain navigations. |
| **`anti-redirect`** | `A` | `#8b5cf6` | **Smart lock**: blocks automatic/script/cross-domain redirects while permitting trusted user clicks, form submits, and browser-chrome transitions (Omnibox, bookmarks, Back/Forward). `reload` is intentionally excluded so Anti-Redirect stays armed on refresh. |

## 3. Three-Layer Defense Architecture

```mermaid
flowchart TD
  subgraph L1["Layer 1: Content Script (document_start)"]
    Meta["MutationObserver strips\n<meta http-equiv='refresh'>"]
    DOM["Capture-phase guard blocks\nclick / auxclick / submit"]
    BeforeUnload["Conditional beforeunload\n(attached only when protected)"]
    Gesture["Trusted gesture tracker\n(pointerdown / click / Enter / submit)"]
  end

  subgraph L2["Layer 2: Session DNR (30000-39999)"]
    StrictDNR["Freeze: ALLOW (priority 4, |url|)\n+ REDIRECT (priority 3, |http)"]
    SmartDNR["Anti-Redirect / Init:\nREDIRECT (priority 3, |http)\nexcludedRequestDomains: [host]"]
  end

  subgraph L3["Layer 3: Background Controller"]
    Session["chrome.storage.session\n(gestures, suspended, initializing)"]
    WebNav["webNavigation.onBeforeNavigate\n& onCommitted"]
    TabsGuard["tabs.onUpdated\n(finalize / restore / snap-back)"]
  end

  Gesture -->|"HETA_USER_GESTURE\n(nav immediate, passive 500ms)"| WebNav
  WebNav <--> Session
  WebNav -->|"suspend / restore"| SmartDNR
  TabsGuard <--> Session
  TabsGuard -->|"updateTabUrl fallback"| StrictDNR
```

### DNR Slot Allocation (`freezeDomain.ts`)
- Partition: `30000–39999` with `FREEZE_RULE_SLOT_STRIDE = 2` (`5,000` slots).
- `allocateFreezeRuleIds(tabId, existingState)` reuses existing IDs for the same `tabId` or linear-probes to avoid modulo collisions across 32-bit tab IDs.
- Uses `urlFilter: "|http"` instead of regex filters so Freeze never consumes the browser's RE2 regex quota.
- Strict exact-match `ALLOW` (`|stripUrlHash(lockedUrl)|`) is used only when `canUseExactUrlFilter()` passes (no `|`, `^`, `*` and length `≤ 1020`).

### Ephemeral Session Timing Constants (`freezeModes.ts`)
- `FREEZE_GESTURE_WINDOW_MS = 2500` — valid window after a trusted user interaction.
- `FREEZE_SUSPEND_AUTO_RESTORE_MS = 3500` — auto-restore delay if a suspended Anti-Redirect navigation never fires `status: "complete"` (session record TTL is `4×`).
- `FREEZE_INITIALIZING_TTL_MS = 10000` — TTL guarding two-phase launch / URL update transitions.
- All session mutations serialize through `sessionMutationQueue` to prevent concurrent read-modify-write races.

## 4. Two-Phase Protected Tab Launch

Opens a new URL with protection armed **before the first HTTP packet is sent**, preventing race conditions on aggressive ad-redirect sites:

```mermaid
sequenceDiagram
  participant Popup as Freeze UI / Batch
  participant BG as background.ts
  participant Ops as freezeOperations.ts
  participant DNR as freezeTabDnr.ts
  participant Browser as Chrome / Firefox

  Popup->>BG: HETA_OPEN_PROTECTED_TAB (url, mode, active, windowId)
  BG->>Ops: openProtectedTabWithResult()
  Ops->>Browser: tabs.create("about:blank", { active: false })
  Browser-->>Ops: tabId (no network request yet)
  Ops->>DNR: applyTabFreezeRule(allowSameDomain: true)
  Ops->>Ops: upsertFreezeEntry(), setTabFreezeBadge(), markTabInitializing(tabId, targetUrl)
  Ops->>Browser: tabs.update(tabId, { url: targetUrl, active })
  Note over Browser: Canonical redirects (e.g. example.com -> www.example.com) settle
  Browser-->>BG: tabs.onUpdated(tabId, { status: "complete" })
  Note over BG: Ignores about:blank completion; waits for HTTP(S) URL
  BG->>BG: finalizeInitializingTab(tabId)
  BG->>DNR: Re-arm strict rule (allowSameDomain: false)
  BG->>Browser: Notify content script (HETA_SET_FREEZE_STATE)
```

- If `applyTabFreezeRule`, `upsertFreezeEntry`, or `updateTabUrl` fails during phase 1/2, the operation rolls back state, rules, badge, and closes the blank tab cleanly.
- If the settled host fails `isRelatedFreezeHost(canonicalUrl, initializing.targetUrl)`, `finalizeInitializingTab` forces `updateTabUrl(tabId, entry.lockedUrl)`.

## 5. Anti-Redirect Suspension & Editable Locked URL
- **Suspension (`suspendAntiRedirectRule`)**: Triggered by `HETA_USER_GESTURE(isNavigationTrigger: true)`, `onBeforeNavigate` with a recent gesture, or `onCommitted` for browser-chrome transitions (`typed`, `auto_bookmark`, `generated`, `keyword`, `keyword_generated`, `from_address_bar`, `forward_back`). Temporarily removes the session DNR rule and schedules `restoreSuspendedRule` on `tabs.onUpdated(complete)` (updating `lockedUrl` to the new destination) or after `3500ms`.
- **Editable Locked URL (`updateProtectedTabUrlWithResult`)**: Validates the new URL, updates DNR with `allowSameDomain: true` (when `navigate: true`), persists the updated `FreezeEntry` (rolling back DNR on save failure), marks `initializing`, and navigates cleanly.

## 6. Startup Reconciliation (`reconcileFreezeState`)
Runs on `onInstalled` and `onStartup`:
1. Prunes entries for closed tabs or non-HTTP(S) tabs (preserving tabs actively marked `initializing`).
2. Removes orphaned session rules inside `30000–39999`.
3. Re-applies missing session rules for surviving protected tabs (skipping `initializing` and temporarily `suspended` Anti-Redirect tabs so legitimate navigations are never aborted).
4. Re-syncs toolbar badges via `syncFreezeBadge()`.
