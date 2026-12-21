---
name: extension-build-test
description: Build, package, and test the Heta browser extension across Chrome, Edge, and Firefox MV3 targets.
---

# Extension Build & Packaging Skill

This skill guides the process of building, packaging, and verifying the Heta extension across different browser targets using WXT (Vite).

## Commands Overview

| Target | Dev Mode (Live Reload) | Production Build | Zip Package | Output Directory |
| :--- | :--- | :--- | :--- | :--- |
| **Chrome (MV3)** | `pnpm dev:chrome` | `pnpm build:chrome` | `pnpm package:chrome` | `.output/chrome-mv3` |
| **Edge (MV3)** | `pnpm dev:edge` | `pnpm build:edge` | `pnpm package:edge` | `.output/edge-mv3` |
| **Firefox (MV3)** | `pnpm dev:firefox` | `pnpm build:firefox` | `pnpm package:firefox` | `.output/firefox-mv3` |

## Step-by-Step Build Verification Workflow

1. **Type Check**:
   Before building, ensure TypeScript compiles cleanly:
   ```bash
   pnpm typecheck
   ```

2. **Production Build**:
   Build the target bundle:
   ```bash
   pnpm build:chrome
   ```

3. **Verify Build Artifacts**:
   Check that `.output/chrome-mv3/manifest.json` and popup bundle exist and have valid permissions.

4. **Package for Store Release**:
   ```bash
   pnpm package:chrome
   ```
   Check the generated zip in the `.output/` directory (Firefox also produces a `-sources.zip` archive).

## Common Issues & Troubleshooting

- **Manifest V3 Firefox Gecko ID & `--mv3` flag**: WXT defaults Firefox builds to MV2 unless `--mv3` is passed (already configured in `package.json` scripts). Firefox requires `browser_specific_settings.gecko.id` in `wxt.config.ts` (`heta@trongajtt.com`).
- **Tailwind At-Rules Warning**: Any editor warning regarding `@tailwind` in `.css` is a VS Code linter notice and does not affect the WXT/Vite build pipeline.
