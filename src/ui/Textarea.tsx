import type { TextareaHTMLAttributes } from "react"

import { cn } from "./cn"

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>

export const Textarea = ({ className, ...props }: TextareaProps) => (
  <textarea
    className={cn(
      "w-full rounded-lg border border-[var(--heta-border)] bg-white/80 px-3 py-2 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-200",
      className
    )}
    {...props}
  />
)
