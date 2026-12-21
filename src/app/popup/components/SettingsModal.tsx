import { Monitor, Moon, Settings, Sun } from "lucide-react"
import { useEffect, useState } from "react"

import {
  CONTEXT_MENU_URL_DEBUG_MAX_LENGTH,
  DEFAULT_CONTEXT_MENU_SETTINGS,
  getContextMenuSettings,
  getContextMenuUrlInfoEnabled,
  getRedirectBadgeEnabled,
  saveContextMenuSettings,
  saveContextMenuUrlInfoEnabled,
  saveRedirectBadgeEnabled,
  updateContextMenus,
  useTheme,
  type ContextMenuDisplayMode,
  type ContextMenuDisplayModeExtended,
  type ContextMenuSettings,
  type ThemePreference
} from "../../../core"
import {
  Button,
  Modal,
  ModalFooter,
  ModalHeader,
  SegmentedSwitch,
  SwitchToggle,
  type SegmentedSwitchOption
} from "../../../ui"

interface SettingsModalProps {
  open: boolean
  onClose: () => void
}

const THEME_OPTIONS: SegmentedSwitchOption<ThemePreference>[] = [
  {
    value: "system",
    label: "System",
    icon: <Monitor className="h-3.5 w-3.5" />
  },
  {
    value: "light",
    label: "Light",
    icon: <Sun className="h-3.5 w-3.5" />
  },
  {
    value: "dark",
    label: "Dark",
    icon: <Moon className="h-3.5 w-3.5" />
  }
]

const TWO_MODE_OPTIONS: SegmentedSwitchOption<ContextMenuDisplayMode>[] = [
  { value: "cascading", label: "Cascading" },
  { value: "flat", label: "Flat" }
]

const THREE_MODE_OPTIONS: SegmentedSwitchOption<ContextMenuDisplayModeExtended>[] =
  [
    { value: "cascading", label: "Cascading" },
    { value: "flat", label: "Flat" },
    { value: "hidden", label: "Hidden" }
  ]

export const SettingsModal = ({ open, onClose }: SettingsModalProps) => {
  const { theme, setTheme } = useTheme()
  const [showUrlInfo, setShowUrlInfo] = useState(false)
  const [redirectBadgeEnabled, setRedirectBadgeEnabled] = useState(false)
  const [menuSettings, setMenuSettings] = useState<ContextMenuSettings>(
    DEFAULT_CONTEXT_MENU_SETTINGS
  )
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!open) return
    const loadSettings = async () => {
      setLoading(true)
      const [urlInfo, cmSettings, badgeEnabled] = await Promise.all([
        getContextMenuUrlInfoEnabled(),
        getContextMenuSettings(),
        getRedirectBadgeEnabled()
      ])
      setShowUrlInfo(urlInfo)
      setMenuSettings(cmSettings)
      setRedirectBadgeEnabled(badgeEnabled)
      setLoading(false)
    }
    void loadSettings()
  }, [open])

  const handleToggleUrlInfo = async (checked: boolean) => {
    setShowUrlInfo(checked)
    await saveContextMenuUrlInfoEnabled(checked)
    await updateContextMenus()
  }

  const handleToggleRedirectBadge = async (checked: boolean) => {
    setRedirectBadgeEnabled(checked)
    await saveRedirectBadgeEnabled(checked)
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

  return (
    <Modal
      className="max-h-[560px] max-w-[492px]"
      onClose={onClose}
      open={open}>
      <ModalHeader
        description="Appearance & context menu preferences"
        icon={<Settings className="h-4 w-4" />}
        onClose={onClose}
        title="Settings"
      />

      {/* Flat divided body */}
      <div className="flex-1 divide-y divide-heta-border overflow-y-auto px-4 text-xs">
        {/* Appearance Section */}
        <section className="py-3.5">
          <h3 className="mb-2.5 text-[10.5px] font-semibold uppercase tracking-wider text-heta-muted">
            Appearance
          </h3>

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-medium text-heta-text">Theme</div>
              <p className="mt-0.5 text-[11px] text-heta-muted">
                Follow system appearance or force a theme
              </p>
            </div>

            <SegmentedSwitch
              className="shrink-0"
              onChange={(val) => {
                void setTheme(val)
              }}
              options={THEME_OPTIONS}
              size="sm"
              value={theme}
            />
          </div>
        </section>

        {/* Context Menu Layout Section */}
        <section className="py-3.5">
          <h3 className="mb-1 text-[10.5px] font-semibold uppercase tracking-wider text-heta-muted">
            Context Menu
          </h3>

          <div className="divide-y divide-heta-border-subtle">
            <div className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <div className="text-xs font-medium text-heta-text">
                  Linked Instance
                </div>
                <p className="mt-0.5 text-[11px] text-heta-muted">
                  Add, Push, and Pop tab actions
                </p>
              </div>

              <SegmentedSwitch
                className="shrink-0"
                onChange={(val) =>
                  void handleUpdateMenuSetting("instanceSection", val)
                }
                options={TWO_MODE_OPTIONS}
                size="sm"
                value={menuSettings.instanceSection}
              />
            </div>

            <div className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <div className="text-xs font-medium text-heta-text">
                  Protect Current Tab
                </div>
                <p className="mt-0.5 text-[11px] text-heta-muted">
                  Freeze, Anti-Redirect, Unprotect
                </p>
              </div>

              <SegmentedSwitch
                className="shrink-0"
                onChange={(val) =>
                  void handleUpdateMenuSetting("protectCurrentTab", val)
                }
                options={TWO_MODE_OPTIONS}
                size="sm"
                value={menuSettings.protectCurrentTab}
              />
            </div>

            <div className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <div className="text-xs font-medium text-heta-text">
                  Open Link Protected
                </div>
                <p className="mt-0.5 text-[11px] text-heta-muted">
                  Triggered on links and media
                </p>
              </div>

              <SegmentedSwitch
                className="shrink-0"
                onChange={(val) => void handleUpdateMenuSetting("openUrl", val)}
                options={THREE_MODE_OPTIONS}
                size="sm"
                value={menuSettings.openUrl}
              />
            </div>

            <div className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <div className="text-xs font-medium text-heta-text">
                  Open Selection Protected
                </div>
                <p className="mt-0.5 text-[11px] text-heta-muted">
                  Triggered on selected text
                </p>
              </div>

              <SegmentedSwitch
                className="shrink-0"
                onChange={(val) =>
                  void handleUpdateMenuSetting("openSelection", val)
                }
                options={THREE_MODE_OPTIONS}
                size="sm"
                value={menuSettings.openSelection}
              />
            </div>
          </div>
        </section>

        {/* Redirect Section */}
        <section className="py-3.5">
          <h3 className="mb-2.5 text-[10.5px] font-semibold uppercase tracking-wider text-heta-muted">
            Redirect
          </h3>

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-heta-text">
                Show temporary badge on redirect
              </div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-heta-muted">
                Briefly flashes a badge on the extension icon when a redirect
                rule triggers.
              </p>
            </div>
            <SwitchToggle
              checked={redirectBadgeEnabled}
              disabled={loading}
              onChange={(checked) => void handleToggleRedirectBadge(checked)}
            />
          </div>
        </section>

        {/* Diagnostics Section */}
        <section className="py-3.5">
          <h3 className="mb-2.5 text-[10.5px] font-semibold uppercase tracking-wider text-heta-muted">
            Diagnostics
          </h3>

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-heta-text">
                Show detected URL info in context menu
              </div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-heta-muted">
                Adds 2 info items below &ldquo;Open Heta Helper&rdquo; showing
                the detected target and selected URL (max{" "}
                {CONTEXT_MENU_URL_DEBUG_MAX_LENGTH} chars).
              </p>
            </div>
            <SwitchToggle
              checked={showUrlInfo}
              disabled={loading}
              onChange={(checked) => void handleToggleUrlInfo(checked)}
            />
          </div>
        </section>
      </div>

      <ModalFooter>
        <Button onClick={onClose} size="sm" variant="ghost">
          Close
        </Button>
      </ModalFooter>
    </Modal>
  )
}
