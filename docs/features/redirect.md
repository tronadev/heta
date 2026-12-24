# Redirect — Technical Flow

## 1. Module Structure
- `src/features/redirect/RedirectFeature.tsx` — Rule management UI, sort/filter popover, and bulk controls
- `src/features/redirect/redirectService.ts` — Validation, normalization, bulk parsing, and list transforms
- `src/features/redirect/components/` — Redirect rule input, list item, info, and bulk dialogs
- `src/core/browser/dnr.ts` — Dynamic DNR compiler (`20000–29999`) & `findMatchingRedirectRule`
- `src/core/browser/redirectBadge.ts` — Optional temporary toolbar badge controller

## 2. Validation & Bulk Parsing (`redirectService.ts`)
- **`validateRedirectRule(fromUrl, toUrl, existingRules, editingId)`**:
  - Validates `fromUrl` has ≥ 2 dot-separated segments and matches `SOURCE_PATTERN_REGEX` (supports `*` wildcards).
  - Normalizes `toUrl`: prepends `https://` if scheme is missing; adds `www.` for 2-segment bare domains (e.g. `example.com` → `https://www.example.com`).
  - Validates `toUrl` with `new URL(...)` and checks case-insensitive duplicate `fromUrl`.
- **`parseBulkRedirectRules(input)`**: splits lines on whitespace into `{ from, to }` pairs.
- Bulk helpers: `removeRedirectRulesByIds` and `setRedirectRulesEnabledByIds`.

## 3. DNR Compilation Flow (`applyRedirectRules`, range `20000–29999`)

```mermaid
flowchart TD
  Save["Update currentState.redirectRules"] --> Query["getDynamicRules()\ncollect IDs in 20000-29999 & >= 100000"]
  Query --> Rule{"For each enabled rule"}
  Rule -->|"preservePath === true\n& regexCount < 900"| Regex["regexFilter: ^https?://<hostExpr>((?:[/?#].*)?)$\nregexSubstitution: <targetBase>\\1\n(MAIN_FRAME, priority 1)"]
  Rule -->|"Standard redirect"| Static["urlFilter: fromUrl or *fromUrl*\nredirect.url: rule.toUrl\n(common resourceTypes, priority 1)"]
  Regex --> Atomic["Atomic updateDynamicRules\n({ removeRuleIds, addRules })"]
  Static --> Atomic
```

- `buildRedirectPreservePathConfig` strips trailing `/` from `targetBase` when the target URL has no `?` or `#`, preventing double slashes when concatenating captured group `\1`.
- Legacy `v1.1.0` redirect rule IDs (`>= 100000`) are removed automatically on every sync.

## 4. Temporary Redirect Badge Flow
Triggered from `src/entrypoints/background.ts` on `webNavigation.onBeforeNavigate` (`frameId === 0`):
1. Checks `getRedirectBadgeEnabled()` (`STORAGE_KEYS.REDIRECT_BADGE_ENABLED`); returns immediately if disabled.
2. Evaluates `findMatchingRedirectRule(details.url, state.redirectRules)` against enabled rules.
3. Calls `flashRedirectBadge(tabId)` to display a transient indicator.
4. While `hasActiveRedirectBadge(tabId)` is true, `tabs.onActivated` and `tabs.onUpdated(complete)` skip `syncFreezeBadge(tabId)` so the redirect flash is not overwritten.
5. `tabs.onRemoved` clears any pending timer via `clearRedirectBadgeTimer(tabId)`.
