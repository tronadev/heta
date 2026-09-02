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
  className?: string
}

export const SegmentedSwitch = <T extends string>({
  options,
  value,
  onChange,
  className
}: SegmentedSwitchProps<T>) => {
  return (
    <div
      className={cn(
        "flex items-center rounded-lg bg-slate-100/90 p-0.5 border border-slate-200/80 shadow-2xs",
        className
      )}>
      {options.map((opt) => (
        <button
          className={cn(
            "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] transition-all duration-150",
            value === opt.value
              ? "bg-white text-teal-800 shadow-xs font-bold"
              : "text-slate-500 font-medium hover:text-slate-800"
          )}
          key={opt.value}
          onClick={() => onChange(opt.value)}
          type="button">
          {opt.icon ? <span className="shrink-0">{opt.icon}</span> : null}
          <span>{opt.label}</span>
        </button>
      ))}
    </div>
  )
}
