import { Globe, Link } from "lucide-react"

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

const SORT_OPTIONS: SortOption<BlockSiteSortField>[] = [
  {
    id: "name",
    label: "Name",
    defaultDir: "asc",
    ascLabel: "A–Z",
    descLabel: "Z–A"
  },
  {
    id: "date",
    label: "Modified date",
    defaultDir: "desc",
    ascLabel: "Oldest",
    descLabel: "Newest"
  },
  {
    id: "status",
    label: "Status",
    defaultDir: "asc",
    ascLabel: "Active",
    descLabel: "Paused"
  }
]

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
  const filterOptions: FilterOption<BlockSiteStatusFilter>[] = [
    { id: "all", label: "All", count: statusCounts.all },
    { id: "enabled", label: "Active", count: statusCounts.enabled },
    { id: "disabled", label: "Disabled", count: statusCounts.disabled }
  ]

  const extraAddItems: AddMenuItem[] = [
    {
      id: "block-active-domain",
      label: "Block Domain",
      description: "Block entire domain (*.site.com)",
      icon: <Globe className="h-3.5 w-3.5" />,
      onClick: onBlockActiveDomain,
      dividerBefore: true
    },
    {
      id: "block-active-url-path",
      label: "Block URL Path",
      description: "Block path only (strip queries)",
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
        placeholder="Domain or URL to block (e.g. example.com or site.com/path)"
        value={value}
      />

      <AddWithBulkButton
        bulkTitle="Add multiple domains / URLs (Bulk Add)"
        extraItems={extraAddItems}
        menuWidthClassName="w-52"
        onAdd={onAdd}
        onOpenBulkAdd={onOpenBulkAdd}
      />

      <SortFilterButton
        defaultValue={defaultSortFilter}
        filterOptions={filterOptions}
        onChange={onSortFilterChange}
        sortOptions={SORT_OPTIONS}
        value={sortFilter}
      />
    </div>
  )
}
