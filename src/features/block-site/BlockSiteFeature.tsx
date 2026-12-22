import { Ban } from "lucide-react"
import { useMemo, useState } from "react"

import {
  extractDomain,
  extractUrlPath,
  getActiveTab,
  resolveLocalizedMessage,
  type BlockedDomain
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
import {
  addMultipleBlockedDomains,
  addSingleBlockedDomain,
  deleteBlockedDomain,
  deleteMultipleBlockedDomains,
  parseBulkDomains,
  setMultipleBlockedDomainsEnabled,
  toggleBlockedDomainEnable,
  updateBlockedDomain
} from "./blockSiteService"
import {
  BlockSiteAddBar,
  type BlockSiteSortFilter
} from "./components/BlockSiteAddBar"
import { BlockSiteHeader } from "./components/BlockSiteHeader"
import { BlockSiteInfoDialog } from "./components/BlockSiteInfoDialog"
import { BlockSiteItem } from "./components/BlockSiteItem"
import { BulkAddDialog } from "./components/BulkAddDialog"

const DEFAULT_SORT_FILTER: BlockSiteSortFilter = {
  sortBy: "date",
  sortDir: "desc",
  filter: "all"
}

const getTimestamp = (iso: string): number => {
  const parsed = Date.parse(iso)
  return Number.isNaN(parsed) ? 0 : parsed
}

interface BlockSiteFeatureProps {
  value: BlockedDomain[]
  onChange: (domains: BlockedDomain[]) => void | Promise<void>
}

export const BlockSiteFeature = ({
  value,
  onChange
}: BlockSiteFeatureProps) => {
  const [domainInput, setDomainInput] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingValue, setEditingValue] = useState("")
  const [sortFilter, setSortFilter] =
    useState<BlockSiteSortFilter>(DEFAULT_SORT_FILTER)

  const { t, tPlural } = useTranslation()
  const toast = useToast()
  const confirm = useConfirm()
  const infoDialog = useDialog()
  const bulkAddDialog = useDialog()

  const displayedDomains = useMemo(() => {
    const filtered = value.filter((item) => {
      const isEnabled = item.enabled !== false
      if (sortFilter.filter === "enabled") return isEnabled
      if (sortFilter.filter === "disabled") return !isEnabled
      return true
    })

    const direction = sortFilter.sortDir === "asc" ? 1 : -1
    return [...filtered].sort((a, b) => {
      if (sortFilter.sortBy === "name") {
        return (
          a.domain.localeCompare(b.domain, undefined, { sensitivity: "base" }) *
          direction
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

  const itemIds = useMemo(() => value.map((item) => item.id), [value])
  const visibleIds = useMemo(
    () => displayedDomains.map((item) => item.id),
    [displayedDomains]
  )
  const selection = useMultiSelect<string>({ itemIds, visibleIds })

  const handleAdd = async () => {
    const res = await addSingleBlockedDomain(domainInput, value)
    if (!res.success) {
      toast.error(
        resolveLocalizedMessage(res, t, t("blockSite.toasts.invalidPattern"))
      )
      return
    }

    void onChange(res.list)
    setDomainInput("")
  }

  const handleBlockActiveDomain = async () => {
    try {
      const activeTab = await getActiveTab()
      const currentUrl = activeTab?.url
      if (!currentUrl || !currentUrl.startsWith("http")) {
        toast.error(t("blockSite.toasts.invalidActiveTab"))
        return
      }

      const domain = extractDomain(currentUrl)
      if (!domain) {
        toast.error(t("blockSite.toasts.extractDomainFailed"))
        return
      }

      const res = await addSingleBlockedDomain(domain, value)
      if (!res.success) {
        toast.error(
          resolveLocalizedMessage(res, t, t("blockSite.toasts.invalidDomain"))
        )
        return
      }

      void onChange(res.list)
      toast.success(
        t("blockSite.toasts.blockedDomain", { domain: res.domain ?? domain })
      )
    } catch {
      toast.error(t("blockSite.toasts.extractDomainFailed"))
    }
  }

  const handleBlockActiveUrlPath = async () => {
    try {
      const activeTab = await getActiveTab()
      const currentUrl = activeTab?.url
      if (!currentUrl || !currentUrl.startsWith("http")) {
        toast.error(t("blockSite.toasts.invalidActiveTab"))
        return
      }

      const urlPath = extractUrlPath(currentUrl)
      if (!urlPath) {
        toast.error(t("blockSite.toasts.extractPathFailed"))
        return
      }

      const res = await addSingleBlockedDomain(urlPath, value)
      if (!res.success) {
        toast.error(
          resolveLocalizedMessage(res, t, t("blockSite.toasts.invalidPattern"))
        )
        return
      }

      void onChange(res.list)
      toast.success(
        t("blockSite.toasts.blockedPath", { path: res.domain ?? urlPath })
      )
    } catch {
      toast.error(t("blockSite.toasts.extractPathFailed"))
    }
  }

  const handleBulkAdd = async (text: string) => {
    const lines = parseBulkDomains(text)
    if (lines.length === 0) {
      toast.error(t("blockSite.toasts.noValidDomains"))
      return
    }

    const res = await addMultipleBlockedDomains(lines, value)
    void onChange(res.list)

    const summary = formatBulkAddSummary({
      actionVerb: t("blockSite.toasts.bulkActionVerb"),
      entityLabel: t("blockSite.toasts.bulkEntity"),
      addedCount: res.successCount,
      duplicateCount: res.duplicates.length,
      invalidCount: res.invalids.length,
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

  const handleStartEdit = (item: BlockedDomain) => {
    setEditingId(item.id)
    setEditingValue(item.domain)
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditingValue("")
  }

  const handleSaveEdit = async (id: string) => {
    const res = await updateBlockedDomain(id, editingValue, value)
    if (!res.success) {
      toast.error(
        resolveLocalizedMessage(res, t, t("blockSite.toasts.invalidDomain"))
      )
      return
    }

    void onChange(res.list)
    setEditingId(null)
    setEditingValue("")
  }

  const handleToggleEnable = async (id: string) => {
    const res = await toggleBlockedDomainEnable(id, value)
    void onChange(res.list)
  }

  const handleDelete = async (id: string) => {
    const target = value.find((i) => i.id === id)
    if (!target) return

    const ok = await confirm({
      title: t("blockSite.confirm.removeTitle"),
      description: t("blockSite.confirm.removeDescription", {
        domain: target.domain
      }),
      confirmLabel: t("common.actions.remove"),
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const res = await deleteBlockedDomain(id, value)
    void onChange(res.list)
  }

  const { enabledSelectedCount, disabledSelectedCount } = useMemo(() => {
    const selectedSet = new Set(selection.selectedVisibleIds)
    let enabled = 0
    let disabled = 0
    for (const item of value) {
      if (!selectedSet.has(item.id)) continue
      if (item.enabled === false) disabled += 1
      else enabled += 1
    }
    return { enabledSelectedCount: enabled, disabledSelectedCount: disabled }
  }, [selection.selectedVisibleIds, value])

  const handleDisableSelected = async () => {
    if (enabledSelectedCount === 0) return

    const ok = await confirm({
      title: t("blockSite.confirm.disableSelectedTitle", {
        count: enabledSelectedCount
      }),
      description: t("blockSite.confirm.disableSelectedDescription", {
        count: enabledSelectedCount
      }),
      confirmLabel: t("common.actions.disableSelectedConfirm"),
      variant: "warning",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const res = await setMultipleBlockedDomainsEnabled(
      selection.selectedVisibleIds,
      false,
      value
    )
    void onChange(res.list)
  }

  const handleEnableSelected = async () => {
    if (disabledSelectedCount === 0) return

    const ok = await confirm({
      title: t("blockSite.confirm.enableSelectedTitle", {
        count: disabledSelectedCount
      }),
      description: t("blockSite.confirm.enableSelectedDescription", {
        count: disabledSelectedCount
      }),
      confirmLabel: t("common.actions.enableSelectedConfirm"),
      variant: "primary",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const res = await setMultipleBlockedDomainsEnabled(
      selection.selectedVisibleIds,
      true,
      value
    )
    void onChange(res.list)
  }

  const handleClearSelected = async () => {
    const count = selection.selectedVisibleCount
    if (count === 0) return

    const ok = await confirm({
      title: t("blockSite.confirm.deleteSelectedTitle", { count }),
      description: t("blockSite.confirm.deleteSelectedDescription", { count }),
      confirmLabel: t("common.actions.deleteSelectedConfirm"),
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const res = await deleteMultipleBlockedDomains(
      selection.selectedVisibleIds,
      value
    )
    void onChange(res.list)
    selection.clearAll()
  }

  const enabledCount = value.filter((i) => i.enabled !== false).length
  const statusCounts = {
    all: value.length,
    enabled: enabledCount,
    disabled: value.length - enabledCount
  }

  return (
    <div className="flex h-full flex-col space-y-2">
      <BlockSiteHeader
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
        visibleCount={displayedDomains.length}
      />

      <BlockSiteAddBar
        defaultSortFilter={DEFAULT_SORT_FILTER}
        onAdd={() => void handleAdd()}
        onBlockActiveDomain={() => void handleBlockActiveDomain()}
        onBlockActiveUrlPath={() => void handleBlockActiveUrlPath()}
        onChange={setDomainInput}
        onOpenBulkAdd={bulkAddDialog.onOpen}
        onSortFilterChange={setSortFilter}
        sortFilter={sortFilter}
        statusCounts={statusCounts}
        value={domainInput}
      />

      <div className="min-h-0 flex-1 divide-y divide-heta-border-subtle overflow-y-auto border-t border-heta-border">
        {displayedDomains.map((item) => (
          <BlockSiteItem
            editingValue={editingValue}
            isEditing={editingId === item.id}
            item={item}
            key={item.id}
            onCancelEdit={handleCancelEdit}
            onDelete={(id) => void handleDelete(id)}
            onEditingValueChange={setEditingValue}
            onSaveEdit={(id) => void handleSaveEdit(id)}
            onStartEdit={handleStartEdit}
            onToggleEnable={(id) => void handleToggleEnable(id)}
            onToggleSelect={selection.toggleOne}
            selected={selection.isSelected(item.id)}
          />
        ))}

        {value.length === 0 ? (
          <EmptyState
            className="py-12"
            description={t("blockSite.empty.description")}
            icon={<Ban className="h-5 w-5" />}
            title={t("blockSite.empty.title")}
          />
        ) : displayedDomains.length === 0 ? (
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
            description={t("blockSite.empty.noMatchDescription")}
            icon={<Ban className="h-5 w-5" />}
            title={t("blockSite.empty.noMatchTitle")}
          />
        ) : null}
      </div>

      <BlockSiteInfoDialog
        onClose={infoDialog.onClose}
        open={infoDialog.open}
      />

      <BulkAddDialog
        onAdd={(text) => void handleBulkAdd(text)}
        onClose={bulkAddDialog.onClose}
        open={bulkAddDialog.open}
      />
    </div>
  )
}
