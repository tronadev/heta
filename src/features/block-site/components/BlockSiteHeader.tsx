import { HelpCircle, Trash2 } from "lucide-react"

import { BulkSelectButton, IconButton } from "../../../ui"

interface BlockSiteHeaderProps {
  enabledCount: number
  totalCount: number
  selectedCount: number
  onOpenInfo: () => void
  onSelectAll: () => void
  onClearSelection: () => void
  onInvertSelection: () => void
  onClearSelected: () => void
}

export const BlockSiteHeader = ({
  enabledCount,
  totalCount,
  selectedCount,
  onOpenInfo,
  onSelectAll,
  onClearSelection,
  onInvertSelection,
  onClearSelected
}: BlockSiteHeaderProps) => {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <h2 className="shrink-0 text-sm font-bold text-heta-text">
          Block Site Manager
        </h2>

        <div className="inline-flex items-center overflow-hidden rounded-full border border-heta-border bg-heta-surface-subtle font-mono text-[11px]">
          <span className="bg-teal-100 px-2 py-0.5 font-bold text-teal-800 dark:bg-teal-500/20 dark:text-teal-300">
            {selectedCount > 0
              ? `${selectedCount} selected`
              : `${enabledCount} active`}
          </span>
          <span className="px-2 py-0.5 font-medium text-heta-muted">
            {totalCount} total
          </span>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <IconButton
          onClick={onOpenInfo}
          title="About Block Site feature"
          tone="sky"
          variant="outline">
          <HelpCircle className="h-4 w-4" />
        </IconButton>

        {totalCount > 0 ? (
          <BulkSelectButton
            onClearSelection={onClearSelection}
            onInvertSelection={onInvertSelection}
            onSelectAll={onSelectAll}
            selectedCount={selectedCount}
            totalCount={totalCount}
          />
        ) : null}

        {selectedCount > 0 ? (
          <IconButton
            aria-label="Clear selected"
            onClick={onClearSelected}
            title={`Clear selected (${selectedCount})`}
            tone="rose"
            variant="outline">
            <Trash2 className="h-4 w-4" />
          </IconButton>
        ) : null}
      </div>
    </div>
  )
}
