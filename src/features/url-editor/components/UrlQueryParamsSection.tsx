import { Plus, Sliders, Trash2, X } from "lucide-react"

import { IconButton, Input } from "../../../ui"
import type { QueryParam } from "../types"

interface UrlQueryParamsSectionProps {
  queryParams: QueryParam[]
  onKeyChange: (index: number, key: string) => void
  onValueChange: (index: number, value: string) => void
  onAdd: () => void
  onRemove: (index: number) => void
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
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Sliders className="h-3.5 w-3.5 text-heta-muted" />
          <span className="text-[11px] font-bold text-heta-text-secondary">
            Query Parameters
          </span>
        </div>
        <div className="flex items-center gap-2">
          {queryParams.length > 0 && (
            <button
              className="flex cursor-pointer items-center gap-1 text-[11px] font-medium text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
              onClick={onClearAll}
              title="Clear all query parameters"
              type="button">
              <Trash2 className="h-3 w-3" />
              <span>Clear all</span>
            </button>
          )}
          <button
            className="flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-heta-accent hover:underline"
            onClick={onAdd}
            type="button">
            <Plus className="h-3 w-3" />
            <span>Add parameter</span>
          </button>
        </div>
      </div>

      {queryParams.length > 0 ? (
        <div className="space-y-1.5">
          {queryParams.map((param, idx) => (
            <div className="flex items-center gap-1.5" key={idx}>
              <Input
                className="h-7.5 flex-1 px-2 font-mono text-xs"
                onChange={(event) => onKeyChange(idx, event.target.value)}
                placeholder="Key"
                value={param.key}
              />
              <span className="font-mono text-xs text-heta-muted">=</span>
              <Input
                className="h-7.5 flex-1 px-2 font-mono text-xs"
                onChange={(event) => onValueChange(idx, event.target.value)}
                placeholder="Value"
                value={param.value}
              />
              <IconButton
                onClick={() => onRemove(idx)}
                size="sm"
                title="Remove parameter"
                variant="danger">
                <X className="h-3.5 w-3.5" />
              </IconButton>
            </div>
          ))}
        </div>
      ) : (
        <p className="py-1 text-center text-[11px] italic text-heta-muted">
          No query parameters. Click &quot;Add parameter&quot; to append.
        </p>
      )}
    </div>
  )
}
