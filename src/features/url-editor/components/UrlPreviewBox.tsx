import { Eye, Pin, PinOff } from "lucide-react"

import { useTranslation } from "../../../core/i18n/react"
import { cn } from "../../../ui"

interface UrlPreviewBoxProps {
  previewUrl: string
  error?: string | null
  isPinned: boolean
  onTogglePin: () => void
}

export const UrlPreviewBox = ({
  previewUrl,
  error,
  isPinned,
  onTogglePin
}: UrlPreviewBoxProps) => {
  const { t } = useTranslation()

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] font-semibold text-heta-text-secondary">
        <div className="flex items-center gap-1.5">
          <Eye className="h-3.5 w-3.5 text-heta-accent" />
          <span>{t("urlEditor.preview.title")}</span>
        </div>
        <button
          className={cn(
            "flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium transition",
            isPinned
              ? "text-heta-accent hover:bg-heta-primary-soft"
              : "text-heta-muted hover:bg-heta-surface-subtle hover:text-heta-text"
          )}
          onClick={onTogglePin}
          title={
            isPinned
              ? t("urlEditor.preview.unpinTitle")
              : t("urlEditor.preview.pinTitle")
          }
          type="button">
          {isPinned ? (
            <>
              <PinOff className="h-3 w-3" />
              <span>{t("urlEditor.preview.unpin")}</span>
            </>
          ) : (
            <>
              <Pin className="h-3 w-3" />
              <span>{t("urlEditor.preview.pinToBottom")}</span>
            </>
          )}
        </button>
      </div>
      <div
        className={cn(
          "max-h-[56px] min-h-[38px] select-all overflow-y-auto break-all rounded-lg border bg-heta-surface-subtle/60 p-2 font-mono text-[11px] leading-relaxed text-heta-text",
          error && !previewUrl ? "border-rose-500/60" : "border-heta-border"
        )}>
        {previewUrl ? (
          previewUrl
        ) : (
          <span
            className={cn(
              "italic",
              error ? "text-rose-600 dark:text-rose-400" : "text-heta-muted"
            )}>
            {error || t("urlEditor.preview.empty")}
          </span>
        )}
      </div>
    </div>
  )
}
