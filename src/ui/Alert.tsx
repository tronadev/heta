import type { HTMLAttributes } from "react"

import { cn } from "./cn"

type AlertTone = "error" | "success" | "info"

interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  tone?: AlertTone
}

const toneStyles: Record<AlertTone, string> = {
  error:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300",
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300",
  info: "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300"
}

export const Alert = ({ tone = "info", className, ...props }: AlertProps) => (
  <div
    className={cn(
      "rounded-lg border px-3 py-2 text-xs font-medium",
      toneStyles[tone],
      className
    )}
    {...props}
  />
)
