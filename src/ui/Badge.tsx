import type { HTMLAttributes } from "react"

import { cn } from "./cn"

export const Badge = ({ className, ...props }: HTMLAttributes<HTMLSpanElement>) => (
  <span
    className={cn(
      "inline-flex items-center rounded-full bg-white/90 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600",
      className
    )}
    {...props}
  />
)
