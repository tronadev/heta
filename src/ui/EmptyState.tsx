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
        "flex h-full min-h-[140px] flex-col items-center justify-center p-6 text-center text-xs text-slate-400 select-none",
        className
      )}>
      {icon ? (
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100/80 text-slate-400">
          {icon}
        </div>
      ) : null}

      {title ? (
        <p className="font-semibold text-slate-600 text-xs tracking-tight">
          {title}
        </p>
      ) : null}

      {description ? (
        <p className="mt-0.5 max-w-[280px] text-[11px] text-slate-400 leading-relaxed">
          {description}
        </p>
      ) : null}

      {children ? <div className="mt-1">{children}</div> : null}

      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  )
}
