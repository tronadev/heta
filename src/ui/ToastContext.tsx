import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react"
import { createPortal } from "react-dom"

import { Toast, type ToastItem, type ToastTone } from "./Toast"

interface ToastContextValue {
  show: (message: string, tone?: ToastTone, durationMs?: number) => void
  success: (message: string, durationMs?: number) => void
  error: (message: string, durationMs?: number) => void
  info: (message: string, durationMs?: number) => void
  dismiss: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const DEFAULT_DURATIONS: Record<ToastTone, number> = {
  success: 2500,
  error: 4000,
  info: 3000
}

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const show = useCallback(
    (message: string, tone: ToastTone = "info", durationMs?: number) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      const duration = durationMs ?? DEFAULT_DURATIONS[tone]

      setToasts((prev) => [...prev.slice(-2), { id, message, tone, durationMs: duration }])

      setTimeout(() => {
        dismiss(id)
      }, duration)
    },
    [dismiss]
  )

  const success = useCallback(
    (message: string, durationMs?: number) => show(message, "success", durationMs),
    [show]
  )

  const error = useCallback(
    (message: string, durationMs?: number) => show(message, "error", durationMs),
    [show]
  )

  const info = useCallback(
    (message: string, durationMs?: number) => show(message, "info", durationMs),
    [show]
  )

  const value = useMemo(
    () => ({
      show,
      success,
      error,
      info,
      dismiss
    }),
    [show, success, error, info, dismiss]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastHost onDismiss={dismiss} toasts={toasts} />
    </ToastContext.Provider>
  )
}

interface ToastHostProps {
  toasts: ToastItem[]
  onDismiss: (id: string) => void
}

export const ToastHost = ({ toasts, onDismiss }: ToastHostProps) => {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted || toasts.length === 0) return null

  return createPortal(
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-3 top-3 z-[100] flex max-w-[340px] flex-col gap-2">
      {toasts.map((toast) => (
        <Toast key={toast.id} onDismiss={onDismiss} toast={toast} />
      ))}
    </div>,
    document.body
  )
}

export const useToast = (): ToastContextValue => {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider")
  }
  return context
}
