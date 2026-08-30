import type { PropsWithChildren, ReactNode } from "react"

import { Card } from "./Card"
import { cn } from "./cn"

interface SectionProps extends PropsWithChildren {
  title: string
  description?: string
  actions?: ReactNode
  className?: string
}

export const Section = ({
  title,
  description,
  actions,
  className,
  children
}: SectionProps) => (
  <Card className={cn("space-y-3", className)}>
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2 className="text-sm font-bold text-slate-800">{title}</h2>
        {description ? <p className="mt-1 text-xs text-slate-500">{description}</p> : null}
      </div>
      {actions}
    </div>
    {children}
  </Card>
)
