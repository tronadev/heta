import { useCallback, useState } from "react"

export interface UseDialogReturn {
  open: boolean
  onOpen: () => void
  onClose: () => void
  toggle: () => void
  setOpen: (open: boolean) => void
}

export const useDialog = (initialState = false): UseDialogReturn => {
  const [open, setOpen] = useState(initialState)

  const onOpen = useCallback(() => setOpen(true), [])
  const onClose = useCallback(() => setOpen(false), [])
  const toggle = useCallback(() => setOpen((prev) => !prev), [])

  return {
    open,
    onOpen,
    onClose,
    toggle,
    setOpen
  }
}
