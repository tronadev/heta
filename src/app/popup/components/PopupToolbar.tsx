import { Heart, Info, Keyboard, Settings } from "lucide-react"

import {
  APP_ASSETS,
  APP_NAME,
  MODE_LABELS,
  type AppMode
} from "../../../core"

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
    <header className="flex items-center justify-between border-b border-[var(--heta-border)] bg-white/95 px-2.5 py-1.5 backdrop-blur-sm">
      {/* Brand Logo, Name & Compact Mode Indicator */}
      <div className="flex items-center gap-2">
        <img
          alt="Heta"
          className="h-6 w-6 rounded-md"
          src={APP_ASSETS.APP_ICON}
        />
        <div className="flex items-center gap-1.5">
          <h1 className="text-sm font-bold tracking-tight text-slate-800">
            {APP_NAME}
          </h1>
          <button
            className="rounded-md border border-[var(--heta-border)] bg-slate-100/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
            onClick={() => onModeChange(nextMode)}
            title={`Switch to ${MODE_LABELS[nextMode]}`}
            type="button">
            {MODE_LABELS[mode]}
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-1">
        {/* Donate Button */}
        <button
          className="group flex h-7 w-7 items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-50 hover:text-rose-600"
          onClick={onOpenDonate}
          title="Support Development (Donate)"
          type="button">
          <Heart className="h-4 w-4 transition group-hover:scale-110" />
        </button>

        {/* Shortcuts Button */}
        <button
          className="group flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          onClick={onOpenShortcuts}
          title="Keyboard Shortcuts"
          type="button">
          <Keyboard className="h-4 w-4 transition group-hover:scale-110" />
        </button>

        {/* Settings Button */}
        <button
          className="group flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          onClick={onOpenSettings}
          title="Extension Settings"
          type="button">
          <Settings className="h-4 w-4 transition group-hover:rotate-45" />
        </button>

        {/* About Button */}
        <button
          className="group flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          onClick={onOpenAbout}
          title="About Heta"
          type="button">
          <Info className="h-4 w-4 transition group-hover:scale-110" />
        </button>
      </div>
    </header>
  )
}
