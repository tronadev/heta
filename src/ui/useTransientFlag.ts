import { useCallback, useEffect, useRef, useState } from "react"

export const useTransientFlag = (
  durationMs = 1500
): readonly [boolean, () => void] => {
  const [active, setActive] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  const trigger = useCallback(() => {
    clearTimer()
    setActive(true)
    timeoutRef.current = setTimeout(() => {
      setActive(false)
      timeoutRef.current = null
    }, durationMs)
  }, [clearTimer, durationMs])

  useEffect(() => clearTimer, [clearTimer])

  return [active, trigger] as const
}
