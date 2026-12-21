import { Heart, Info, Keyboard, Settings } from "lucide-react"

import {
  APP_ASSETS,
  APP_NAME,
  MODE_LABELS,
  type AppMode
} from "../../../core"
import { IconButton } from "../../../ui"

interface PopupToolbarProps {
  mode: AppMode
  onModeChange: (mode: AppMode) => void
  onOpenDonate: () => void
  onOpenShortcuts: () => void
  onOpenSettings: () => void
  onOpenAbout: () => void
}

export const PopupToolbar = ({
  mode,
  onModeChange,
  onOpenDonate,
  onOpenShortcuts,
  onOpenSettings,
  onOpenAbout
}: PopupToolbarProps) => {
  const nextMode: AppMode = mode === "workspace" ? "active-tab" : "workspace"

  return (
    <header className="flex items-center justify-between border-b border-heta-border bg-heta-bg px-2.5 py-1.5">
      {/* Brand Logo, Name & Compact Mode Indicator */}
      <div className="flex items-center gap-2">
        <img
          alt="Heta"
          className="h-6 w-6 rounded-md"
          src={APP_ASSETS.APP_ICON}
        />
        <div className="flex items-center gap-1.5">
          <h1 className="text-sm font-bold tracking-tight text-heta-text">
            {APP_NAME}
          </h1>
          <button
            className="rounded-md border border-heta-border bg-heta-surface px-1.5 py-0.5 text-[10px] font-semibold text-heta-muted transition hover:border-teal-500/50 hover:bg-heta-primary-soft hover:text-heta-accent"
            onClick={() => onModeChange(nextMode)}
            title={`Switch to ${MODE_LABELS[nextMode]}`}
            type="button">
            {MODE_LABELS[mode]}
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-0.5">
        <IconButton
          className="group"
          onClick={onOpenDonate}
          size="sm"
          title="Support Development (Donate)"
          tone="rose"
          variant="ghost">
          <Heart className="h-4 w-4 transition group-hover:scale-110" />
        </IconButton>

        <IconButton
          className="group"
          onClick={onOpenShortcuts}
          size="sm"
          title="Keyboard Shortcuts"
          tone="neutral"
          variant="ghost">
          <Keyboard className="h-4 w-4 transition group-hover:scale-110" />
        </IconButton>

        <IconButton
          className="group"
          onClick={onOpenSettings}
          size="sm"
          title="Extension Settings"
          tone="neutral"
          variant="ghost">
          <Settings className="h-4 w-4 transition group-hover:rotate-45" />
        </IconButton>

        <IconButton
          className="group"
          onClick={onOpenAbout}
          size="sm"
          title="About Heta"
          tone="neutral"
          variant="ghost">
          <Info className="h-4 w-4 transition group-hover:scale-110" />
        </IconButton>
      </div>
    </header>
  )
}
