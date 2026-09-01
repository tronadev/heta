import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react"
import { useEffect, useRef, type ReactNode } from "react"

import { Button } from "./Button"
import { Modal } from "./Modal"
import { cn } from "./cn"

export type ConfirmVariant = "danger" | "warning" | "primary" | "info"

export interface ConfirmDialogOptions {
  title: string
  description?: string
  body?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  variant?: ConfirmVariant
  defaultFocus?: "confirm" | "cancel"
  hideCancel?: boolean
  className?: string
}

export interface ConfirmDialogProps {
  open: boolean
  options: ConfirmDialogOptions
  onConfirm: () => void
  onCancel: () => void
}

const VARIANT_CONFIG: Record<
  ConfirmVariant,
  {
    icon: typeof AlertTriangle
    headerBg: string
    iconBg: string
    iconColor: string
    buttonVariant: "danger" | "primary" | "secondary"
  }
> = {
  danger: {
    icon: AlertCircle,
    headerBg: "border-rose-100/80 bg-rose-50/85 text-slate-800",
    iconBg: "bg-rose-100 text-rose-600",
    iconColor: "text-rose-600",
    buttonVariant: "danger"
  },
  warning: {
    icon: AlertTriangle,
    headerBg: "border-amber-100/80 bg-amber-50/85 text-slate-800",
    iconBg: "bg-amber-100 text-amber-600",
    iconColor: "text-amber-600",
    buttonVariant: "primary"
  },
  primary: {
    icon: CheckCircle2,
    headerBg: "border-teal-100/80 bg-teal-50/85 text-slate-800",
    iconBg: "bg-teal-100 text-teal-700",
    iconColor: "text-teal-700",
    buttonVariant: "primary"
  },
  info: {
    icon: Info,
    headerBg: "border-sky-100/80 bg-sky-50/85 text-slate-800",
    iconBg: "bg-sky-100 text-sky-600",
    iconColor: "text-sky-600",
    buttonVariant: "primary"
  }
}

export const ConfirmDialog = ({
  open,
  options,
  onConfirm,
  onCancel
}: ConfirmDialogProps) => {
  const {
    title,
    description,
    body,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    variant = "danger",
    defaultFocus = "cancel",
    hideCancel = false,
    className
  } = options

  const config = VARIANT_CONFIG[variant]
  const Icon = config.icon

  const confirmBtnRef = useRef<HTMLButtonElement>(null)
  const cancelBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const timer = setTimeout(() => {
      if (defaultFocus === "confirm" || hideCancel) {
        confirmBtnRef.current?.focus()
      } else {
        cancelBtnRef.current?.focus()
      }
    }, 50)
    return () => clearTimeout(timer)
  }, [open, defaultFocus, hideCancel])

  return (
    <Modal
      className={cn("max-h-[500px] max-w-[420px]", className)}
      onClose={onCancel}
      open={open}>
      {/* Header */}
      <div className={cn("relative border-b px-4 py-3", config.headerBg)}>
        <button
          className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 transition hover:bg-black/5 hover:text-slate-700"
          onClick={onCancel}
          title="Close (`)"
          type="button">
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
              config.iconBg
            )}>
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-800">
              {title}
            </h2>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-3 p-4 text-xs text-slate-600">
        {description ? (
          <p className="text-xs leading-relaxed text-slate-600">{description}</p>
        ) : null}

        {body ? <div className="space-y-2">{body}</div> : null}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/75 p-2.5">
        {!hideCancel && (
          <Button
            onClick={onCancel}
            ref={cancelBtnRef}
            size="sm"
            variant="ghost">
            {cancelLabel}
          </Button>
        )}
        <Button
          onClick={onConfirm}
          ref={confirmBtnRef}
          size="sm"
          variant={config.buttonVariant}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
