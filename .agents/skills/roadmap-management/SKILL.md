---
name: roadmap-management
description: Create, structure, and maintain the project's English-only ROADMAP.md with clear release horizons, scope boundaries, and engineering notes.
---

# Roadmap Management Skill

Use this skill whenever adding, reprioritizing, splitting, or completing planned features in `ROADMAP.md`.

## 1. Language & Tone

- **`ROADMAP.md` must be written strictly in English.**
- Keep entries concise, objective, and scannable.
- Focus on **what** and **why**, plus concrete constraints (permissions, store policies, UX trade-offs) when relevant.

## 2. File Structure

Organize `ROADMAP.md` into clear sections:

1. **Header & Legend**: Brief purpose statement and status markers (`Planned`, `Exploring`, `Deferred`, `In Progress`, `Done`).
2. **Release Horizons**:
   - `## Next Minor (v2.1)` — high-confidence candidates for the next minor release.
   - `## Future Backlog (v2.x+)` — larger, lower-urgency, or experimental ideas.
   - `## Completed` — notable roadmap items shipped (link or note the version when released).
3. **Guiding Principles**: Short criteria used to decide whether an item belongs in the roadmap vs. the current release.

## 3. Item Template

Each roadmap item should follow this compact format:

```markdown
### <Feature Title>

- **Status:** Planned | Exploring | Deferred | In Progress
- **Scope:** <Workspace | Active Tab | Popup | Background | Platform>
- **Priority:** High | Medium | Low
- **Summary:** One or two sentences describing the user value.
- **Technical Notes:**
  - Permissions / manifest impact (if any).
  - Security, privacy, or store compliance constraints.
  - Phased delivery plan (MVP first, stretch goals second).
```

## 4. Maintenance Rules

1. **Avoid scope creep:** Do not copy transient bug fixes or local testing checklists into `ROADMAP.md` (keep those in `TODO.md` or commit/issue tracking).
2. **Phase large features:** Always split high-risk ideas into a reliable **Phase 1 (MVP)** and optional **Phase 2 (Stretch / Best-Effort)**.
3. **Promote cleanly:** When an item is implemented, move a one-line summary to `## Completed` with the target version or remove stale implementation details.
4. **Keep permissions honest:** Explicitly note whenever a proposed feature requires a new browser permission or store review justification.
