import { AlertCircle, CheckCircle2, Info, X } from "lucide-react"

import { cn } from "./cn"

export type ToastTone = "success" | "error" | "info"

export interface ToastItem {
  id: string
  message: string
  tone?: ToastTone
  durationMs?: number
}

interface ToastProps {
  toast: ToastItem
  onDismiss: (id: string) => void
}

const TONE_CONFIG: Record<
  ToastTone,
  {
    icon: typeof CheckCircle2
    containerClasses: string
    iconClasses: string
  }
> = {
  success: {
    icon: CheckCircle2,
    containerClasses: "border-teal-200 bg-teal-50/95 text-teal-900 shadow-sm",
    iconClasses: "text-teal-600"
  },
  error: {
    icon: AlertCircle,
    containerClasses: "border-rose-200 bg-rose-50/95 text-rose-900 shadow-sm",
    iconClasses: "text-rose-600"
  },
  info: {
    icon: Info,
    containerClasses: "border-slate-200 bg-white/95 text-slate-800 shadow-sm",
    iconClasses: "text-sky-600"
  }
}

export const Toast = ({ toast, onDismiss }: ToastProps) => {
  const tone = toast.tone ?? "info"
  const config = TONE_CONFIG[tone]
  const Icon = config.icon

  return (
    <div
      className={cn(
        "pointer-events-auto flex items-start gap-2 rounded-xl border p-2.5 text-xs backdrop-blur-xs transition-all duration-200 animate-in fade-in slide-in-from-top-2",
        config.containerClasses
      )}
      role="status">
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", config.iconClasses)} />
      <div className="flex-1 font-medium leading-relaxed">{toast.message}</div>
      <button
        aria-label="Dismiss notification"
        className="shrink-0 rounded-md p-0.5 opacity-60 transition hover:bg-black/5 hover:opacity-100"
        onClick={() => onDismiss(toast.id)}
        type="button">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
