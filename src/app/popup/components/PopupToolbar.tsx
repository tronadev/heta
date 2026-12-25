import { Info, Keyboard, Settings } from "lucide-react"

import { APP_ASSETS, type AppMode } from "../../../core"
import { useTranslation } from "../../../core/i18n/react"
import { IconButton } from "../../../ui"
import { DonatePopover } from "./DonatePopover"

interface PopupToolbarProps {
  mode: AppMode
  onModeChange: (mode: AppMode) => void
  onOpenShortcuts: () => void
  onOpenSettings: () => void
  onOpenAbout: () => void
}

export const PopupToolbar = ({
  mode,
  onModeChange,
  onOpenShortcuts,
  onOpenSettings,
  onOpenAbout
}: PopupToolbarProps) => {
  const { t } = useTranslation()
  const nextMode: AppMode = mode === "workspace" ? "active-tab" : "workspace"
  const getModeLabel = (m: AppMode) =>
    m === "workspace" ? t("app.modes.workspace") : t("app.modes.activeTab")

  return (
    <header className="flex items-center justify-between gap-2 border-b border-heta-border bg-heta-bg px-2.5 py-1.5">
      {/* Brand Logo, Name & Compact Mode Indicator */}
      <div className="flex min-w-0 items-center gap-2">
        <img
          alt={t("app.brand")}
          className="h-6 w-6 shrink-0 rounded-md"
          src={APP_ASSETS.APP_ICON}
        />
        <div className="flex min-w-0 items-center gap-1.5">
          <h1 className="truncate text-sm font-bold tracking-tight text-heta-text">
            {t("app.name")}
          </h1>
          <button
            className="shrink-0 whitespace-nowrap rounded-md border border-heta-border bg-heta-surface px-1.5 py-0.5 text-[10px] font-semibold text-heta-muted transition hover:border-teal-500/50 hover:bg-heta-primary-soft hover:text-heta-accent"
            onClick={() => onModeChange(nextMode)}
            title={t("app.modes.switchTo", { mode: getModeLabel(nextMode) })}
            type="button">
            {getModeLabel(mode)}
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex shrink-0 items-center gap-0.5">
        <DonatePopover />

        <IconButton
          className="group"
          onClick={onOpenShortcuts}
          size="sm"
          title={t("app.toolbar.shortcuts")}
          tone="neutral"
          variant="ghost">
          <Keyboard className="h-4 w-4 transition group-hover:scale-110" />
        </IconButton>

        <IconButton
          className="group"
          onClick={onOpenSettings}
          size="sm"
          title={t("app.toolbar.settings")}
          tone="neutral"
          variant="ghost">
          <Settings className="h-4 w-4 transition group-hover:rotate-45" />
        </IconButton>

        <IconButton
          className="group"
          onClick={onOpenAbout}
          size="sm"
          title={t("app.toolbar.about")}
          tone="neutral"
          variant="ghost">
          <Info className="h-4 w-4 transition group-hover:scale-110" />
        </IconButton>
      </div>
    </header>
  )
}
