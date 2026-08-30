import type { HTMLAttributes } from "react"

import { cn } from "./cn"

export const Card = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "rounded-xl border border-[var(--heta-border)] bg-[var(--heta-card)] p-3 shadow-panel backdrop-blur-sm",
      className
    )}
    {...props}
  />
)
