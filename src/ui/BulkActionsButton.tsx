import { Zap } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { cn } from "./cn"
import { IconButton, type IconButtonSize, type IconButtonTone } from "./IconButton"

export type BulkActionTone = "teal" | "amber" | "rose" | "neutral"

export interface BulkActionItem {
  id: string
  label: string
  icon: ReactNode
  onClick: () => void
  disabled?: boolean
  tone?: BulkActionTone
}

export interface BulkActionsButtonProps {
  actions: BulkActionItem[]
  disabled?: boolean
  size?: IconButtonSize
  align?: "left" | "right"
  label?: string
  icon?: ReactNode
  tone?: IconButtonTone
  menuWidthClassName?: string
}

const OPEN_DELAY_MS = 120
const CLOSE_DELAY_MS = 150

const ITEM_TONE_CLASSES: Record<BulkActionTone, string> = {
  neutral:
    "text-heta-text-secondary hover:bg-heta-surface-subtle hover:text-heta-text",
  teal: "text-heta-text-secondary hover:bg-heta-surface-subtle hover:text-heta-text",
  amber:
    "text-heta-text-secondary hover:bg-heta-surface-subtle hover:text-heta-text",
  rose: "text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
}

const ICON_TONE_CLASSES: Record<BulkActionTone, string> = {
  neutral: "text-heta-muted",
  teal: "text-teal-600 dark:text-teal-400",
  amber: "text-amber-600 dark:text-amber-400",
  rose: "text-rose-600 dark:text-rose-400"
}

export const BulkActionsButton = ({
  actions,
  disabled = false,
  size = "md",
  align = "right",
  label = "Bulk actions",
  icon,
  tone = "neutral",
  menuWidthClassName = "w-44"
}: BulkActionsButtonProps) => {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const isDisabled = disabled || actions.length === 0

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

  const handleToggleClick = () => {
    if (isDisabled) return
    clearTimers()
    setOpen((prev) => !prev)
  }

  const runAndClose = (action: () => void) => {
    clearTimers()
    setOpen(false)
    action()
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
        disabled={isDisabled}
        onClick={handleToggleClick}
        size={size}
        title={label}
        tone={tone}
        variant="outline">
        {icon ?? <Zap className="h-4 w-4" />}
      </IconButton>

      {open && !isDisabled ? (
        <div
          className={cn(
            "absolute top-full z-30 pt-1",
            align === "right" ? "right-0" : "left-0"
          )}
          role="menu">
          <div
            className={cn(
              "rounded-lg border border-heta-border bg-heta-surface p-1 shadow-lg animate-pop-in dark:shadow-black/50",
              menuWidthClassName
            )}>
            {actions.map((action) => {
              const itemTone = action.tone ?? "neutral"
              return (
                <button
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent disabled:hover:text-heta-text-secondary",
                    ITEM_TONE_CLASSES[itemTone]
                  )}
                  disabled={action.disabled}
                  key={action.id}
                  onClick={() => runAndClose(action.onClick)}
                  role="menuitem"
                  type="button">
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center justify-center",
                      ICON_TONE_CLASSES[itemTone]
                    )}>
                    {action.icon}
                  </span>
                  <span className="truncate">{action.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )
}
