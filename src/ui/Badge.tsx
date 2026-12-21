import type { HTMLAttributes } from "react"

import { cn } from "./cn"

export const Badge = ({
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) => (
  <span
    className={cn(
      "inline-flex items-center rounded-full bg-heta-surface-subtle px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-heta-text-secondary",
      className
    )}
    {...props}
  />
)
