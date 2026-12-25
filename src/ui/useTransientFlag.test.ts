// @vitest-environment happy-dom
import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { useTransientFlag } from "./useTransientFlag"

describe("useTransientFlag", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("activates on trigger and automatically resets after durationMs", () => {
    const { result } = renderHook(() => useTransientFlag(1200))
    expect(result.current[0]).toBe(false)

    act(() => {
      result.current[1]()
    })
    expect(result.current[0]).toBe(true)

    act(() => {
      vi.advanceTimersByTime(1199)
    })
    expect(result.current[0]).toBe(true)

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current[0]).toBe(false)
  })

  it("restarts timer when triggered again before expiration", () => {
    const { result } = renderHook(() => useTransientFlag(1000))

    act(() => {
      result.current[1]()
      vi.advanceTimersByTime(700)
      result.current[1]()
      vi.advanceTimersByTime(700)
    })
    expect(result.current[0]).toBe(true)

    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(result.current[0]).toBe(false)
  })
})
