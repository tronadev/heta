# URL Editor — Technical Flow

## 1. Module Structure
- `src/features/url-editor/UrlEditorFeature.tsx` — Main editor view
- `src/features/url-editor/hooks/useUrlEditor.ts` — Editor state, clean-URL computation, and apply/copy handlers
- `src/features/url-editor/urlEditorDomain.ts` — Pure URL decomposition, validation, and recomposition
- `src/features/url-editor/urlCleaner.ts` — Conditional redirect unwrapping, path cleaning, and tracking-parameter stripping
- `src/features/url-editor/urlEditorService.ts` — Active tab IO, Freeze-aware apply, clipboard copy, pinned preview persistence
- `src/features/url-editor/components/` — `UrlComponentsForm.tsx`, `UrlEditorHeader.tsx`, `UrlEditorInfoDialog.tsx`, `UrlPreviewBox.tsx`, `UrlQueryParamsSection.tsx`

## 2. Decomposition & Validation (`urlEditorDomain.ts`)
- **`parseUrlParts(urlString)`**: uses `new URL(...)` to decompose into `scheme`, `host`, `port`, `path`, `queryParams[]`, `fragment`, plus optional `username` / `password`.
- **`buildUrlResultFromParts(parts)`**:
  - Validates scheme syntax (`SCHEME_REGEX`).
  - Blocks unsafe schemes (`BLOCKED_SCHEMES`: `javascript`, `vbscript`, `data`).
  - Supports hostless schemes (`HOSTLESS_SCHEMES`: `file`, `about`, `mailto`) and rejects ports on them.
  - Validates host characters (no spaces, slashes, or scheme prefix), auto-brackets IPv6 literals, and enforces integer ports `1–65535`.
  - Returns `{ url, error, messageKey, messageParams, invalidField }` for field-level UI feedback.

## 3. Conditional URL Cleaner Pipeline (`urlCleaner.ts`)

`analyzeCleanableUrl(parts)` runs strictly on `http`/`https` URLs with a non-empty host. The UI renders the **Clean URL** button **only when `canClean === true`**, showing the removed count and matched rule labels.

```mermaid
flowchart TD
  Start["ParsedUrlParts (http/https + host)"] --> Match1["Match SITE_CLEANER_RULES\nagainst host & path"]
  Match1 --> Unwrap{"Redirect unwrapper?\n(google-redirect /url,\nfacebook-redirect /l.php)"}
  Unwrap -->|"Yes (q/url or u)"| ReParse["parseUrlParts(target)\nRe-match rules on target"]
  Unwrap -->|"No"| PathClean["Run cleanPath() rules\n(e.g. Amazon /ref=...)"]
  ReParse --> PathClean
  PathClean --> Filter["Filter queryParams\n(preserve blank draft rows)"]
  Filter --> SiteParams["Matched site removeParams\n(19 site rule sets)"]
  Filter --> GlobalParams["GLOBAL_TRACKING_PARAMS\n(utm_*, fbclid, gclid, _ga, ...)"]
  SiteParams --> Out{"Any change?"}
  GlobalParams --> Out
  Out -->|"No"| Noop["canClean: false\n(button hidden)"]
  Out -->|"Yes"| Result["CleanUrlResult\n(cleanedParts, removedParamNames,\nmatchedRuleLabels, unwrappedFrom)"]
```

### Supported Rule Sets (`SITE_CLEANER_RULES`, 19 entries)
`google-redirect`, `google-search`, `youtube`, `facebook-redirect`, `facebook`, `x-twitter`, `instagram`, `tiktok`, `reddit`, `linkedin`, `amazon`, `shopee`, `lazada`, `tiki`, `aliexpress`, `ebay`, `spotify`, `bilibili`, `github`.

### Global Tracking Parameters (`GLOBAL_TRACKING_PARAMS`)
Covers regex families (`/^utm_/i`, `/^mtm_/i`, `/^pk_/i`, `/^hsa_/i`, `/^mc_/i`, `/^oly_/i`, `/^vero_/i`, `/^_hs(enc|mi)$/i`) and common click/analytics IDs (`fbclid`, `gclid`, `gclsrc`, `gbraid`, `wbraid`, `dclid`, `msclkid`, `yclid`, `ttclid`, `twclid`, `li_fat_id`, `igshid`, `igsh`, `_ga`, `_gl`, `_gac`, `_ke`, `srsltid`, `ref_src`, `ref_url`, `mkt_tok`, `wickedid`, `zanpid`, `irclickid`, `irgwc`, `epik`, `scid`, `s_kwcid`).

## 4. Freeze-Aware Apply & Preview Persistence (`urlEditorService.ts`)
1. `applyUrlToActiveTab(rawUrl)` validates syntax and rejects `BLOCKED_SCHEMES`.
2. Checks `getFreezeEntryById(tab.id)`:
   - **If tab is protected**: rejects non-HTTP(S) schemes (prompts user to unlock first) and calls `updateProtectedTabUrlWithResult(tab.id, trimmed, { navigate: true })` so Freeze DNR updates atomically before navigation.
   - **If tab is unprotected**: navigates directly via `updateTabUrl(tab.id, trimmed)`.
3. Preview pin state persists across sessions via `STORAGE_KEYS.URL_EDITOR_PINNED` (`loadPinnedState` / `savePinnedState`).
