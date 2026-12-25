---
name: changelog-management
description: Write and maintain CHANGELOG.md by diffing strictly against the previous released git tag, avoiding hallucinated fixes or intermediate development noise.
---

# Changelog Management Skill

Use this skill whenever preparing, updating, or auditing `CHANGELOG.md` for a release (e.g., `v1.1.0` -> `v2.0.0`).

## Core Rule: Compare Release States, Never Narrate Intermediate Commits

A changelog describes what changed **for end users upgrading from the previous released version (`<prev-tag>`) to the target release (`HEAD` or `<new-tag>`)**.

**Do NOT list intermediate development churn as user-facing changes or bug fixes:**
- If Bug A did **not** exist in `<prev-tag>`, was introduced during development of `<new-tag>`, and was later fixed before `<new-tag>` shipped, Bug A **must NOT** appear under `### Fixed`.
- If a new feature went through three refactors or terminology renames during development, describe only its final shipped state — not the temporary drafts.
- If a file was added and then removed before release, omit it entirely.

## 1. Required Workflow

1. **Identify the baseline release tag:**
   ```bash
   git tag --sort=-v:refname
   ```
   Pick the latest released tag before the target version (e.g. `v1.1.0`).

2. **Compare the two snapshots directly (NOT just `git log`):**
   ```bash
   git show <prev-tag>:package.json
   git ls-tree -r --name-only <prev-tag>
   git diff --stat <prev-tag>..HEAD
   ```
   Inspect the actual behavior/files present in `<prev-tag>` before claiming anything was `Fixed`, `Changed`, or `Removed`.

3. **Verify every `### Fixed` candidate against `<prev-tag>`:**
   Before writing ANY bullet under `### Fixed`, explicitly confirm:
   - Did this feature/module/behavior exist in `<prev-tag>`?
   - Was the defect actually present in the code at `<prev-tag>` (e.g., via `git show <prev-tag>:<path>`)?
   - If the answer is **no** (it only existed in an unreleased commit between `<prev-tag>` and `HEAD`), either omit it completely or fold the final working behavior into the new feature's description under `### Added`.

4. **Check `Added` / `Changed` / `Removed` / `Deprecated` / `Security`:**
   - **Added**: Capabilities that did not exist in `<prev-tag>`.
   - **Changed**: Existing `<prev-tag>` capabilities, UI, defaults, architecture, or storage layouts whose behavior changed in the final build.
   - **Fixed**: Defects verified to exist in `<prev-tag>` and resolved in `HEAD`.
   - **Removed**: Features, dependencies, or options present in `<prev-tag>` that are gone in `HEAD`.
   - **Security / Privacy**: Permission changes, CSP/host restrictions, or input/data-handling protections compared to `<prev-tag>`.

5. **Use `git log` only as a secondary index**, never as the source of truth for changelog bullets. Always cross-check each candidate item against the actual `<prev-tag>` vs `HEAD` state.

## 2. Format & Language

- Follow [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
- Keep `CHANGELOG.md` strictly in **English**.
- Group bullets by user-facing feature or area with a bold prefix (e.g., `- **Block Site:** ...`).
- Keep descriptions concise, accurate, and free of internal commit jargon (no commit hashes, PR numbers, or refactor diary notes like "fixed race condition introduced in phase 2").
- Always verify dates, version numbers, supported browsers, and dependency/framework names directly from `package.json`, `wxt.config.ts`, and `HEAD` files.

## 3. Verification Checklist Before Finishing

- [ ] Every `### Fixed` item was verified to be reproducible or present in `<prev-tag>`.
- [ ] Zero fixes for bugs introduced *after* `<prev-tag>` (e.g., bugs inside newly added features of the current release) are listed under `### Fixed`.
- [ ] Every `### Added` item matches the final shipped UI/behavior in `HEAD` (not intermediate drafts).
- [ ] Version header matches `package.json` (`## [X.Y.Z] - YYYY-MM-DD`).
- [ ] `## [Unreleased]` remains clean at the top when releasing a version.
