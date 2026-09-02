import {
  Heart,
  Info,
  Keyboard,
  Layers3,
  Settings,
  ShieldCheck
} from "lucide-react"

import {
  APP_ASSETS,
  APP_NAME,
  type AppMode
} from "../../../core"
import { SegmentedSwitch, type SegmentedSwitchOption } from "../../../ui"

interface PopupToolbarProps {
  mode: AppMode
  onModeChange: (mode: AppMode) => void
  onOpenDonate: () => void
  onOpenShortcuts: () => void
  onOpenSettings: () => void
  onOpenAbout: () => void
}

const modeOptions: SegmentedSwitchOption<AppMode>[] = [
  {
    value: "workspace",
    label: "Workspace",
    icon: <Layers3 className="h-3.5 w-3.5" />
  },
  {
    value: "active-tab",
    label: "Active Tab",
    icon: <ShieldCheck className="h-3.5 w-3.5" />
  }
]

export const PopupToolbar = ({
  mode,
  onModeChange,
  onOpenDonate,
  onOpenShortcuts,
  onOpenSettings,
  onOpenAbout
}: PopupToolbarProps) => {
  return (
    <header className="flex items-center justify-between rounded-xl border border-[var(--heta-border)] bg-white/85 px-3 py-2 shadow-soft backdrop-blur-sm">
      {/* Brand Logo & Name */}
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
        </div>
      </div>

      {/* Mode Switch (Workspace vs Active Tab) */}
      <SegmentedSwitch
        onChange={onModeChange}
        options={modeOptions}
        value={mode}
      />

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
