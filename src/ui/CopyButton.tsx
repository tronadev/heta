import { Check, Copy } from "lucide-react"

import { Button, type ButtonProps } from "./Button"
import { cn } from "./cn"

export interface CopyButtonProps extends Omit<ButtonProps, "children"> {
  copied: boolean
  label?: string
  copiedLabel?: string
  iconClassName?: string
  copiedIconClassName?: string
}

export const CopyButton = ({
  copied,
  label = "Copy",
  copiedLabel = "Copied!",
  iconClassName,
  copiedIconClassName,
  className,
  size = "sm",
  type = "button",
  ...props
}: CopyButtonProps) => {
  return (
    <Button
      className={cn("gap-1", className)}
      size={size}
      type={type}
      {...props}>
      {copied ? (
        <>
          <Check className={cn("h-3.5 w-3.5", copiedIconClassName)} />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className={cn("h-3.5 w-3.5", iconClassName)} />
          <span>{label}</span>
        </>
      )}
    </Button>
  )
}
