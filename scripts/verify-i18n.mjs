import fs from "node:fs"
import path from "node:path"
import ts from "typescript"

const ROOT = process.cwd()
const LOCALE_REGISTRY_PATH = path.join(ROOT, "src/core/i18n/locales.ts")
const WXT_CONFIG_PATH = path.join(ROOT, "wxt.config.ts")
const PUBLIC_LOCALES_DIR = path.join(ROOT, "public/_locales")

const PLURAL_CATEGORIES = new Set(["zero", "one", "two", "few", "many", "other"])
const MAX_EXT_NAME_LEN = 45
const MAX_EXT_DESCRIPTION_LEN = 132

const errors = []
const assert = (condition, message) => {
  if (!condition) {
    errors.push(message)
  }
}

const isPlainObject = (value) =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const isPluralObject = (value) => {
  if (!isPlainObject(value)) return false
  const keys = Object.keys(value)
  return (
    keys.length > 0 &&
    keys.includes("other") &&
    keys.every((k) => PLURAL_CATEGORIES.has(k) && typeof value[k] === "string")
  )
}

const unwrapExpression = (node) => {
  let current = node
  while (
    current &&
    (ts.isAsExpression(current) ||
      ts.isSatisfiesExpression(current) ||
      ts.isParenthesizedExpression(current))
  ) {
    current = current.expression
  }
  return current
}

const evalStaticAst = (node) => {
  const expr = unwrapExpression(node)
  if (!expr) return undefined
  if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) {
    return expr.text
  }
  if (ts.isNumericLiteral(expr)) return Number(expr.text)
  if (expr.kind === ts.SyntaxKind.TrueKeyword) return true
  if (expr.kind === ts.SyntaxKind.FalseKeyword) return false
  if (ts.isArrayLiteralExpression(expr)) {
    return expr.elements.map((el) => evalStaticAst(el))
  }
  if (ts.isObjectLiteralExpression(expr)) {
    const out = {}
    for (const prop of expr.properties) {
      if (ts.isPropertyAssignment(prop)) {
        const key = ts.isIdentifier(prop.name)
          ? prop.name.text
          : ts.isStringLiteral(prop.name)
            ? prop.name.text
            : null
        if (key !== null) {
          out[key] = evalStaticAst(prop.initializer)
        }
      }
    }
    return out
  }
  return undefined
}

const parseSourceFile = (filePath) => {
  const content = fs.readFileSync(filePath, "utf8")
  return ts.createSourceFile(
    filePath,
    content,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS
  )
}

const readNamedExports = (filePath) => {
  const sf = parseSourceFile(filePath)
  const exports = {}
  const imports = new Map()

  for (const stmt of sf.statements) {
    if (
      ts.isImportDeclaration(stmt) &&
      ts.isStringLiteral(stmt.moduleSpecifier) &&
      stmt.importClause?.namedBindings &&
      ts.isNamedImports(stmt.importClause.namedBindings)
    ) {
      const target = path.resolve(
        path.dirname(filePath),
        `${stmt.moduleSpecifier.text}.ts`
      )
      for (const spec of stmt.importClause.namedBindings.elements) {
        imports.set(spec.name.text, {
          filePath: target,
          importedName: (spec.propertyName ?? spec.name).text
        })
      }
    }

    if (ts.isVariableStatement(stmt)) {
      const isExported = stmt.modifiers?.some(
        (m) => m.kind === ts.SyntaxKind.ExportKeyword
      )
      if (!isExported) continue
      for (const decl of stmt.declarationList.declarations) {
        if (!ts.isIdentifier(decl.name) || !decl.initializer) continue
        exports[decl.name.text] = { node: decl.initializer, imports }
      }
    }
  }

  return exports
}

const resolveLocaleDict = (indexPath, exportName) => {
  const exports = readNamedExports(indexPath)
  const entry = exports[exportName]
  if (!entry) return null
  const expr = unwrapExpression(entry.node)
  if (!ts.isObjectLiteralExpression(expr)) return null

  const dict = {}
  for (const prop of expr.properties) {
    let key = null
    let refName = null
    let inlineNode = null

    if (ts.isShorthandPropertyAssignment(prop)) {
      key = prop.name.text
      refName = prop.name.text
    } else if (ts.isPropertyAssignment(prop)) {
      key = ts.isIdentifier(prop.name)
        ? prop.name.text
        : ts.isStringLiteral(prop.name)
          ? prop.name.text
          : null
      const init = unwrapExpression(prop.initializer)
      if (ts.isIdentifier(init)) {
        refName = init.text
      } else {
        inlineNode = init
      }
    }

    if (!key) continue
    if (inlineNode) {
      dict[key] = evalStaticAst(inlineNode)
    } else if (refName && entry.imports.has(refName)) {
      const ref = entry.imports.get(refName)
      const refExports = readNamedExports(ref.filePath)
      const refEntry = refExports[ref.importedName]
      dict[key] = refEntry ? evalStaticAst(refEntry.node) : undefined
    }
  }

  return dict
}

const extractPlaceholders = (text) => {
  const matches = new Set()
  const regex = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g
  let match
  while ((match = regex.exec(text)) !== null) {
    matches.add(match[1])
  }
  return [...matches].sort()
}

const flattenDict = (obj, prefix = "", out = new Map()) => {
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (typeof value === "string") {
      out.set(fullKey, { type: "string", value })
    } else if (isPluralObject(value)) {
      out.set(fullKey, { type: "plural", value })
    } else if (isPlainObject(value)) {
      flattenDict(value, fullKey, out)
    } else {
      errors.push(`[schema] Unexpected value type at "${fullKey}"`)
    }
  }
  return out
}

const comparePlaceholders = (localeId, key, enStr, targetStr) => {
  const enPh = extractPlaceholders(enStr).join(",")
  const targetPh = extractPlaceholders(targetStr).join(",")
  assert(
    enPh === targetPh,
    `[${localeId}] Placeholder mismatch at "${key}": expected {${enPh}}, got {${targetPh}}`
  )
}

const run = () => {
  const registryExports = readNamedExports(LOCALE_REGISTRY_PATH)
  const registryEntry = registryExports.LOCALE_REGISTRY
  assert(Boolean(registryEntry), "Could not find LOCALE_REGISTRY export")
  const registry = registryEntry ? evalStaticAst(registryEntry.node) : []
  const enabledLocales = registry.filter((def) => def.enabled)

  assert(
    enabledLocales.some((def) => def.id === "en"),
    'Expected "en" to be enabled in LOCALE_REGISTRY'
  )

  const enMessages = resolveLocaleDict(
    path.join(ROOT, "src/locales/en/index.ts"),
    "enMessages"
  )
  assert(Boolean(enMessages), "Failed to parse enMessages")
  const enFlat = flattenDict(enMessages)

  // Check native __MSG_*__ references in wxt.config.ts
  const wxtContent = fs.readFileSync(WXT_CONFIG_PATH, "utf8")
  const msgRefs = new Set()
  const msgRegex = /__MSG_([a-zA-Z0-9_]+)__/g
  let msgMatch
  while ((msgMatch = msgRegex.exec(wxtContent)) !== null) {
    msgRefs.add(msgMatch[1])
  }

  for (const def of enabledLocales) {
    const { id, chromeLocale } = def

    // 1. Validate native _locales/<chromeLocale>/messages.json
    const messagesJsonPath = path.join(
      PUBLIC_LOCALES_DIR,
      chromeLocale,
      "messages.json"
    )
    assert(
      fs.existsSync(messagesJsonPath),
      `[${id}] Missing native messages.json at ${messagesJsonPath}`
    )

    if (fs.existsSync(messagesJsonPath)) {
      const json = JSON.parse(fs.readFileSync(messagesJsonPath, "utf8"))
      for (const refKey of msgRefs) {
        assert(
          typeof json[refKey]?.message === "string" &&
            json[refKey].message.trim().length > 0,
          `[${id}] Missing or empty "${refKey}" in public/_locales/${chromeLocale}/messages.json`
        )
      }

      if (typeof json.extName?.message === "string") {
        assert(
          json.extName.message.length <= MAX_EXT_NAME_LEN,
          `[${id}] extName exceeds ${MAX_EXT_NAME_LEN} chars (${json.extName.message.length}): "${json.extName.message}"`
        )
      }

      if (typeof json.extDescription?.message === "string") {
        assert(
          json.extDescription.message.length <= MAX_EXT_DESCRIPTION_LEN,
          `[${id}] extDescription exceeds ${MAX_EXT_DESCRIPTION_LEN} chars (${json.extDescription.message.length}): "${json.extDescription.message}"`
        )
      }
    }

    // 2. Validate runtime dictionary parity with en
    if (id === "en") continue

    const dictPath = path.join(ROOT, "src/locales", id, "index.ts")
    assert(
      fs.existsSync(dictPath),
      `[${id}] Missing runtime dictionary at ${dictPath}`
    )
    if (!fs.existsSync(dictPath)) continue

    const exportNames = Object.keys(readNamedExports(dictPath))
    const exportKey = exportNames.find((k) => k.endsWith("Messages"))
    assert(
      Boolean(exportKey),
      `[${id}] Expected *Messages export in ${dictPath}`
    )
    if (!exportKey) continue

    const targetMessages = resolveLocaleDict(dictPath, exportKey)
    assert(Boolean(targetMessages), `[${id}] Failed to parse ${exportKey}`)
    const targetFlat = flattenDict(targetMessages)

    for (const [key, enEntry] of enFlat.entries()) {
      const targetEntry = targetFlat.get(key)
      assert(Boolean(targetEntry), `[${id}] Missing key: "${key}"`)
      if (!targetEntry) continue

      assert(
        enEntry.type === targetEntry.type,
        `[${id}] Type mismatch at "${key}": expected ${enEntry.type}, got ${targetEntry.type}`
      )

      if (enEntry.type === "string" && targetEntry.type === "string") {
        assert(
          targetEntry.value.trim().length > 0,
          `[${id}] Empty translation at "${key}"`
        )
        comparePlaceholders(id, key, enEntry.value, targetEntry.value)
      } else if (enEntry.type === "plural" && targetEntry.type === "plural") {
        const refText = enEntry.value.other
        for (const [cat, val] of Object.entries(targetEntry.value)) {
          assert(
            typeof val === "string" && val.trim().length > 0,
            `[${id}] Empty plural form at "${key}.${cat}"`
          )
          comparePlaceholders(id, `${key}.${cat}`, refText, val)
        }
      }
    }

    for (const key of targetFlat.keys()) {
      assert(enFlat.has(key), `[${id}] Extra unused key: "${key}"`)
    }
  }

  if (errors.length > 0) {
    console.error("i18n verification failed:")
    for (const err of errors) {
      console.error(`  - ${err}`)
    }
    process.exit(1)
  }

  console.log(
    `i18n verification passed for ${enabledLocales.map((d) => d.id).join(", ")} (${enFlat.size} keys, ${msgRefs.size} manifest messages).`
  )
}

run()
