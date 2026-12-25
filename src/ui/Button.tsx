import { forwardRef, type ButtonHTMLAttributes } from "react"

import { cn } from "./cn"

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger"
type ButtonSize = "sm" | "md"

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-heta-primary text-white hover:bg-heta-primary-strong",
  secondary: "bg-heta-secondary text-white hover:bg-heta-secondary-strong",
  ghost:
    "border border-heta-border bg-transparent text-heta-text hover:bg-heta-surface-subtle",
  danger: "bg-heta-danger text-white hover:bg-heta-danger-strong"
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
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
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
