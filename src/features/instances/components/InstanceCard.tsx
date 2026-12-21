import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Clock,
  CloudUpload,
  Edit2,
  Eraser,
  Eye,
  FolderOpen,
  LayoutGrid,
  Link2,
  Link2Off,
  ListOrdered,
  MoreVertical,
  Plus,
  Save,
  Trash2
} from "lucide-react"

import { formatDateTime, type InstanceRecord } from "../../../core"
import { Badge, IconButton } from "../../../ui"
import { INSTANCE_ICON_MAP } from "./InstanceFormDialog"

interface InstanceCardProps {
  instance: InstanceRecord
  busy: boolean
  isLinked: boolean
  isRecentlySaved: boolean
  isRecentlyOpened: boolean
  isMenuOpen: boolean
  onToggleMenu: () => void
  onShowUrls: () => void
  onAddTab: () => void
  onPushTab: () => void
  onPopTab: () => void
  onSaveCurrentTabs: () => void
  onOpenAllTabs: () => void
  onOpenInBatch: () => void
  onToggleLinkContextMenu: () => void
  onEdit: () => void
  onEmpty: () => void
  onDelete: () => void
}

export const InstanceCard = ({
  instance,
  busy,
  isLinked,
  isRecentlySaved,
  isRecentlyOpened,
  isMenuOpen,
  onToggleMenu,
  onShowUrls,
  onAddTab,
  onPushTab,
  onPopTab,
  onSaveCurrentTabs,
  onOpenAllTabs,
  onOpenInBatch,
  onToggleLinkContextMenu,
  onEdit,
  onEmpty,
  onDelete
}: InstanceCardProps) => {
  const IconComponent = INSTANCE_ICON_MAP[instance.icon] || LayoutGrid

  const tabsTooltip =
    instance.tabs.length > 0
      ? `Tabs (${instance.tabs.length}):\n` +
        instance.tabs
          .slice(0, 15)
          .map((t, idx) => `${idx + 1}. ${t.title || t.url}`)
          .join("\n") +
        (instance.tabs.length > 15
          ? `\n... and ${instance.tabs.length - 15} more`
          : "")
      : "No tabs saved in this instance"

  return (
    <div
      className="group relative rounded-lg border border-heta-border bg-heta-surface px-2.5 py-2 transition hover:border-teal-500/40"
      style={{
        borderLeftWidth: "4px",
        borderLeftColor: instance.color || "#0f766e"
      }}>
      <div className="flex items-center justify-between gap-2">
        {/* Left info: Icon + Name + Badges + Modified Time */}
        <div className="flex min-w-0 items-center gap-2">
          <div
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-white"
            style={{ backgroundColor: instance.color }}>
            <IconComponent className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-xs font-bold leading-tight text-heta-text">
                {instance.name}
              </span>

              <Badge
                className="h-4 cursor-pointer px-1.5 py-0 font-mono text-[9.5px] transition hover:bg-heta-primary-soft hover:text-heta-accent"
                onClick={(e) => {
                  e.stopPropagation()
                  onShowUrls()
                }}
                title={`Click to view URLs\n\n${tabsTooltip}`}>
                {instance.tabs.length} tabs
              </Badge>

              {isLinked && (
                <span
                  className="flex items-center gap-0.5 rounded bg-teal-50 px-1 py-0 text-[9px] font-semibold text-teal-600 dark:bg-teal-500/15 dark:text-teal-300"
                  title="Linked to browser right-click context menu">
                  <Link2 className="h-3.5 w-3.5" />
                </span>
              )}

              {isRecentlySaved && (
                <span
                  className="flex items-center text-emerald-600 dark:text-emerald-400"
                  title="Most recently saved">
                  <CloudUpload className="h-3.5 w-3.5" />
                </span>
              )}
              {isRecentlyOpened && (
                <span
                  className="flex items-center text-cyan-600 dark:text-cyan-400"
                  title="Most recently opened">
                  <Clock className="h-3.5 w-3.5" />
                </span>
              )}
            </div>

            <p className="mt-0.5 truncate text-[10px] leading-tight text-heta-muted">
              Modified:{" "}
              {formatDateTime(instance.modifiedAt || instance.lastSavedAt)}
            </p>
          </div>
        </div>

        {/* Right Action Toolbar */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* Tab Operations Capsule Toolbar (Add, Push, Pop) - Appears on Hover */}
          <div className="inline-flex items-center rounded-lg border border-heta-border bg-heta-surface-subtle p-0.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
            <IconButton
              disabled={busy}
              onClick={onAddTab}
              size="xs"
              title="Add active tab (keep tab open)"
              tone="teal"
              variant="subtle">
              <Plus className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            </IconButton>

            <div className="mx-0.5 h-3.5 w-[1px] bg-heta-border" />

            <IconButton
              disabled={busy}
              onClick={onPushTab}
              size="xs"
              title="Push active tab (add & close browser tab)"
              tone="amber"
              variant="subtle">
              <ArrowDownToLine className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            </IconButton>

            <div className="mx-0.5 h-3.5 w-[1px] bg-heta-border" />

            <IconButton
              disabled={busy || instance.tabs.length === 0}
              onClick={onPopTab}
              size="xs"
              title="Pop tab (open top tab & remove from instance)"
              tone="indigo"
              variant="subtle">
              <ArrowUpFromLine className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            </IconButton>
          </div>

          <IconButton
            disabled={busy}
            onClick={onSaveCurrentTabs}
            size="sm"
            title="Save all current window tabs to this instance"
            tone="neutral"
            variant="outline">
            <Save className="h-4 w-4" />
          </IconButton>

          <IconButton
            disabled={busy}
            onClick={onOpenAllTabs}
            size="sm"
            title="Open all tabs from this instance"
            tone="teal"
            variant="outline">
            <FolderOpen className="h-4 w-4" />
          </IconButton>

          {/* More Options Dropdown Trigger */}
          <div className="relative">
            <IconButton
              onClick={(e) => {
                e.stopPropagation()
                onToggleMenu()
              }}
              size="sm"
              title="More options"
              tone="neutral"
              variant="ghost">
              <MoreVertical className="h-4 w-4" />
            </IconButton>

            {isMenuOpen ? (
              <div
                className="absolute right-0 top-full z-30 mt-1 w-40 rounded-lg border border-heta-border bg-heta-surface py-1 shadow-lg animate-pop-in dark:shadow-black/50"
                onClick={(e) => e.stopPropagation()}>
                <button
                  className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text"
                  onClick={onShowUrls}
                  type="button">
                  <Eye className="h-3.5 w-3.5 text-heta-accent" />
                  <span>Show</span>
                </button>

                <button
                  className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text"
                  onClick={onOpenInBatch}
                  type="button">
                  <ListOrdered className="h-3.5 w-3.5 text-heta-accent" />
                  <span>Open in Batch</span>
                </button>

                <div className="my-1 border-t border-heta-border-subtle" />

                <button
                  className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text"
                  onClick={onToggleLinkContextMenu}
                  type="button">
                  {isLinked ? (
                    <>
                      <Link2Off className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Unlink Menu</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5 text-heta-accent" />
                      <span>Link Context Menu</span>
                    </>
                  )}
                </button>

                <button
                  className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text"
                  onClick={onEdit}
                  type="button">
                  <Edit2 className="h-3.5 w-3.5 text-heta-muted" />
                  <span>Edit</span>
                </button>

                <div className="my-1 border-t border-heta-border-subtle" />

                <button
                  className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-amber-700 transition hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-500/15"
                  onClick={onEmpty}
                  type="button">
                  <Eraser className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Empty</span>
                </button>

                <button
                  className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
                  onClick={onDelete}
                  type="button">
                  <Trash2 className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
                  <span>Delete</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
