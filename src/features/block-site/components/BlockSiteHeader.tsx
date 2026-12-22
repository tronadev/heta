import {
  CheckCheck,
  HelpCircle,
  List,
  Power,
  PowerOff,
  Trash2
} from "lucide-react"

import {
  BulkActionsButton,
  BulkSelectButton,
  IconButton,
  StatCapsule,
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

        <StatCapsule
          segments={[
            selectedCount > 0
              ? {
                  id: "selected",
                  icon: <CheckCheck className="h-3 w-3" />,
                  value: selectedCount,
                  label: `${selectedCount} selected`,
                  tone: "accent"
                }
              : {
                  id: "active",
                  icon: <Power className="h-3 w-3" />,
                  value: enabledCount,
                  label: `${enabledCount} active`,
                  tone: "accent"
                },
            {
              id: "total",
              icon: <List className="h-3 w-3" />,
              value: totalCount,
              label: `${totalCount} total`,
              tone: "muted"
            }
          ]}
        />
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
