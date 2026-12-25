import { X } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"

import { cn } from "./cn"
import { IconButton } from "./IconButton"
import { useKeyboardShortcuts } from "./useKeyboardShortcuts"

export interface ModalProps {
  open: boolean
  onClose: () => void
  children: ReactNode
  className?: string
}

export const Modal = ({ open, onClose, children, className }: ModalProps) => {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Use "`" (backtick) key to dismiss modal safely without triggering browser popup closure
  useKeyboardShortcuts(
    [
      {
        key: "`",
        ignoreInput: false,
        preventDefault: true,
        stopPropagation: true,
        handler: () => {
          onClose()
        }
      }
    ],
    {
      enabled: open,
      capture: true
    }
  )

  if (!open || !mounted) return null

  return createPortal(
    <div
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-xs animate-fade-in dark:bg-black/65"
      onClick={onClose}
      role="dialog">
      <div
        className={cn(
          "flex w-full flex-col overflow-hidden rounded-xl border border-heta-border bg-heta-surface text-heta-text shadow-lg animate-pop-in dark:shadow-black/50",
          className
        )}
        onClick={(event) => event.stopPropagation()}>
        {children}
      </div>
    </div>,
    document.body
  )
}

export interface ModalHeaderProps {
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  badge?: ReactNode
  onClose: () => void
  closeTitle?: string
  closeAriaLabel?: string
  className?: string
}

export const ModalHeader = ({
  title,
  description,
  icon,
  badge,
  onClose,
  closeTitle = "Close (` or Esc)",
  closeAriaLabel = "Close",
  className
}: ModalHeaderProps) => (
  <div
    className={cn(
      "flex items-start justify-between gap-3 border-b border-heta-border bg-heta-surface px-4 py-3",
      className
    )}>
    <div className="flex min-w-0 items-center gap-2.5">
      {icon ? <div className="shrink-0 text-heta-accent">{icon}</div> : null}
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h2 className="truncate text-sm font-bold tracking-tight text-heta-text">
            {title}
          </h2>
          {badge}
        </div>
        {description ? (
          <p className="mt-0.5 text-[11px] leading-snug text-heta-muted">
            {description}
          </p>
        ) : null}
      </div>
    </div>
    <IconButton
      aria-label={closeAriaLabel}
      className="shrink-0"
      onClick={onClose}
      size="xs"
      title={closeTitle}
      tone="neutral"
      variant="ghost">
      <X className="h-4 w-4" />
    </IconButton>
  </div>
)

export interface ModalFooterProps {
  children: ReactNode
  className?: string
}

export const ModalFooter = ({ children, className }: ModalFooterProps) => (
  <div
    className={cn(
      "flex items-center justify-end gap-2 border-t border-heta-border bg-heta-bg px-4 py-2.5",
      className
    )}>
    {children}
  </div>
)
