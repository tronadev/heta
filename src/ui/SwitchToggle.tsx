import type { ButtonHTMLAttributes } from "react"

import { cn } from "./cn"

interface SwitchToggleProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  description?: string
  size?: "sm" | "md"
}

export const SwitchToggle = ({
  checked,
  onChange,
  label,
  description,
  disabled,
  size = "md",
  className,
  ...props
}: SwitchToggleProps) => {
  const isSm = size === "sm"

  return (
    <label
      className={cn(
        "inline-flex items-center justify-between gap-3 cursor-pointer select-none",
        disabled && "cursor-not-allowed opacity-60",
        className
      )}>
      {(label || description) && (
        <div className="flex flex-col">
          {label && (
            <span className="text-xs font-semibold text-slate-800">
              {label}
            </span>
          )}
          {description && (
            <span className="text-[11px] text-slate-500 leading-relaxed">
              {description}
            </span>
          )}
        </div>
      )}
      <button
        aria-checked={checked}
        className={cn(
          "relative inline-flex shrink-0 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/40",
          isSm ? "h-5 w-9 p-0.5" : "h-6 w-11 p-0.5",
          checked
            ? "bg-teal-600 shadow-xs"
            : "bg-slate-300 hover:bg-slate-400/80"
        )}
        disabled={disabled}
        onClick={(e) => {
          e.preventDefault()
          if (!disabled) onChange(!checked)
        }}
        role="switch"
        type="button"
        {...props}>
        <span
          className={cn(
            "pointer-events-none inline-block transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out",
            isSm ? "h-4 w-4" : "h-5 w-5",
            checked
              ? isSm
                ? "translate-x-4"
                : "translate-x-5"
              : "translate-x-0"
          )}
        />
      </button>
    </label>
  )
}
