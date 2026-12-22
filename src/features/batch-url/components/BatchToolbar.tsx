import { Check, Plus, Trash2, Wand2 } from "lucide-react"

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
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-sm font-bold text-heta-text">
        Batch Links{" "}
        <span className="font-normal text-heta-muted">({urlCount} links)</span>
      </h2>

      <div className="flex items-center gap-1.5">
        <IconButton
          disabled={!isBatchIdle}
          onClick={onAddActiveTab}
          title={
            !isBatchIdle
              ? "Cannot add URLs while batch opening is in progress"
              : addedTab
                ? "Added active tab URL"
                : "Add active tab URL to list"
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
          title="Import from Pattern"
          tone="teal"
          variant="outline">
          <Wand2 className="h-4 w-4" />
        </IconButton>

        <IconButton
          disabled={urlCount === 0}
          onClick={onClearUrls}
          title="Clear links"
          tone="rose"
          variant="outline">
          <Trash2 className="h-4 w-4" />
        </IconButton>
      </div>
    </div>
  )
}
