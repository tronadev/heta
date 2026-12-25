import { Globe, Link } from "lucide-react"

import { useTranslation } from "../../../core/i18n/react"
import {
  AddWithBulkButton,
  Input,
  SortFilterButton,
  type AddMenuItem,
  type FilterOption,
  type SortFilterValue,
  type SortOption
} from "../../../ui"

export type BlockSiteSortField = "name" | "date" | "status"
export type BlockSiteStatusFilter = "all" | "enabled" | "disabled"
export type BlockSiteSortFilter = SortFilterValue<
  BlockSiteSortField,
  BlockSiteStatusFilter
>

interface BlockSiteAddBarProps {
  value: string
  onChange: (value: string) => void
  onAdd: () => void
  onBlockActiveDomain: () => void
  onBlockActiveUrlPath: () => void
  onOpenBulkAdd: () => void
  sortFilter: BlockSiteSortFilter
  defaultSortFilter: BlockSiteSortFilter
  onSortFilterChange: (next: BlockSiteSortFilter) => void
  statusCounts: {
    all: number
    enabled: number
    disabled: number
  }
}

export const BlockSiteAddBar = ({
  value,
  onChange,
  onAdd,
  onBlockActiveDomain,
  onBlockActiveUrlPath,
  onOpenBulkAdd,
  sortFilter,
  defaultSortFilter,
  onSortFilterChange,
  statusCounts
}: BlockSiteAddBarProps) => {
  const { t } = useTranslation()

  const sortOptions: SortOption<BlockSiteSortField>[] = [
    {
      id: "name",
      label: t("blockSite.sort.name"),
      defaultDir: "asc",
      ascLabel: t("common.sortFilter.aToZ"),
      descLabel: t("common.sortFilter.zToA")
    },
    {
      id: "date",
      label: t("blockSite.sort.date"),
      defaultDir: "desc",
      ascLabel: t("common.sortFilter.oldest"),
      descLabel: t("common.sortFilter.newest")
    },
    {
      id: "status",
      label: t("blockSite.sort.status"),
      defaultDir: "asc",
      ascLabel: t("common.sortFilter.active"),
      descLabel: t("common.sortFilter.paused")
    }
  ]

  const filterOptions: FilterOption<BlockSiteStatusFilter>[] = [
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

  const extraAddItems: AddMenuItem[] = [
    {
      id: "block-active-domain",
      label: t("blockSite.addBar.blockDomain"),
      description: t("blockSite.addBar.blockDomainDesc"),
      icon: <Globe className="h-3.5 w-3.5" />,
      onClick: onBlockActiveDomain,
      dividerBefore: true
    },
    {
      id: "block-active-url-path",
      label: t("blockSite.addBar.blockUrlPath"),
      description: t("blockSite.addBar.blockUrlPathDesc"),
      icon: <Link className="h-3.5 w-3.5" />,
      onClick: onBlockActiveUrlPath
    }
  ]

  return (
    <div className="flex items-center gap-1.5">
      <Input
        className="h-8 flex-1 px-2.5 py-1 text-xs"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault()
            onAdd()
          }
        }}
        placeholder={t("blockSite.addBar.placeholder")}
        value={value}
      />

      <AddWithBulkButton
        bulkLabel={t("common.actions.addMultiple")}
        bulkTitle={t("blockSite.addBar.bulkTitle")}
        extraItems={extraAddItems}
        label={t("common.actions.add")}
        menuWidthClassName="w-52"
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
