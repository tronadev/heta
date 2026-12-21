import { forwardRef, type ButtonHTMLAttributes } from "react"

import { cn } from "./cn"

export type IconButtonVariant =
  | "ghost"
  | "subtle"
  | "tinted"
  | "outline"
  | "solid"
  | "danger"

export type IconButtonTone =
  | "neutral"
  | "teal"
  | "emerald"
  | "sky"
  | "amber"
  | "rose"
  | "indigo"

export type IconButtonSize = "xs" | "sm" | "md"

export interface IconButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: IconButtonVariant
  tone?: IconButtonTone
  size?: IconButtonSize
}

const sizeClasses: Record<IconButtonSize, string> = {
  xs: "h-[26px] w-[26px] rounded-md",
  sm: "h-[30px] w-[30px] rounded-lg",
  md: "h-8 w-8 rounded-lg"
}

const toneClasses: Record<IconButtonVariant, Record<IconButtonTone, string>> = {
  ghost: {
    neutral:
      "text-heta-muted hover:bg-heta-surface-subtle hover:text-heta-text",
    teal: "text-teal-600 hover:bg-teal-50 hover:text-teal-800 dark:text-teal-400 dark:hover:bg-teal-500/15 dark:hover:text-teal-300",
    emerald:
      "text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 dark:text-emerald-400 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300",
    sky: "text-sky-600 hover:bg-sky-50 hover:text-sky-700 dark:text-sky-400 dark:hover:bg-sky-500/15 dark:hover:text-sky-300",
    amber:
      "text-amber-600 hover:bg-amber-50 hover:text-amber-700 dark:text-amber-400 dark:hover:bg-amber-500/15 dark:hover:text-amber-300",
    rose: "text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300",
    indigo:
      "text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700 dark:text-indigo-400 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
  },
  subtle: {
    neutral:
      "text-heta-muted hover:bg-heta-surface hover:text-heta-text",
    teal: "text-heta-muted hover:bg-heta-surface hover:text-teal-600 dark:hover:text-teal-400",
    emerald:
      "text-heta-muted hover:bg-heta-surface hover:text-emerald-600 dark:hover:text-emerald-400",
    sky: "text-heta-muted hover:bg-heta-surface hover:text-sky-600 dark:hover:text-sky-400",
    amber:
      "text-heta-muted hover:bg-heta-surface hover:text-amber-600 dark:hover:text-amber-400",
    rose: "text-heta-muted hover:bg-heta-surface hover:text-rose-600 dark:hover:text-rose-400",
    indigo:
      "text-heta-muted hover:bg-heta-surface hover:text-indigo-600 dark:hover:text-indigo-400"
  },
  tinted: {
    neutral:
      "bg-heta-surface-subtle text-heta-text-secondary hover:bg-heta-surface-hover hover:text-heta-text",
    teal: "bg-teal-50 text-teal-700 hover:bg-teal-100 hover:text-teal-800 dark:bg-teal-500/15 dark:text-teal-300 dark:hover:bg-teal-500/25 dark:hover:text-teal-200",
    emerald:
      "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25 dark:hover:text-emerald-200",
    sky: "bg-sky-50 text-sky-600 hover:bg-sky-100 hover:text-sky-700 dark:bg-sky-500/15 dark:text-sky-300 dark:hover:bg-sky-500/25 dark:hover:text-sky-200",
    amber:
      "bg-amber-50 text-amber-700 hover:bg-amber-100 hover:text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25 dark:hover:text-amber-200",
    rose: "bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25 dark:hover:text-rose-200",
    indigo:
      "bg-indigo-50 text-indigo-700 hover:bg-indigo-100 hover:text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25 dark:hover:text-indigo-200"
  },
  outline: {
    neutral:
      "border border-heta-border bg-transparent text-heta-text-secondary hover:bg-heta-surface-subtle hover:text-heta-text",
    teal: "border border-teal-200 bg-teal-50/70 text-teal-700 hover:bg-teal-100 hover:text-teal-800 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300 dark:hover:bg-teal-500/20",
    emerald:
      "border border-emerald-200 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20",
    sky: "border border-sky-200 bg-sky-50/70 text-sky-700 hover:bg-sky-100 hover:text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/20",
    amber:
      "border border-amber-200 bg-amber-50/70 text-amber-700 hover:bg-amber-100 hover:text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-500/20",
    rose: "border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100 hover:text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20",
    indigo:
      "border border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100 hover:text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
  },
  solid: {
    neutral:
      "border border-slate-700 bg-slate-700 text-white hover:bg-slate-800 dark:border-slate-600 dark:bg-slate-600 dark:hover:bg-slate-500",
    teal: "border border-teal-600 bg-teal-600 text-white hover:bg-teal-700 dark:border-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500",
    emerald:
      "border border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700 dark:border-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500",
    sky: "border border-sky-600 bg-sky-600 text-white hover:bg-sky-700 dark:border-sky-600 dark:bg-sky-600 dark:hover:bg-sky-500",
    amber:
      "border border-amber-600 bg-amber-600 text-white hover:bg-amber-700 dark:border-amber-600 dark:bg-amber-600 dark:hover:bg-amber-500",
    rose: "border border-rose-600 bg-rose-600 text-white hover:bg-rose-700 dark:border-rose-600 dark:bg-rose-600 dark:hover:bg-rose-500",
    indigo:
      "border border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700 dark:border-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500"
  },
  danger: {
    neutral:
      "text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300",
    teal: "text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300",
    emerald:
      "text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300",
    sky: "text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300",
    amber:
      "text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300",
    rose: "text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300",
    indigo:
      "text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
  }
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      className,
      variant = "ghost",
      tone = "neutral",
      size = "md",
      type = "button",
      ...props
    },
    ref
  ) => (
    <button
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/40 disabled:cursor-not-allowed disabled:opacity-40",
        sizeClasses[size],
        toneClasses[variant][tone],
        className
      )}
      ref={ref}
      type={type}
      {...props}
    />
  )
)

IconButton.displayName = "IconButton"
