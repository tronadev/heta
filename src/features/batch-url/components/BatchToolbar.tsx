import { Plus, Trash2, Wand2 } from "lucide-react"

import { IconButton } from "../../../ui"

interface BatchToolbarProps {
  urlCount: number
  isBatchIdle: boolean
  onAddActiveTab: () => void
  onOpenPatternImport: () => void
  onClearUrls: () => void
}

export const BatchToolbar = ({
  urlCount,
  isBatchIdle,
  onAddActiveTab,
  onOpenPatternImport,
  onClearUrls
}: BatchToolbarProps) => {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-sm font-bold text-slate-800">
        Batch Links{" "}
        <span className="font-normal text-slate-500">
          ({urlCount} links)
        </span>
      </h2>

      <div className="flex items-center gap-1.5">
        <IconButton
          disabled={!isBatchIdle}
          onClick={onAddActiveTab}
          title={
            isBatchIdle
              ? "Add active tab URL to list"
              : "Cannot add URLs while batch opening is in progress"
          }
          tone="teal"
          variant="tinted">
          <Plus className="h-4 w-4 text-teal-600" />
        </IconButton>

        <IconButton
          onClick={onOpenPatternImport}
          title="Import from Pattern"
          tone="teal"
          variant="tinted">
          <Wand2 className="h-4 w-4 text-teal-600" />
        </IconButton>

        <IconButton
          disabled={urlCount === 0}
          onClick={onClearUrls}
          title="Clear links"
          variant="danger">
          <Trash2 className="h-4 w-4" />
        </IconButton>
      </div>
    </div>
  )
}
