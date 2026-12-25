import { Globe, Monitor, Moon, Settings, Sun } from "lucide-react"
import { useEffect, useState } from "react"

import {
  CONTEXT_MENU_URL_DEBUG_MAX_LENGTH,
  DEFAULT_CONTEXT_MENU_SETTINGS,
  getContextMenuSettings,
  getContextMenuUrlInfoEnabled,
  getRedirectBadgeEnabled,
  LOCALE_MAP,
  saveContextMenuSettings,
  saveContextMenuUrlInfoEnabled,
  saveRedirectBadgeEnabled,
  updateContextMenus,
  useTheme,
  type ContextMenuDisplayMode,
  type ContextMenuDisplayModeExtended,
  type ContextMenuSettings,
  type LocalePreference,
  type ThemePreference
} from "../../../core"
import { useI18n } from "../../../core/i18n/react"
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

export const SettingsModal = ({ open, onClose }: SettingsModalProps) => {
  const { theme, setTheme } = useTheme()
  const {
    t,
    preference: localePreference,
    browserResolvedLocale,
    availableLocales,
    setPreference: setLocalePreference
  } = useI18n()

  const [showUrlInfo, setShowUrlInfo] = useState(false)
  const [redirectBadgeEnabled, setRedirectBadgeEnabled] = useState(false)
  const [menuSettings, setMenuSettings] = useState<ContextMenuSettings>(
    DEFAULT_CONTEXT_MENU_SETTINGS
  )
  const [loading, setLoading] = useState(true)

  const themeOptions: SegmentedSwitchOption<ThemePreference>[] = [
    {
      value: "system",
      label: t("app.settings.appearance.themes.system"),
      icon: <Monitor className="h-3.5 w-3.5" />
    },
    {
      value: "light",
      label: t("app.settings.appearance.themes.light"),
      icon: <Sun className="h-3.5 w-3.5" />
    },
    {
      value: "dark",
      label: t("app.settings.appearance.themes.dark"),
      icon: <Moon className="h-3.5 w-3.5" />
    }
  ]

  const twoModeOptions: SegmentedSwitchOption<ContextMenuDisplayMode>[] = [
    {
      value: "cascading",
      label: t("app.settings.contextMenu.modes.cascading")
    },
    { value: "flat", label: t("app.settings.contextMenu.modes.flat") }
  ]

  const threeModeOptions: SegmentedSwitchOption<ContextMenuDisplayModeExtended>[] =
    [
      {
        value: "cascading",
        label: t("app.settings.contextMenu.modes.cascading")
      },
      { value: "flat", label: t("app.settings.contextMenu.modes.flat") },
      { value: "hidden", label: t("app.settings.contextMenu.modes.hidden") }
    ]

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

  const handleLocaleChange = async (next: LocalePreference) => {
    await setLocalePreference(next)
    await updateContextMenus()
  }

  const browserNativeName =
    LOCALE_MAP[browserResolvedLocale]?.nativeName ?? "English"

  return (
    <Modal
      className="max-h-[560px] max-w-[492px]"
      onClose={onClose}
      open={open}>
      <ModalHeader
        closeAriaLabel={t("common.modal.close")}
        closeTitle={t("common.modal.closeWithKeys")}
        description={t("app.settings.description")}
        icon={<Settings className="h-4 w-4" />}
        onClose={onClose}
        title={t("app.settings.title")}
      />

      {/* Flat divided body */}
      <div className="flex-1 divide-y divide-heta-border overflow-y-auto px-4 text-xs">
        {/* Appearance Section (kept at top) */}
        <section className="py-3.5">
          <h3 className="mb-1 text-[10.5px] font-semibold uppercase tracking-wider text-heta-muted">
            {t("app.settings.appearance.title")}
          </h3>

          <div className="divide-y divide-heta-border-subtle">
            <div className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <div className="text-xs font-medium text-heta-text">
                  {t("app.settings.appearance.themeLabel")}
                </div>
                <p className="mt-0.5 text-[11px] text-heta-muted">
                  {t("app.settings.appearance.themeDescription")}
                </p>
              </div>

              <SegmentedSwitch
                className="shrink-0"
                onChange={(val) => {
                  void setTheme(val)
                }}
                options={themeOptions}
                size="sm"
                value={theme}
              />
            </div>

            <div className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-medium text-heta-text">
                  <Globe className="h-3.5 w-3.5 text-heta-muted" />
                  <span>{t("app.settings.appearance.languageLabel")}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-heta-muted">
                  {t("app.settings.appearance.languageDescription")}
                </p>
              </div>

              <select
                aria-label={t("app.settings.appearance.languageLabel")}
                className="h-8 shrink-0 cursor-pointer rounded-lg border border-heta-border bg-heta-surface px-2.5 text-xs font-medium text-heta-text outline-none transition hover:border-teal-500/40 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                onChange={(e) => {
                  void handleLocaleChange(e.target.value as LocalePreference)
                }}
                value={localePreference}>
                <option value="auto">
                  {t("app.settings.appearance.languageAuto", {
                    language: browserNativeName
                  })}
                </option>
                {availableLocales.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.nativeName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Context Menu Layout Section */}
        <section className="py-3.5">
          <h3 className="mb-1 text-[10.5px] font-semibold uppercase tracking-wider text-heta-muted">
            {t("app.settings.contextMenu.title")}
          </h3>

          <div className="divide-y divide-heta-border-subtle">
            <div className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <div className="text-xs font-medium text-heta-text">
                  {t("app.settings.contextMenu.linkedInstance.label")}
                </div>
                <p className="mt-0.5 text-[11px] text-heta-muted">
                  {t("app.settings.contextMenu.linkedInstance.description")}
                </p>
              </div>

              <SegmentedSwitch
                className="shrink-0"
                onChange={(val) =>
                  void handleUpdateMenuSetting("instanceSection", val)
                }
                options={twoModeOptions}
                size="sm"
                value={menuSettings.instanceSection}
              />
            </div>

            <div className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <div className="text-xs font-medium text-heta-text">
                  {t("app.settings.contextMenu.protectCurrentTab.label")}
                </div>
                <p className="mt-0.5 text-[11px] text-heta-muted">
                  {t("app.settings.contextMenu.protectCurrentTab.description")}
                </p>
              </div>

              <SegmentedSwitch
                className="shrink-0"
                onChange={(val) =>
                  void handleUpdateMenuSetting("protectCurrentTab", val)
                }
                options={twoModeOptions}
                size="sm"
                value={menuSettings.protectCurrentTab}
              />
            </div>

            <div className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <div className="text-xs font-medium text-heta-text">
                  {t("app.settings.contextMenu.openUrl.label")}
                </div>
                <p className="mt-0.5 text-[11px] text-heta-muted">
                  {t("app.settings.contextMenu.openUrl.description")}
                </p>
              </div>

              <SegmentedSwitch
                className="shrink-0"
                onChange={(val) => void handleUpdateMenuSetting("openUrl", val)}
                options={threeModeOptions}
                size="sm"
                value={menuSettings.openUrl}
              />
            </div>

            <div className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <div className="text-xs font-medium text-heta-text">
                  {t("app.settings.contextMenu.openSelection.label")}
                </div>
                <p className="mt-0.5 text-[11px] text-heta-muted">
                  {t("app.settings.contextMenu.openSelection.description")}
                </p>
              </div>

              <SegmentedSwitch
                className="shrink-0"
                onChange={(val) =>
                  void handleUpdateMenuSetting("openSelection", val)
                }
                options={threeModeOptions}
                size="sm"
                value={menuSettings.openSelection}
              />
            </div>
          </div>
        </section>

        {/* Redirect Section */}
        <section className="py-3.5">
          <h3 className="mb-2.5 text-[10.5px] font-semibold uppercase tracking-wider text-heta-muted">
            {t("app.settings.redirect.title")}
          </h3>

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-heta-text">
                {t("app.settings.redirect.badgeLabel")}
              </div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-heta-muted">
                {t("app.settings.redirect.badgeDescription")}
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
            {t("app.settings.diagnostics.title")}
          </h3>

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-heta-text">
                {t("app.settings.diagnostics.urlInfoLabel")}
              </div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-heta-muted">
                {t("app.settings.diagnostics.urlInfoDescription", {
                  maxLength: CONTEXT_MENU_URL_DEBUG_MAX_LENGTH
                })}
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
          {t("common.actions.close")}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
