import { useEffect, useId, useRef, useState, type ReactNode } from "react"

import { cn } from "./cn"

export type StatCapsuleTone = "accent" | "muted"

export interface StatCapsuleSegment {
  id: string
  icon: ReactNode
  value: number | string
  label: string
  tone?: StatCapsuleTone
}

export interface StatCapsuleProps {
  segments: StatCapsuleSegment[]
  className?: string
  align?: "left" | "right"
  "aria-label"?: string
}

const OPEN_DELAY_MS = 100
const CLOSE_DELAY_MS = 120

const SEGMENT_TONE_CLASS: Record<StatCapsuleTone, string> = {
  accent:
    "bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-300",
  muted: "text-heta-muted"
}

const POPOVER_ROW_ICON_CLASS: Record<StatCapsuleTone, string> = {
  accent: "text-teal-600 dark:text-teal-400",
  muted: "text-heta-muted"
}

export const StatCapsule = ({
  segments,
  className,
  align = "left",
  "aria-label": ariaLabel
}: StatCapsuleProps) => {
  const [open, setOpen] = useState(false)
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const popoverId = useId()

  const combinedLabel = segments.map((segment) => segment.label).join(", ")
  const resolvedAriaLabel = ariaLabel ?? combinedLabel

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

  const handleMouseEnter = () => {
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

  const handleFocus = () => {
    clearTimers()
    setOpen(true)
  }

  const handleBlur = () => {
    clearTimers()
    setOpen(false)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && open) {
      clearTimers()
      setOpen(false)
    }
  }

  return (
    <div
      className="relative inline-flex shrink-0"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}>
      <div
        aria-describedby={open ? popoverId : undefined}
        aria-label={resolvedAriaLabel}
        className={cn(
          "inline-flex cursor-default items-center divide-x divide-heta-border overflow-hidden rounded-full border border-heta-border bg-heta-surface-subtle font-mono text-[11px] tabular-nums outline-none transition focus-visible:ring-2 focus-visible:ring-heta-primary/40",
          className
        )}
        onBlur={handleBlur}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        role="status"
        tabIndex={0}>
        {segments.map((segment) => {
          const tone = segment.tone ?? "muted"
          return (
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 leading-none",
                tone === "accent" ? "font-bold" : "font-medium",
                SEGMENT_TONE_CLASS[tone]
              )}
              key={segment.id}>
              <span
                aria-hidden="true"
                className="inline-flex shrink-0 items-center">
                {segment.icon}
              </span>
              <span>{segment.value}</span>
            </span>
          )
        })}
      </div>

      {open ? (
        <div
          className={cn(
            "pointer-events-none absolute top-full z-30 pt-1",
            align === "right" ? "right-0" : "left-0"
          )}
          id={popoverId}
          role="tooltip">
          <div className="min-w-max rounded-lg border border-heta-border bg-heta-surface px-2.5 py-1.5 shadow-lg animate-pop-in dark:shadow-black/50">
            <ul className="space-y-1">
              {segments.map((segment) => {
                const tone = segment.tone ?? "muted"
                return (
                  <li
                    className="flex items-center gap-2 whitespace-nowrap text-[11px] leading-tight"
                    key={segment.id}>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex shrink-0 items-center",
                        POPOVER_ROW_ICON_CLASS[tone]
                      )}>
                      {segment.icon}
                    </span>
                    <span
                      className={cn(
                        tone === "accent"
                          ? "font-semibold text-heta-text"
                          : "font-medium text-heta-text-secondary"
                      )}>
                      {segment.label}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  )
}
