import { ArrowRightLeft } from "lucide-react"
import { useMemo, useState } from "react"

import { applyRedirectRules, type RedirectRule } from "../../core"
import {
  Button,
  EmptyState,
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
      toast.error("Source URL cannot be empty.")
      return
    }

    if (!trimmedTo) {
      toast.error("Target URL cannot be empty.")
      return
    }

    const validation = validateRedirectRule(trimmedFrom, trimmedTo, value)
    if (!validation.valid || !validation.fromUrl || !validation.toUrl) {
      toast.error(validation.error ?? "Invalid rule.")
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
    toast.success(
      `Added redirect rule "${validation.fromUrl} → ${validation.toUrl}".`
    )
  }

  const handleBulkAdd = (text: string, bulkPreservePath = false) => {
    const rows = parseBulkRedirectRules(text)
    if (rows.length === 0) {
      toast.error("No valid redirect rules provided.")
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
      } else if (validation.error?.toLowerCase().includes("already exists")) {
        duplicateList.push(`${row.from}`)
      } else {
        invalidList.push(`${row.from}`)
      }
    })

    syncAndApply(next)

    if (success > 0) {
      toast.success(`Bulk add: Added ${success} redirect rule(s).`)
    }

    if (duplicateList.length > 0) {
      toast.error(
        `Duplicate skipped (${duplicateList.length}): ${duplicateList.slice(0, 3).join(", ")}${duplicateList.length > 3 ? "..." : ""}`
      )
    }

    if (invalidList.length > 0) {
      toast.error(
        `Invalid format (${invalidList.length}): ${invalidList.slice(0, 3).join(", ")}${invalidList.length > 3 ? "..." : ""}`
      )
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
      toast.error(validation.error ?? "Invalid rule.")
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
    toast.success(`Updated rule "${validatedFrom} → ${validatedTo}".`)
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
    const target = updated.find((r) => r.id === id)
    if (target?.enabled === false) {
      toast.info(`Disabled redirect for "${target.fromUrl}".`)
    } else {
      toast.success(`Enabled redirect for "${target?.fromUrl}".`)
    }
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
    const target = updated.find((r) => r.id === id)
    if (target?.preservePath) {
      toast.success(`Enabled path preservation for "${target.fromUrl}".`)
    } else if (target) {
      toast.info(`Disabled path preservation for "${target.fromUrl}".`)
    }
  }

  const handleDelete = async (id: string) => {
    const target = value.find((r) => r.id === id)
    if (!target) return

    const ok = await confirm({
      title: "Remove redirect rule?",
      description: `Are you sure you want to remove rule from "${target.fromUrl}" to "${target.toUrl}"?`,
      confirmLabel: "Remove",
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const updated = value.filter((r) => r.id !== id)
    syncAndApply(updated)
    toast.info(`Removed "${target.fromUrl}".`)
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
      title: `Disable ${enabledSelectedCount} selected redirect rule(s)?`,
      description: `This will pause redirection for ${enabledSelectedCount} currently active selected rule(s).`,
      confirmLabel: "Disable Selected",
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
    toast.info(`Disabled ${res.updatedCount} selected redirect rule(s).`)
  }

  const handleEnableSelected = async () => {
    if (disabledSelectedCount === 0) return

    const ok = await confirm({
      title: `Enable ${disabledSelectedCount} selected redirect rule(s)?`,
      description: `This will re-enable redirection for ${disabledSelectedCount} paused selected rule(s).`,
      confirmLabel: "Enable Selected",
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
    toast.success(`Enabled ${res.updatedCount} selected redirect rule(s).`)
  }

  const handleClearSelected = async () => {
    const count = selection.selectedVisibleCount
    if (count === 0) return

    const ok = await confirm({
      title: `Remove ${count} selected redirect rule(s)?`,
      description: `This will remove ${count} selected redirect rule(s) from your settings.`,
      confirmLabel: "Delete Selected",
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const res = removeRedirectRulesByIds(value, selection.selectedVisibleIds)
    syncAndApply(res.list)
    selection.clearAll()
    toast.info(`Removed ${res.removedCount} selected redirect rule(s).`)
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
            description="Add a redirect pattern above to get started."
            icon={<ArrowRightLeft className="h-5 w-5" />}
            title="No redirect rules yet"
          />
        ) : displayedRules.length === 0 ? (
          <EmptyState
            action={
              <Button
                onClick={() => setSortFilter(DEFAULT_SORT_FILTER)}
                size="sm"
                type="button"
                variant="ghost">
                Reset Filter
              </Button>
            }
            className="py-12"
            description="No redirect rules match the current status filter."
            icon={<ArrowRightLeft className="h-5 w-5" />}
            title="No matching redirect rules"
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
