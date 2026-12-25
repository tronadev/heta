# Block Site — Technical Flow

## 1. Module Structure
- `src/features/block-site/BlockSiteFeature.tsx` — Rule list, sort/filter, bulk actions, and header stats
- `src/features/block-site/blockSiteService.ts` — Normalization, validation, CRUD, and DNR sync orchestration
- `src/features/block-site/components/` — `BlockSiteAddBar.tsx`, `BlockSiteHeader.tsx`, `BlockSiteInfoDialog.tsx`, `BlockSiteItem.tsx`, `BulkAddDialog.tsx`
- `src/core/browser/dnr.ts` — Dynamic DNR rule compiler (`10000–19999`)
- `src/app/blocked/BlockedPage.tsx` — Full-page theme-aware `/blocked.html` interstitial

## 2. Input Normalization & Validation (`blockSiteService.ts`)

`normalizeDomainOrUrl(input)`:
- Preserves explicit `*://` wildcard patterns (lowercased) for direct DNR `urlFilter` matching.
- Strips leading `www.`.
- Parses with `new URL(...)` (prepending `https://` if no scheme is present) to keep either bare `hostname` or `hostname/pathname?search` (trimming trailing `/` when no query string is present).

`validateDomain(rawInput, blockedDomains, editingId)`:
- For plain domains: requires ≥ 2 dot-separated segments and strict `DOMAIN_REGEX` validation.
- For path or wildcard patterns: validates the extracted host segment against `DOMAIN_REGEX`.
- Prevents duplicates case-insensitively across normalized entries (excluding `editingId` during edits).
- Bulk import splits lines via `parseBulkDomains()`, categorizes `addedDomains`, `duplicates`, and `invalids`, and writes/applies DNR rules only if `addedDomains.length > 0`.

## 3. DNR Compilation Flow (`applyBlockRules`, range `10000–19999`)

```mermaid
flowchart TD
  Mutate["Add / Edit / Toggle / Delete / Bulk"] --> Save["saveAndApplyBlockedDomains()\npersist currentState.blockedDomains"]
  Save --> Query["getDynamicRules()\ncollect IDs in 10000-19999 & < 10000"]
  Query --> Compile{"For each enabled rule"}
  Compile -->|"Main frame (priority 2)\nregexCount < 900 & len <= 1024"| Regex["REDIRECT regexFilter ->\nblocked.html?rule=<pattern>&url=\\0"]
  Compile -->|"Main frame fallback (priority 2)"| Fallback["REDIRECT urlFilter ->\n/blocked.html?url=<pattern>"]
  Compile -->|"Sub-resources (priority 1)"| Sub["BLOCK urlFilter\n(sub_frame, script, image, xhr, ...)"]
  Regex --> Apply["Atomic updateDynamicRules\n({ removeRuleIds, addRules })"]
  Fallback --> Apply
  Sub --> Apply
```

- `MAX_REGEX_BLOCK_RULES = 900` and `MAX_REGEX_FILTER_LENGTH = 1024` keep compiled rules safely within browser RE2 quotas.
- Sub-resources explicitly exclude `MAIN_FRAME` so top-level navigations always reach `/blocked.html`.

## 4. `/blocked.html` Interception Flow (`BlockedPage.tsx`)

- **Verbatim URL parsing (`parseBlockedPageParams`)**: Extracts trailing `url=` via `/[?&]url=([\s\S]*)$/` across `window.location.search + window.location.hash` so unencoded `&` and `#` characters appended by DNR `regexSubstitution` remain intact.
- **Target presentation**: Distinguishes wildcard patterns (`isPattern: true`) from exact domains/URLs and shows the matched rule when it differs from the displayed target.
- **Actions**:
  - **Go Back**: `window.history.back()` (or `window.close()` if history has 1 entry).
  - **Try Again**: rendered only for valid non-wildcard `http(s)` URLs (`window.location.replace`).
  - **Manage Rules**: `openPopupWithNavigation({ tabId: BLOCK_SITE, mode: "workspace" })`.
