# i18n Translation Quality Evaluation

- **Scope:** all 10 locales (`en` source, `vi`, `ja`, `ko`, `zh-CN`, `zh-TW`, `ru`, `fr`, `de`, `es`) under `src/locales/`
- **Method:** (1) automated structural checks on flattened dictionaries (851 base keys + plural forms), (2) cross-locale terminology audit, (3) manual spot-check of ~28 sampled long strings and all tab/title/mode labels per locale.
- **Limitations:** this is a machine-assisted review, **not** a native-speaker review. Scores are indicative; a native proofread is recommended before a store release in each language.

## 1. Automated Results

| Check | Result |
| --- | --- |
| Key parity vs `en` (all locales) | PASS (0 missing / 0 extra) |
| `{{placeholder}}` parity vs `en` | PASS (0 mismatches, all locales) |
| Plural categories (ru `one/few/many/other`) | PASS (51 plural keys present) |
| Script leakage (CJK in `vi`, Simplified in `zh-TW`, Traditional in `zh-CN`) | PASS (none found) |
| Untranslated strings (identical to `en`) | Only expected cases: brand, `Buy Me a Coffee`, `GitHub Sponsors`, URL/template placeholders, `{{label}} ({{count}})` |
| Suspicious length ratio vs `en` | None (CJK ≤1.3x, others ≤2.2x) |
| Leading/trailing whitespace | `vi` (5), `ja` (5), `zh-*` (5), `fr` (5), `es` (5), `ko`/`ru`/`de` (3) — intentional `descriptionPrefix/Suffix` fragments around inline icons |

Mildly untranslated but acceptable: `de` has 29 identical strings (e.g. `Export`, `System`, `Host`, `Port`, `Anti-Redirect`) — all are legitimate German loanwords. `fr` has 18 (e.g. `Export`, `Description`, `Port`).

## 2. Per-Locale Scores (1–5)

| Locale | Accuracy | Fluency | Terminology consistency | UI length fit | Overall | Notes |
| --- | :-: | :-: | :-: | :-: | :-: | --- |
| vi | 5 | 5 | 4 | 5 | **4.7** | Natural. `Đổi hướng` (tab) vs `chuyển hướng` (elsewhere). |
| ja | 5 | 4.5 | 3.5 | 5 | **4.5** | `転送` (tab/Freeze) vs `リダイレクト` (title/Batch) mixed. |
| ko | 4.5 | 5 | 4 | 5 | **4.6** | `고정` for Freeze reads as "pinned/fixed". |
| zh-CN | 4.5 | 5 | 4 | 5 | **4.6** | `配置` for Profiles is ambiguous (reads as "configuration"). |
| zh-TW | 5 | 5 | 4.5 | 5 | **4.9** | Idiomatic Taiwan terms (`設定檔`, `工作階段`, `網址`). |
| ru | 4.5 | 4.5 | 4 | 4 | **4.4** | `Редирект`/`перенаправление` mixed; tab `URL` drops "Editor". |
| fr | 4.5 | 4.5 | 3.5 | 4.5 | **4.3** | `Gel` is awkward for Freeze; tab abbreviation `Redir.`. |
| de | 4.5 | 4.5 | 3.5 | 4.5 | **4.3** | `Weiterleitung`/`Umleiten`/`Redirect` all used; title `Sitzungen` lacks "manager". |
| es | 4.5 | 4.5 | 4 | 4.5 | **4.4** | `Extraer` tab vs `Exportar` title; odd `{{action}} ({{count}} …)` pattern. |

## 3. Findings

### High priority (affects correctness/grammar)

1. **Sentence assembly from fragments — `common.bulk.addedAll` / `addedPartial`.**
   These are built from `{{action}} {{count}} {{entity}}`. This works in `en` but yields ungrammatical output in `ru` (case/gender agreement of entity and action), `de`, `fr`, `es` (`es` currently renders `Añadido (3 pestañas)`-style text) and can be clumsy in `ko`/`ja`.
   *Recommendation:* replace with fully-formed per-entity messages with plural forms (e.g. `common.bulk.added.tabs`, `.rules`, `.profiles`) so each locale controls word order and agreement. The same pattern should be checked for any other `{{action}}`/`{{entity}}` composition.

### Medium priority (terminology consistency)

2. **Redirect terminology is inconsistent.**
   - `ja`: `転送` (tab label, Freeze mode, shortcut description) vs `リダイレクト` (manager title, Batch). Pick `リダイレクト` everywhere (35 vs 30 occurrences) and use `リダイレクト防止`.
   - `de`: `Weiterleitung` (7), `Umleit…` (23), `Redirect` (15). Prefer `Weiterleitung(en)` for the concept; keep `Anti-Redirect` only as the mode name.
   - `ru`: `редирект` (42) vs `перенаправление` (5). Standardise on `редирект`.
   - `vi`: tab `Đổi hướng` vs `chuyển hướng` elsewhere. Use `Chuyển hướng`.
3. **Feature-name drift between tab label and manager title.**
   - `Extractor` tab vs `Export` title: `ja` (`抽出`/`エクスポート`), `ko` (`추출`/`내보내기`), `zh-CN` (`提取`/`导出`), `zh-TW` (`擷取`/`匯出`), `es` (`Extraer`/`Exportar`). Decide whether the feature is "Extract" or "Export" and use one verb in both places (the in-UI header already says "Export").
4. **Freeze terminology.**
   - `ko`: `고정` ("pin/fix") is ambiguous with pinned tabs; consider `동결` or `얼리기`.
   - `fr`: `Gel` / `Mode Gel` is unidiomatic; consider `Verrouillage`/`Figer l'onglet`.
   - `de`: `Einfrieren-` in compound (`Einfrieren- & Anti-Redirect-Regeln`) is awkward; rephrase (`Regeln für Einfrieren und Anti-Redirect`).
5. **Profiles label in `zh-CN`:** `配置` (60 occurrences) reads as "settings/configuration". Use `配置文件` (or `档案`) to disambiguate and match `zh-TW` `設定檔`.
6. **`de` instances title** `Sitzungen` lacks the "manager" element that every other manager title has (`Profilmanager`, `Gestor de sesiones`). Suggest `Sitzungsmanager`.
7. **Register inconsistency across locales:** `fr` uses *vous*, `de` uses *du*, `es` uses *tú*. Both are acceptable, but decide on one product-wide tone (informal is the common choice for browser extensions; `fr` could move to *tu* or stay formal — document the decision in `ROADMAP.md`/i18n guide). 2 stray `tu`-like matches in `fr` were false positives.

### Low priority (polish)

8. `ru` tab label `URL` (should be `Редактор URL` or `URL-редактор` if width allows) and `Блок` (noun form is ambiguous; `Блокировка` fits the title).
9. `fr` tab abbreviation `Redir.` and `Sessions`/`Lot` are very short; verify they do not look like truncation in the 8-tab bar.
10. `es` `Modo Congelar` → `Modo congelación` / `Modo congelado` (noun, not infinitive). `Antirredirección` OK.
11. Full-width vs half-width punctuation is correct in `zh-*` (`（）`, `。`) and `ja` (`（）`); `ko` uses half-width, which is standard.
12. Placeholder text like `{{label}} ({{count}})` is identical in all but `zh-*` — correct.

## 4. What Is Good

- Zero structural defects (keys, placeholders, plurals) — enforced by `scripts/verify-i18n.mjs`.
- Natural, idiomatic phrasing in `vi`, `zh-TW`, `ko`; consistent use of CJK punctuation and spacing around Latin tokens (`URL 编辑器`, `HTTP 網址`).
- Correct Russian plural handling and German noun compounding in most strings.
- Technical terms (`URL`, `HTTP`, `Host`, `Port`, wildcard) handled consistently and not over-translated.
- `Heta` kept as brand; slogan/function names localised as requested.

## 5. Suggested Next Steps

1. Fix finding **#1** (bulk message composition) — the only issue with real grammatical impact.
2. Apply terminology normalisation (#2–#6) in a single pass per locale; run `node scripts/verify-i18n.mjs` and `vitest` afterwards.
3. Add a lightweight `docs`/glossary (`src/locales/GLOSSARY.md`) fixing the canonical term per concept (Instance, Profile, Freeze, Redirect, Extractor/Export, Block, Workspace, Active Tab) per locale to prevent future drift.
4. Request native-speaker review (priority order: `ja`, `ko`, `zh-CN`, `ru`, `de`, `fr`, `es`, `vi`) before publishing each locale to the stores.
5. Manually check the popup tab bar and capsule badges for `ru`, `de`, `fr`, `es` at default popup width for overflow.

## 6. Resolution Status

| Finding | Status |
| --- | --- |
| #1 Bulk message composition | **Fixed.** `common.bulk.addedAll/addedPartial/addedNone` and `*.bulkActionVerb/bulkEntity` removed; each locale now owns full plural sentences in `redirect.toasts.bulkAdded*` and `blockSite.toasts.bulkAdded*`. `formatBulkAddSummary` callbacks no longer take `action`/`entity`. |
| #2 Redirect terminology | **Fixed** (`ja` → リダイレクト, `de` → Weiterleitung, `ru` → редирект, `vi` → Chuyển hướng). |
| #3 Extractor vs Export | **Fixed** in tab labels, shortcut lists and profile scope lists (`ja`, `ko`, `zh-CN`, `zh-TW`, `es`). |
| #4 Freeze terminology | **Fixed** (`ko` → 동결, `fr` → Verrouillage, `de` warning rephrased). |
| #5 `zh-CN` Profiles | **Fixed** (`配置` → `配置文件`). |
| #6 `de` instances title | **Fixed** (`Sitzungsmanager`). |
| #7–#12 | Open (low priority / product decisions). |

Verification after fixes: `verify-i18n` (850 keys), `tsc`, `eslint`, `vitest` (284/284), and Chrome/Edge/Firefox build checks all pass.
