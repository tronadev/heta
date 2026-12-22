import { CornerDownRight } from "lucide-react"

import { useTranslation } from "../../../core/i18n/react"
import {
  AddWithBulkButton,
  IconButton,
  Input,
  SortFilterButton,
  type FilterOption,
  type SortFilterValue,
  type SortOption
} from "../../../ui"

export type RedirectSortField = "source" | "target" | "date" | "status"
export type RedirectStatusFilter = "all" | "enabled" | "disabled"
export type RedirectSortFilter = SortFilterValue<
  RedirectSortField,
  RedirectStatusFilter
>

interface RedirectAddBarProps {
  fromUrl: string
  toUrl: string
  preservePath: boolean
  onFromUrlChange: (value: string) => void
  onToUrlChange: (value: string) => void
  onPreservePathChange: (next: boolean) => void
  onAdd: () => void
  onOpenBulkAdd: () => void
  sortFilter: RedirectSortFilter
  defaultSortFilter: RedirectSortFilter
  onSortFilterChange: (next: RedirectSortFilter) => void
  statusCounts: {
    all: number
    enabled: number
    disabled: number
  }
}

export const RedirectAddBar = ({
  fromUrl,
  toUrl,
  preservePath,
  onFromUrlChange,
  onToUrlChange,
  onPreservePathChange,
  onAdd,
  onOpenBulkAdd,
  sortFilter,
  defaultSortFilter,
  onSortFilterChange,
  statusCounts
}: RedirectAddBarProps) => {
  const { t } = useTranslation()

  const sortOptions: SortOption<RedirectSortField>[] = [
    {
      id: "source",
      label: t("redirect.sort.source"),
      defaultDir: "asc",
      ascLabel: t("common.sortFilter.aToZ"),
      descLabel: t("common.sortFilter.zToA")
    },
    {
      id: "target",
      label: t("redirect.sort.target"),
      defaultDir: "asc",
      ascLabel: t("common.sortFilter.aToZ"),
      descLabel: t("common.sortFilter.zToA")
    },
    {
      id: "date",
      label: t("redirect.sort.date"),
      defaultDir: "desc",
      ascLabel: t("common.sortFilter.oldest"),
      descLabel: t("common.sortFilter.newest")
    },
    {
      id: "status",
      label: t("redirect.sort.status"),
      defaultDir: "asc",
      ascLabel: t("common.sortFilter.active"),
      descLabel: t("common.sortFilter.paused")
    }
  ]

  const filterOptions: FilterOption<RedirectStatusFilter>[] = [
    { id: "all", label: t("common.sortFilter.all"), count: statusCounts.all },
    {
      id: "enabled",
      label: t("common.sortFilter.active"),
      count: statusCounts.enabled
    },
    {
      id: "disabled",
      label: t("common.sortFilter.disabled"),
      count: statusCounts.disabled
    }
  ]

  return (
    <div className="flex items-center gap-1.5">
      <Input
        className="h-8 flex-1 px-2.5 py-1 text-xs"
        onChange={(event) => onFromUrlChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault()
            onAdd()
          }
        }}
        placeholder={t("redirect.addBar.fromPlaceholder")}
        value={fromUrl}
      />
      <Input
        className="h-8 flex-1 px-2.5 py-1 text-xs"
        onChange={(event) => onToUrlChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault()
            onAdd()
          }
        }}
        placeholder={t("redirect.addBar.toPlaceholder")}
        value={toUrl}
      />
      <IconButton
        aria-label={t("redirect.addBar.preservePathAria")}
        aria-pressed={preservePath}
        onClick={() => onPreservePathChange(!preservePath)}
        title={
          preservePath
            ? t("redirect.addBar.preservePathOn")
            : t("redirect.addBar.preservePathOff")
        }
        tone={preservePath ? "teal" : "neutral"}
        variant="outline">
        <CornerDownRight className="h-4 w-4" />
      </IconButton>
      <AddWithBulkButton
        bulkLabel={t("common.actions.addMultiple")}
        bulkTitle={t("redirect.addBar.bulkTitle")}
        label={t("common.actions.add")}
        onAdd={onAdd}
        onOpenBulkAdd={onOpenBulkAdd}
      />
      <SortFilterButton
        defaultAscLabel={t("common.sortFilter.asc")}
        defaultDescLabel={t("common.sortFilter.desc")}
        defaultValue={defaultSortFilter}
        filterOptions={filterOptions}
        filterSectionLabel={t("common.sortFilter.status")}
        label={t("common.sortFilter.label")}
        onChange={onSortFilterChange}
        resetLabel={t("common.sortFilter.reset")}
        sortOptions={sortOptions}
        sortSectionLabel={t("common.sortFilter.sortBy")}
        value={sortFilter}
      />
    </div>
  )
}
