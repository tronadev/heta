import { useEffect, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"

import { cn } from "./cn"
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog">
      <div
        className={cn(
          "flex w-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl animate-in zoom-in-95 duration-150",
          className
        )}
        onClick={(event) => event.stopPropagation()}>
        {children}
      </div>
    </div>,
    document.body
  )
}
