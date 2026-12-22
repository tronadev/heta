import { HelpCircle, Plus, RefreshCw, Snowflake, Unlock } from "lucide-react"

import {
  FREEZE_MODE_DEFINITIONS,
  FREEZE_MODE_MAP,
  type FreezeEntry,
  type FreezeMode
} from "../../../core"
import { useTranslation } from "../../../core/i18n/react"
import { Badge, Button, IconButton } from "../../../ui"
import type { ActiveTabInfo } from "../hooks/useFreezeTabs"
import {
  FREEZE_MODE_ICON_MAP,
  FREEZE_MODE_TONE_STYLES
} from "./freezeModeUi"

interface ActiveTabProtectionPanelProps {
  activeTabInfo: ActiveTabInfo | null
  activeTabEntry: FreezeEntry | null
  hasHostAccess: boolean
  onOpenInfo: () => void
  onOpenCreate: () => void
  onRefresh: () => void
  onToggleMode: (mode: FreezeMode) => void
  onUnlockCurrent: (tabId: number) => void
  onRequestHostAccess: () => void
}

export const ActiveTabProtectionPanel = ({
  activeTabInfo,
  activeTabEntry,
  hasHostAccess,
  onOpenInfo,
  onOpenCreate,
  onRefresh,
  onToggleMode,
  onUnlockCurrent,
  onRequestHostAccess
}: ActiveTabProtectionPanelProps) => {
  const { t } = useTranslation()
  const isHttpTab = Boolean(activeTabInfo)
  const currentMode = activeTabEntry?.mode
  const currentDef = currentMode ? FREEZE_MODE_MAP[currentMode] : null
  const currentToneStyle = currentDef
    ? FREEZE_MODE_TONE_STYLES[currentDef.tone]
    : null

  return (
    <div className="space-y-2 pb-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <Snowflake className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
          <h2 className="truncate text-sm font-bold text-heta-text">
            {t("freezeTab.title")}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <IconButton
            aria-label={t("freezeTab.toolbar.infoAria")}
            onClick={onOpenInfo}
            size="sm"
            title={t("freezeTab.toolbar.infoTitle")}
            tone="sky"
            variant="outline">
            <HelpCircle className="h-4 w-4" />
          </IconButton>

          <IconButton
            aria-label={t("freezeTab.toolbar.openAria")}
            onClick={onOpenCreate}
            size="sm"
            title={t("freezeTab.toolbar.openTitle")}
            tone="teal"
            variant="outline">
            <Plus className="h-4 w-4" />
          </IconButton>

          <IconButton
            aria-label={t("freezeTab.toolbar.refreshAria")}
            onClick={onRefresh}
            size="sm"
            title={t("freezeTab.toolbar.refreshTitle")}
            tone="neutral"
            variant="outline">
            <RefreshCw className="h-3.5 w-3.5" />
          </IconButton>
        </div>
      </div>

      {!hasHostAccess ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <span className="leading-snug">
            {t("freezeTab.hostAccess.warning")}
          </span>
          <Button
            className="shrink-0"
            onClick={onRequestHostAccess}
            size="sm"
            variant="secondary">
            {t("freezeTab.hostAccess.grantButton")}
          </Button>
        </div>
      ) : null}

      {activeTabInfo ? (
        <div className="space-y-0.5 rounded-lg bg-heta-surface-subtle/70 px-2.5 py-1.5">
          <div
            className="truncate text-xs font-semibold text-heta-text"
            title={activeTabInfo.title}>
            {activeTabInfo.title}
          </div>
          <div
            className="truncate font-mono text-[11px] text-heta-muted"
            title={activeTabInfo.url}>
            {activeTabInfo.url}
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11.5px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          {t("freezeTab.noHttpTab")}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        {FREEZE_MODE_DEFINITIONS.map((def) => {
          const Icon = FREEZE_MODE_ICON_MAP[def.id]
          const style = FREEZE_MODE_TONE_STYLES[def.tone]
          const isActive = currentMode === def.id

          return (
            <button
              aria-pressed={isActive}
              className={`flex flex-col items-start gap-0.5 rounded-lg border p-2.5 text-left transition ${
                isActive ? style.activeCard : style.idleCard
              } ${!isHttpTab ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
              disabled={!isHttpTab}
              key={def.id}
              onClick={() => onToggleMode(def.id)}
              type="button">
              <div className="flex w-full items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isActive ? style.activeIcon : "text-heta-muted"
                    }`}
                  />
                  <span
                    className={`text-xs font-bold ${
                      isActive ? style.activeLabel : "text-heta-text"
                    }`}>
                    {t(`freezeTab.modes.${def.id}.label`)}
                  </span>
                </div>
                <Badge
                  className={
                    isActive ? style.activeBadge : "px-1.5 py-0 text-[9px]"
                  }>
                  {def.badgeText}
                </Badge>
              </div>
              <p className="text-[10px] leading-tight text-heta-muted">
                {t(`freezeTab.modes.${def.id}.description`)}
              </p>
            </button>
          )
        })}
      </div>

      {activeTabEntry && currentDef && currentToneStyle ? (
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${currentToneStyle.ping}`}
              />
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${currentToneStyle.dot}`}
              />
            </span>
            <span className="text-[11px] font-medium text-heta-text-secondary">
              {t(`freezeTab.modes.${currentDef.id}.activeStatusLabel`)}
            </span>
          </div>

          <Button
            className="h-6 border-rose-200 px-2 text-[10.5px] text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/15"
            onClick={() => activeTabInfo && onUnlockCurrent(activeTabInfo.id)}
            size="sm"
            variant="ghost">
            <Unlock className="mr-1 h-3 w-3" />
            {t("freezeTab.unlockTab")}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
