import { Check, ExternalLink } from "lucide-react"
import { useState } from "react"

import {
  EXTENSION_COMMANDS,
  openExtensionShortcutSettings,
  type ExtensionCommandEntry
} from "../../../../core"
import { useTranslation } from "../../../../core/i18n/react"
import { Button, useTransientFlag } from "../../../../ui"
import { ShortcutRow } from "./ShortcutRow"

interface ExtensionShortcutsTabProps {
  commands: ExtensionCommandEntry[]
  loading: boolean
}

export const ExtensionShortcutsTab = ({
  commands,
  loading
}: ExtensionShortcutsTabProps) => {
  const { t } = useTranslation()
  const [copiedFallback, triggerCopiedFallback] = useTransientFlag(1800)
  const [manualUrl, setManualUrl] = useState<string | null>(null)

  const handleCustomize = async () => {
    const result = await openExtensionShortcutSettings()
    if (!result.opened) {
      if (result.url) {
        setManualUrl(result.url)
        if (navigator.clipboard?.writeText) {
          try {
            await navigator.clipboard.writeText(result.url)
            triggerCopiedFallback()
          } catch {
            // Keep inline manualUrl hint visible even if clipboard write fails
          }
        }
      }
      return
    }
    setManualUrl(null)
  }

  const footerHint = manualUrl
    ? manualUrl === "about:addons"
      ? t("app.shortcuts.extension.footerFirefoxManual")
      : t("app.shortcuts.extension.footerChromiumManual", { url: manualUrl })
    : t("app.shortcuts.extension.footerDefault")

  const resolveCommandLabels = (cmd: ExtensionCommandEntry) => {
    if (cmd.name === EXTENSION_COMMANDS.OPEN_POPUP) {
      return {
        title: t("app.shortcuts.extension.openPopup.title"),
        description: t("app.shortcuts.extension.openPopup.description")
      }
    }
    if (cmd.name === EXTENSION_COMMANDS.TOGGLE_FREEZE_ACTIVE_TAB) {
      return {
        title: t("app.shortcuts.extension.toggleFreeze.title"),
        description: t("app.shortcuts.extension.toggleFreeze.description")
      }
    }
    return {
      title: cmd.title,
      description: cmd.description
    }
  }

  return (
    <div className="flex flex-col">
      <div className="divide-y divide-heta-border-subtle px-4 py-1 text-xs">
        {loading && commands.length === 0 ? (
          <p className="py-6 text-center text-[11px] text-heta-muted">
            {t("app.shortcuts.extension.loading")}
          </p>
        ) : commands.length === 0 ? (
          <p className="py-6 text-center text-[11px] text-heta-muted">
            {t("app.shortcuts.extension.empty")}
          </p>
        ) : (
          commands.map((cmd) => {
            const labels = resolveCommandLabels(cmd)
            return (
              <ShortcutRow
                description={labels.description}
                key={cmd.name}
                shortcut={cmd.shortcut}
                title={labels.title}
              />
            )
          })
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-heta-border-subtle bg-heta-surface-subtle/50 px-4 py-2">
        <span className="text-[10.5px] leading-tight text-heta-muted">
          {footerHint}
        </span>
        <Button
          onClick={() => void handleCustomize()}
          size="sm"
          variant="secondary">
          {copiedFallback ? (
            <>
              <Check className="h-3 w-3" />
              {t("common.actions.copiedUrl")}
            </>
          ) : (
            <>
              {t("app.shortcuts.extension.customize")}
              <ExternalLink className="h-3 w-3" />
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
