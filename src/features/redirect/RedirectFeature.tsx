import {
  ArrowRight,
  ArrowRightLeft,
  Check,
  Edit2,
  HelpCircle,
  ListPlus,
  Plus,
  Power,
  Trash2,
  X
} from "lucide-react"
import { useState } from "react"

import {
  applyRedirectRules,
  formatDateTime,
  type RedirectRule
} from "../../core"
import { Button, Card, EmptyState, Input, useConfirm, useDialog, useToast } from "../../ui"
import { BulkAddRedirectDialog } from "./components/BulkAddRedirectDialog"
import { RedirectInfoDialog } from "./components/RedirectInfoDialog"
import {
  createRedirectRule,
  parseBulkRedirectRules,
  validateRedirectRule
} from "./redirectService"

interface RedirectFeatureProps {
  value: RedirectRule[]
  onChange: (rules: RedirectRule[]) => void | Promise<void>
}

const toHref = (value: string): string => {
  if (!value) return "#"
  const v = value.trim()
  if (v.startsWith("http://") || v.startsWith("https://")) return v
  const cleaned = v.replace(/^\*+/, "").replace(/\*+$/, "")
  if (!cleaned) return "#"
  return `https://${cleaned}`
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

  const handleClearAll = async () => {
    if (value.length === 0) return

    const ok = await confirm({
      title: "Clear all redirect rules?",
      description: `This will remove all ${value.length} redirect rule(s) from your settings.`,
      confirmLabel: "Clear All",
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    syncAndApply([])
    toast.info("Cleared all redirect rules.")
  }

  const enabledCount = value.filter((r) => r.enabled !== false).length

  return (
    <Card className="flex h-full flex-col p-3 space-y-2.5">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-slate-800 shrink-0">
            Redirect Manager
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
            title="About Redirect feature"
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
              title="Clear all redirect rules"
              type="button"
              variant="ghost">
              <Trash2 className="h-4 w-4" />
            </Button>
          ) : null}
        </div>
      </div>

      {/* Single-row Add Redirect Rule Inputs (From URL & To URL side-by-side) */}
      <div className="flex items-center gap-1.5">
        <Input
          className="flex-1 h-8 text-xs px-2.5 py-1"
          onChange={(event) => setFromUrl(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault()
              handleAdd()
            }
          }}
          placeholder="From pattern (e.g. *.ads.com)"
          value={fromUrl}
        />
        <Input
          className="flex-1 h-8 text-xs px-2.5 py-1"
          onChange={(event) => setToUrl(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault()
              handleAdd()
            }
          }}
          placeholder="To URL (e.g. google.com)"
          value={toUrl}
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
          onClick={bulkAddDialog.onOpen}
          size="sm"
          title="Add multiple redirect rules (Bulk Add)"
          type="button"
          variant="secondary">
          <ListPlus className="h-4 w-4 text-teal-600" />
        </Button>
      </div>

      {/* Main Expandable Redirect Rules List (Takes full available height) */}
      <div className="flex-1 min-h-0 overflow-y-auto rounded-xl border border-[var(--heta-border)] bg-white/80 p-1.5 space-y-1">
        {value.map((rule) => {
          const isEditing = editingId === rule.id
          const isEnabled = rule.enabled !== false

          return (
            <div
              className={`rounded-lg border px-2.5 py-1.5 transition ${
                isEnabled
                  ? "border-slate-200/80 bg-white hover:border-teal-200 hover:shadow-2xs"
                  : "border-slate-200/60 bg-slate-50/75 opacity-70"
              }`}
              key={rule.id}>
              {isEditing ? (
                <div className="space-y-1.5 py-1">
                  <div className="flex items-center gap-1.5">
                    <Input
                      autoFocus
                      className="flex-1 h-7 text-xs px-2 py-0.5 font-mono"
                      onChange={(e) => setEditingFromUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          handleSaveEdit(rule.id)
                        } else if (e.key === "Escape" || e.key === "`") {
                          e.preventDefault()
                          handleCancelEdit()
                        }
                      }}
                      placeholder="From pattern"
                      value={editingFromUrl}
                    />
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <Input
                      className="flex-1 h-7 text-xs px-2 py-0.5 font-mono"
                      onChange={(e) => setEditingToUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          handleSaveEdit(rule.id)
                        } else if (e.key === "Escape" || e.key === "`") {
                          e.preventDefault()
                          handleCancelEdit()
                        }
                      }}
                      placeholder="To URL"
                      value={editingToUrl}
                    />
                    <Button
                      className="h-7 px-2 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                      onClick={() => handleSaveEdit(rule.id)}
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
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 truncate">
                      <a
                        className={`truncate font-semibold text-xs leading-tight hover:underline ${
                          isEnabled
                            ? "text-slate-800"
                            : "text-slate-500 line-through"
                        }`}
                        href={toHref(rule.fromUrl)}
                        rel="noopener noreferrer"
                        target="_blank"
                        title={rule.fromUrl}>
                        {rule.fromUrl}
                      </a>
                      <ArrowRight className="h-3 w-3 text-slate-400 shrink-0" />
                      <a
                        className={`truncate text-xs leading-tight font-medium hover:underline ${
                          isEnabled
                            ? "text-teal-700"
                            : "text-slate-500 line-through"
                        }`}
                        href={toHref(rule.toUrl)}
                        rel="noopener noreferrer"
                        target="_blank"
                        title={rule.toUrl}>
                        {rule.toUrl}
                      </a>
                    </div>
                    <p className="truncate text-[10px] text-slate-400 leading-tight mt-0.5">
                      Modified: {formatDateTime(rule.modifiedAt)}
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
                      onClick={() => handleToggleEnable(rule.id)}
                      title={
                        isEnabled
                          ? "Disable this redirect rule"
                          : "Enable this redirect rule"
                      }
                      type="button">
                      <Power className="h-3 w-3" />
                    </button>

                    {/* Edit Button */}
                    <button
                      className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      onClick={() => handleStartEdit(rule)}
                      title="Edit rule"
                      type="button">
                      <Edit2 className="h-3 w-3" />
                    </button>

                    {/* Delete Button */}
                    <button
                      className="flex h-6 w-6 items-center justify-center rounded-md text-rose-400 transition hover:bg-rose-50 hover:text-rose-600"
                      onClick={() => handleDelete(rule.id)}
                      title="Remove rule"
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
            description="Add a redirect pattern above to get started."
            icon={<ArrowRightLeft className="h-5 w-5" />}
            title="No redirect rules yet"
          />
        ) : null}
      </div>

      {/* Info Dialog */}
      <RedirectInfoDialog onClose={infoDialog.onClose} open={infoDialog.open} />

      {/* Bulk Add Dialog */}
      <BulkAddRedirectDialog
        onAdd={handleBulkAdd}
        onClose={bulkAddDialog.onClose}
        open={bulkAddDialog.open}
      />
    </Card>
  )
}
