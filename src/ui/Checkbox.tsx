import type { InputHTMLAttributes, ReactNode } from "react"

import { cn } from "./cn"

interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode
  containerClassName?: string
}

export const Checkbox = ({
  className,
  containerClassName,
  label,
  ...props
}: CheckboxProps) => (
  <label
    className={cn(
      "inline-flex cursor-pointer items-center gap-2 text-xs text-heta-text-secondary",
      containerClassName
    )}>
    <input
      className={cn(
        "h-4 w-4 rounded border border-heta-border bg-heta-surface accent-teal-600 focus:ring-teal-500/30",
        className
      )}
      type="checkbox"
      {...props}
    />
    {label ? <span>{label}</span> : null}
  </label>
)
