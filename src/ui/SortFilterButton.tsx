import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Filter,
  ListFilter,
  RotateCcw
} from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { cn } from "./cn"
import { IconButton, type IconButtonSize } from "./IconButton"

export type SortDirection = "asc" | "desc"

export interface SortOption<TField extends string = string> {
  id: TField
  label: string
  defaultDir?: SortDirection
  ascLabel?: string
  descLabel?: string
}

export interface FilterOption<TFilter extends string = string> {
  id: TFilter
  label: string
  count?: number
}

export interface SortFilterValue<
  TField extends string = string,
  TFilter extends string = string
> {
  sortBy: TField
  sortDir: SortDirection
  filter: TFilter
}

export interface SortFilterButtonProps<
  TField extends string = string,
  TFilter extends string = string
> {
  value: SortFilterValue<TField, TFilter>
  onChange: (next: SortFilterValue<TField, TFilter>) => void
  sortOptions: SortOption<TField>[]
  filterOptions?: FilterOption<TFilter>[]
  defaultValue?: SortFilterValue<TField, TFilter>
  sortSectionLabel?: string
  sortSectionIcon?: ReactNode
  filterSectionLabel?: string
  filterSectionIcon?: ReactNode
  resetLabel?: string
  defaultAscLabel?: string
  defaultDescLabel?: string
  disabled?: boolean
  size?: IconButtonSize
  align?: "left" | "right"
  label?: string
  icon?: ReactNode
  menuWidthClassName?: string
}

const OPEN_DELAY_MS = 120
const CLOSE_DELAY_MS = 150

export const SortFilterButton = <
  TField extends string = string,
  TFilter extends string = string
>({
  value,
  onChange,
  sortOptions,
  filterOptions = [],
  defaultValue,
  sortSectionLabel = "Sort by",
  sortSectionIcon,
  filterSectionLabel = "Status",
  filterSectionIcon,
  resetLabel = "Reset",
  defaultAscLabel = "Asc",
  defaultDescLabel = "Desc",
  disabled = false,
  size = "md",
  align = "right",
  label = "Sort & Filter",
  icon,
  menuWidthClassName = "w-52"
}: SortFilterButtonProps<TField, TFilter>) => {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const hasFilterActive =
    defaultValue !== undefined && value.filter !== defaultValue.filter
  const hasSortChanged =
    defaultValue !== undefined &&
    (value.sortBy !== defaultValue.sortBy ||
      value.sortDir !== defaultValue.sortDir)
  const isModified = hasFilterActive || hasSortChanged

  const clearTimers = () => {
    if (openTimerRef.current !== null) {
      clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      clearTimers()
    }
  }, [])

  useEffect(() => {
    if (disabled) {
      clearTimers()
      setOpen(false)
    }
  }, [disabled])

  useEffect(() => {
    if (!open) return

    const handleMouseDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        clearTimers()
        setOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation()
        clearTimers()
        setOpen(false)
      }
    }

    document.addEventListener("mousedown", handleMouseDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleMouseDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  const handleMouseEnter = () => {
    if (disabled) return
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    if (!open && openTimerRef.current === null) {
      openTimerRef.current = setTimeout(() => {
        openTimerRef.current = null
        setOpen(true)
      }, OPEN_DELAY_MS)
    }
  }

  const handleMouseLeave = () => {
    if (openTimerRef.current !== null) {
      clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    if (open && closeTimerRef.current === null) {
      closeTimerRef.current = setTimeout(() => {
        closeTimerRef.current = null
        setOpen(false)
      }, CLOSE_DELAY_MS)
    }
  }

  const handleToggleClick = () => {
    if (disabled) return
    clearTimers()
    setOpen((prev) => !prev)
  }

  const handleSortSelect = (option: SortOption<TField>) => {
    if (value.sortBy === option.id) {
      onChange({
        ...value,
        sortDir: value.sortDir === "asc" ? "desc" : "asc"
      })
      return
    }
    onChange({
      ...value,
      sortBy: option.id,
      sortDir: option.defaultDir ?? "asc"
    })
  }

  const handleFilterSelect = (filterId: TFilter) => {
    onChange({
      ...value,
      filter: filterId
    })
  }

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      ref={containerRef}>
      <IconButton
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={label}
        disabled={disabled}
        onClick={handleToggleClick}
        size={size}
        title={label}
        tone={isModified ? "teal" : "neutral"}
        variant="outline">
        {icon ?? <ListFilter className="h-4 w-4" />}
      </IconButton>

      {hasFilterActive ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-teal-500 ring-2 ring-heta-bg"
        />
      ) : null}

      {open && !disabled ? (
        <div
          className={cn(
            "absolute top-full z-30 pt-1",
            align === "right" ? "right-0" : "left-0"
          )}
          role="menu">
          <div
            className={cn(
              "rounded-lg border border-heta-border bg-heta-surface p-1.5 shadow-lg animate-pop-in dark:shadow-black/50",
              menuWidthClassName
            )}>
            <div className="mb-1 flex items-center justify-between px-1.5 pt-0.5">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-heta-muted">
                <span aria-hidden="true" className="inline-flex shrink-0">
                  {sortSectionIcon ?? <ArrowUpDown className="h-3 w-3" />}
                </span>
                <span>{sortSectionLabel}</span>
              </span>
              {defaultValue && isModified ? (
                <button
                  className="inline-flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 text-[10px] font-medium text-teal-700 transition hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-500/15"
                  onClick={() => onChange(defaultValue)}
                  type="button">
                  <RotateCcw className="h-2.5 w-2.5" />
                  <span>{resetLabel}</span>
                </button>
              ) : null}
            </div>

            <div className="space-y-0.5">
              {sortOptions.map((option) => {
                const isActive = value.sortBy === option.id
                const dirText = isActive
                  ? value.sortDir === "asc"
                    ? option.ascLabel ?? defaultAscLabel
                    : option.descLabel ?? defaultDescLabel
                  : null

                return (
                  <button
                    aria-checked={isActive}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs transition",
                      isActive
                        ? "bg-heta-primary-soft/70 font-medium text-heta-accent"
                        : "text-heta-text-secondary hover:bg-heta-surface-subtle hover:text-heta-text"
                    )}
                    key={option.id}
                    onClick={() => handleSortSelect(option)}
                    role="menuitemradio"
                    type="button">
                    <span className="truncate">{option.label}</span>
                    {isActive ? (
                      <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold">
                        <span>{dirText}</span>
                        {value.sortDir === "asc" ? (
                          <ArrowUp className="h-3 w-3" />
                        ) : (
                          <ArrowDown className="h-3 w-3" />
                        )}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>

            {filterOptions.length > 0 ? (
              <>
                <div className="my-1.5 border-t border-heta-border-subtle" />
                <div className="mb-1 px-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-heta-muted">
                    <span aria-hidden="true" className="inline-flex shrink-0">
                      {filterSectionIcon ?? <Filter className="h-3 w-3" />}
                    </span>
                    <span>{filterSectionLabel}</span>
                  </span>
                </div>
                <div className="space-y-0.5">
                  {filterOptions.map((option) => {
                    const isActive = value.filter === option.id
                    return (
                      <button
                        aria-checked={isActive}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs transition",
                          isActive
                            ? "bg-heta-primary-soft/70 font-medium text-heta-accent"
                            : "text-heta-text-secondary hover:bg-heta-surface-subtle hover:text-heta-text"
                        )}
                        key={option.id}
                        onClick={() => handleFilterSelect(option.id)}
                        role="menuitemradio"
                        type="button">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <Check
                            className={cn(
                              "h-3 w-3 shrink-0",
                              isActive ? "opacity-100" : "opacity-0"
                            )}
                          />
                          <span className="truncate">{option.label}</span>
                        </span>
                        {typeof option.count === "number" ? (
                          <span className="font-mono text-[10px] text-heta-muted">
                            {option.count}
                          </span>
                        ) : null}
                      </button>
                    )
                  })}
                </div>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}
