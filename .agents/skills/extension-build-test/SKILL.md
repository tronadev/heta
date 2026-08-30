---
name: extension-build-test
description: Build, package, and test the Heta browser extension across Chrome, Edge, and Firefox MV3 targets.
---

# Extension Build & Packaging Skill

This skill guides the process of building, packaging, and verifying the Heta extension across different browser targets.

## Commands Overview

| Target | Dev Mode (Live Reload) | Production Build | Zip Package | Output Directory |
| :--- | :--- | :--- | :--- | :--- |
| **Chrome (MV3)** | `pnpm dev:chrome` | `pnpm build:chrome` | `pnpm package:chrome` | `build/chrome-mv3-prod` |
| **Edge (MV3)** | `pnpm dev:edge` | `pnpm build:edge` | `pnpm package:edge` | `build/edge-mv3-prod` |
| **Firefox (MV3)** | `pnpm dev:firefox` | `pnpm build:firefox` | `pnpm package:firefox` | `build/firefox-mv3-prod` |

## Step-by-Step Build Verification Workflow

1. **Type Check**:
   Before building, ensure TypeScript compiles cleanly:
   ```bash
   pnpm tsc --noEmit
   ```

2. **Production Build**:
   Build the target bundle:
   ```bash
   pnpm build:chrome
   ```

3. **Verify Build Artifacts**:
   Check that `build/chrome-mv3-prod/manifest.json` and popup bundle exist and have valid permissions.

4. **Package for Store Release**:
   ```bash
   pnpm package:chrome
   ```
   Check the generated zip in the `build/` directory.

## Common Issues & Troubleshooting

- **Manifest V3 Firefox Gecko ID**: Firefox requires `browser_specific_settings.gecko.id` in `package.json`. Make sure it is defined (`heta@trongajtt.com`).
- **Tailwind At-Rules Warning**: Any editor warning regarding `@tailwind` in `.css` is a VS Code linter notice and does not affect the Plasmo build pipeline.
