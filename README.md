# Heta - Tab Helper (Plasmo Migration)

Heta is a browser extension for tab and URL management with the following feature groups:

- Batch URL Generator
- URL Extractor
- Domain Blocker
- URL Redirect Rules
- Instance Manager
- Profile Manager
- URL Editor

## Migration Summary

The legacy source in `old-src` (Vite + JavaScript + MUI) has been migrated to Plasmo with the following goals:

- Convert JavaScript to strict TypeScript.
- Migrate MUI to Tailwind CSS.
- Reorganize around a feature-first architecture.
- Create a centralized unified UI component layer in `src/ui` to reduce Tailwind class boilerplate in feature views.
- Successfully build for Chrome, Edge, and Firefox (Manifest V3).

## New Architecture (Feature-First)

```text
src/
   app/
      popup/
         PopupApp.tsx

   core/
      browser/      # chrome tabs + declarativeNetRequest adapters
      constants/    # tab ids, app constants, instance constants
      storage/      # typed storage layer
      types/        # shared TS types
      utils/        # id/date helpers

   features/
      batch-url/
      extractor/
      block-site/
      redirect/
      instances/
      profiles/
      url-editor/

   ui/             # reusable unified UI primitives
   styles/         # Tailwind global styles

   popup.tsx       # Plasmo popup entry
```

## Mapping Old Source -> New Source

- Old `old-src/src/utils/*` -> New `src/core/*` + `src/features/*/*Service.ts`
- Old `old-src/src/tabs/*` -> New `src/features/*/*Feature.tsx`
- Old `old-src/src/components/*` -> New unified primitives in `src/ui/*`
- Old app shell `old-src/src/App.jsx` -> New `src/app/popup/PopupApp.tsx`

## Tech Stack

- Plasmo
- React 18
- TypeScript 5
- Tailwind CSS 3
- clsx + tailwind-merge

## Development

```bash
pnpm install
pnpm dev:chrome
```

## Build Targets

```bash
pnpm build:chrome
pnpm build:edge
pnpm build:firefox
```

Artifacts are generated at:

- `build/chrome-mv3-prod`
- `build/edge-mv3-prod`
- `build/firefox-mv3-prod`

## Packaging Targets

```bash
pnpm package:chrome
pnpm package:edge
pnpm package:firefox
```

## Notes

- The legacy source is kept in `old-src` for behavioral reference.
- Dynamic rules (block + redirect) use separate ID ranges to prevent collisions.
- If VS Code warns about `Unknown at rule @tailwind`, it is only an editor CSS lint warning and does not affect the Plasmo build.
