import { Globe, Link, ListPlus, Plus } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import {
  Button,
  IconButton,
  Input,
  SortFilterButton,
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
  const [activeMenuOpen, setActiveMenuOpen] = useState(false)
  const activeMenuRef = useRef<HTMLDivElement>(null)

  const filterOptions: FilterOption<BlockSiteStatusFilter>[] = [
    { id: "all", label: "All", count: statusCounts.all },
    { id: "enabled", label: "Active", count: statusCounts.enabled },
    { id: "disabled", label: "Disabled", count: statusCounts.disabled }
  ]

  useEffect(() => {
    if (!activeMenuOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (
        activeMenuRef.current &&
        !activeMenuRef.current.contains(e.target as Node)
      ) {
        setActiveMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [activeMenuOpen])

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

      <div className="relative" ref={activeMenuRef}>
        <IconButton
          onClick={() => setActiveMenuOpen((prev) => !prev)}
          title="Block current active site / URL"
          tone="teal"
          variant="outline">
          <Globe className="h-4 w-4" />
        </IconButton>

        {activeMenuOpen && (
          <div className="absolute right-0 top-full z-30 mt-1 w-52 rounded-xl border border-heta-border bg-heta-surface p-1 shadow-lg animate-pop-in dark:shadow-black/50">
            <button
              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-heta-text-secondary transition hover:bg-heta-primary-soft hover:text-heta-accent"
              onClick={() => {
                setActiveMenuOpen(false)
                onBlockActiveDomain()
              }}
              type="button">
              <Globe className="h-4 w-4 shrink-0 text-heta-accent" />
              <div className="min-w-0">
                <div className="font-semibold text-heta-text">Block Domain</div>
                <div className="truncate text-[10px] text-heta-muted">
                  Block entire domain (*.site.com)
                </div>
              </div>
            </button>

            <button
              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-heta-text-secondary transition hover:bg-heta-primary-soft hover:text-heta-accent"
              onClick={() => {
                setActiveMenuOpen(false)
                onBlockActiveUrlPath()
              }}
              type="button">
              <Link className="h-4 w-4 shrink-0 text-heta-accent" />
              <div className="min-w-0">
                <div className="font-semibold text-heta-text">
                  Block URL Path
                </div>
                <div className="truncate text-[10px] text-heta-muted">
                  Block path only (strip queries)
                </div>
              </div>
            </button>
          </div>
        )}
      </div>

      <IconButton
        onClick={onOpenBulkAdd}
        title="Add multiple domains / URLs (Bulk Add)"
        tone="teal"
        variant="outline">
        <ListPlus className="h-4 w-4" />
      </IconButton>
    </div>
  )
}
