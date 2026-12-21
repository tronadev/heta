import { useCallback, useEffect, useMemo, useState } from "react"

export interface UseMultiSelectOptions<TId extends string | number> {
  itemIds: readonly TId[]
  visibleIds?: readonly TId[]
  initialSelectedIds?: Iterable<TId>
}

export interface UseMultiSelectResult<TId extends string | number> {
  selectedIds: ReadonlySet<TId>
  selectedVisibleIds: TId[]
  selectedVisibleCount: number
  totalVisibleCount: number
  allVisibleSelected: boolean
  someVisibleSelected: boolean
  hasSelection: boolean
  isSelected: (id: TId) => boolean
  toggleOne: (id: TId, checked?: boolean) => void
  selectAllVisible: () => void
  clearVisible: () => void
  invertVisible: () => void
  replaceSelection: (ids: Iterable<TId>) => void
  clearAll: () => void
}

export const useMultiSelect = <TId extends string | number>({
  itemIds,
  visibleIds,
  initialSelectedIds
}: UseMultiSelectOptions<TId>): UseMultiSelectResult<TId> => {
  const [selectedIds, setSelectedIds] = useState<Set<TId>>(
    () => new Set(initialSelectedIds)
  )

  const effectiveVisibleIds = visibleIds ?? itemIds

  // Prune any selected IDs that no longer exist in itemIds
  useEffect(() => {
    const validSet = new Set(itemIds)
    setSelectedIds((prev) => {
      if (prev.size === 0) return prev
      let changed = false
      const next = new Set<TId>()
      prev.forEach((id) => {
        if (validSet.has(id)) {
          next.add(id)
        } else {
          changed = true
        }
      })
      return changed ? next : prev
    })
  }, [itemIds])

  const selectedVisibleIds = useMemo(
    () => effectiveVisibleIds.filter((id) => selectedIds.has(id)),
    [effectiveVisibleIds, selectedIds]
  )

  const selectedVisibleCount = selectedVisibleIds.length
  const totalVisibleCount = effectiveVisibleIds.length
  const allVisibleSelected =
    totalVisibleCount > 0 && selectedVisibleCount === totalVisibleCount
  const someVisibleSelected =
    selectedVisibleCount > 0 && selectedVisibleCount < totalVisibleCount
  const hasSelection = selectedIds.size > 0

  const isSelected = useCallback(
    (id: TId) => selectedIds.has(id),
    [selectedIds]
  )

  const toggleOne = useCallback((id: TId, checked?: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      const shouldSelect = checked ?? !prev.has(id)
      if (shouldSelect) {
        next.add(id)
      } else {
        next.delete(id)
      }
      return next
    })
  }, [])

  const selectAllVisible = useCallback(() => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      effectiveVisibleIds.forEach((id) => next.add(id))
      return next
    })
  }, [effectiveVisibleIds])

  const clearVisible = useCallback(() => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      effectiveVisibleIds.forEach((id) => next.delete(id))
      return next
    })
  }, [effectiveVisibleIds])

  const invertVisible = useCallback(() => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      effectiveVisibleIds.forEach((id) => {
        if (next.has(id)) {
          next.delete(id)
        } else {
          next.add(id)
        }
      })
      return next
    })
  }, [effectiveVisibleIds])

  const replaceSelection = useCallback((ids: Iterable<TId>) => {
    setSelectedIds(new Set(ids))
  }, [])

  const clearAll = useCallback(() => {
    setSelectedIds((prev) => (prev.size === 0 ? prev : new Set<TId>()))
  }, [])

  return {
    selectedIds,
    selectedVisibleIds,
    selectedVisibleCount,
    totalVisibleCount,
    allVisibleSelected,
    someVisibleSelected,
    hasSelection,
    isSelected,
    toggleOne,
    selectAllVisible,
    clearVisible,
    invertVisible,
    replaceSelection,
    clearAll
  }
}
