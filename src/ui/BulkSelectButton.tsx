import { ArrowLeftRight, CheckCheck, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { cn } from "./cn"
import { IconButton, type IconButtonSize } from "./IconButton"

export interface BulkSelectButtonProps {
  selectedCount: number
  totalCount: number
  onSelectAll: () => void
  onClearSelection: () => void
  onInvertSelection: () => void
  disabled?: boolean
  size?: IconButtonSize
  align?: "left" | "right"
  selectAllLabel?: string
  clearSelectionLabel?: string
  invertSelectionLabel?: string
}

const OPEN_DELAY_MS = 120
const CLOSE_DELAY_MS = 150

export const BulkSelectButton = ({
  selectedCount,
  totalCount,
  onSelectAll,
  onClearSelection,
  onInvertSelection,
  disabled = false,
  size = "md",
  align = "right",
  selectAllLabel = "Select all",
  clearSelectionLabel = "Clear selection",
  invertSelectionLabel = "Invert selection"
}: BulkSelectButtonProps) => {
  const [open, setOpen] = useState(false)
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const isDisabled = disabled || totalCount === 0
  const allSelected = totalCount > 0 && selectedCount >= totalCount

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
    if (isDisabled) {
      clearTimers()
      setOpen(false)
    }
  }, [isDisabled])

  const handleMouseEnter = () => {
    if (isDisabled) return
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

  const runAndClose = (action: () => void) => {
    clearTimers()
    setOpen(false)
    action()
  }

  const alternateIsSelectAll = allSelected
  const alternateDisabled = alternateIsSelectAll
    ? allSelected
    : selectedCount === 0

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}>
      {allSelected ? (
        <IconButton
          aria-expanded={open}
          aria-haspopup="menu"
          disabled={isDisabled}
          onClick={() => runAndClose(onClearSelection)}
          size={size}
          title={clearSelectionLabel}
          tone="rose"
          variant="outline">
          <X className="h-4 w-4" />
        </IconButton>
      ) : (
        <IconButton
          aria-expanded={open}
          aria-haspopup="menu"
          disabled={isDisabled}
          onClick={() => runAndClose(onSelectAll)}
          size={size}
          title={selectAllLabel}
          tone="teal"
          variant="outline">
          <CheckCheck className="h-4 w-4" />
        </IconButton>
      )}

      {open && !isDisabled ? (
        <div
          className={cn(
            "absolute top-full z-30 pt-1",
            align === "right" ? "right-0" : "left-0"
          )}
          role="menu">
          <div className="w-40 rounded-lg border border-heta-border bg-heta-surface p-1 shadow-lg animate-pop-in dark:shadow-black/50">
            <button
              className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent disabled:hover:text-heta-text-secondary"
              disabled={alternateDisabled}
              onClick={() =>
                runAndClose(
                  alternateIsSelectAll ? onSelectAll : onClearSelection
                )
              }
              role="menuitem"
              type="button">
              {alternateIsSelectAll ? (
                <>
                  <CheckCheck className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
                  <span className="truncate">{selectAllLabel}</span>
                </>
              ) : (
                <>
                  <X className="h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span className="truncate">{clearSelectionLabel}</span>
                </>
              )}
            </button>

            <button
              className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text"
              onClick={() => runAndClose(onInvertSelection)}
              role="menuitem"
              type="button">
              <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 text-heta-accent" />
              <span className="truncate">{invertSelectionLabel}</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
