import type { TabSummary } from "../types"

const isHttpUrl = (value: string | undefined): value is string =>
  typeof value === "string" && /^https?:\/\//i.test(value)

export const resolveOpenableUrl = (rawUrl: string): string => {
  const trimmed = rawUrl.trim()
  if (!trimmed) return ""

  if (trimmed.startsWith("//")) {
    return `https:${trimmed}`
  }

  if (
    /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ||
    /^(?:about|view-source|data):/i.test(trimmed)
  ) {
    return trimmed
  }

  return `https://${trimmed}`
}

export const queryCurrentWindowHttpTabs = async (): Promise<TabSummary[]> => {
  try {
    if (
      typeof chrome !== "undefined" &&
      chrome.tabs &&
      typeof chrome.tabs.query === "function"
    ) {
      const tabs = await chrome.tabs.query({ currentWindow: true })

      return tabs
        .filter((tab) => isHttpUrl(tab.url))
        .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
        .map((tab) => ({
          id: tab.id ?? -1,
          title: tab.title || tab.url || "Untitled",
          url: tab.url || "",
          index: tab.index,
          groupId: tab.groupId !== undefined && tab.groupId !== -1 ? tab.groupId : null
        }))
        .filter((tab) => tab.id >= 0)
    }
  } catch (error) {
    console.warn("chrome.tabs.query unavailable", error)
  }

  return []
}

export const openUrls = async (urls: string[]): Promise<void> => {
  for (const rawUrl of urls) {
    const url = resolveOpenableUrl(rawUrl)
    if (!url) continue

    try {
      if (typeof chrome !== "undefined" && chrome.tabs?.create) {
        await chrome.tabs.create({ url, active: false })
      } else {
        window.open(url, "_blank", "noopener,noreferrer")
      }
    } catch (error) {
      console.error("Failed to open url", { url, error })
    }
  }
}

export const openSingleBatch = async (
  urls: string[],
  startIndex: number,
  batchSize: number
): Promise<{ newIndex: number; urlsOpened: string[]; isComplete: boolean }> => {
  const endIndex = Math.min(startIndex + batchSize, urls.length)
  const batchUrls = urls.slice(startIndex, endIndex)

  await openUrls(batchUrls)

  return {
    newIndex: endIndex,
    urlsOpened: batchUrls,
    isComplete: endIndex >= urls.length
  }
}

export const getActiveTab = async (): Promise<chrome.tabs.Tab | null> => {
  try {
    if (typeof chrome !== "undefined" && chrome.tabs?.query) {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
      return tabs[0] ?? null
    }
  } catch (error) {
    console.error("Failed to get active tab", error)
  }

  return null
}

export const updateActiveTabUrl = async (url: string): Promise<boolean> => {
  try {
    const tab = await getActiveTab()
    if (!tab?.id || !chrome.tabs?.update) {
      return false
    }

    await chrome.tabs.update(tab.id, { url })
    return true
  } catch (error) {
    console.error("Failed to update active tab URL", error)
    return false
  }
}

export const closeTabs = async (tabIds: number[]): Promise<boolean> => {
  try {
    if (tabIds.length === 0 || !chrome.tabs?.remove) {
      return false
    }

    await chrome.tabs.remove(tabIds)
    return true
  } catch (error) {
    console.error("Failed to close tabs", error)
    return false
  }
}

export const closeAllTabsExceptOne = async (): Promise<boolean> => {
  const tabs = await queryCurrentWindowHttpTabs()
  if (tabs.length <= 1) {
    return true
  }

  const firstTab = tabs[0]
  const closeIds = tabs.slice(1).map((tab) => tab.id)
  const closeSuccess = await closeTabs(closeIds)

  if (closeSuccess && firstTab.id && chrome.tabs?.update) {
    await chrome.tabs.update(firstTab.id, { active: true })
  }

  return closeSuccess
}

export const replaceTabs = async (tabs: TabSummary[], append: boolean): Promise<boolean> => {
  try {
    if (!append) {
      await closeAllTabsExceptOne()
    }

    for (const tab of tabs) {
      const url = resolveOpenableUrl(tab.url || "")
      if (!url) {
        continue
      }
      await chrome.tabs.create({ url, active: false })
    }

    return true
  } catch (error) {
    console.error("Failed to replace tabs", error)
    return false
  }
}

export const downloadTextFile = (content: string, filename: string): void => {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
