import { ExternalLink, Pencil, Trash2, Unlock } from "lucide-react"

import { FREEZE_MODE_MAP, type FreezeEntry } from "../../../core"
import { useTranslation } from "../../../core/i18n/react"
import { Badge, Button, EmptyState, IconButton } from "../../../ui"
import { FREEZE_MODE_TONE_STYLES } from "./freezeModeUi"

interface ProtectedTabsListProps {
  entries: FreezeEntry[]
  activeTabId: number | null
  loading: boolean
  onSwitchToTab: (tabId: number) => void
  onEditTab: (entry: FreezeEntry) => void
  onUnlockTab: (tabId: number) => void
  onUnlockAll: () => void
}

export const ProtectedTabsList = ({
  entries,
  activeTabId,
  loading,
  onSwitchToTab,
  onEditTab,
  onUnlockTab,
  onUnlockAll
}: ProtectedTabsListProps) => {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-0 flex-1 flex-col pt-3">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <h3 className="text-xs font-bold text-heta-text">
            {t("freezeTab.list.title")}
          </h3>
          <Badge className="text-[10px]">{entries.length}</Badge>
        </div>

        {entries.length > 1 ? (
          <Button
            className="h-6 px-2 text-[10.5px] text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
            onClick={onUnlockAll}
            size="sm"
            variant="ghost">
            <Unlock className="mr-1 h-3 w-3" />
            {t("freezeTab.unlockAll")}
          </Button>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading ? (
          <div className="py-6 text-center text-xs text-heta-muted">
            {t("freezeTab.list.loading")}
          </div>
        ) : entries.length === 0 ? (
          <EmptyState
            description={t("freezeTab.list.emptyDescription")}
            title={t("freezeTab.list.emptyTitle")}
          />
        ) : (
          <div className="divide-y divide-heta-border-subtle">
            {entries.map((item) => {
              const isCurrent = activeTabId === item.tabId
              const modeDef = FREEZE_MODE_MAP[item.mode]
              const target = item.title || item.lockedUrl

              return (
                <div
                  className={`flex items-center justify-between gap-2 px-1 py-2 text-xs transition ${
                    isCurrent
                      ? "bg-heta-primary-soft/60"
                      : "hover:bg-heta-surface-subtle/60"
                  }`}
                  key={item.tabId}>
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <Badge
                      className={FREEZE_MODE_TONE_STYLES[modeDef.tone].listBadge}>
                      {modeDef.badgeText}
                    </Badge>

                    <div className="min-w-0 flex-1">
                      <div
                        className="truncate text-[11.5px] font-medium text-heta-text"
                        title={item.title}>
                        {item.title}
                      </div>
                      <div
                        className="truncate font-mono text-[10px] text-heta-muted"
                        title={item.lockedUrl}>
                        {item.lockedUrl}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <IconButton
                      aria-label={t("freezeTab.list.editAria", { target })}
                      onClick={() => onEditTab(item)}
                      size="xs"
                      title={t("freezeTab.list.editTitle")}
                      tone="neutral"
                      variant="ghost">
                      <Pencil className="h-3.5 w-3.5" />
                    </IconButton>
                    <IconButton
                      aria-label={t("freezeTab.list.switchAria", { target })}
                      onClick={() => onSwitchToTab(item.tabId)}
                      size="xs"
                      title={t("freezeTab.list.switchTitle")}
                      tone="teal"
                      variant="ghost">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </IconButton>
                    <IconButton
                      aria-label={t("freezeTab.list.unlockAria", { target })}
                      onClick={() => onUnlockTab(item.tabId)}
                      size="xs"
                      title={t("freezeTab.list.unlockTitle")}
                      variant="danger">
                      <Trash2 className="h-3.5 w-3.5" />
                    </IconButton>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
