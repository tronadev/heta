---
title: Browser Extension Manifest V3 & Core Standards
trigger: always_on
---

# Browser Extension Manifest V3 & Core Standards

## Manifest V3 & Cross-Browser Compatibility

1. **Target Browsers**: Chrome MV3, Edge MV3, Firefox MV3 (using Gecko ID `heta@trongajtt.com`).
2. **Asynchronous APIs**:
   - Always use Promise-based `chrome.*` or wrap callback APIs properly.
   - Guard against `chrome.runtime.lastError`.
   - Never assume APIs are synchronous.
3. **Permissions & Host Permissions**:
   - Keep permissions minimal (`storage`, `tabs`, `declarativeNetRequest`).
   - Host permissions: `http://*/*`, `https://*/*`.

## Declarative Net Request (DNR) Rules

1. **Strict ID Range Partitioning**:
   - `block-site`: `10000` to `19999`
   - `redirect`: `20000` to `29999`
   - Future features requiring dynamic DNR rules must be assigned a unique `10000` chunk.
2. **Rule Update Cycle**:
   - Always query existing dynamic rules in the feature's specific range before updating.
   - Use `chrome.declarativeNetRequest.updateDynamicRules` with `removeRuleIds` and `addRules` in a single atomic call to avoid race conditions.
3. **URL & Domain Regex Safety**:
   - Validate domain names and regex filters before submitting to DNR. Invalid regex in DNR will throw runtime extension errors.

## Storage Patterns

1. **Extension Storage (`chrome.storage.local`)**:
   - All persistent user data (saved profiles, redirect rules, blocked sites, instances) must be persisted in `chrome.storage.local` via `src/core/storage/`.
   - Use typed keys defined in `src/core/storage/keys.ts`.
2. **Fallback Safety**:
   - Provide safe fallback defaults in case storage returns `undefined` or corrupt JSON.
