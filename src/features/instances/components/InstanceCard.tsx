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
      className="group relative rounded-lg border border-slate-200/80 bg-white px-2.5 py-2 shadow-2xs transition hover:border-teal-200 hover:shadow-xs"
      style={{
        borderLeftWidth: "4px",
        borderLeftColor: instance.color || "#0f766e"
      }}>
      <div className="flex items-center justify-between gap-2">
        {/* Left info: Icon + Name + Badges + Modified Time */}
        <div className="flex min-w-0 items-center gap-2">
          <div
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-white shadow-2xs"
            style={{ backgroundColor: instance.color }}>
            <IconComponent className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-bold text-slate-800 text-xs leading-tight">
                {instance.name}
              </span>

              <Badge
                className="cursor-pointer bg-slate-100 font-mono text-[9.5px] text-slate-600 hover:bg-teal-100 hover:text-teal-800 transition px-1.5 py-0 h-4"
                onClick={(e) => {
                  e.stopPropagation()
                  onShowUrls()
                }}
                title={`Click to view URLs\n\n${tabsTooltip}`}>
                {instance.tabs.length} tabs
              </Badge>

              {isLinked && (
                <span
                  className="flex items-center text-teal-600 bg-teal-50 px-1 py-0 rounded text-[9px] font-semibold gap-0.5"
                  title="Linked to browser right-click context menu">
                  <Link2 className="h-3.5 w-3.5" />
                </span>
              )}

              {isRecentlySaved && (
                <span
                  className="flex items-center text-emerald-600"
                  title="Most recently saved">
                  <CloudUpload className="h-3.5 w-3.5" />
                </span>
              )}
              {isRecentlyOpened && (
                <span
                  className="flex items-center text-cyan-600"
                  title="Most recently opened">
                  <Clock className="h-3.5 w-3.5" />
                </span>
              )}
            </div>

            <p className="truncate text-[10px] text-slate-400 leading-tight mt-0.5">
              Modified:{" "}
              {formatDateTime(instance.modifiedAt || instance.lastSavedAt)}
            </p>
          </div>
        </div>

        {/* Right Action Toolbar */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Tab Operations Capsule Toolbar (Add, Push, Pop) - Appears on Hover */}
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50/80 p-1 shadow-2xs opacity-0 group-hover:opacity-100 transition-opacity duration-150">
            <IconButton
              className="hover:shadow-2xs"
              disabled={busy}
              onClick={onAddTab}
              size="xs"
              title="Add active tab (keep tab open)"
              tone="teal"
              variant="subtle">
              <Plus className="h-3.5 w-3.5 text-teal-600" />
            </IconButton>

            <div className="h-3.5 w-[1px] bg-slate-200 mx-0.5" />

            <IconButton
              className="hover:shadow-2xs"
              disabled={busy}
              onClick={onPushTab}
              size="xs"
              title="Push active tab (add & close browser tab)"
              tone="amber"
              variant="subtle">
              <ArrowDownToLine className="h-3.5 w-3.5 text-amber-600" />
            </IconButton>

            <div className="h-3.5 w-[1px] bg-slate-200 mx-0.5" />

            <IconButton
              className="hover:shadow-2xs"
              disabled={busy || instance.tabs.length === 0}
              onClick={onPopTab}
              size="xs"
              title="Pop tab (open top tab & remove from instance)"
              tone="indigo"
              variant="subtle">
              <ArrowUpFromLine className="h-3.5 w-3.5 text-indigo-600" />
            </IconButton>
          </div>

          <IconButton
            disabled={busy}
            onClick={onSaveCurrentTabs}
            size="sm"
            title="Save all current window tabs to this instance"
            tone="neutral"
            variant="outline">
            <Save className="h-4 w-4 text-slate-600" />
          </IconButton>

          <IconButton
            disabled={busy}
            onClick={onOpenAllTabs}
            size="sm"
            title="Open all tabs from this instance"
            tone="teal"
            variant="outline">
            <FolderOpen className="h-4 w-4 text-teal-600" />
          </IconButton>

          {/* More Options Dropdown Trigger */}
          <div className="relative">
            <IconButton
              className="border border-transparent text-slate-400 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-700"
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
                className="absolute right-0 top-full mt-1 z-30 w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg animate-in fade-in zoom-in-95 duration-100"
                onClick={(e) => e.stopPropagation()}>
                <button
                  className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                  onClick={onShowUrls}
                  type="button">
                  <Eye className="h-3.5 w-3.5 text-teal-600" />
                  <span>Show</span>
                </button>

                <button
                  className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                  onClick={onOpenInBatch}
                  type="button">
                  <ListOrdered className="h-3.5 w-3.5 text-teal-600" />
                  <span>Open in Batch</span>
                </button>

                <div className="my-1 border-t border-slate-100" />

                <button
                  className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                  onClick={onToggleLinkContextMenu}
                  type="button">
                  {isLinked ? (
                    <>
                      <Link2Off className="h-3.5 w-3.5 text-amber-600" />
                      <span>Unlink Menu</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5 text-teal-600" />
                      <span>Link Context Menu</span>
                    </>
                  )}
                </button>

                <button
                  className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                  onClick={onEdit}
                  type="button">
                  <Edit2 className="h-3.5 w-3.5 text-slate-500" />
                  <span>Edit</span>
                </button>

                <div className="my-1 border-t border-slate-100" />

                <button
                  className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-amber-700 transition hover:bg-amber-50 cursor-pointer"
                  onClick={onEmpty}
                  type="button">
                  <Eraser className="h-3.5 w-3.5 text-amber-600" />
                  <span>Empty</span>
                </button>

                <button
                  className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-rose-600 transition hover:bg-rose-50 cursor-pointer"
                  onClick={onDelete}
                  type="button">
                  <Trash2 className="h-3.5 w-3.5 text-rose-500" />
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
