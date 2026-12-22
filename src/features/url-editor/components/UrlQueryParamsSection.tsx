import { Plus, Sliders, Trash2, X } from "lucide-react"

import { useTranslation } from "../../../core/i18n/react"
import { IconButton, Input } from "../../../ui"
import type { QueryParamRow } from "../types"

interface UrlQueryParamsSectionProps {
  queryParams: QueryParamRow[]
  onKeyChange: (id: string, key: string) => void
  onValueChange: (id: string, value: string) => void
  onAdd: () => void
  onRemove: (id: string) => void
  onClearAll: () => void
}

export const UrlQueryParamsSection = ({
  queryParams,
  onKeyChange,
  onValueChange,
  onAdd,
  onRemove,
  onClearAll
}: UrlQueryParamsSectionProps) => {
  const { t } = useTranslation()

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Sliders className="h-3.5 w-3.5 text-heta-muted" />
          <span className="text-[11px] font-bold text-heta-text-secondary">
            {t("urlEditor.queryParams.title")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {queryParams.length > 0 && (
            <button
              className="flex cursor-pointer items-center gap-1 text-[11px] font-medium text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
              onClick={onClearAll}
              title={t("urlEditor.queryParams.clearAllTitle")}
              type="button">
              <Trash2 className="h-3 w-3" />
              <span>{t("urlEditor.queryParams.clearAll")}</span>
            </button>
          )}
          <button
            className="flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-heta-accent hover:underline"
            onClick={onAdd}
            type="button">
            <Plus className="h-3 w-3" />
            <span>{t("urlEditor.queryParams.addParameter")}</span>
          </button>
        </div>
      </div>

      {queryParams.length > 0 ? (
        <div className="space-y-1.5">
          {queryParams.map((param, idx) => (
            <div className="flex items-center gap-1.5" key={param.id}>
              <Input
                aria-label={t("urlEditor.queryParams.keyAria", {
                  index: idx + 1
                })}
                className="h-7.5 flex-1 px-2 font-mono text-xs"
                onChange={(event) => onKeyChange(param.id, event.target.value)}
                placeholder={t("urlEditor.queryParams.keyPlaceholder")}
                value={param.key}
              />
              <span className="font-mono text-xs text-heta-muted">=</span>
              <Input
                aria-label={t("urlEditor.queryParams.valueAria", {
                  index: idx + 1
                })}
                className="h-7.5 flex-1 px-2 font-mono text-xs"
                onChange={(event) =>
                  onValueChange(param.id, event.target.value)
                }
                placeholder={t("urlEditor.queryParams.valuePlaceholder")}
                value={param.value}
              />
              <IconButton
                aria-label={t("urlEditor.queryParams.removeAria", {
                  name: param.key || idx + 1
                })}
                onClick={() => onRemove(param.id)}
                size="sm"
                title={t("urlEditor.queryParams.removeTitle")}
                variant="danger">
                <X className="h-3.5 w-3.5" />
              </IconButton>
            </div>
          ))}
        </div>
      ) : (
        <p className="py-1 text-center text-[11px] italic text-heta-muted">
          {t("urlEditor.queryParams.empty")}
        </p>
      )}
    </div>
  )
}
