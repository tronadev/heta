---
name: declarative-net-request
description: Rules and best practices for creating, updating, and managing declarativeNetRequest dynamic rules in Heta.
---

# Declarative Net Request (DNR) Management Skill

This skill explains how to safely manage dynamic network interception rules (Site Blocker, URL Redirects) in Manifest V3 without rule ID collisions.

## Rule ID Range Partitioning

| Feature | ID Range | Rule Action | Purpose |
| :--- | :--- | :--- | :--- |
| **Block Site** | `10000` - `19999` | `block` | Block request matching domain or URL filter |
| **URL Redirect** | `20000` - `29999` | `redirect` | Redirect from source URL/regex to target URL |

## Adding or Updating Dynamic Rules

1. **Calculate ID**:
   Ensure IDs are within the feature's designated boundary:
   ```typescript
   // Example for block site
   const ruleId = 10000 + index
   ```

2. **Atomic Rule Updates**:
   Always clean up old rules in your range before applying new ones:
   ```typescript
   import { getDynamicRuleIdsInRange, updateDynamicRules } from "@/core/browser/dnr"

   const existingIds = await getDynamicRuleIdsInRange(10000, 19999)
   await updateDynamicRules({
     removeRuleIds: existingIds,
     addRules: newRules
   })
   ```

3. **Pattern Safety Checklist**:
   - `urlFilter` matches DNR syntax (e.g., `||example.com^`).
   - `regexFilter` (if used) must be compliant with Chrome RE2 syntax. Invalid regex will fail at runtime.
   - Specify `resourceTypes: ["main_frame", "sub_frame"]` appropriately to avoid unintentionally blocking background script assets unless intended.
