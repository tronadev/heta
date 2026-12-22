import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import type { LocalizedMessage } from "../../../core"
import type {
  CleanUrlResult,
  ParsedUrlParts,
  QueryParamRow,
  UrlEditorOperationResult
} from "../types"
import { analyzeCleanableUrl } from "../urlCleaner"
import { buildUrlResultFromParts, parseUrlParts } from "../urlEditorDomain"
import {
  applyUrlToActiveTab,
  copyUrlToClipboard,
  loadActiveTabUrl,
  loadPinnedState,
  savePinnedState
} from "../urlEditorService"

export const useUrlEditor = () => {
  const rowIdRef = useRef(0)
  const createRow = useCallback((key = "", value = ""): QueryParamRow => {
    rowIdRef.current += 1
    return { id: `param-${rowIdRef.current}`, key, value }
  }, [])

  const [currentUrl, setCurrentUrl] = useState("")
  const [currentUrlError, setCurrentUrlError] = useState<string | null>(null)
  const [currentUrlErrorKey, setCurrentUrlErrorKey] = useState<
    string | undefined
  >(undefined)
  const [scheme, setScheme] = useState("https")
  const [host, setHost] = useState("")
  const [port, setPort] = useState("")
  const [path, setPath] = useState("")
  const [fragment, setFragment] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [queryParams, setQueryParams] = useState<QueryParamRow[]>([])
  const [isPinned, setIsPinned] = useState(true)

  const resetParts = useCallback(() => {
    setScheme("https")
    setHost("")
    setPort("")
    setPath("")
    setFragment("")
    setUsername("")
    setPassword("")
    setQueryParams([])
  }, [])

  const applyParsedParts = useCallback(
    (parsed: ParsedUrlParts) => {
      setScheme(parsed.scheme)
      setHost(parsed.host)
      setPort(parsed.port)
      setPath(parsed.path)
      setFragment(parsed.fragment)
      setUsername(parsed.username ?? "")
      setPassword(parsed.password ?? "")
      setQueryParams(parsed.queryParams.map((p) => createRow(p.key, p.value)))
      setCurrentUrlError(null)
      setCurrentUrlErrorKey(undefined)
    },
    [createRow]
  )

  const handleCurrentUrlChange = useCallback(
    (value: string) => {
      setCurrentUrl(value)
      if (!value.trim()) {
        resetParts()
        setCurrentUrlError(null)
        setCurrentUrlErrorKey(undefined)
        return
      }

      const parsed = parseUrlParts(value)
      if (parsed) {
        applyParsedParts(parsed)
      } else {
        setCurrentUrlError(
          "Enter a valid full URL including scheme (e.g. https://example.com)."
        )
        setCurrentUrlErrorKey("urlEditor.validation.invalidCurrentUrl")
      }
    },
    [applyParsedParts, resetParts]
  )

  const reloadActiveTab = useCallback(async (): Promise<{
    loaded: boolean
    url: string
  }> => {
    const url = await loadActiveTabUrl()
    if (!url) {
      return { loaded: false, url: "" }
    }

    setCurrentUrl(url)
    const parsed = parseUrlParts(url)
    if (parsed) {
      // Always re-apply parsed parts even if `url === currentUrl`
      applyParsedParts(parsed)
    } else {
      setCurrentUrlError(
        "Active tab URL could not be decomposed into standard parts."
      )
      setCurrentUrlErrorKey("urlEditor.validation.decomposeFailed")
    }
    return { loaded: true, url }
  }, [applyParsedParts])

  useEffect(() => {
    let cancelled = false

    void Promise.all([loadActiveTabUrl(), loadPinnedState()]).then(
      ([url, pinned]) => {
        if (cancelled) return
        setIsPinned(pinned)
        if (!url) return
        setCurrentUrl(url)
        const parsed = parseUrlParts(url)
        if (parsed) {
          applyParsedParts(parsed)
        }
      }
    )

    return () => {
      cancelled = true
    }
  }, [applyParsedParts])

  const parts = useMemo<ParsedUrlParts>(
    () => ({
      scheme,
      host,
      port,
      path,
      queryParams: queryParams.map(({ key, value }) => ({ key, value })),
      fragment,
      ...(username ? { username } : {}),
      ...(password ? { password } : {})
    }),
    [scheme, host, port, path, queryParams, fragment, username, password]
  )

  const buildResult = useMemo(() => buildUrlResultFromParts(parts), [parts])
  const cleanResult = useMemo(() => analyzeCleanableUrl(parts), [parts])

  const updateQueryKey = useCallback((id: string, key: string) => {
    setQueryParams((prev) =>
      prev.map((row) => (row.id === id ? { ...row, key } : row))
    )
  }, [])

  const updateQueryValue = useCallback((id: string, value: string) => {
    setQueryParams((prev) =>
      prev.map((row) => (row.id === id ? { ...row, value } : row))
    )
  }, [])

  const addQueryRow = useCallback(() => {
    setQueryParams((prev) => [...prev, createRow("", "")])
  }, [createRow])

  const removeQueryRow = useCallback((id: string) => {
    setQueryParams((prev) => prev.filter((row) => row.id !== id))
  }, [])

  const clearAllQueryRows = useCallback(() => {
    setQueryParams([])
  }, [])

  const cleanUrl = useCallback((): CleanUrlResult | null => {
    if (!cleanResult.canClean) return null

    if (cleanResult.unwrappedFrom) {
      applyParsedParts(cleanResult.cleanedParts)
    } else {
      const next = cleanResult.cleanedParts
      setScheme(next.scheme)
      setHost(next.host)
      setPort(next.port)
      setPath(next.path)
      setFragment(next.fragment)
      setUsername(next.username ?? "")
      setPassword(next.password ?? "")
      if (cleanResult.removedParamIndices.length > 0) {
        const removedSet = new Set(cleanResult.removedParamIndices)
        setQueryParams((prev) =>
          prev.filter((_, index) => !removedSet.has(index))
        )
      }
      setCurrentUrlError(null)
      setCurrentUrlErrorKey(undefined)
    }

    return cleanResult
  }, [applyParsedParts, cleanResult])

  const togglePin = useCallback(async (): Promise<boolean> => {
    const previous = isPinned
    const next = !previous
    setIsPinned(next)
    const saved = await savePinnedState(next)
    if (!saved) {
      setIsPinned(previous)
      return false
    }
    return true
  }, [isPinned])

  const copyPreview = useCallback(async (): Promise<boolean> => {
    if (!buildResult.url) return false
    return copyUrlToClipboard(buildResult.url)
  }, [buildResult.url])

  const applyToActiveTab =
    useCallback(async (): Promise<UrlEditorOperationResult> => {
      if (buildResult.error || !buildResult.url) {
        return {
          success: false,
          message: buildResult.error || "Enter a valid URL to apply.",
          messageKey:
            buildResult.messageKey ?? "urlEditor.validation.enterValidUrl",
          ...(buildResult.messageParams
            ? { messageParams: buildResult.messageParams }
            : {})
        }
      }

      const result = await applyUrlToActiveTab(buildResult.url)
      if (result.success) {
        // Update currentUrl without re-parsing so blank draft query rows stay intact
        setCurrentUrl(buildResult.url)
        setCurrentUrlError(null)
        setCurrentUrlErrorKey(undefined)
      }
      return result
    }, [buildResult])

  const buildErrorMessage: LocalizedMessage = useMemo(
    () => ({
      messageKey: buildResult.messageKey,
      messageParams: buildResult.messageParams
    }),
    [buildResult.messageKey, buildResult.messageParams]
  )

  return {
    currentUrl,
    currentUrlError,
    currentUrlErrorKey,
    scheme,
    host,
    port,
    path,
    fragment,
    queryParams,
    isPinned,
    previewUrl: buildResult.url,
    buildError: buildResult.error,
    buildErrorMessage,
    invalidField: buildResult.invalidField,
    cleanResult,
    setScheme,
    setHost,
    setPort,
    setPath,
    setFragment,
    handleCurrentUrlChange,
    reloadActiveTab,
    updateQueryKey,
    updateQueryValue,
    addQueryRow,
    removeQueryRow,
    clearAllQueryRows,
    cleanUrl,
    togglePin,
    copyPreview,
    applyToActiveTab
  }
}
