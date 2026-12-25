import fs from "node:fs"
import path from "node:path"

const ROOT = process.cwd()
const GITIGNORE_PATH = path.join(ROOT, ".gitignore")
const args = new Set(process.argv.slice(2))
const includeDeps = args.has("--all")
const dryRun = args.has("--dry-run")

const globToRegExp = (pattern) => {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*")
    .replace(/\?/g, ".")
  return new RegExp(`^${escaped}$`)
}

/**
 * Parse `.gitignore` sections.
 * Any comment header containing "(Keep)" (case-insensitive) marks its section
 * as protected so `pnpm clean` will never remove those entries.
 */
const parseCleanPatternsFromGitignore = (content) => {
  const exactTargets = new Set()
  const filePatterns = []
  let keepSection = true
  let atSectionStart = true

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) {
      atSectionStart = true
      continue
    }

    if (line.startsWith("#")) {
      if (atSectionStart) {
        keepSection = /\(keep\b/i.test(line)
        atSectionStart = false
      } else if (/\(keep\b/i.test(line)) {
        keepSection = true
      }
      continue
    }

    atSectionStart = false

    if (keepSection || line.startsWith("!")) {
      continue
    }

    // Normalize leading/trailing slashes to match entries at the repo root only.
    const normalized = line.replace(/^\/+/, "").replace(/\/+$/, "")
    if (!normalized || normalized.includes("/")) {
      continue
    }

    if (normalized.includes("*") || normalized.includes("?")) {
      filePatterns.push(globToRegExp(normalized))
    } else {
      exactTargets.add(normalized)
    }
  }

  return { exactTargets, filePatterns }
}

const gitignoreContent = fs.existsSync(GITIGNORE_PATH)
  ? fs.readFileSync(GITIGNORE_PATH, "utf8")
  : ""

const { exactTargets, filePatterns } =
  parseCleanPatternsFromGitignore(gitignoreContent)

const targets = new Set(exactTargets)

if (includeDeps) {
  targets.add("node_modules")
}

for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
  if (!entry.isFile()) continue
  if (filePatterns.some((pattern) => pattern.test(entry.name))) {
    targets.add(entry.name)
  }
}

const removed = []

for (const target of targets) {
  const fullPath = path.join(ROOT, target)
  if (!fs.existsSync(fullPath)) continue

  if (!dryRun) {
    fs.rmSync(fullPath, { recursive: true, force: true })
  }
  removed.push(target)
}

if (removed.length === 0) {
  console.log("Workspace is already clean.")
} else {
  const prefix = dryRun ? "[dry-run] Would remove" : "Removed"
  console.log(`${prefix} ${removed.length} item(s):`)
  for (const item of removed) {
    console.log(`  - ${item}`)
  }
}
