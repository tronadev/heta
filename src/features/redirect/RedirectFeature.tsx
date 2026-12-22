import { ArrowRightLeft } from "lucide-react"
import { useMemo, useState } from "react"

import {
  applyRedirectRules,
  resolveLocalizedMessage,
  type RedirectRule
} from "../../core"
import { useTranslation } from "../../core/i18n/react"
import {
  Button,
  EmptyState,
  formatBulkAddSummary,
  useConfirm,
  useDialog,
  useMultiSelect,
  useToast
} from "../../ui"
import { BulkAddRedirectDialog } from "./components/BulkAddRedirectDialog"
import {
  RedirectAddBar,
  type RedirectSortFilter
} from "./components/RedirectAddBar"
import { RedirectHeader } from "./components/RedirectHeader"
import { RedirectInfoDialog } from "./components/RedirectInfoDialog"
import { RedirectItem } from "./components/RedirectItem"
import {
  createRedirectRule,
  parseBulkRedirectRules,
  removeRedirectRulesByIds,
  setRedirectRulesEnabledByIds,
  validateRedirectRule
} from "./redirectService"

const DEFAULT_SORT_FILTER: RedirectSortFilter = {
  sortBy: "date",
  sortDir: "desc",
  filter: "all"
}

const getTimestamp = (iso: string): number => {
  const parsed = Date.parse(iso)
  return Number.isNaN(parsed) ? 0 : parsed
}

const normalizeSortableUrl = (value: string): string =>
  value
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .toLowerCase()

interface RedirectFeatureProps {
  value: RedirectRule[]
  onChange: (rules: RedirectRule[]) => void | Promise<void>
}

export const RedirectFeature = ({ value, onChange }: RedirectFeatureProps) => {
  const [fromUrl, setFromUrl] = useState("")
  const [toUrl, setToUrl] = useState("")
  const [preservePath, setPreservePath] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingFromUrl, setEditingFromUrl] = useState("")
  const [editingToUrl, setEditingToUrl] = useState("")
  const [editingPreservePath, setEditingPreservePath] = useState(false)
  const [sortFilter, setSortFilter] =
    useState<RedirectSortFilter>(DEFAULT_SORT_FILTER)

  const { t, tPlural } = useTranslation()
  const toast = useToast()
  const confirm = useConfirm()
  const infoDialog = useDialog()
  const bulkAddDialog = useDialog()

  const displayedRules = useMemo(() => {
    const filtered = value.filter((rule) => {
      const isEnabled = rule.enabled !== false
      if (sortFilter.filter === "enabled") return isEnabled
      if (sortFilter.filter === "disabled") return !isEnabled
      return true
    })

    const direction = sortFilter.sortDir === "asc" ? 1 : -1
    return [...filtered].sort((a, b) => {
      if (sortFilter.sortBy === "source") {
        return (
          normalizeSortableUrl(a.fromUrl).localeCompare(
            normalizeSortableUrl(b.fromUrl),
            undefined,
            { sensitivity: "base" }
          ) * direction
        )
      }
      if (sortFilter.sortBy === "target") {
        return (
          normalizeSortableUrl(a.toUrl).localeCompare(
            normalizeSortableUrl(b.toUrl),
            undefined,
            { sensitivity: "base" }
          ) * direction
        )
      }
      if (sortFilter.sortBy === "date") {
        return (
          (getTimestamp(a.modifiedAt) - getTimestamp(b.modifiedAt)) * direction
        )
      }
      const statusA = a.enabled !== false ? 0 : 1
      const statusB = b.enabled !== false ? 0 : 1
      return (statusA - statusB) * direction
    })
  }, [sortFilter, value])

  const itemIds = useMemo(() => value.map((rule) => rule.id), [value])
  const visibleIds = useMemo(
    () => displayedRules.map((rule) => rule.id),
    [displayedRules]
  )
  const selection = useMultiSelect<string>({ itemIds, visibleIds })

  const syncAndApply = (nextRules: RedirectRule[]) => {
    void onChange(nextRules)
    void applyRedirectRules(nextRules)
  }

  const handleAdd = () => {
    const trimmedFrom = fromUrl.trim()
    const trimmedTo = toUrl.trim()

    if (!trimmedFrom) {
      toast.error(t("redirect.toasts.emptySource"))
      return
    }

    if (!trimmedTo) {
      toast.error(t("redirect.toasts.emptyTarget"))
      return
    }

    const validation = validateRedirectRule(trimmedFrom, trimmedTo, value)
    if (!validation.valid || !validation.fromUrl || !validation.toUrl) {
      toast.error(
        resolveLocalizedMessage(
          validation,
          t,
          t("redirect.toasts.invalidRule")
        )
      )
      return
    }

    const next = [
      ...value,
      createRedirectRule(validation.fromUrl, validation.toUrl, preservePath)
    ]
    syncAndApply(next)
    setFromUrl("")
    setToUrl("")
    setPreservePath(false)
  }

  const handleBulkAdd = (text: string, bulkPreservePath = false) => {
    const rows = parseBulkRedirectRules(text)
    if (rows.length === 0) {
      toast.error(t("redirect.toasts.noValidRules"))
      return
    }

    const next = [...value]
    let success = 0
    const duplicateList: string[] = []
    const invalidList: string[] = []

    rows.forEach((row) => {
      const validation = validateRedirectRule(row.from, row.to, next)
      if (validation.valid && validation.fromUrl && validation.toUrl) {
        next.push(
          createRedirectRule(
            validation.fromUrl,
            validation.toUrl,
            bulkPreservePath
          )
        )
        success += 1
      } else if (validation.reason === "duplicate") {
        duplicateList.push(`${row.from}`)
      } else {
        invalidList.push(`${row.from}`)
      }
    })

    syncAndApply(next)

    const summary = formatBulkAddSummary({
      actionVerb: t("redirect.toasts.bulkActionVerb"),
      entityLabel: t("redirect.toasts.bulkEntity"),
      addedCount: success,
      duplicateCount: duplicateList.length,
      invalidCount: invalidList.length,
      labels: {
        formatDuplicate: (count) => tPlural("common.bulk.duplicates", count),
        formatInvalid: (count) => t("common.bulk.invalid", { count }),
        formatAllAdded: (action, count, entity) =>
          t("common.bulk.addedAll", { action, count, entity }),
        formatPartialAdded: (action, count, skipped) =>
          t("common.bulk.addedPartial", { action, count, skipped }),
        formatNoneAdded: (entity, skipped) =>
          t("common.bulk.addedNone", { entity, skipped })
      }
    })
    if (summary) {
      toast.show(summary.message, summary.tone)
    }
  }

  const handleStartEdit = (rule: RedirectRule) => {
    setEditingId(rule.id)
    setEditingFromUrl(rule.fromUrl)
    setEditingToUrl(rule.toUrl)
    setEditingPreservePath(rule.preservePath === true)
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditingFromUrl("")
    setEditingToUrl("")
    setEditingPreservePath(false)
  }

  const handleSaveEdit = (id: string) => {
    const validation = validateRedirectRule(
      editingFromUrl,
      editingToUrl,
      value,
      id
    )

    if (!validation.valid || !validation.fromUrl || !validation.toUrl) {
      toast.error(
        resolveLocalizedMessage(
          validation,
          t,
          t("redirect.toasts.invalidRule")
        )
      )
      return
    }

    const validatedFrom = validation.fromUrl
    const validatedTo = validation.toUrl

    const updated: RedirectRule[] = value.map((rule) =>
      rule.id === id
        ? {
            ...rule,
            fromUrl: validatedFrom,
            toUrl: validatedTo,
            preservePath: editingPreservePath ? true : undefined,
            modifiedAt: new Date().toISOString()
          }
        : rule
    )

    syncAndApply(updated)
    setEditingId(null)
    setEditingFromUrl("")
    setEditingToUrl("")
    setEditingPreservePath(false)
  }

  const handleToggleEnable = (id: string) => {
    const updated = value.map((rule) => {
      if (rule.id === id) {
        const nextState = rule.enabled === false ? true : false
        return {
          ...rule,
          enabled: nextState,
          modifiedAt: new Date().toISOString()
        }
      }
      return rule
    })

    syncAndApply(updated)
  }

  const handleTogglePreservePath = (id: string) => {
    const updated = value.map((rule) => {
      if (rule.id === id) {
        const nextPreserve = rule.preservePath !== true
        return {
          ...rule,
          preservePath: nextPreserve ? true : undefined,
          modifiedAt: new Date().toISOString()
        }
      }
      return rule
    })

    syncAndApply(updated)
  }

  const handleDelete = async (id: string) => {
    const target = value.find((r) => r.id === id)
    if (!target) return

    const ok = await confirm({
      title: t("redirect.confirm.removeTitle"),
      description: t("redirect.confirm.removeDescription", {
        fromUrl: target.fromUrl,
        toUrl: target.toUrl
      }),
      confirmLabel: t("common.actions.remove"),
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const updated = value.filter((r) => r.id !== id)
    syncAndApply(updated)
  }

  const { enabledSelectedCount, disabledSelectedCount } = useMemo(() => {
    const selectedSet = new Set(selection.selectedVisibleIds)
    let enabled = 0
    let disabled = 0
    for (const rule of value) {
      if (!selectedSet.has(rule.id)) continue
      if (rule.enabled === false) disabled += 1
      else enabled += 1
    }
    return { enabledSelectedCount: enabled, disabledSelectedCount: disabled }
  }, [selection.selectedVisibleIds, value])

  const handleDisableSelected = async () => {
    if (enabledSelectedCount === 0) return

    const ok = await confirm({
      title: t("redirect.confirm.disableSelectedTitle", {
        count: enabledSelectedCount
      }),
      description: t("redirect.confirm.disableSelectedDescription", {
        count: enabledSelectedCount
      }),
      confirmLabel: t("common.actions.disableSelectedConfirm"),
      variant: "warning",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const res = setRedirectRulesEnabledByIds(
      value,
      selection.selectedVisibleIds,
      false
    )
    if (res.updatedCount > 0) {
      syncAndApply(res.list)
    }
  }

  const handleEnableSelected = async () => {
    if (disabledSelectedCount === 0) return

    const ok = await confirm({
      title: t("redirect.confirm.enableSelectedTitle", {
        count: disabledSelectedCount
      }),
      description: t("redirect.confirm.enableSelectedDescription", {
        count: disabledSelectedCount
      }),
      confirmLabel: t("common.actions.enableSelectedConfirm"),
      variant: "primary",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const res = setRedirectRulesEnabledByIds(
      value,
      selection.selectedVisibleIds,
      true
    )
    if (res.updatedCount > 0) {
      syncAndApply(res.list)
    }
  }

  const handleClearSelected = async () => {
    const count = selection.selectedVisibleCount
    if (count === 0) return

    const ok = await confirm({
      title: t("redirect.confirm.deleteSelectedTitle", { count }),
      description: t("redirect.confirm.deleteSelectedDescription", { count }),
      confirmLabel: t("common.actions.deleteSelectedConfirm"),
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const res = removeRedirectRulesByIds(value, selection.selectedVisibleIds)
    syncAndApply(res.list)
    selection.clearAll()
  }

  const enabledCount = value.filter((r) => r.enabled !== false).length
  const statusCounts = {
    all: value.length,
    enabled: enabledCount,
    disabled: value.length - enabledCount
  }

  return (
    <div className="flex h-full flex-col space-y-2">
      <RedirectHeader
        disabledSelectedCount={disabledSelectedCount}
        enabledCount={enabledCount}
        enabledSelectedCount={enabledSelectedCount}
        onClearSelected={() => void handleClearSelected()}
        onClearSelection={selection.clearVisible}
        onDisableSelected={() => void handleDisableSelected()}
        onEnableSelected={() => void handleEnableSelected()}
        onInvertSelection={selection.invertVisible}
        onOpenInfo={infoDialog.onOpen}
        onSelectAll={selection.selectAllVisible}
        selectedCount={selection.selectedVisibleCount}
        totalCount={value.length}
        visibleCount={displayedRules.length}
      />

      <RedirectAddBar
        defaultSortFilter={DEFAULT_SORT_FILTER}
        fromUrl={fromUrl}
        onAdd={handleAdd}
        onFromUrlChange={setFromUrl}
        onOpenBulkAdd={bulkAddDialog.onOpen}
        onPreservePathChange={setPreservePath}
        onSortFilterChange={setSortFilter}
        onToUrlChange={setToUrl}
        preservePath={preservePath}
        sortFilter={sortFilter}
        statusCounts={statusCounts}
        toUrl={toUrl}
      />

      <div className="min-h-0 flex-1 divide-y divide-heta-border-subtle overflow-y-auto border-t border-heta-border">
        {displayedRules.map((rule) => (
          <RedirectItem
            editingFromUrl={editingFromUrl}
            editingPreservePath={editingPreservePath}
            editingToUrl={editingToUrl}
            isEditing={editingId === rule.id}
            key={rule.id}
            onCancelEdit={handleCancelEdit}
            onDelete={(id) => void handleDelete(id)}
            onEditingFromUrlChange={setEditingFromUrl}
            onEditingPreservePathChange={setEditingPreservePath}
            onEditingToUrlChange={setEditingToUrl}
            onSaveEdit={handleSaveEdit}
            onStartEdit={handleStartEdit}
            onToggleEnable={handleToggleEnable}
            onTogglePreservePath={handleTogglePreservePath}
            onToggleSelect={selection.toggleOne}
            rule={rule}
            selected={selection.isSelected(rule.id)}
          />
        ))}

        {value.length === 0 ? (
          <EmptyState
            className="py-12"
            description={t("redirect.empty.description")}
            icon={<ArrowRightLeft className="h-5 w-5" />}
            title={t("redirect.empty.title")}
          />
        ) : displayedRules.length === 0 ? (
          <EmptyState
            action={
              <Button
                onClick={() => setSortFilter(DEFAULT_SORT_FILTER)}
                size="sm"
                type="button"
                variant="ghost">
                {t("common.actions.resetFilter")}
              </Button>
            }
            className="py-12"
            description={t("redirect.empty.noMatchDescription")}
            icon={<ArrowRightLeft className="h-5 w-5" />}
            title={t("redirect.empty.noMatchTitle")}
          />
        ) : null}
      </div>

      <RedirectInfoDialog onClose={infoDialog.onClose} open={infoDialog.open} />

      <BulkAddRedirectDialog
        onAdd={handleBulkAdd}
        onClose={bulkAddDialog.onClose}
        open={bulkAddDialog.open}
      />
    </div>
  )
}
