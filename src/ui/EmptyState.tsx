import type { ReactNode } from "react"

import { cn } from "./cn"

export interface EmptyStateProps {
  icon?: ReactNode
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  children?: ReactNode
  className?: string
}

export const EmptyState = ({
  icon,
  title,
  description,
  action,
  children,
  className
}: EmptyStateProps) => {
  return (
    <div
      className={cn(
        "flex h-full min-h-[140px] select-none flex-col items-center justify-center p-6 text-center text-xs text-heta-muted",
        className
      )}>
      {icon ? (
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-heta-surface-subtle text-heta-muted">
          {icon}
        </div>
      ) : null}

      {title ? (
        <p className="text-xs font-semibold tracking-tight text-heta-text-secondary">
          {title}
        </p>
      ) : null}

      {description ? (
        <p className="mt-0.5 max-w-[280px] text-[11px] leading-relaxed text-heta-muted">
          {description}
        </p>
      ) : null}

      {children ? <div className="mt-1">{children}</div> : null}

      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  )
}
