import type { InputHTMLAttributes } from "react"

import { cn } from "./cn"

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string
}

export const Checkbox = ({ className, label, ...props }: CheckboxProps) => (
  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-700">
    <input
      className={cn(
        "h-4 w-4 rounded border border-slate-300 text-teal-700 focus:ring-teal-300",
        className
      )}
      type="checkbox"
      {...props}
    />
    <span>{label}</span>
  </label>
)
