import type { HTMLAttributes } from "react"

import { cn } from "./cn"

export const Card = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "rounded-lg border border-heta-border bg-heta-surface p-3",
      className
    )}
    {...props}
  />
)
