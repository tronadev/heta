import type { TextareaHTMLAttributes } from "react"

import { cn } from "./cn"

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>

export const Textarea = ({ className, ...props }: TextareaProps) => (
  <textarea
    className={cn(
      "w-full rounded-lg border border-heta-border bg-heta-surface-subtle/60 px-3 py-2 text-sm text-heta-text outline-none transition placeholder:text-heta-muted focus:border-heta-primary focus:bg-heta-surface focus:ring-2 focus:ring-heta-primary/20",
      className
    )}
    {...props}
  />
)
