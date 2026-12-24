# Profiles — Technical Flow

## 1. Module Structure
- `src/features/profiles/ProfilesFeature.tsx` — Profile cards, active badge, CRUD, snapshot update, import/export UI
- `src/features/profiles/profileService.ts` — Orchestration for create, edit, snapshot update, atomic apply, delete, import/export
- `src/features/profiles/profileScopes.ts` — 5 selective scope definitions (`PROFILE_SCOPE_DEFINITIONS`) and merge helpers
- `src/features/profiles/profileDomain.ts` — Validation, sanitization, `v1.1.0` wrapper unwrapping, JSON parsing
- `src/features/profiles/profileRepository.ts` — Persistence over `STORAGE_KEYS.PROFILES`

## 2. Selective Configuration Scopes (`PROFILE_SCOPE_DEFINITIONS`)

| Scope ID | Label | Captured Data | Target Location on Apply |
| :--- | :--- | :--- | :--- |
| `batchUrl` | Batch Links | `currentState.batchUrl` | `currentState.batchUrl` |
| `extractor` | URL Extractor | `currentState.exportFormat` | `currentState.exportFormat` |
| `blockSite` | Block Site | `currentState.blockedDomains` | `currentState.blockedDomains` + `applyBlockRules()` |
| `redirect` | Redirect Rules | `currentState.redirectRules` | `currentState.redirectRules` + `applyRedirectRules()` |
| `instances` | Instances | `instances` + `instanceOpenMode` | `STORAGE_KEYS.INSTANCES` + `STORAGE_KEYS.INSTANCE_OPEN_MODE` |

- **Editing (`updateProfileFromForm`)**: `buildProfileDataForScopes` preserves existing saved snapshots for scopes already present in the profile and captures live state only for newly added scopes.
- **Snapshot Update (`saveCurrentStateToProfile`)**: recaptures every currently included scope from live workspace state.

## 3. Atomic Apply Flow (`applyProfile`)

```mermaid
sequenceDiagram
  participant UI as ProfilesFeature
  participant Svc as profileService.ts
  participant Store as chrome.storage.local
  participant DNR as dnr.ts
  participant Inst as core/instances

  UI->>Svc: applyProfile(profile)
  Svc->>Store: getCurrentState()
  Svc->>Svc: mergeProfileIntoCurrentState(base, profile.data)\n(unselected scopes stay intact)
  opt hasPersistedCurrentStateScope
    Svc->>Store: saveCurrentState(nextState)
  end
  opt blockedDomains is array
    Svc->>DNR: applyBlockRules(nextState.blockedDomains)
  end
  opt redirectRules is array
    Svc->>DNR: applyRedirectRules(nextState.redirectRules)
  end
  opt instances is array
    Svc->>Inst: replaceAllInstances(profile.data.instances)
    Svc->>Inst: reconcileLinkedInstanceAfterBulkReplace()
  end
  opt instanceOpenMode or legacy instanceAppendMode
    Svc->>Store: saveInstanceOpenMode(...)
  end
  Svc->>Store: saveActiveProfileId(profile.id)\n(only after all steps succeed)
```

## 4. Import / Export & `v1.1.0` Compatibility
- **Export**: `exportProfiles()` downloads all profiles as `heta-profiles-<timestamp>.json`; `exportSingleProfile()` downloads one profile as `heta-profile-<sanitized-name>.json`.
- **Import (`parseImportedProfilesJson` → `sanitizeProfileData`)**:
  - Accepts either a single profile object or an array of profile objects.
  - Unwraps legacy `v1.1.0` instance format (`{ appendMode, value }`) via `extractLegacyProfileInstances`.
  - Converts legacy boolean `instanceAppendMode` into `instanceOpenMode` (`"append" | "replace"`).
  - Sanitizes `batchUrl`, `blockedDomains`, `redirectRules`, and `instances` (dropping invalid entries and requiring at least one valid scope via `hasAnyProfileScope`).
  - Deduplicates imported names via `ensureUniqueName` (`Name (1)`, `Name (2)`, ...).
