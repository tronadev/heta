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

import { formatDateTime, type InstanceRecord } from "../../../core"
import { useTranslation } from "../../../core/i18n/react"
import { cn, IconButton } from "../../../ui"
import { getInstanceIcon } from "../instanceIcons"
import { InstanceTabsCapsule } from "./InstanceTabsCapsule"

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
}: InstanceActionsMenuProps) => {
  const { t } = useTranslation()

  return (
    <div
      className={cn(
        "animate-pop-in absolute right-0 z-30 w-44 rounded-lg border border-heta-border bg-heta-surface py-1 shadow-lg dark:shadow-black/50",
        openUpward ? "bottom-full mb-1" : "top-full mt-1"
      )}
      onClick={(e) => e.stopPropagation()}>
      <button
        className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text disabled:cursor-not-allowed disabled:opacity-50"
        disabled={busy}
        onClick={actions.onShowUrls}
        type="button">
        <Eye className="h-3.5 w-3.5 shrink-0 text-heta-accent" />
        <span className="truncate">{t("common.actions.show")}</span>
      </button>

      <button
        className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text disabled:cursor-not-allowed disabled:opacity-50"
        disabled={busy}
        onClick={actions.onOpenInBatch}
        type="button">
        <ListOrdered className="h-3.5 w-3.5 shrink-0 text-heta-accent" />
        <span className="truncate">{t("instances.card.openInBatch")}</span>
      </button>

      <div className="my-1 border-t border-heta-border-subtle" />

      <button
        className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text disabled:cursor-not-allowed disabled:opacity-50"
        disabled={busy}
        onClick={actions.onToggleLinkContextMenu}
        type="button">
        {isLinked ? (
          <>
            <Link2Off className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <span className="truncate">{t("instances.card.unlinkMenu")}</span>
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5 shrink-0 text-heta-accent" />
            <span className="truncate">{t("instances.card.linkMenu")}</span>
          </>
        )}
      </button>

      <button
        className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text disabled:cursor-not-allowed disabled:opacity-50"
        disabled={busy}
        onClick={actions.onEdit}
        type="button">
        <Edit2 className="h-3.5 w-3.5 shrink-0 text-heta-muted" />
        <span className="truncate">{t("common.actions.edit")}</span>
      </button>

      <div className="my-1 border-t border-heta-border-subtle" />

      <button
        className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-amber-700 transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50 dark:text-amber-400 dark:hover:bg-amber-500/15"
        disabled={busy}
        onClick={actions.onEmpty}
        type="button">
        <Eraser className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
        <span className="truncate">{t("instances.card.empty")}</span>
      </button>

      <button
        className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
        disabled={busy}
        onClick={actions.onDelete}
        type="button">
        <Trash2 className="h-3.5 w-3.5 shrink-0 text-rose-500 dark:text-rose-400" />
        <span className="truncate">{t("common.actions.delete")}</span>
      </button>
    </div>
  )
}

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
  const { t, locale } = useTranslation()
  const IconComponent = getInstanceIcon(instance.icon)
  const accentColor = instance.color || "#0f766e"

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

              <InstanceTabsCapsule
                instance={instance}
                onClick={actions.onShowUrls}
                openUpward={Boolean(status.openUpward)}
              />

              {status.isLinked && (
                <span
                  className="flex items-center gap-0.5 rounded bg-teal-50 px-1 py-0 text-[9px] font-semibold text-teal-600 dark:bg-teal-500/15 dark:text-teal-300"
                  title={t("instances.card.linkedTitle")}>
                  <Link2 className="h-3.5 w-3.5" />
                </span>
              )}

              {status.isRecentlySaved && (
                <span
                  className="flex items-center text-emerald-600 dark:text-emerald-400"
                  title={t("instances.card.recentlySavedTitle")}>
                  <CloudUpload className="h-3.5 w-3.5" />
                </span>
              )}
              {status.isRecentlyOpened && (
                <span
                  className="flex items-center text-cyan-600 dark:text-cyan-400"
                  title={t("instances.card.recentlyOpenedTitle")}>
                  <Clock className="h-3.5 w-3.5" />
                </span>
              )}
            </div>

            <p className="mt-0.5 truncate text-[10px] leading-tight text-heta-muted">
              {t("common.states.modifiedAt", {
                date: formatDateTime(
                  instance.modifiedAt || instance.lastSavedAt,
                  locale
                )
              })}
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
              title={t("instances.card.addTabTitle")}
              tone="teal"
              variant="subtle">
              <Plus className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            </IconButton>

            <div className="mx-0.5 h-3.5 w-[1px] bg-heta-border" />

            <IconButton
              disabled={status.busy}
              onClick={actions.onPushTab}
              size="xs"
              title={t("instances.card.pushTabTitle")}
              tone="amber"
              variant="subtle">
              <ArrowDownToLine className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            </IconButton>

            <div className="mx-0.5 h-3.5 w-[1px] bg-heta-border" />

            <IconButton
              disabled={status.busy || instance.tabs.length === 0}
              onClick={actions.onPopTab}
              size="xs"
              title={t("instances.card.popTabTitle")}
              tone="indigo"
              variant="subtle">
              <ArrowUpFromLine className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            </IconButton>
          </div>

          <IconButton
            disabled={status.busy}
            onClick={actions.onSaveCurrentTabs}
            size="sm"
            title={t("instances.card.saveTabsTitle")}
            tone="neutral"
            variant="outline">
            <Save className="h-4 w-4" />
          </IconButton>

          <IconButton
            disabled={status.busy}
            onClick={actions.onOpenAllTabs}
            size="sm"
            title={t("instances.card.openTabsTitle")}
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
              title={t("common.actions.moreOptions")}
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
