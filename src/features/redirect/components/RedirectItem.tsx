import {
  ArrowRight,
  Check,
  CornerDownRight,
  Edit2,
  Power,
  Trash2,
  X
} from "lucide-react"

import { formatDateTime, type RedirectRule } from "../../../core"
import { Badge, Checkbox, IconButton, Input } from "../../../ui"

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
  selected: boolean
  isEditing: boolean
  editingFromUrl: string
  editingToUrl: string
  editingPreservePath: boolean
  onToggleSelect: (id: string, checked: boolean) => void
  onEditingFromUrlChange: (value: string) => void
  onEditingToUrlChange: (value: string) => void
  onEditingPreservePathChange: (next: boolean) => void
  onStartEdit: (rule: RedirectRule) => void
  onCancelEdit: () => void
  onSaveEdit: (id: string) => void
  onToggleEnable: (id: string) => void
  onTogglePreservePath: (id: string) => void
  onDelete: (id: string) => void
}

export const RedirectItem = ({
  rule,
  selected,
  isEditing,
  editingFromUrl,
  editingToUrl,
  editingPreservePath,
  onToggleSelect,
  onEditingFromUrlChange,
  onEditingToUrlChange,
  onEditingPreservePathChange,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onToggleEnable,
  onTogglePreservePath,
  onDelete
}: RedirectItemProps) => {
  const isEnabled = rule.enabled !== false
  const isPreservePath = rule.preservePath === true

  return (
    <div
      className={`group px-1 py-2 transition ${
        selected && !isEditing
          ? "bg-heta-primary-soft/40"
          : isEnabled
            ? "hover:bg-heta-surface-subtle/60"
            : "opacity-60"
      }`}>
      {isEditing ? (
        <div className="flex items-center gap-1.5 py-0.5">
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
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-heta-muted" />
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
            aria-label="Preserve path and query"
            aria-pressed={editingPreservePath}
            onClick={() => onEditingPreservePathChange(!editingPreservePath)}
            size="xs"
            title={
              editingPreservePath
                ? "Preserve path, query & hash: ON"
                : "Preserve path, query & hash: OFF"
            }
            tone={editingPreservePath ? "teal" : "neutral"}
            variant="outline">
            <CornerDownRight className="h-3.5 w-3.5" />
          </IconButton>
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
      ) : (
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <Checkbox
              aria-label={`Select ${rule.fromUrl}`}
              checked={selected}
              containerClassName="shrink-0"
              label=""
              onChange={(e) => onToggleSelect(rule.id, e.target.checked)}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 truncate">
                <a
                  className={`truncate text-xs font-semibold leading-tight hover:underline ${
                    isEnabled ? "text-heta-text" : "text-heta-muted line-through"
                  }`}
                  href={toHref(rule.fromUrl)}
                  rel="noopener noreferrer"
                  target="_blank"
                  title={rule.fromUrl}>
                  {rule.fromUrl}
                </a>
                <ArrowRight className="h-3 w-3 shrink-0 text-heta-muted" />
                <a
                  className={`truncate text-xs font-medium leading-tight hover:underline ${
                    isEnabled
                      ? "text-heta-accent"
                      : "text-heta-muted line-through"
                  }`}
                  href={toHref(rule.toUrl)}
                  rel="noopener noreferrer"
                  target="_blank"
                  title={rule.toUrl}>
                  {rule.toUrl}
                </a>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <p className="truncate text-[10px] leading-tight text-heta-muted">
                  Modified: {formatDateTime(rule.modifiedAt)}
                </p>
                {rule.preservePath ? (
                  <Badge className="bg-heta-primary-soft px-1.5 py-0 text-[9px] text-heta-accent">
                    keep path
                  </Badge>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <IconButton
              aria-label={
                isPreservePath
                  ? `Disable preserve path for ${rule.fromUrl}`
                  : `Enable preserve path for ${rule.fromUrl}`
              }
              aria-pressed={isPreservePath}
              className={`h-6 w-6 transition-opacity ${
                isPreservePath
                  ? "opacity-100"
                  : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              }`}
              onClick={() => onTogglePreservePath(rule.id)}
              size="xs"
              title={
                isPreservePath
                  ? "Preserve path, query & hash: ON (click to turn off)"
                  : "Preserve path, query & hash: OFF (click to turn on)"
              }
              tone={isPreservePath ? "teal" : "neutral"}
              variant={isPreservePath ? "tinted" : "ghost"}>
              <CornerDownRight className="h-3 w-3" />
            </IconButton>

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
              className="h-6 w-6"
              onClick={() => onStartEdit(rule)}
              size="xs"
              title="Edit rule"
              tone="neutral"
              variant="ghost">
              <Edit2 className="h-3 w-3" />
            </IconButton>

            <IconButton
              className="h-6 w-6"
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
