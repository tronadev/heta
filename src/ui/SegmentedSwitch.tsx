import type { ReactNode } from "react"

import { cn } from "./cn"

export interface SegmentedSwitchOption<T extends string> {
  value: T
  label: string
  icon?: ReactNode
}

interface SegmentedSwitchProps<T extends string> {
  options: SegmentedSwitchOption<T>[]
  value: T
  onChange: (value: T) => void
  orientation?: "horizontal" | "vertical"
  size?: "sm" | "md"
  className?: string
}

export const SegmentedSwitch = <T extends string>({
  options,
  value,
  onChange,
  orientation = "horizontal",
  size = "md",
  className
}: SegmentedSwitchProps<T>) => {
  const isVertical = orientation === "vertical"
  const isSm = size === "sm"

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border border-heta-border bg-heta-surface-subtle p-0.5",
        className
      )}>
      {options.map((opt) => {
        const isSelected = value === opt.value
        return (
          <button
            aria-pressed={isSelected}
            className={cn(
              "shrink-0 rounded-md transition-colors duration-150",
              isVertical
                ? "flex min-w-[54px] flex-col items-center justify-center gap-0.5 px-2.5 py-1 text-[10px]"
                : isSm
                  ? "flex items-center gap-1 px-2 py-1 text-[10.5px]"
                  : "flex items-center gap-1.5 px-2.5 py-1 text-[11px]",
              isSelected
                ? "border border-heta-border bg-heta-surface font-semibold text-heta-accent"
                : "border border-transparent font-medium text-heta-muted hover:text-heta-text"
            )}
            key={opt.value}
            onClick={() => onChange(opt.value)}
            type="button">
            {opt.icon ? (
              <span
                className={cn(
                  "shrink-0",
                  isSelected ? "text-heta-accent" : "text-heta-muted"
                )}>
                {opt.icon}
              </span>
            ) : null}
            <span className="text-center leading-tight">{opt.label}</span>
          </button>
        )
      })}
    </div>
  )
}
