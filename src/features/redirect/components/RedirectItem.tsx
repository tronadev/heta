import { ArrowRight, Check, Edit2, Power, Trash2, X } from "lucide-react"

import { formatDateTime, type RedirectRule } from "../../../core"
import { IconButton, Input } from "../../../ui"

const toHref = (value: string): string => {
  if (!value) return "#"
  const v = value.trim()
  if (v.startsWith("http://") || v.startsWith("https://")) return v
  const cleaned = v.replace(/^\*+/, "").replace(/\*+$/, "")
  if (!cleaned) return "#"
  return `https://${cleaned}`
}

interface RedirectItemProps {
  rule: RedirectRule
  isEditing: boolean
  editingFromUrl: string
  editingToUrl: string
  onEditingFromUrlChange: (value: string) => void
  onEditingToUrlChange: (value: string) => void
  onStartEdit: (rule: RedirectRule) => void
  onCancelEdit: () => void
  onSaveEdit: (id: string) => void
  onToggleEnable: (id: string) => void
  onDelete: (id: string) => void
}

export const RedirectItem = ({
  rule,
  isEditing,
  editingFromUrl,
  editingToUrl,
  onEditingFromUrlChange,
  onEditingToUrlChange,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onToggleEnable,
  onDelete
}: RedirectItemProps) => {
  const isEnabled = rule.enabled !== false

  return (
    <div
      className={`rounded-lg border px-2.5 py-1.5 transition ${
        isEnabled
          ? "border-slate-200/80 bg-white hover:border-teal-200 hover:shadow-2xs"
          : "border-slate-200/60 bg-slate-50/75 opacity-70"
      }`}>
      {isEditing ? (
        <div className="space-y-1.5 py-1">
          <div className="flex items-center gap-1.5">
            <Input
              autoFocus
              className="h-7 flex-1 px-2 py-0.5 font-mono text-xs"
              onChange={(e) => onEditingFromUrlChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  onSaveEdit(rule.id)
                } else if (e.key === "Escape" || e.key === "`") {
                  e.preventDefault()
                  onCancelEdit()
                }
              }}
              placeholder="From pattern"
              value={editingFromUrl}
            />
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <Input
              className="h-7 flex-1 px-2 py-0.5 font-mono text-xs"
              onChange={(e) => onEditingToUrlChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  onSaveEdit(rule.id)
                } else if (e.key === "Escape" || e.key === "`") {
                  e.preventDefault()
                  onCancelEdit()
                }
              }}
              placeholder="To URL"
              value={editingToUrl}
            />
            <IconButton
              onClick={() => onSaveEdit(rule.id)}
              size="xs"
              title="Save edit"
              tone="emerald"
              variant="tinted">
              <Check className="h-3.5 w-3.5" />
            </IconButton>
            <IconButton
              onClick={onCancelEdit}
              size="xs"
              title="Cancel edit"
              tone="neutral"
              variant="ghost">
              <X className="h-3.5 w-3.5" />
            </IconButton>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 truncate">
              <a
                className={`truncate text-xs font-semibold leading-tight hover:underline ${
                  isEnabled ? "text-slate-800" : "text-slate-500 line-through"
                }`}
                href={toHref(rule.fromUrl)}
                rel="noopener noreferrer"
                target="_blank"
                title={rule.fromUrl}>
                {rule.fromUrl}
              </a>
              <ArrowRight className="h-3 w-3 shrink-0 text-slate-400" />
              <a
                className={`truncate text-xs font-medium leading-tight hover:underline ${
                  isEnabled ? "text-teal-700" : "text-slate-500 line-through"
                }`}
                href={toHref(rule.toUrl)}
                rel="noopener noreferrer"
                target="_blank"
                title={rule.toUrl}>
                {rule.toUrl}
              </a>
            </div>
            <p className="mt-0.5 truncate text-[10px] leading-tight text-slate-400">
              Modified: {formatDateTime(rule.modifiedAt)}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <IconButton
              className="h-6 w-6"
              onClick={() => onToggleEnable(rule.id)}
              size="xs"
              title={
                isEnabled
                  ? "Disable this redirect rule"
                  : "Enable this redirect rule"
              }
              tone={isEnabled ? "teal" : "neutral"}
              variant="tinted">
              <Power className="h-3 w-3" />
            </IconButton>

            <IconButton
              className="h-6 w-6 text-slate-400 hover:text-slate-700"
              onClick={() => onStartEdit(rule)}
              size="xs"
              title="Edit rule"
              tone="neutral"
              variant="ghost">
              <Edit2 className="h-3 w-3" />
            </IconButton>

            <IconButton
              className="h-6 w-6 text-rose-400 hover:text-rose-600"
              onClick={() => onDelete(rule.id)}
              size="xs"
              title="Remove rule"
              variant="danger">
              <Trash2 className="h-3 w-3" />
            </IconButton>
          </div>
        </div>
      )}
    </div>
  )
}
