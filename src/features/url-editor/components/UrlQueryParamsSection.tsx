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
          <Sliders className="h-3.5 w-3.5 text-slate-500" />
          <span className="text-[11px] font-bold text-slate-700">
            Query Parameters
          </span>
        </div>
        <div className="flex items-center gap-2">
          {queryParams.length > 0 && (
            <button
              className="flex cursor-pointer items-center gap-1 text-[11px] font-medium text-rose-600 hover:text-rose-700"
              onClick={onClearAll}
              title="Clear all query parameters"
              type="button">
              <Trash2 className="h-3 w-3" />
              <span>Clear all</span>
            </button>
          )}
          <button
            className="flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-teal-700 hover:text-teal-800"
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
                className="h-7.5 flex-1 bg-white px-2 font-mono text-xs"
                onChange={(event) => onKeyChange(idx, event.target.value)}
                placeholder="Key"
                value={param.key}
              />
              <span className="font-mono text-xs text-slate-400">=</span>
              <Input
                className="h-7.5 flex-1 bg-white px-2 font-mono text-xs"
                onChange={(event) => onValueChange(idx, event.target.value)}
                placeholder="Value"
                value={param.value}
              />
              <IconButton
                className="text-slate-400 hover:text-rose-600"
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
        <p className="py-1 text-center text-[11px] italic text-slate-400">
          No query parameters. Click &quot;Add parameter&quot; to append.
        </p>
      )}
    </div>
  )
}
