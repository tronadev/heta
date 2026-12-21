import {
  Bug,
  EyeOff,
  FolderTree,
  Layers,
  LayoutGrid,
  Link2,
  ListFilter,
  MousePointerClick,
  Settings,
  Shield,
  X
} from "lucide-react"
import { useEffect, useState } from "react"

import {
  CONTEXT_MENU_URL_DEBUG_MAX_LENGTH,
  DEFAULT_CONTEXT_MENU_SETTINGS,
  getContextMenuSettings,
  getContextMenuUrlInfoEnabled,
  saveContextMenuSettings,
  saveContextMenuUrlInfoEnabled,
  updateContextMenus,
  type ContextMenuDisplayMode,
  type ContextMenuDisplayModeExtended,
  type ContextMenuSettings
} from "../../../core"
import { Button, Card, IconButton, Modal, SegmentedSwitch, SwitchToggle } from "../../../ui"

interface SettingsModalProps {
  open: boolean
  onClose: () => void
}

export const SettingsModal = ({ open, onClose }: SettingsModalProps) => {
  const [showUrlInfo, setShowUrlInfo] = useState(false)
  const [menuSettings, setMenuSettings] = useState<ContextMenuSettings>(
    DEFAULT_CONTEXT_MENU_SETTINGS
  )
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!open) return
    const loadSettings = async () => {
      setLoading(true)
      const [urlInfo, cmSettings] = await Promise.all([
        getContextMenuUrlInfoEnabled(),
        getContextMenuSettings()
      ])
      setShowUrlInfo(urlInfo)
      setMenuSettings(cmSettings)
      setLoading(false)
    }
    void loadSettings()
  }, [open])

  const handleToggleUrlInfo = async (checked: boolean) => {
    setShowUrlInfo(checked)
    await saveContextMenuUrlInfoEnabled(checked)
    await updateContextMenus()
  }

  const handleUpdateMenuSetting = async <K extends keyof ContextMenuSettings>(
    key: K,
    value: ContextMenuSettings[K]
  ) => {
    const updated = { ...menuSettings, [key]: value }
    setMenuSettings(updated)
    await saveContextMenuSettings(updated)
    await updateContextMenus()
  }

  // Options with visual icons for top/bottom stacked layout
  const twoModeOptions: {
    value: ContextMenuDisplayMode
    label: string
    icon: React.ReactNode
  }[] = [
    {
      value: "cascading",
      label: "Cascading",
      icon: <FolderTree className="h-3.5 w-3.5" />
    },
    {
      value: "flat",
      label: "Flat",
      icon: <ListFilter className="h-3.5 w-3.5" />
    }
  ]

  const threeModeOptions: {
    value: ContextMenuDisplayModeExtended
    label: string
    icon: React.ReactNode
  }[] = [
    {
      value: "cascading",
      label: "Cascading",
      icon: <FolderTree className="h-3.5 w-3.5" />
    },
    {
      value: "flat",
      label: "Flat",
      icon: <ListFilter className="h-3.5 w-3.5" />
    },
    {
      value: "hidden",
      label: "Hidden",
      icon: <EyeOff className="h-3.5 w-3.5" />
    }
  ]

  return (
    <Modal
      className="max-h-[560px] max-w-[500px]"
      onClose={onClose}
      open={open}>
      {/* Header */}
      <div className="relative border-b border-teal-100/80 bg-teal-50/85 px-4 py-3 text-slate-800">
        <IconButton
          className="absolute right-3 top-3 text-slate-400 hover:bg-teal-100 hover:text-slate-700"
          onClick={onClose}
          size="xs"
          title="Close (` or Esc)"
          tone="neutral"
          variant="ghost">
          <X className="h-4 w-4" />
        </IconButton>

        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700 shadow-2xs">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-800">
              Settings
            </h2>
            <p className="text-[11px] text-slate-500">
              Preferences & Context Menu Configuration
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs text-slate-600">
        {/* Context Menu Layout Section */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <LayoutGrid className="h-3.5 w-3.5 text-teal-600" />
            <span>Context Menu Layout</span>
          </div>

          <Card className="divide-y divide-slate-200/70 border-slate-200 bg-slate-50/60 p-0 overflow-hidden shadow-2xs">
            {/* 1. Linked Instance */}
            <div className="flex items-center justify-between gap-3 p-3 transition hover:bg-slate-100/40">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 border border-teal-100/80">
                  <Layers className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <span className="font-semibold text-slate-800 text-xs block">
                    Linked Instance Group
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Add, Push, and Pop tab actions
                  </p>
                </div>
              </div>

              <SegmentedSwitch
                className="shrink-0"
                onChange={(val) =>
                  void handleUpdateMenuSetting("instanceSection", val)
                }
                options={twoModeOptions}
                orientation="vertical"
                value={menuSettings.instanceSection}
              />
            </div>

            {/* 2. Protect Current Tab */}
            <div className="flex items-center justify-between gap-3 p-3 transition hover:bg-slate-100/40">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100/80">
                  <Shield className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <span className="font-semibold text-slate-800 text-xs block">
                    Protect Current Tab
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Freeze, Anti-Redirect, Unprotect
                  </p>
                </div>
              </div>

              <SegmentedSwitch
                className="shrink-0"
                onChange={(val) =>
                  void handleUpdateMenuSetting("protectCurrentTab", val)
                }
                options={twoModeOptions}
                orientation="vertical"
                value={menuSettings.protectCurrentTab}
              />
            </div>

            {/* 3. Open URL in new protected tab */}
            <div className="flex items-center justify-between gap-3 p-3 transition hover:bg-slate-100/40">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700 border border-sky-100/80">
                  <Link2 className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <span className="font-semibold text-slate-800 text-xs block">
                    Open URL in new protected tab
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Triggered on links and media
                  </p>
                </div>
              </div>

              <SegmentedSwitch
                className="shrink-0"
                onChange={(val) => void handleUpdateMenuSetting("openUrl", val)}
                options={threeModeOptions}
                orientation="vertical"
                value={menuSettings.openUrl}
              />
            </div>

            {/* 4. Open Selected URL in new protected tab */}
            <div className="flex items-center justify-between gap-3 p-3 transition hover:bg-slate-100/40">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100/80">
                  <MousePointerClick className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <span className="font-semibold text-slate-800 text-xs block">
                    Open Selected URL in new protected tab
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Triggered on selected text
                  </p>
                </div>
              </div>

              <SegmentedSwitch
                className="shrink-0"
                onChange={(val) =>
                  void handleUpdateMenuSetting("openSelection", val)
                }
                options={threeModeOptions}
                orientation="vertical"
                value={menuSettings.openSelection}
              />
            </div>
          </Card>
        </div>

        {/* Diagnostics Section */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <Bug className="h-3.5 w-3.5 text-teal-600" />
            <span>Diagnostics</span>
          </div>

          <Card className="border-slate-200 bg-slate-50/60 p-3.5 shadow-2xs">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <span className="font-semibold text-slate-800 text-xs block">
                  Show detected URL info in context menu
                </span>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                  Adds 2 non-clickable info items below &ldquo;Open Heta
                  Helper&rdquo; showing the detected target URL and Selected URL
                  (truncated to {CONTEXT_MENU_URL_DEBUG_MAX_LENGTH} characters).
                </p>
              </div>
              <SwitchToggle
                checked={showUrlInfo}
                disabled={loading}
                onChange={(checked) => void handleToggleUrlInfo(checked)}
              />
            </div>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end border-t border-slate-100 bg-slate-50/75 p-2.5">
        <Button onClick={onClose} size="sm" variant="ghost">
          Close
        </Button>
      </div>
    </Modal>
  )
}
