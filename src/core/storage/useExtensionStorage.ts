import { useCallback, useEffect, useRef, useState } from "react"

import {
  getFromStorage,
  saveToStorage,
  subscribeStorageKey
} from "./extensionStorage"

export type StorageSetter<T> = (
  value: T | ((prev: T) => T)
) => Promise<void>

export function useExtensionStorage<T>(
  key: string,
  defaultValue: T
): [T, StorageSetter<T>, { isLoading: boolean }] {
  const [value, setValue] = useState<T>(defaultValue)
  const [isLoading, setIsLoading] = useState(true)
  const mountedRef = useRef(true)
  const valueRef = useRef<T>(defaultValue)
  const defaultValueRef = useRef<T>(defaultValue)

  useEffect(() => {
    valueRef.current = value
  }, [value])

  useEffect(() => {
    defaultValueRef.current = defaultValue
  }, [defaultValue])

  useEffect(() => {
    mountedRef.current = true
    let active = true

    const unsubscribe = subscribeStorageKey<T>(key, (newValue) => {
      if (!active || !mountedRef.current) return
      const resolved = newValue ?? defaultValueRef.current
      valueRef.current = resolved
      setValue(resolved)
      setIsLoading(false)
    })

    void (async () => {
      const stored = await getFromStorage<T>(key)
      if (!active || !mountedRef.current) return
      if (stored !== null) {
        valueRef.current = stored
        setValue(stored)
      } else {
        setValue(defaultValueRef.current)
      }
      setIsLoading(false)
    })()

    return () => {
      active = false
      mountedRef.current = false
      unsubscribe()
    }
  }, [key])

  const setStoredValue: StorageSetter<T> = useCallback(
    async (nextOrUpdater) => {
      const next =
        typeof nextOrUpdater === "function"
          ? (nextOrUpdater as (prev: T) => T)(valueRef.current)
          : nextOrUpdater
      valueRef.current = next
      if (mountedRef.current) {
        setValue(next)
      }
      await saveToStorage(key, next)
    },
    [key]
  )

  return [value, setStoredValue, { isLoading }]
}
