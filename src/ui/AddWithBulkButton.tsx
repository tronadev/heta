import { ListPlus, Plus } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { Button } from "./Button"
import { cn } from "./cn"

export interface AddMenuItem {
  id: string
  label: string
  description?: string
  icon: ReactNode
  onClick: () => void
  title?: string
  dividerBefore?: boolean
}

export interface AddWithBulkButtonProps {
  onAdd: () => void
  onOpenBulkAdd: () => void
  label?: string
  bulkLabel?: string
  bulkTitle?: string
  extraItems?: AddMenuItem[]
  menuWidthClassName?: string
  align?: "left" | "right"
  disabled?: boolean
  className?: string
}

const OPEN_DELAY_MS = 120
const CLOSE_DELAY_MS = 150

export const AddWithBulkButton = ({
  onAdd,
  onOpenBulkAdd,
  label = "Add",
  bulkLabel = "Add Multiple",
  bulkTitle,
  extraItems,
  menuWidthClassName = "w-40",
  align = "right",
  disabled = false,
  className
}: AddWithBulkButtonProps) => {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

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

  const handleAddClick = () => {
    clearTimers()
    setOpen(false)
    onAdd()
  }

  const handleMenuAction = (action: () => void) => {
    clearTimers()
    setOpen(false)
    action()
  }

  return (
    <div
      className="relative inline-flex shrink-0"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      ref={containerRef}>
      <Button
        className={cn("h-8 gap-1 px-2.5 font-semibold", className)}
        disabled={disabled}
        onClick={handleAddClick}
        size="sm"
        type="button">
        <Plus className="h-3.5 w-3.5" />
        <span>{label}</span>
      </Button>

      {open && !disabled ? (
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
            <button
              className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-primary-soft hover:text-heta-accent"
              onClick={() => handleMenuAction(onOpenBulkAdd)}
              role="menuitem"
              title={bulkTitle}
              type="button">
              <ListPlus className="h-3.5 w-3.5 shrink-0 text-heta-accent" />
              <span className="truncate font-medium">{bulkLabel}</span>
            </button>

            {extraItems?.map((item) => (
              <div key={item.id}>
                {item.dividerBefore ? (
                  <div className="my-1 border-t border-heta-border" />
                ) : null}
                <button
                  className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-primary-soft hover:text-heta-accent"
                  onClick={() => handleMenuAction(item.onClick)}
                  role="menuitem"
                  title={item.title}
                  type="button">
                  <span className="inline-flex shrink-0 items-center justify-center text-heta-accent">
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-medium text-heta-text">
                      {item.label}
                    </div>
                    {item.description ? (
                      <div className="truncate text-[10px] text-heta-muted">
                        {item.description}
                      </div>
                    ) : null}
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
