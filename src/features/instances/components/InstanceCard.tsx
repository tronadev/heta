import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Clock,
  CloudUpload,
  Edit2,
  Eraser,
  Eye,
  FolderOpen,
  Link2,
  Link2Off,
  ListOrdered,
  MoreVertical,
  Plus,
  Save,
  Trash2
} from "lucide-react"

import {
  formatDateTime,
  getSavedGroupCount,
  type InstanceRecord
} from "../../../core"
import { Badge, cn, IconButton } from "../../../ui"
import { getInstanceIcon } from "../instanceIcons"

export interface InstanceCardStatus {
  busy: boolean
  isLinked: boolean
  isRecentlySaved: boolean
  isRecentlyOpened: boolean
  isMenuOpen: boolean
  openUpward?: boolean
}

export interface InstanceCardActions {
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

interface InstanceActionsMenuProps {
  busy: boolean
  isLinked: boolean
  openUpward: boolean
  actions: InstanceCardActions
}

const InstanceActionsMenu = ({
  busy,
  isLinked,
  openUpward,
  actions
}: InstanceActionsMenuProps) => (
  <div
    className={cn(
      "animate-pop-in absolute right-0 z-30 w-40 rounded-lg border border-heta-border bg-heta-surface py-1 shadow-lg dark:shadow-black/50",
      openUpward ? "bottom-full mb-1" : "top-full mt-1"
    )}
    onClick={(e) => e.stopPropagation()}>
    <button
      className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text disabled:cursor-not-allowed disabled:opacity-50"
      disabled={busy}
      onClick={actions.onShowUrls}
      type="button">
      <Eye className="h-3.5 w-3.5 text-heta-accent" />
      <span>Show</span>
    </button>

    <button
      className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text disabled:cursor-not-allowed disabled:opacity-50"
      disabled={busy}
      onClick={actions.onOpenInBatch}
      type="button">
      <ListOrdered className="h-3.5 w-3.5 text-heta-accent" />
      <span>Open in Batch</span>
    </button>

    <div className="my-1 border-t border-heta-border-subtle" />

    <button
      className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text disabled:cursor-not-allowed disabled:opacity-50"
      disabled={busy}
      onClick={actions.onToggleLinkContextMenu}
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
      className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text disabled:cursor-not-allowed disabled:opacity-50"
      disabled={busy}
      onClick={actions.onEdit}
      type="button">
      <Edit2 className="h-3.5 w-3.5 text-heta-muted" />
      <span>Edit</span>
    </button>

    <div className="my-1 border-t border-heta-border-subtle" />

    <button
      className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-amber-700 transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50 dark:text-amber-400 dark:hover:bg-amber-500/15"
      disabled={busy}
      onClick={actions.onEmpty}
      type="button">
      <Eraser className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
      <span>Empty</span>
    </button>

    <button
      className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
      disabled={busy}
      onClick={actions.onDelete}
      type="button">
      <Trash2 className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
      <span>Delete</span>
    </button>
  </div>
)

interface InstanceCardProps {
  instance: InstanceRecord
  status: InstanceCardStatus
  actions: InstanceCardActions
}

export const InstanceCard = ({
  instance,
  status,
  actions
}: InstanceCardProps) => {
  const IconComponent = getInstanceIcon(instance.icon)
  const groupCount = getSavedGroupCount(instance)
  const accentColor = instance.color || "#0f766e"

  const tabsTooltip =
    instance.tabs.length > 0
      ? `Tabs (${instance.tabs.length}${groupCount > 0 ? `, ${groupCount} group${groupCount === 1 ? "" : "s"}` : ""}):\n` +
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
        borderLeftColor: accentColor
      }}>
      <div className="flex items-center justify-between gap-2">
        {/* Left info: Icon + Name + Badges + Modified Time */}
        <div className="flex min-w-0 items-center gap-2">
          <IconComponent
            className="h-5 w-5 shrink-0"
            style={{ color: accentColor }}
          />

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-xs font-bold leading-tight text-heta-text">
                {instance.name}
              </span>

              <Badge
                className="h-4 cursor-pointer px-1.5 py-0 font-mono text-[9.5px] transition hover:bg-heta-primary-soft hover:text-heta-accent"
                onClick={(e) => {
                  e.stopPropagation()
                  actions.onShowUrls()
                }}
                title={`Click to view URLs\n\n${tabsTooltip}`}>
                {instance.tabs.length} tabs
                {groupCount > 0 ? ` · ${groupCount}g` : ""}
              </Badge>

              {status.isLinked && (
                <span
                  className="flex items-center gap-0.5 rounded bg-teal-50 px-1 py-0 text-[9px] font-semibold text-teal-600 dark:bg-teal-500/15 dark:text-teal-300"
                  title="Linked to browser right-click context menu">
                  <Link2 className="h-3.5 w-3.5" />
                </span>
              )}

              {status.isRecentlySaved && (
                <span
                  className="flex items-center text-emerald-600 dark:text-emerald-400"
                  title="Most recently saved">
                  <CloudUpload className="h-3.5 w-3.5" />
                </span>
              )}
              {status.isRecentlyOpened && (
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
              disabled={status.busy}
              onClick={actions.onAddTab}
              size="xs"
              title="Add active tab (keep tab open)"
              tone="teal"
              variant="subtle">
              <Plus className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            </IconButton>

            <div className="mx-0.5 h-3.5 w-[1px] bg-heta-border" />

            <IconButton
              disabled={status.busy}
              onClick={actions.onPushTab}
              size="xs"
              title="Push active tab (add & close browser tab)"
              tone="amber"
              variant="subtle">
              <ArrowDownToLine className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            </IconButton>

            <div className="mx-0.5 h-3.5 w-[1px] bg-heta-border" />

            <IconButton
              disabled={status.busy || instance.tabs.length === 0}
              onClick={actions.onPopTab}
              size="xs"
              title="Pop tab (open top tab & remove from instance)"
              tone="indigo"
              variant="subtle">
              <ArrowUpFromLine className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            </IconButton>
          </div>

          <IconButton
            disabled={status.busy}
            onClick={actions.onSaveCurrentTabs}
            size="sm"
            title="Save all current window tabs and groups to this instance"
            tone="neutral"
            variant="outline">
            <Save className="h-4 w-4" />
          </IconButton>

          <IconButton
            disabled={status.busy}
            onClick={actions.onOpenAllTabs}
            size="sm"
            title="Open tabs from this instance"
            tone="teal"
            variant="outline">
            <FolderOpen className="h-4 w-4" />
          </IconButton>

          {/* More Options Dropdown Trigger */}
          <div className="relative">
            <IconButton
              disabled={status.busy}
              onClick={(e) => {
                e.stopPropagation()
                actions.onToggleMenu()
              }}
              size="sm"
              title="More options"
              tone="neutral"
              variant="ghost">
              <MoreVertical className="h-4 w-4" />
            </IconButton>

            {status.isMenuOpen ? (
              <InstanceActionsMenu
                actions={actions}
                busy={status.busy}
                isLinked={status.isLinked}
                openUpward={Boolean(status.openUpward)}
              />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
