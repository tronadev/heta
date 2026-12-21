import { Ban } from "lucide-react"
import { useMemo, useState } from "react"

import {
  extractDomain,
  extractUrlPath,
  getActiveTab,
  type BlockedDomain
} from "../../core"
import {
  Button,
  EmptyState,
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
      toast.error(res.error ?? "Invalid domain or URL pattern.")
      return
    }

    void onChange(res.list)
    setDomainInput("")
    toast.success(`Blocked "${res.domain}".`)
  }

  const handleBlockActiveDomain = async () => {
    try {
      const activeTab = await getActiveTab()
      const currentUrl = activeTab?.url
      if (!currentUrl || !currentUrl.startsWith("http")) {
        toast.error("Active tab is not a valid HTTP URL.")
        return
      }

      const domain = extractDomain(currentUrl)
      if (!domain) {
        toast.error("Failed to extract domain from active tab.")
        return
      }

      const res = await addSingleBlockedDomain(domain, value)
      if (!res.success) {
        toast.error(res.error ?? "Invalid domain.")
        return
      }

      void onChange(res.list)
      toast.success(`Blocked domain "${res.domain}".`)
    } catch {
      toast.error("Failed to extract domain from active tab.")
    }
  }

  const handleBlockActiveUrlPath = async () => {
    try {
      const activeTab = await getActiveTab()
      const currentUrl = activeTab?.url
      if (!currentUrl || !currentUrl.startsWith("http")) {
        toast.error("Active tab is not a valid HTTP URL.")
        return
      }

      const urlPath = extractUrlPath(currentUrl)
      if (!urlPath) {
        toast.error("Failed to extract URL path from active tab.")
        return
      }

      const res = await addSingleBlockedDomain(urlPath, value)
      if (!res.success) {
        toast.error(res.error ?? "Invalid URL pattern.")
        return
      }

      void onChange(res.list)
      toast.success(`Blocked URL path "${res.domain}".`)
    } catch {
      toast.error("Failed to extract URL path from active tab.")
    }
  }

  const handleBulkAdd = async (text: string) => {
    const lines = parseBulkDomains(text)
    if (lines.length === 0) {
      toast.error("No valid domains provided.")
      return
    }

    const res = await addMultipleBlockedDomains(lines, value)
    void onChange(res.list)

    if (res.successCount > 0) {
      toast.success(`Bulk add: Blocked ${res.successCount} new domain(s).`)
    }

    if (res.duplicates.length > 0) {
      toast.error(
        `Duplicate skipped (${res.duplicates.length}): ${res.duplicates.slice(0, 3).join(", ")}${res.duplicates.length > 3 ? "..." : ""}`
      )
    }

    if (res.invalids.length > 0) {
      toast.error(
        `Invalid format (${res.invalids.length}): ${res.invalids.slice(0, 3).join(", ")}${res.invalids.length > 3 ? "..." : ""}`
      )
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
      toast.error(res.error ?? "Invalid domain.")
      return
    }

    void onChange(res.list)
    setEditingId(null)
    setEditingValue("")
    toast.success(`Updated domain to "${res.domain}".`)
  }

  const handleToggleEnable = async (id: string) => {
    const res = await toggleBlockedDomainEnable(id, value)
    void onChange(res.list)

    if (res.target?.enabled === false) {
      toast.info(`Unblocked "${res.target.domain}".`)
    } else {
      toast.success(`Blocked "${res.target?.domain}".`)
    }
  }

  const handleDelete = async (id: string) => {
    const target = value.find((i) => i.id === id)
    if (!target) return

    const ok = await confirm({
      title: "Remove blocked domain?",
      description: `Are you sure you want to unblock and remove "${target.domain}"?`,
      confirmLabel: "Remove",
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const res = await deleteBlockedDomain(id, value)
    void onChange(res.list)
    toast.info(`Removed "${target.domain}".`)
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
      title: `Disable ${enabledSelectedCount} selected domain(s)?`,
      description: `This will pause blocking for ${enabledSelectedCount} currently active selected domain(s).`,
      confirmLabel: "Disable Selected",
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
    toast.info(`Disabled ${res.updatedCount} selected domain(s).`)
  }

  const handleEnableSelected = async () => {
    if (disabledSelectedCount === 0) return

    const ok = await confirm({
      title: `Enable ${disabledSelectedCount} selected domain(s)?`,
      description: `This will re-enable blocking for ${disabledSelectedCount} paused selected domain(s).`,
      confirmLabel: "Enable Selected",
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
    toast.success(`Enabled ${res.updatedCount} selected domain(s).`)
  }

  const handleClearSelected = async () => {
    const count = selection.selectedVisibleCount
    if (count === 0) return

    const ok = await confirm({
      title: `Remove ${count} selected domain(s)?`,
      description: `This will remove ${count} selected domain(s) from the block list and restore normal access.`,
      confirmLabel: "Delete Selected",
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
    toast.info(`Removed ${res.removedCount} selected domain(s).`)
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
            description="Add a domain above to get started."
            icon={<Ban className="h-5 w-5" />}
            title="No blocked domains yet"
          />
        ) : displayedDomains.length === 0 ? (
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
            description="No domains match the current status filter."
            icon={<Ban className="h-5 w-5" />}
            title="No matching domains"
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
