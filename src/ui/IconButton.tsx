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
    neutral: "text-slate-600 hover:bg-slate-100 hover:text-slate-800",
    teal: "text-teal-600 hover:bg-teal-50 hover:text-teal-800",
    emerald: "text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700",
    sky: "text-sky-600 hover:bg-sky-50 hover:text-sky-700",
    amber: "text-amber-600 hover:bg-amber-50 hover:text-amber-700",
    rose: "text-rose-600 hover:bg-rose-50 hover:text-rose-700",
    indigo: "text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700"
  },
  subtle: {
    neutral: "text-slate-600 hover:bg-white hover:text-slate-900",
    teal: "text-slate-600 hover:bg-white hover:text-teal-700",
    emerald: "text-slate-600 hover:bg-white hover:text-emerald-700",
    sky: "text-slate-600 hover:bg-white hover:text-sky-700",
    amber: "text-slate-600 hover:bg-white hover:text-amber-700",
    rose: "text-slate-600 hover:bg-white hover:text-rose-700",
    indigo: "text-slate-600 hover:bg-white hover:text-indigo-700"
  },
  tinted: {
    neutral: "bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900",
    teal: "bg-teal-50 text-teal-700 hover:bg-teal-100 hover:text-teal-800",
    emerald:
      "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800",
    sky: "bg-sky-50 text-sky-600 hover:bg-sky-100 hover:text-sky-700",
    amber: "bg-amber-50 text-amber-700 hover:bg-amber-100 hover:text-amber-800",
    rose: "bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700",
    indigo: "bg-indigo-50 text-indigo-700 hover:bg-indigo-100 hover:text-indigo-800"
  },
  outline: {
    neutral:
      "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900",
    teal: "border border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100 hover:text-teal-800",
    emerald:
      "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800",
    sky: "border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 hover:text-sky-800",
    amber:
      "border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 hover:text-amber-800",
    rose: "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 hover:text-rose-800",
    indigo:
      "border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 hover:text-indigo-800"
  },
  solid: {
    neutral:
      "border border-slate-700 bg-slate-700 text-white shadow-2xs hover:bg-slate-800",
    teal: "border border-teal-600 bg-teal-600 text-white shadow-2xs hover:bg-teal-700",
    emerald:
      "border border-emerald-600 bg-emerald-600 text-white shadow-2xs hover:bg-emerald-700",
    sky: "border border-sky-600 bg-sky-600 text-white shadow-2xs hover:bg-sky-700",
    amber:
      "border border-amber-600 bg-amber-600 text-white shadow-2xs hover:bg-amber-700",
    rose: "border border-rose-600 bg-rose-600 text-white shadow-2xs hover:bg-rose-700",
    indigo:
      "border border-indigo-600 bg-indigo-600 text-white shadow-2xs hover:bg-indigo-700"
  },
  danger: {
    neutral: "text-rose-600 hover:bg-rose-50 hover:text-rose-700",
    teal: "text-rose-600 hover:bg-rose-50 hover:text-rose-700",
    emerald: "text-rose-600 hover:bg-rose-50 hover:text-rose-700",
    sky: "text-rose-600 hover:bg-rose-50 hover:text-rose-700",
    amber: "text-rose-600 hover:bg-rose-50 hover:text-rose-700",
    rose: "text-rose-600 hover:bg-rose-50 hover:text-rose-700",
    indigo: "text-rose-600 hover:bg-rose-50 hover:text-rose-700"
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
