---
title: Feature-First Architecture Guidelines
trigger: always_on
---

# Feature-First Architecture Guidelines

## Folder Structure Conventions

```text
src/
├── app/                  # Application shells & layouts (e.g. PopupApp.tsx)
├── core/                 # Shared domain-agnostic foundation
│   ├── browser/          # Chrome/Browser API adapters (tabs, DNR, etc.)
│   ├── constants/        # Global constants, IDs, storage keys
│   ├── storage/          # Typed storage abstractions & state stores
│   ├── types/            # Cross-cutting TypeScript interfaces
│   └── utils/            # Pure utility helpers (date, id, math)
├── features/             # Business features (isolated domain modules)
│   ├── [feature-name]/
│   │   ├── components/   # Sub-components specific to this feature
│   │   ├── [Name]Feature.tsx # Main feature UI view
│   │   ├── [name]Service.ts  # Feature business logic & storage orchestrator
│   │   └── types.ts      # Feature-specific types (if needed)
├── ui/                   # Reusable UI component library (design system)
└── styles/               # Global styles and Tailwind entry
```

## Boundaries & Import Rules

1. **`src/ui/` cannot depend on `src/features/` or `src/core/` business logic**:
   - UI primitives must be pure, stateless or internally controlled, styled with `cn()`.
2. **`src/core/` cannot depend on `src/features/` or `src/ui/`**:
   - Core provides low-level primitives (browser wrappers, storage helpers).
3. **Features should not cross-import another feature's internal components**:
   - If feature A needs data or logic from feature B, promote shared models to `src/core/` or use an event/storage broker.
4. **Barrel Exports**:
   - Each feature should export its main component through `src/features/index.ts` or its root feature index.
