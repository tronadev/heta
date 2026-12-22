import { Check, ExternalLink } from "lucide-react"

import {
  openExtensionShortcutSettings,
  type ExtensionCommandEntry
} from "../../../../core"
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
  const [copiedFallback, triggerCopiedFallback] = useTransientFlag(1800)

  const handleCustomize = async () => {
    const result = await openExtensionShortcutSettings()
    if (!result.opened && result.url && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(result.url)
        triggerCopiedFallback()
      } catch {
        // Ignore clipboard denial
      }
    }
  }

  return (
    <div className="flex flex-col">
      <div className="divide-y divide-heta-border-subtle px-4 py-1 text-xs">
        {loading && commands.length === 0 ? (
          <p className="py-6 text-center text-[11px] text-heta-muted">
            Loading browser shortcuts...
          </p>
        ) : commands.length === 0 ? (
          <p className="py-6 text-center text-[11px] text-heta-muted">
            No extension shortcuts are registered in this browser.
          </p>
        ) : (
          commands.map((cmd) => (
            <ShortcutRow
              description={cmd.description}
              key={cmd.name}
              shortcut={cmd.shortcut}
              title={cmd.title}
            />
          ))
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-heta-border-subtle bg-heta-surface-subtle/50 px-4 py-2">
        <span className="text-[10.5px] leading-tight text-heta-muted">
          Remap global shortcuts in browser settings.
        </span>
        <Button
          onClick={() => void handleCustomize()}
          size="sm"
          variant="secondary">
          {copiedFallback ? (
            <>
              <Check className="h-3 w-3" />
              Copied URL
            </>
          ) : (
            <>
              Customize
              <ExternalLink className="h-3 w-3" />
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
