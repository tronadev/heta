import {
  Check,
  HelpCircle,
  RotateCcw,
  SlidersHorizontal,
  Sparkles
} from "lucide-react"

import { useTranslation } from "../../../core/i18n/react"
import { cn, IconButton, StatCapsule } from "../../../ui"
import type { CleanUrlResult } from "../types"

interface UrlEditorHeaderProps {
  paramCount: number
  cleanResult: CleanUrlResult
  reloaded?: boolean
  onClean: () => void
  onReload: () => void
  onOpenInfo: () => void
}

export const UrlEditorHeader = ({
  paramCount,
  cleanResult,
  reloaded = false,
  onClean,
  onReload,
  onOpenInfo
}: UrlEditorHeaderProps) => {
  const { t, tPlural } = useTranslation()

  const buildCleanTooltip = (): string => {
    const actions: string[] = []
    if (cleanResult.unwrappedFrom) {
      actions.push(
        t("urlEditor.header.unwrapAction", { rule: cleanResult.unwrappedFrom })
      )
    }
    if (cleanResult.pathCleaned) {
      actions.push(t("urlEditor.header.cleanPathAction"))
    }
    if (cleanResult.removedParamCount > 0) {
      actions.push(
        tPlural(
          "urlEditor.header.removeParamsAction",
          cleanResult.removedParamCount
        )
      )
    }
    const rules =
      cleanResult.matchedRuleLabels.length > 0
        ? ` (${cleanResult.matchedRuleLabels.join(", ")})`
        : ""
    return t("urlEditor.header.cleanTooltip", {
      actions: actions.join(" & "),
      rules
    })
  }

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <h2 className="shrink-0 text-sm font-bold text-heta-text">
          {t("urlEditor.title")}
        </h2>

        <StatCapsule
          segments={[
            {
              id: "params",
              icon: <SlidersHorizontal className="h-3 w-3" />,
              value: paramCount,
              label: tPlural("urlEditor.capsule.params", paramCount),
              tone: "accent"
            }
          ]}
        />
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        {cleanResult.canClean ? (
          <button
            className={cn(
              "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
            )}
            onClick={onClean}
            title={buildCleanTooltip()}
            type="button">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {cleanResult.removedParamCount > 0
                ? t("urlEditor.header.cleanCount", {
                    count: cleanResult.removedParamCount
                  })
                : t("urlEditor.header.clean")}
            </span>
          </button>
        ) : null}

        <IconButton
          onClick={onReload}
          title={
            reloaded
              ? t("urlEditor.header.reloadedTitle")
              : t("urlEditor.header.reloadTitle")
          }
          tone={reloaded ? "emerald" : "neutral"}
          variant="outline">
          {reloaded ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <RotateCcw className="h-3.5 w-3.5" />
          )}
        </IconButton>

        <IconButton
          onClick={onOpenInfo}
          title={t("urlEditor.aboutTitle")}
          tone="sky"
          variant="outline">
          <HelpCircle className="h-4 w-4" />
        </IconButton>
      </div>
    </div>
  )
}
