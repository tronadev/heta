import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { Button } from "./Button"
import { Checkbox } from "./Checkbox"
import { cn } from "./cn"
import { Modal, ModalFooter, ModalHeader } from "./Modal"

export type ConfirmVariant = "danger" | "warning" | "primary" | "info"

export interface ConfirmCheckboxOption {
  label: string
  defaultChecked?: boolean
  onChange?: (checked: boolean) => void
}

export interface ConfirmDialogOptions {
  title: string
  description?: string
  body?: ReactNode
  checkbox?: ConfirmCheckboxOption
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
    iconColor: string
    buttonVariant: "danger" | "primary" | "secondary"
    focusRing: string
  }
> = {
  danger: {
    icon: AlertCircle,
    iconColor: "text-rose-600 dark:text-rose-400",
    buttonVariant: "danger",
    focusRing: "ring-2 ring-rose-500 ring-offset-2 ring-offset-heta-bg"
  },
  warning: {
    icon: AlertTriangle,
    iconColor: "text-amber-600 dark:text-amber-400",
    buttonVariant: "primary",
    focusRing: "ring-2 ring-amber-500 ring-offset-2 ring-offset-heta-bg"
  },
  primary: {
    icon: CheckCircle2,
    iconColor: "text-teal-600 dark:text-teal-400",
    buttonVariant: "primary",
    focusRing: "ring-2 ring-teal-500 ring-offset-2 ring-offset-heta-bg"
  },
  info: {
    icon: Info,
    iconColor: "text-sky-600 dark:text-sky-400",
    buttonVariant: "primary",
    focusRing: "ring-2 ring-sky-500 ring-offset-2 ring-offset-heta-bg"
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
    checkbox,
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
  const [focusedButton, setFocusedButton] = useState<"confirm" | "cancel">(
    defaultFocus === "confirm" || hideCancel ? "confirm" : "cancel"
  )
  const [isChecked, setIsChecked] = useState<boolean>(
    checkbox?.defaultChecked ?? true
  )

  useEffect(() => {
    if (!open) return
    setIsChecked(checkbox?.defaultChecked ?? true)
    const initialFocus =
      defaultFocus === "confirm" || hideCancel ? "confirm" : "cancel"
    setFocusedButton(initialFocus)

    const timer = setTimeout(() => {
      if (initialFocus === "confirm") {
        confirmBtnRef.current?.focus()
      } else {
        cancelBtnRef.current?.focus()
      }
    }, 50)
    return () => clearTimeout(timer)
  }, [open, defaultFocus, hideCancel, checkbox?.defaultChecked])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (hideCancel) return

    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault()
      setFocusedButton("cancel")
      cancelBtnRef.current?.focus()
    } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault()
      setFocusedButton("confirm")
      confirmBtnRef.current?.focus()
    }
  }

  const handleCheckboxChange = (checked: boolean) => {
    setIsChecked(checked)
    checkbox?.onChange?.(checked)
  }

  const handleConfirmClick = () => {
    checkbox?.onChange?.(isChecked)
    onConfirm()
  }

  return (
    <Modal
      className={cn("max-h-[500px] max-w-[420px]", className)}
      onClose={onCancel}
      open={open}>
      <div className="outline-none" onKeyDown={handleKeyDown} tabIndex={-1}>
        <ModalHeader
          closeTitle="Close (`)"
          icon={<Icon className={cn("h-4 w-4", config.iconColor)} />}
          onClose={onCancel}
          title={title}
        />

        {/* Body */}
        <div className="space-y-3 p-4 text-xs text-heta-text-secondary">
          {description ? (
            <p className="text-xs leading-relaxed text-heta-text-secondary">
              {description}
            </p>
          ) : null}

          {body ? <div className="space-y-2">{body}</div> : null}

          {checkbox ? (
            <div className="pt-1">
              <Checkbox
                checked={isChecked}
                containerClassName="w-full select-none rounded-lg border border-heta-border bg-heta-surface-subtle/60 px-2.5 py-2 font-medium text-heta-text transition hover:bg-heta-surface-subtle"
                label={checkbox.label}
                onChange={(e) => handleCheckboxChange(e.target.checked)}
              />
            </div>
          ) : null}
        </div>

        <ModalFooter>
          {!hideCancel && (
            <Button
              className={cn(
                "transition-all duration-150",
                focusedButton === "cancel" &&
                  "ring-2 ring-slate-400 ring-offset-2 ring-offset-heta-bg dark:ring-slate-500"
              )}
              onClick={onCancel}
              onFocus={() => setFocusedButton("cancel")}
              ref={cancelBtnRef}
              size="sm"
              variant="ghost">
              {cancelLabel}
            </Button>
          )}
          <Button
            className={cn(
              "transition-all duration-150",
              focusedButton === "confirm" && config.focusRing
            )}
            onClick={handleConfirmClick}
            onFocus={() => setFocusedButton("confirm")}
            ref={confirmBtnRef}
            size="sm"
            variant={config.buttonVariant}>
            {confirmLabel}
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  )
}
