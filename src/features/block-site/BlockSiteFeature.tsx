import {
  Ban,
  Check,
  Edit2,
  Globe,
  HelpCircle,
  ListPlus,
  Plus,
  Power,
  Trash2,
  X
} from "lucide-react"
import { useState } from "react"

import {
  applyBlockRules,
  formatDateTime,
  getActiveTab,
  type BlockedDomain
} from "../../core"
import { Button, Card, EmptyState, Input, useConfirm, useDialog, useToast } from "../../ui"
import {
  createBlockedDomain,
  parseBulkDomains,
  validateDomain
} from "./blockSiteService"
import { BlockSiteInfoDialog } from "./components/BlockSiteInfoDialog"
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

  const syncAndApply = (domains: BlockedDomain[]) => {
    void onChange(domains)
    void applyBlockRules(domains)
  }

  const handleAdd = () => {
    const trimmed = domainInput.trim()
    if (!trimmed) {
      toast.error("Domain cannot be empty.")
      return
    }

    const validation = validateDomain(trimmed, value)
    if (!validation.valid || !validation.domain) {
      toast.error(validation.error ?? "Invalid domain.")
      return
    }

    const next = [...value, createBlockedDomain(validation.domain)]
    syncAndApply(next)
    setDomainInput("")
    toast.success(`Blocked "${validation.domain}".`)
  }

  const handleAddActiveDomain = async () => {
    try {
      const activeTab = await getActiveTab()
      const currentUrl = activeTab?.url
      if (!currentUrl || !currentUrl.startsWith("http")) {
        toast.error("Active tab is not a valid HTTP URL.")
        return
      }

      const urlObj = new URL(currentUrl)
      let domain = urlObj.hostname.toLowerCase()
      if (domain.startsWith("www.")) {
        domain = domain.slice(4)
      }

      const validation = validateDomain(domain, value)
      if (!validation.valid || !validation.domain) {
        toast.error(validation.error ?? "Invalid domain.")
        return
      }

      const next = [...value, createBlockedDomain(validation.domain)]
      syncAndApply(next)
      toast.success(`Blocked active site "${validation.domain}".`)
    } catch {
      toast.error("Failed to extract domain from active tab.")
    }
  }

  const handleBulkAdd = (text: string) => {
    const lines = parseBulkDomains(text)
    if (lines.length === 0) {
      toast.error("No valid domains provided.")
      return
    }

    const next = [...value]
    let success = 0
    const duplicateList: string[] = []
    const invalidList: string[] = []

    lines.forEach((item) => {
      const validation = validateDomain(item, next)
      if (validation.valid && validation.domain) {
        next.push(createBlockedDomain(validation.domain))
        success += 1
      } else if (validation.error?.toLowerCase().includes("already exists")) {
        duplicateList.push(item)
      } else {
        invalidList.push(item)
      }
    })

    syncAndApply(next)

    if (success > 0) {
      toast.success(`Bulk add: Blocked ${success} new domain(s).`)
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

  const handleStartEdit = (item: BlockedDomain) => {
    setEditingId(item.id)
    setEditingValue(item.domain)
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditingValue("")
  }

  const handleSaveEdit = (id: string) => {
    const trimmed = editingValue.trim()
    const validation = validateDomain(trimmed, value, id)
    if (!validation.valid || !validation.domain) {
      toast.error(validation.error ?? "Invalid domain.")
      return
    }

    const validatedDomain = validation.domain

    const updated: BlockedDomain[] = value.map((item) =>
      item.id === id
        ? {
            ...item,
            domain: validatedDomain,
            modifiedAt: new Date().toISOString()
          }
        : item
    )

    syncAndApply(updated)
    setEditingId(null)
    setEditingValue("")
    toast.success(`Updated domain to "${validatedDomain}".`)
  }

  const handleToggleEnable = (id: string) => {
    const updated = value.map((item) => {
      if (item.id === id) {
        const nextState = item.enabled === false ? true : false
        return {
          ...item,
          enabled: nextState,
          modifiedAt: new Date().toISOString()
        }
      }
      return item
    })

    syncAndApply(updated)
    const target = updated.find((i) => i.id === id)
    if (target?.enabled === false) {
      toast.info(`Unblocked "${target.domain}".`)
    } else {
      toast.success(`Blocked "${target?.domain}".`)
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

    const updated = value.filter((item) => item.id !== id)
    syncAndApply(updated)
    toast.info(`Removed "${target.domain}".`)
  }

  const handleClearAll = async () => {
    if (value.length === 0) return

    const ok = await confirm({
      title: "Clear all blocked domains?",
      description: `This will remove all ${value.length} domain(s) from the block list and restore normal access.`,
      confirmLabel: "Clear All",
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    syncAndApply([])
    toast.info("Cleared all domains from block list.")
  }

  const enabledCount = value.filter((i) => i.enabled !== false).length

  return (
    <Card className="flex h-full flex-col p-3 space-y-2.5">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-slate-800 shrink-0">
            Block Site Manager
          </h2>

          {/* Dual Capsule Badge */}
          <div className="inline-flex items-center overflow-hidden rounded-full border border-slate-200 bg-slate-50 text-[11px] font-mono shadow-2xs">
            <span className="bg-teal-100/90 px-2 py-0.5 font-bold text-teal-800">
              {enabledCount} active
            </span>
            <span className="px-2 py-0.5 text-slate-500 font-medium">
              {value.length} total
            </span>
          </div>
        </div>

        {/* Top-right action icons */}
        <div className="flex items-center gap-1.5 ml-auto">
          {/* Info Dialog Button */}
          <Button
            className="h-8 w-8 p-0 text-sky-600 bg-sky-50 hover:bg-sky-100 hover:text-sky-700"
            onClick={infoDialog.onOpen}
            size="sm"
            title="About Block Site feature"
            type="button"
            variant="secondary">
            <HelpCircle className="h-4 w-4" />
          </Button>

          {/* Clear List Button */}
          {value.length > 0 ? (
            <Button
              className="h-8 w-8 p-0 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              onClick={handleClearAll}
              size="sm"
              title="Clear all domains"
              type="button"
              variant="ghost">
              <Trash2 className="h-4 w-4" />
            </Button>
          ) : null}
        </div>
      </div>

      {/* Add Domain Input Bar */}
      <div className="flex items-center gap-1.5">
        <Input
          className="flex-1 h-8 text-xs px-2.5 py-1"
          onChange={(event) => setDomainInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault()
              handleAdd()
            }
          }}
          placeholder="Domain to block (e.g. example.com)"
          value={domainInput}
        />
        <Button
          className="h-8 px-2.5 gap-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold shadow-xs"
          onClick={handleAdd}
          size="sm"
          type="button">
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </Button>
        <Button
          className="h-8 w-8 p-0 bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100 hover:text-teal-800"
          onClick={handleAddActiveDomain}
          size="sm"
          title="Block current active site / domain"
          type="button"
          variant="secondary">
          <Globe className="h-4 w-4 text-teal-600" />
        </Button>
        <Button
          className="h-8 w-8 p-0 bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100 hover:text-teal-800"
          onClick={bulkAddDialog.onOpen}
          size="sm"
          title="Add multiple domains (Bulk Add)"
          type="button"
          variant="secondary">
          <ListPlus className="h-4 w-4 text-teal-600" />
        </Button>
      </div>

      {/* Main Expandable Domain List (Takes full available height) */}
      <div className="flex-1 min-h-0 overflow-y-auto rounded-xl border border-[var(--heta-border)] bg-white/80 p-1.5 space-y-1">
        {value.map((item) => {
          const isEditing = editingId === item.id
          const isEnabled = item.enabled !== false

          return (
            <div
              className={`rounded-lg border px-2.5 py-1.5 transition ${
                isEnabled
                  ? "border-slate-200/80 bg-white hover:border-teal-200 hover:shadow-2xs"
                  : "border-slate-200/60 bg-slate-50/75 opacity-70"
              }`}
              key={item.id}>
              {isEditing ? (
                <div className="flex items-center gap-1.5">
                  <Input
                    autoFocus
                    className="flex-1 h-7 text-xs px-2 py-0.5 font-mono"
                    onChange={(e) => setEditingValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        handleSaveEdit(item.id)
                      } else if (e.key === "Escape" || e.key === "`") {
                        e.preventDefault()
                        handleCancelEdit()
                      }
                    }}
                    value={editingValue}
                  />
                  <Button
                    className="h-7 px-2 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                    onClick={() => handleSaveEdit(item.id)}
                    size="sm"
                    title="Save edit"
                    variant="secondary">
                    <Check className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    className="h-7 px-2 text-slate-500 hover:bg-slate-100"
                    onClick={handleCancelEdit}
                    size="sm"
                    title="Cancel edit"
                    variant="ghost">
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate font-semibold text-xs leading-tight ${
                        isEnabled
                          ? "text-slate-800"
                          : "text-slate-500 line-through"
                      }`}>
                      {item.domain}
                    </p>
                    <p className="truncate text-[10px] text-slate-400 leading-tight">
                      Modified: {formatDateTime(item.modifiedAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {/* Toggle Enabled/Disabled Button */}
                    <button
                      className={`flex h-6 w-6 items-center justify-center rounded-md transition ${
                        isEnabled
                          ? "bg-teal-50 text-teal-700 hover:bg-teal-100"
                          : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                      }`}
                      onClick={() => handleToggleEnable(item.id)}
                      title={
                        isEnabled
                          ? "Disable blocking for this domain"
                          : "Enable blocking for this domain"
                      }
                      type="button">
                      <Power className="h-3 w-3" />
                    </button>

                    {/* Edit Button */}
                    <button
                      className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      onClick={() => handleStartEdit(item)}
                      title="Edit domain"
                      type="button">
                      <Edit2 className="h-3 w-3" />
                    </button>

                    {/* Delete Button */}
                    <button
                      className="flex h-6 w-6 items-center justify-center rounded-md text-rose-400 transition hover:bg-rose-50 hover:text-rose-600"
                      onClick={() => handleDelete(item.id)}
                      title="Remove domain"
                      type="button">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}

        {value.length === 0 ? (
          <EmptyState
            className="py-12"
            description="Add a domain above to get started."
            icon={<Ban className="h-5 w-5" />}
            title="No blocked domains yet"
          />
        ) : null}
      </div>

      {/* Info Dialog */}
      <BlockSiteInfoDialog
        onClose={infoDialog.onClose}
        open={infoDialog.open}
      />

      {/* Bulk Add Dialog */}
      <BulkAddDialog
        onAdd={handleBulkAdd}
        onClose={bulkAddDialog.onClose}
        open={bulkAddDialog.open}
      />
    </Card>
  )
}
