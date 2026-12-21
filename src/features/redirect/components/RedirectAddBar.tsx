import { CornerDownRight, ListPlus, Plus } from "lucide-react"

import {
  Button,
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

const SORT_OPTIONS: SortOption<RedirectSortField>[] = [
  {
    id: "source",
    label: "Source URL",
    defaultDir: "asc",
    ascLabel: "A–Z",
    descLabel: "Z–A"
  },
  {
    id: "target",
    label: "Target URL",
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
  const filterOptions: FilterOption<RedirectStatusFilter>[] = [
    { id: "all", label: "All", count: statusCounts.all },
    { id: "enabled", label: "Active", count: statusCounts.enabled },
    { id: "disabled", label: "Disabled", count: statusCounts.disabled }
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
        placeholder="From pattern (e.g. *.ads.com)"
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
        placeholder="To URL (e.g. google.com)"
        value={toUrl}
      />
      <IconButton
        aria-label="Preserve path and query"
        aria-pressed={preservePath}
        onClick={() => onPreservePathChange(!preservePath)}
        title={
          preservePath
            ? "Preserve path, query & hash: ON"
            : "Preserve path, query & hash: OFF"
        }
        tone={preservePath ? "teal" : "neutral"}
        variant="outline">
        <CornerDownRight className="h-4 w-4" />
      </IconButton>
      <SortFilterButton
        defaultValue={defaultSortFilter}
        filterOptions={filterOptions}
        onChange={onSortFilterChange}
        sortOptions={SORT_OPTIONS}
        value={sortFilter}
      />
      <Button
        className="h-8 gap-1 px-2.5 font-semibold"
        onClick={onAdd}
        size="sm"
        type="button">
        <Plus className="h-3.5 w-3.5" />
        <span>Add</span>
      </Button>
      <IconButton
        onClick={onOpenBulkAdd}
        title="Add multiple redirect rules (Bulk Add)"
        tone="teal"
        variant="outline">
        <ListPlus className="h-4 w-4" />
      </IconButton>
    </div>
  )
}
