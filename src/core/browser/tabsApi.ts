import { mapInstanceColorToTabGroupColor } from "../constants/instance"
import type {
  InstanceOpenMode,
  InstanceTab,
  InstanceTabGroup,
  TabGroupColor,
  TabSummary
} from "../types"

export const isHttpUrl = (value: string | undefined): value is string =>
  typeof value === "string" && /^https?:\/\//i.test(value)

export const isTabGroupsSupported = (): boolean =>
  typeof chrome !== "undefined" &&
  typeof chrome.tabs?.group === "function" &&
  typeof chrome.tabGroups?.update === "function"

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

export const queryCurrentWindowHttpTabs = async (
  windowId?: number
): Promise<TabSummary[]> => {
  try {
    if (
      typeof chrome !== "undefined" &&
      chrome.tabs &&
      typeof chrome.tabs.query === "function"
    ) {
      const queryInfo =
        windowId !== undefined ? { windowId } : { currentWindow: true }
      const tabs = await chrome.tabs.query(queryInfo)

      return tabs
        .filter((tab) => isHttpUrl(tab.url))
        .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
        .map((tab) => ({
          id: tab.id ?? -1,
          title: tab.title || tab.url || "Untitled",
          url: tab.url || "",
          index: tab.index,
          groupId:
            tab.groupId !== undefined && tab.groupId !== -1
              ? tab.groupId
              : null,
          pinned: Boolean(tab.pinned)
        }))
        .filter((tab) => tab.id >= 0)
    }
  } catch (error) {
    console.warn("chrome.tabs.query unavailable", error)
  }

  return []
}

export const captureCurrentWindowSnapshot = async (
  windowId?: number
): Promise<{ tabs: InstanceTab[]; groups: InstanceTabGroup[] }> => {
  try {
    if (typeof chrome === "undefined" || typeof chrome.tabs?.query !== "function") {
      return { tabs: [], groups: [] }
    }

    const queryInfo =
      windowId !== undefined ? { windowId } : { currentWindow: true }
    const rawTabs = (await chrome.tabs.query(queryInfo))
      .filter((tab) => isHttpUrl(tab.url))
      .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))

    if (rawTabs.length === 0) {
      return { tabs: [], groups: [] }
    }

    const groupMetaById = new Map<number, InstanceTabGroup>()
    if (typeof chrome.tabGroups?.query === "function") {
      try {
        const targetWindowId = windowId ?? rawTabs[0]?.windowId
        const rawGroups = await chrome.tabGroups.query(
          targetWindowId !== undefined ? { windowId: targetWindowId } : {}
        )
        rawGroups.forEach((group) => {
          groupMetaById.set(group.id, {
            id: "",
            title: group.title || "",
            color: (group.color || "grey") as TabGroupColor,
            collapsed: Boolean(group.collapsed)
          })
        })
      } catch (error) {
        console.warn("chrome.tabGroups.query unavailable", error)
      }
    }

    const keyByChromeGroupId = new Map<number, string>()
    const groups: InstanceTabGroup[] = []
    let groupSeq = 1

    const tabs: InstanceTab[] = rawTabs.map((tab) => {
      const hasGroup = tab.groupId !== undefined && tab.groupId !== -1
      let groupKey: string | null = null

      if (hasGroup && !tab.pinned && groupMetaById.has(tab.groupId)) {
        const existingKey = keyByChromeGroupId.get(tab.groupId)
        if (existingKey) {
          groupKey = existingKey
        } else {
          const newKey = `group-${groupSeq++}`
          keyByChromeGroupId.set(tab.groupId, newKey)
          const meta = groupMetaById.get(tab.groupId)!
          groups.push({ ...meta, id: newKey })
          groupKey = newKey
        }
      }

      return {
        title: tab.title || tab.url || "Untitled",
        url: tab.url || "",
        groupId: hasGroup ? tab.groupId : null,
        groupKey,
        pinned: Boolean(tab.pinned)
      }
    })

    return { tabs, groups }
  } catch (error) {
    console.warn("Failed to capture current window snapshot", error)
    return { tabs: [], groups: [] }
  }
}

export const openTab = async (
  rawUrl: string,
  options: { active?: boolean; windowId?: number } = {}
): Promise<chrome.tabs.Tab | null> => {
  const url = resolveOpenableUrl(rawUrl)
  if (!url) return null

  try {
    if (typeof chrome !== "undefined" && chrome.tabs?.create) {
      return await chrome.tabs.create({
        url,
        active: options.active ?? true,
        ...(options.windowId !== undefined ? { windowId: options.windowId } : {})
      })
    }

    if (typeof window !== "undefined" && typeof window.open === "function") {
      window.open(url, "_blank", "noopener,noreferrer")
    }
  } catch (error) {
    console.error("Failed to open tab", { url, error })
  }

  return null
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

export const queryAllTabs = async (): Promise<chrome.tabs.Tab[]> => {
  try {
    if (typeof chrome !== "undefined" && chrome.tabs?.query) {
      return await chrome.tabs.query({})
    }
  } catch (error) {
    console.error("Failed to query all tabs", error)
  }

  return []
}

export const focusTab = async (tabId: number): Promise<boolean> => {
  try {
    if (typeof chrome === "undefined" || !chrome.tabs?.update) {
      return false
    }

    let windowId: number | undefined
    if (typeof chrome.tabs.get === "function") {
      try {
        const tab = await chrome.tabs.get(tabId)
        windowId = tab?.windowId
      } catch {
        return false
      }
    }

    await chrome.tabs.update(tabId, { active: true })

    if (
      windowId !== undefined &&
      typeof chrome.windows?.update === "function"
    ) {
      await chrome.windows.update(windowId, { focused: true }).catch(() => {})
    }

    return true
  } catch (error) {
    console.error(`Failed to focus tab ${tabId}`, error)
    return false
  }
}

export const sendTabMessage = async <TResponse = unknown>(
  tabId: number,
  message: unknown
): Promise<TResponse | null> => {
  try {
    if (typeof chrome === "undefined" || !chrome.tabs?.sendMessage) {
      return null
    }
    return (await chrome.tabs.sendMessage(tabId, message)) as TResponse
  } catch {
    // Content script may not be loaded or tab may be closing
    return null
  }
}

export const getTabById = async (
  tabId: number
): Promise<chrome.tabs.Tab | null> => {
  try {
    if (typeof chrome === "undefined" || typeof chrome.tabs?.get !== "function") {
      return null
    }
    return await chrome.tabs.get(tabId)
  } catch {
    return null
  }
}

export const updateTabUrl = async (
  tabId: number,
  url: string,
  options?: { active?: boolean }
): Promise<boolean> => {
  try {
    if (
      typeof chrome === "undefined" ||
      typeof chrome.tabs?.update !== "function"
    ) {
      return false
    }
    await chrome.tabs.update(tabId, {
      url,
      ...(options?.active !== undefined ? { active: options.active } : {})
    })
    return true
  } catch {
    return false
  }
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

export interface OpenTabsOptions {
  tabs: InstanceTab[]
  groups?: InstanceTabGroup[]
  mode: InstanceOpenMode
  windowId?: number
  instanceName?: string
  instanceColor?: string
}

interface CreateTabsResult {
  createdIds: number[]
  groupMembers: Map<string, number[]>
}

const createTabsAndCollectGroups = async (
  tabs: InstanceTab[],
  options: {
    windowId?: number
    ignorePinned?: boolean
    existingFirstTab?: { id: number; tab: InstanceTab }
  } = {}
): Promise<CreateTabsResult> => {
  const createdIds: number[] = []
  const groupMembers = new Map<string, number[]>()

  const recordTab = (id: number, tab: InstanceTab) => {
    createdIds.push(id)
    const isPinned = !options.ignorePinned && Boolean(tab.pinned)
    if (!isPinned && tab.groupKey) {
      const members = groupMembers.get(tab.groupKey) ?? []
      members.push(id)
      groupMembers.set(tab.groupKey, members)
    }
  }

  let startIndex = 0
  if (options.existingFirstTab) {
    recordTab(options.existingFirstTab.id, options.existingFirstTab.tab)
    startIndex = 1
  }

  for (let i = startIndex; i < tabs.length; i += 1) {
    const tab = tabs[i]
    const url = resolveOpenableUrl(tab.url || "")
    if (!url) continue

    const isPinned = !options.ignorePinned && Boolean(tab.pinned)
    const created = await chrome.tabs.create({
      url,
      active: false,
      ...(options.windowId !== undefined ? { windowId: options.windowId } : {}),
      ...(isPinned ? { pinned: true } : {})
    })

    if (typeof created?.id === "number") {
      recordTab(created.id, tab)
    }
  }

  return { createdIds, groupMembers }
}

const restoreSavedGroups = async (
  groups: InstanceTabGroup[],
  groupMembers: Map<string, number[]>,
  windowId?: number
): Promise<void> => {
  if (groups.length === 0 || !isTabGroupsSupported()) {
    return
  }

  for (const group of groups) {
    const memberIds = groupMembers.get(group.id)
    if (!memberIds || memberIds.length === 0) continue

    try {
      const newGroupId = await chrome.tabs.group({
        tabIds: memberIds as [number, ...number[]],
        ...(windowId !== undefined ? { createProperties: { windowId } } : {})
      })
      await chrome.tabGroups.update(newGroupId, {
        title: group.title,
        color: group.color,
        collapsed: Boolean(group.collapsed)
      })
    } catch (error) {
      console.warn("Failed to restore tab group", { group, error })
    }
  }
}

type OpenTabsStrategy = (options: OpenTabsOptions) => Promise<boolean>

const appendStrategy: OpenTabsStrategy = async ({
  tabs,
  groups = [],
  windowId
}) => {
  const { createdIds, groupMembers } = await createTabsAndCollectGroups(tabs, {
    windowId
  })
  if (createdIds.length === 0) return false

  await restoreSavedGroups(groups, groupMembers, windowId)
  return true
}

const replaceStrategy: OpenTabsStrategy = async ({
  tabs,
  groups = [],
  windowId
}) => {
  const existingTabs = await queryCurrentWindowHttpTabs(windowId)
  const unpinnedOldIds = existingTabs
    .filter((tab) => !tab.pinned && tab.id >= 0)
    .map((tab) => tab.id)

  const { createdIds, groupMembers } = await createTabsAndCollectGroups(tabs, {
    windowId
  })
  if (createdIds.length === 0) return false

  await restoreSavedGroups(groups, groupMembers, windowId)

  if (typeof chrome.tabs?.update === "function") {
    await chrome.tabs.update(createdIds[0], { active: true }).catch(() => {})
  }

  if (unpinnedOldIds.length > 0) {
    await closeTabs(unpinnedOldIds)
  }

  return true
}

const groupStrategy: OpenTabsStrategy = async ({
  tabs,
  windowId,
  instanceName,
  instanceColor
}) => {
  const { createdIds } = await createTabsAndCollectGroups(tabs, {
    windowId,
    ignorePinned: true
  })
  if (createdIds.length === 0) return false

  if (isTabGroupsSupported()) {
    try {
      const groupId = await chrome.tabs.group({
        tabIds: createdIds as [number, ...number[]],
        ...(windowId !== undefined ? { createProperties: { windowId } } : {})
      })
      await chrome.tabGroups.update(groupId, {
        title: instanceName?.trim() || "Instance",
        color: mapInstanceColorToTabGroupColor(instanceColor),
        collapsed: false
      })
    } catch (error) {
      console.warn("Failed to create flattened tab group", error)
    }
  }

  return true
}

const newWindowStrategy: OpenTabsStrategy = async (options) => {
  const { tabs, groups = [] } = options
  const validTabs = tabs
    .map((tab) => ({ ...tab, url: resolveOpenableUrl(tab.url || "") }))
    .filter((tab) => Boolean(tab.url))

  if (validTabs.length === 0) return false

  if (typeof chrome.windows?.create !== "function") {
    return appendStrategy({ ...options, tabs: validTabs })
  }

  const first = validTabs[0]
  const createdWindow = await chrome.windows.create({
    url: first.url,
    focused: false
  })
  const targetWindowId = createdWindow?.id
  const firstTab = createdWindow?.tabs?.[0]

  if (firstTab?.id && first.pinned && typeof chrome.tabs?.update === "function") {
    await chrome.tabs.update(firstTab.id, { pinned: true }).catch(() => {})
  }

  const { groupMembers } = await createTabsAndCollectGroups(validTabs, {
    windowId: targetWindowId,
    existingFirstTab: firstTab?.id
      ? { id: firstTab.id, tab: first }
      : undefined
  })

  await restoreSavedGroups(groups, groupMembers, targetWindowId)

  if (targetWindowId !== undefined && typeof chrome.windows?.update === "function") {
    await chrome.windows
      .update(targetWindowId, { focused: true })
      .catch(() => {})
  }

  return true
}

const OPEN_TABS_STRATEGIES: Record<InstanceOpenMode, OpenTabsStrategy> = {
  append: appendStrategy,
  replace: replaceStrategy,
  group: groupStrategy,
  "new-window": newWindowStrategy
}

export const openTabsWithMode = async (
  options: OpenTabsOptions
): Promise<boolean> => {
  try {
    const strategy = OPEN_TABS_STRATEGIES[options.mode] ?? appendStrategy
    return await strategy(options)
  } catch (error) {
    console.error("Failed to open tabs with mode", {
      mode: options.mode,
      error
    })
    return false
  }
}

export const replaceTabs = async (
  tabs: TabSummary[],
  append: boolean
): Promise<boolean> =>
  openTabsWithMode({
    tabs: tabs.map((tab) => ({
      title: tab.title,
      url: tab.url,
      groupId: tab.groupId ?? null,
      pinned: tab.pinned
    })),
    mode: append ? "append" : "replace"
  })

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
