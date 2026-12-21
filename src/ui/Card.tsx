import type { HTMLAttributes } from "react"

import { cn } from "./cn"

export const Card = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "rounded-xl border border-heta-border bg-heta-card p-3 shadow-panel backdrop-blur-sm",
      className
    )}
    {...props}
  />
)
