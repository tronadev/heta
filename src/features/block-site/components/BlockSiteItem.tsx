import { Check, Edit2, Power, Trash2, X } from "lucide-react"

import { formatDateTime, type BlockedDomain } from "../../../core"
import { useTranslation } from "../../../core/i18n/react"
import { Checkbox, IconButton, Input } from "../../../ui"

interface BlockSiteItemProps {
  item: BlockedDomain
  selected: boolean
  isEditing: boolean
  editingValue: string
  onToggleSelect: (id: string, checked: boolean) => void
  onEditingValueChange: (value: string) => void
  onStartEdit: (item: BlockedDomain) => void
  onCancelEdit: () => void
  onSaveEdit: (id: string) => void
  onToggleEnable: (id: string) => void
  onDelete: (id: string) => void
}

export const BlockSiteItem = ({
  item,
  selected,
  isEditing,
  editingValue,
  onToggleSelect,
  onEditingValueChange,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onToggleEnable,
  onDelete
}: BlockSiteItemProps) => {
  const { t, locale } = useTranslation()
  const isEnabled = item.enabled !== false

  return (
    <div
      className={`px-1 py-2 transition ${
        selected && !isEditing
          ? "bg-heta-primary-soft/40"
          : isEnabled
            ? "hover:bg-heta-surface-subtle/60"
            : "opacity-60"
      }`}>
      {isEditing ? (
        <div className="flex items-center gap-1.5">
          <Input
            autoFocus
            className="h-7 flex-1 px-2 py-0.5 font-mono text-xs"
            onChange={(e) => onEditingValueChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                onSaveEdit(item.id)
              } else if (e.key === "Escape" || e.key === "`") {
                e.preventDefault()
                onCancelEdit()
              }
            }}
            value={editingValue}
          />
          <IconButton
            onClick={() => onSaveEdit(item.id)}
            size="xs"
            title={t("blockSite.item.saveEdit")}
            tone="emerald"
            variant="tinted">
            <Check className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            onClick={onCancelEdit}
            size="xs"
            title={t("blockSite.item.cancelEdit")}
            tone="neutral"
            variant="ghost">
            <X className="h-3.5 w-3.5" />
          </IconButton>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <Checkbox
              aria-label={t("blockSite.item.selectAria", {
                domain: item.domain
              })}
              checked={selected}
              containerClassName="shrink-0"
              label=""
              onChange={(e) => onToggleSelect(item.id, e.target.checked)}
            />
            <div className="min-w-0 flex-1">
              <p
                className={`truncate text-xs font-semibold leading-tight ${
                  isEnabled ? "text-heta-text" : "text-heta-muted line-through"
                }`}>
                {item.domain}
              </p>
              <p className="truncate text-[10px] leading-tight text-heta-muted">
                {t("common.states.modifiedAt", {
                  date: formatDateTime(item.modifiedAt, locale)
                })}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <IconButton
              className="h-6 w-6"
              onClick={() => onToggleEnable(item.id)}
              size="xs"
              title={
                isEnabled
                  ? t("blockSite.item.disableTitle")
                  : t("blockSite.item.enableTitle")
              }
              tone={isEnabled ? "teal" : "neutral"}
              variant="tinted">
              <Power className="h-3 w-3" />
            </IconButton>

            <IconButton
              className="h-6 w-6"
              onClick={() => onStartEdit(item)}
              size="xs"
              title={t("blockSite.item.editTitle")}
              tone="neutral"
              variant="ghost">
              <Edit2 className="h-3 w-3" />
            </IconButton>

            <IconButton
              className="h-6 w-6"
              onClick={() => onDelete(item.id)}
              size="xs"
              title={t("blockSite.item.removeTitle")}
              variant="danger">
              <Trash2 className="h-3 w-3" />
            </IconButton>
          </div>
        </div>
      )}
    </div>
  )
}
