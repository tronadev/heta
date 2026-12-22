import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react"

import { ConfirmDialog, type ConfirmDialogOptions } from "./ConfirmDialog"

interface ConfirmContextValue {
  confirm: (options: ConfirmDialogOptions) => Promise<boolean>
  alert: (
    options: Omit<ConfirmDialogOptions, "hideCancel"> | string
  ) => Promise<void>
}

export interface ConfirmDefaultLabels {
  confirmLabel?: string
  cancelLabel?: string
  okLabel?: string
}

const ConfirmContext = createContext<ConfirmContextValue | null>(null)

export const ConfirmProvider = ({
  children,
  defaultLabels
}: {
  children: ReactNode
  defaultLabels?: ConfirmDefaultLabels
}) => {
  const [dialogState, setDialogState] = useState<{
    open: boolean
    options: ConfirmDialogOptions
  }>({
    open: false,
    options: { title: "" }
  })

  const resolverRef = useRef<((value: boolean) => void) | null>(null)

  const confirm = useCallback(
    (options: ConfirmDialogOptions): Promise<boolean> => {
      return new Promise<boolean>((resolve) => {
        resolverRef.current = resolve
        setDialogState({
          open: true,
          options: {
            confirmLabel: defaultLabels?.confirmLabel,
            cancelLabel: defaultLabels?.cancelLabel,
            ...options
          }
        })
      })
    },
    [defaultLabels?.cancelLabel, defaultLabels?.confirmLabel]
  )

  const alert = useCallback(
    (
      options: Omit<ConfirmDialogOptions, "hideCancel"> | string
    ): Promise<void> => {
      const okLabel = defaultLabels?.okLabel || "OK"
      const opts: ConfirmDialogOptions =
        typeof options === "string"
          ? {
              title: options,
              confirmLabel: okLabel,
              hideCancel: true,
              variant: "info",
              defaultFocus: "confirm"
            }
          : {
              ...options,
              confirmLabel: options.confirmLabel || okLabel,
              hideCancel: true,
              defaultFocus: options.defaultFocus || "confirm"
            }

      return new Promise<void>((resolve) => {
        resolverRef.current = () => resolve()
        setDialogState({
          open: true,
          options: opts
        })
      })
    },
    [defaultLabels?.okLabel]
  )

  const handleConfirm = useCallback(() => {
    setDialogState((prev) => ({ ...prev, open: false }))
    if (resolverRef.current) {
      resolverRef.current(true)
      resolverRef.current = null
    }
  }, [])

  const handleCancel = useCallback(() => {
    setDialogState((prev) => ({ ...prev, open: false }))
    if (resolverRef.current) {
      resolverRef.current(false)
      resolverRef.current = null
    }
  }, [])

  const value = useMemo(
    () => ({
      confirm,
      alert
    }),
    [confirm, alert]
  )

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      <ConfirmDialog
        onCancel={handleCancel}
        onConfirm={handleConfirm}
        open={dialogState.open}
        options={dialogState.options}
      />
    </ConfirmContext.Provider>
  )
}

/**
 * Hook to invoke confirm dialog asynchronously.
 * Usage:
 *   const confirm = useConfirm()
 *   const ok = await confirm({ title: "Delete item?", variant: "danger" })
 */
export const useConfirm = () => {
  const context = useContext(ConfirmContext)
  if (!context) {
    throw new Error("useConfirm must be used within a ConfirmProvider")
  }
  return context.confirm
}

/**
 * Hook to invoke alert dialog asynchronously.
 * Usage:
 *   const alert = useAlert()
 *   await alert("Action completed successfully.")
 */
export const useAlert = () => {
  const context = useContext(ConfirmContext)
  if (!context) {
    throw new Error("useAlert must be used within a ConfirmProvider")
  }
  return context.alert
}

/**
 * Hook to access both confirm and alert dialog methods.
 */
export const useConfirmDialog = (): ConfirmContextValue => {
  const context = useContext(ConfirmContext)
  if (!context) {
    throw new Error("useConfirmDialog must be used within a ConfirmProvider")
  }
  return context
}
