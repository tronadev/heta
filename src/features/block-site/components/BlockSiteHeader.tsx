import {
  CheckCheck,
  HelpCircle,
  List,
  Power,
  PowerOff,
  Trash2
} from "lucide-react"

import { useTranslation } from "../../../core/i18n/react"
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
  const { t } = useTranslation()
  const effectiveVisibleCount = visibleCount ?? totalCount
  const bulkActions: BulkActionItem[] = [
    {
      id: "disable",
      label: t("common.actions.disableSelected"),
      icon: <PowerOff className="h-3.5 w-3.5" />,
      tone: "amber",
      disabled: enabledSelectedCount === 0,
      onClick: onDisableSelected
    },
    {
      id: "enable",
      label: t("common.actions.enableSelected"),
      icon: <Power className="h-3.5 w-3.5" />,
      tone: "teal",
      disabled: disabledSelectedCount === 0,
      onClick: onEnableSelected
    },
    {
      id: "delete",
      label: t("common.actions.deleteSelected"),
      icon: <Trash2 className="h-3.5 w-3.5" />,
      tone: "rose",
      onClick: onClearSelected
    }
  ]

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <h2 className="shrink-0 text-sm font-bold text-heta-text">
          {t("blockSite.title")}
        </h2>

        <StatCapsule
          segments={[
            selectedCount > 0
              ? {
                  id: "selected",
                  icon: <CheckCheck className="h-3 w-3" />,
                  value: selectedCount,
                  label: t("common.counts.selected", { count: selectedCount }),
                  tone: "accent"
                }
              : {
                  id: "active",
                  icon: <Power className="h-3 w-3" />,
                  value: enabledCount,
                  label: t("common.counts.active", { count: enabledCount }),
                  tone: "accent"
                },
            {
              id: "total",
              icon: <List className="h-3 w-3" />,
              value: totalCount,
              label: t("common.counts.total", { count: totalCount }),
              tone: "muted"
            }
          ]}
        />
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <IconButton
          onClick={onOpenInfo}
          title={t("blockSite.aboutTitle")}
          tone="sky"
          variant="outline">
          <HelpCircle className="h-4 w-4" />
        </IconButton>

        {selectedCount > 0 ? (
          <BulkActionsButton
            actions={bulkActions}
            label={t("common.bulk.actionsCount", { count: selectedCount })}
          />
        ) : null}

        {effectiveVisibleCount > 0 ? (
          <BulkSelectButton
            clearSelectionLabel={t("common.bulk.clearSelection")}
            invertSelectionLabel={t("common.bulk.invertSelection")}
            onClearSelection={onClearSelection}
            onInvertSelection={onInvertSelection}
            onSelectAll={onSelectAll}
            selectAllLabel={t("common.bulk.selectAll")}
            selectedCount={selectedCount}
            totalCount={effectiveVisibleCount}
          />
        ) : null}
      </div>
    </div>
  )
}
