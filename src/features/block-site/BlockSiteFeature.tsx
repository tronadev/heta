import { Ban } from "lucide-react"
import { useMemo, useState } from "react"

import {
  extractDomain,
  extractUrlPath,
  getActiveTab,
  type BlockedDomain
} from "../../core"
import {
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
  toggleBlockedDomainEnable,
  updateBlockedDomain
} from "./blockSiteService"
import { BlockSiteAddBar } from "./components/BlockSiteAddBar"
import { BlockSiteHeader } from "./components/BlockSiteHeader"
import { BlockSiteInfoDialog } from "./components/BlockSiteInfoDialog"
import { BlockSiteItem } from "./components/BlockSiteItem"
import { BulkAddDialog } from "./components/BulkAddDialog"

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

  const toast = useToast()
  const confirm = useConfirm()
  const infoDialog = useDialog()
  const bulkAddDialog = useDialog()

  const itemIds = useMemo(() => value.map((item) => item.id), [value])
  const selection = useMultiSelect<string>({ itemIds })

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

  const handleClearSelected = async () => {
    const count = selection.selectedVisibleCount
    if (count === 0) return

    const ok = await confirm({
      title: `Remove ${count} selected domain(s)?`,
      description: `This will remove ${count} selected domain(s) from the block list and restore normal access.`,
      confirmLabel: "Clear Selected",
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

  return (
    <div className="flex h-full flex-col space-y-2">
      <BlockSiteHeader
        enabledCount={enabledCount}
        onClearSelected={() => void handleClearSelected()}
        onClearSelection={selection.clearVisible}
        onInvertSelection={selection.invertVisible}
        onOpenInfo={infoDialog.onOpen}
        onSelectAll={selection.selectAllVisible}
        selectedCount={selection.selectedVisibleCount}
        totalCount={value.length}
      />

      <BlockSiteAddBar
        onAdd={() => void handleAdd()}
        onBlockActiveDomain={() => void handleBlockActiveDomain()}
        onBlockActiveUrlPath={() => void handleBlockActiveUrlPath()}
        onChange={setDomainInput}
        onOpenBulkAdd={bulkAddDialog.onOpen}
        value={domainInput}
      />

      <div className="min-h-0 flex-1 divide-y divide-heta-border-subtle overflow-y-auto border-t border-heta-border">
        {value.map((item) => (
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
