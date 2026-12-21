import { HelpCircle, Power, PowerOff, Trash2 } from "lucide-react"

import {
  BulkActionsButton,
  BulkSelectButton,
  IconButton,
  type BulkActionItem
} from "../../../ui"

interface BlockSiteHeaderProps {
  enabledCount: number
  totalCount: number
  visibleCount?: number
  selectedCount: number
  enabledSelectedCount: number
  disabledSelectedCount: number
  onOpenInfo: () => void
  onSelectAll: () => void
  onClearSelection: () => void
  onInvertSelection: () => void
  onDisableSelected: () => void
  onEnableSelected: () => void
  onClearSelected: () => void
}

export const BlockSiteHeader = ({
  enabledCount,
  totalCount,
  visibleCount,
  selectedCount,
  enabledSelectedCount,
  disabledSelectedCount,
  onOpenInfo,
  onSelectAll,
  onClearSelection,
  onInvertSelection,
  onDisableSelected,
  onEnableSelected,
  onClearSelected
}: BlockSiteHeaderProps) => {
  const effectiveVisibleCount = visibleCount ?? totalCount
  const bulkActions: BulkActionItem[] = [
    {
      id: "disable",
      label: "Disable selected",
      icon: <PowerOff className="h-3.5 w-3.5" />,
      tone: "amber",
      disabled: enabledSelectedCount === 0,
      onClick: onDisableSelected
    },
    {
      id: "enable",
      label: "Enable selected",
      icon: <Power className="h-3.5 w-3.5" />,
      tone: "teal",
      disabled: disabledSelectedCount === 0,
      onClick: onEnableSelected
    },
    {
      id: "delete",
      label: "Delete selected",
      icon: <Trash2 className="h-3.5 w-3.5" />,
      tone: "rose",
      onClick: onClearSelected
    }
  ]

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

        {selectedCount > 0 ? (
          <BulkActionsButton
            actions={bulkActions}
            label={`Bulk actions (${selectedCount})`}
          />
        ) : null}

        {effectiveVisibleCount > 0 ? (
          <BulkSelectButton
            onClearSelection={onClearSelection}
            onInvertSelection={onInvertSelection}
            onSelectAll={onSelectAll}
            selectedCount={selectedCount}
            totalCount={effectiveVisibleCount}
          />
        ) : null}
      </div>
    </div>
  )
}
