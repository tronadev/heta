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
    containerClasses:
      "border-teal-200 bg-teal-50 text-teal-900 dark:border-teal-500/30 dark:bg-slate-900 dark:text-teal-200",
    iconClasses: "text-teal-600 dark:text-teal-400"
  },
  error: {
    icon: AlertCircle,
    containerClasses:
      "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-500/30 dark:bg-slate-900 dark:text-rose-200",
    iconClasses: "text-rose-600 dark:text-rose-400"
  },
  info: {
    icon: Info,
    containerClasses:
      "border-heta-border bg-heta-surface text-heta-text",
    iconClasses: "text-sky-600 dark:text-sky-400"
  }
}

export const Toast = ({ toast, onDismiss }: ToastProps) => {
  const tone = toast.tone ?? "info"
  const config = TONE_CONFIG[tone]
  const Icon = config.icon

  return (
    <div
      className={cn(
        "pointer-events-auto flex items-start gap-2 rounded-lg border p-2.5 text-xs shadow-md transition-all duration-200 animate-slide-down dark:shadow-black/40",
        config.containerClasses
      )}
      role="status">
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", config.iconClasses)} />
      <div className="flex-1 font-medium leading-relaxed">{toast.message}</div>
      <button
        aria-label="Dismiss notification"
        className="shrink-0 rounded-md p-0.5 opacity-60 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
        onClick={() => onDismiss(toast.id)}
        type="button">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
