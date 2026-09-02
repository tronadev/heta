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
  className?: string
}

export const SegmentedSwitch = <T extends string>({
  options,
  value,
  onChange,
  orientation = "horizontal",
  className
}: SegmentedSwitchProps<T>) => {
  const isVertical = orientation === "vertical"

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg bg-slate-100/90 p-0.5 border border-slate-200/80 shadow-2xs",
        className
      )}>
      {options.map((opt) => {
        const isSelected = value === opt.value
        return (
          <button
            className={cn(
              "rounded-md transition-all duration-150 shrink-0",
              isVertical
                ? "flex flex-col items-center justify-center gap-0.5 px-2.5 py-1 text-[10px] min-w-[54px]"
                : "flex items-center gap-1.5 px-2.5 py-1 text-[11px]",
              isSelected
                ? "bg-white text-teal-800 shadow-xs font-bold"
                : "text-slate-500 font-medium hover:text-slate-800 hover:bg-slate-200/50"
            )}
            key={opt.value}
            onClick={() => onChange(opt.value)}
            type="button">
            {opt.icon ? (
              <span
                className={cn(
                  "shrink-0",
                  isSelected ? "text-teal-700" : "text-slate-400"
                )}>
                {opt.icon}
              </span>
            ) : null}
            <span className="leading-tight text-center">{opt.label}</span>
          </button>
        )
      })}
    </div>
  )
}
