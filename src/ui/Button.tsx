import { forwardRef, type ButtonHTMLAttributes } from "react"

import { cn } from "./cn"

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger"
type ButtonSize = "sm" | "md"

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--heta-primary)] text-white hover:bg-[var(--heta-primary-strong)] shadow-soft",
  secondary:
    "bg-[var(--heta-secondary)] text-white hover:bg-[#c54b10] shadow-soft",
  ghost:
    "bg-white/80 text-[var(--heta-text)] border border-[var(--heta-border)] hover:bg-white",
  danger: "bg-[var(--heta-danger)] text-white hover:bg-[#9a3412] shadow-soft"
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-2.5 py-1.5 text-xs",
  md: "px-3.5 py-2 text-sm"
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      type = "button",
      ...props
    },
    ref
  ) => (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      ref={ref}
      type={type}
      {...props}
    />
  )
)

Button.displayName = "Button"
