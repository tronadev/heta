import { ArrowRightLeft } from "lucide-react"
import { useMemo, useState } from "react"

import { applyRedirectRules, type RedirectRule } from "../../core"
import {
  EmptyState,
  useConfirm,
  useDialog,
  useMultiSelect,
  useToast
} from "../../ui"
import { BulkAddRedirectDialog } from "./components/BulkAddRedirectDialog"
import { RedirectAddBar } from "./components/RedirectAddBar"
import { RedirectHeader } from "./components/RedirectHeader"
import { RedirectInfoDialog } from "./components/RedirectInfoDialog"
import { RedirectItem } from "./components/RedirectItem"
import {
  createRedirectRule,
  parseBulkRedirectRules,
  removeRedirectRulesByIds,
  validateRedirectRule
} from "./redirectService"

interface RedirectFeatureProps {
  value: RedirectRule[]
  onChange: (rules: RedirectRule[]) => void | Promise<void>
}

export const RedirectFeature = ({ value, onChange }: RedirectFeatureProps) => {
  const [fromUrl, setFromUrl] = useState("")
  const [toUrl, setToUrl] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingFromUrl, setEditingFromUrl] = useState("")
  const [editingToUrl, setEditingToUrl] = useState("")

  const toast = useToast()
  const confirm = useConfirm()
  const infoDialog = useDialog()
  const bulkAddDialog = useDialog()

  const itemIds = useMemo(() => value.map((rule) => rule.id), [value])
  const selection = useMultiSelect<string>({ itemIds })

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
      createRedirectRule(validation.fromUrl, validation.toUrl)
    ]
    syncAndApply(next)
    setFromUrl("")
    setToUrl("")
    toast.success(
      `Added redirect rule "${validation.fromUrl} → ${validation.toUrl}".`
    )
  }

  const handleBulkAdd = (text: string) => {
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
        next.push(createRedirectRule(validation.fromUrl, validation.toUrl))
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
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditingFromUrl("")
    setEditingToUrl("")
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
            modifiedAt: new Date().toISOString()
          }
        : rule
    )

    syncAndApply(updated)
    setEditingId(null)
    setEditingFromUrl("")
    setEditingToUrl("")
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

  const handleClearSelected = async () => {
    const count = selection.selectedVisibleCount
    if (count === 0) return

    const ok = await confirm({
      title: `Remove ${count} selected redirect rule(s)?`,
      description: `This will remove ${count} selected redirect rule(s) from your settings.`,
      confirmLabel: "Clear Selected",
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

  return (
    <div className="flex h-full flex-col space-y-2">
      <RedirectHeader
        enabledCount={enabledCount}
        onClearSelected={() => void handleClearSelected()}
        onClearSelection={selection.clearVisible}
        onInvertSelection={selection.invertVisible}
        onOpenInfo={infoDialog.onOpen}
        onSelectAll={selection.selectAllVisible}
        selectedCount={selection.selectedVisibleCount}
        totalCount={value.length}
      />

      <RedirectAddBar
        fromUrl={fromUrl}
        onAdd={handleAdd}
        onFromUrlChange={setFromUrl}
        onOpenBulkAdd={bulkAddDialog.onOpen}
        onToUrlChange={setToUrl}
        toUrl={toUrl}
      />

      <div className="min-h-0 flex-1 divide-y divide-heta-border-subtle overflow-y-auto border-t border-heta-border">
        {value.map((rule) => (
          <RedirectItem
            editingFromUrl={editingFromUrl}
            editingToUrl={editingToUrl}
            isEditing={editingId === rule.id}
            key={rule.id}
            onCancelEdit={handleCancelEdit}
            onDelete={(id) => void handleDelete(id)}
            onEditingFromUrlChange={setEditingFromUrl}
            onEditingToUrlChange={setEditingToUrl}
            onSaveEdit={handleSaveEdit}
            onStartEdit={handleStartEdit}
            onToggleEnable={handleToggleEnable}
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
