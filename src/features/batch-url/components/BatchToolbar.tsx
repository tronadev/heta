import { Check, Plus, Trash2, Wand2 } from "lucide-react"

import { useTranslation } from "../../../core/i18n/react"
import { IconButton } from "../../../ui"

interface BatchToolbarProps {
  urlCount: number
  isBatchIdle: boolean
  addedTab?: boolean
  onAddActiveTab: () => void
  onOpenPatternImport: () => void
  onClearUrls: () => void
}

export const BatchToolbar = ({
  urlCount,
  isBatchIdle,
  addedTab = false,
  onAddActiveTab,
  onOpenPatternImport,
  onClearUrls
}: BatchToolbarProps) => {
  const { t, tPlural } = useTranslation()

  return (
    <div className="flex items-center justify-between">
      <h2 className="text-sm font-bold text-heta-text">
        {t("batchUrl.title")}{" "}
        <span className="font-normal text-heta-muted">
          {tPlural("batchUrl.linkCount", urlCount)}
        </span>
      </h2>

      <div className="flex items-center gap-1.5">
        <IconButton
          disabled={!isBatchIdle}
          onClick={onAddActiveTab}
          title={
            !isBatchIdle
              ? t("batchUrl.toolbar.addActiveTabLocked")
              : addedTab
                ? t("batchUrl.toolbar.addedActiveTab")
                : t("batchUrl.toolbar.addActiveTab")
          }
          tone={addedTab ? "emerald" : "teal"}
          variant="outline">
          {addedTab ? (
            <Check className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
        </IconButton>

        <IconButton
          onClick={onOpenPatternImport}
          title={t("batchUrl.toolbar.importPattern")}
          tone="teal"
          variant="outline">
          <Wand2 className="h-4 w-4" />
        </IconButton>

        <IconButton
          disabled={urlCount === 0}
          onClick={onClearUrls}
          title={t("batchUrl.toolbar.clearLinks")}
          tone="rose"
          variant="outline">
          <Trash2 className="h-4 w-4" />
        </IconButton>
      </div>
    </div>
  )
}
