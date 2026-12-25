---
name: feature-scaffolding
description: Scaffold and integrate a new tab helper feature into Heta following the feature-first architecture.
---

# Feature Scaffolding Skill

Use this workflow whenever creating a new feature module in Heta.

## 1. Directory Structure Setup

Create a new directory in `src/features/[feature-name]/`:

```text
src/features/[feature-name]/
├── [FeatureName]Feature.tsx     # Main tab view component
├── [featureName]Service.ts      # Business logic & core storage interface
└── index.ts                     # Public barrel export
```

## 2. Implement the Feature Service (`[featureName]Service.ts`)

- Keep the service focused on pure data processing, browser tabs interaction, or storage mutation.
- Use `src/core/browser/tabsApi.ts` for tab querying/creation/removal.
- Use `src/core/storage/` if persistent configuration or list state is required.

## 3. Implement the Feature View (`[FeatureName]Feature.tsx`)

- Use UI primitives from `src/ui/` (`Section`, `Card`, `Button`, `Input`, `Textarea`, etc.).
- Handle user input, display feedback with `Alert` or `Badge`.
- Keep the component state lightweight.

## 4. Register the Feature

1. **Add Tab Constant**:
   In `src/core/constants/tabs.ts`, register the new Tab ID, display label, and icon.
2. **Export Feature**:
   In `src/features/index.ts`, export the new feature component.
3. **Connect to Popup Shell**:
   In `src/app/popup/PopupApp.tsx`, add the tab routing switch case to render `[FeatureName]Feature`.
