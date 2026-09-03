import {
  createId,
  getActiveTab,
  getInstances,
  queryCurrentWindowHttpTabs,
  replaceTabs,
  saveInstances,
  toIsoNow,
  type InstanceRecord
} from "../../core"

interface CreateInstanceOptions {
  name: string
  color: string
  icon: string
}

const DEFAULT_COLOR = "#0f766e"
const DEFAULT_ICON = "grid"

const normalizeInstance = (raw: Partial<InstanceRecord>): InstanceRecord => ({
  id: raw.id ?? createId(),
  name: (raw.name ?? "Untitled Instance").trim(),
  color: raw.color ?? DEFAULT_COLOR,
  icon: raw.icon ?? DEFAULT_ICON,
  tabs: Array.isArray(raw.tabs) ? raw.tabs : [],
  createdAt: raw.createdAt ?? toIsoNow(),
  modifiedAt: raw.modifiedAt ?? toIsoNow(),
  lastSavedAt: raw.lastSavedAt ?? null,
  lastOpenedAt: raw.lastOpenedAt ?? null
})

export const validateInstanceName = (
  name: string
): { valid: boolean; error?: string } => {
  const trimmed = name.trim()
  if (!trimmed) {
    return { valid: false, error: "Instance name is required." }
  }

  if (trimmed.length < 2) {
    return { valid: false, error: "Instance name must be at least 2 characters." }
  }

  return { valid: true }
}

export const loadInstances = async (): Promise<InstanceRecord[]> => {
  const records = await getInstances()
  return records.map(normalizeInstance)
}

export const saveInstanceRecord = async (
  instance: InstanceRecord
): Promise<boolean> => {
  const all = await loadInstances()
  const index = all.findIndex((entry) => entry.id === instance.id)

  if (index >= 0) {
    all[index] = {
      ...instance,
      modifiedAt: toIsoNow()
    }
  } else {
    all.push(instance)
  }

  return saveInstances(all)
}

export const removeInstanceRecord = async (instanceId: string): Promise<boolean> => {
  const all = await loadInstances()
  return saveInstances(all.filter((entry) => entry.id !== instanceId))
}

export const createNewInstance = async (
  options: CreateInstanceOptions,
  withCurrentTabs: boolean,
  initialTabs?: { title: string; url: string; groupId?: number | null }[]
): Promise<InstanceRecord> => {
  const now = toIsoNow()
  const tabs = initialTabs
    ? initialTabs
    : withCurrentTabs
      ? await queryCurrentWindowHttpTabs()
      : []

  const instance: InstanceRecord = {
    id: createId(),
    name: options.name.trim(),
    color: options.color || DEFAULT_COLOR,
    icon: options.icon || DEFAULT_ICON,
    tabs: tabs.map((tab) => ({
      title: tab.title,
      url: tab.url,
      groupId: tab.groupId ?? null
    })),
    createdAt: now,
    modifiedAt: now,
    lastSavedAt: tabs.length > 0 ? now : null,
    lastOpenedAt: null
  }

  await saveInstanceRecord(instance)
  return instance
}

export const saveCurrentTabsToInstance = async (
  instanceId: string
): Promise<{ success: boolean; message: string; tabCount: number }> => {
  const all = await loadInstances()
  const target = all.find((entry) => entry.id === instanceId)

  if (!target) {
    return { success: false, message: "Instance not found.", tabCount: 0 }
  }

  const currentTabs = await queryCurrentWindowHttpTabs()
  if (currentTabs.length === 0) {
    return { success: false, message: "No tabs available to save.", tabCount: 0 }
  }

  const now = toIsoNow()
  target.tabs = currentTabs.map((tab) => ({
    title: tab.title,
    url: tab.url,
    groupId: tab.groupId ?? null
  }))
  target.modifiedAt = now
  target.lastSavedAt = now

  const saved = await saveInstances(all)
  if (!saved) {
    return { success: false, message: "Failed to save instance.", tabCount: 0 }
  }

  return {
    success: true,
    message: `Saved ${currentTabs.length} tab(s).`,
    tabCount: currentTabs.length
  }
}

export const openInstanceTabs = async (
  instanceId: string,
  append: boolean
): Promise<{ success: boolean; message: string; tabCount: number }> => {
  const all = await loadInstances()
  const target = all.find((entry) => entry.id === instanceId)

  if (!target) {
    return { success: false, message: "Instance not found.", tabCount: 0 }
  }

  if (target.tabs.length === 0) {
    return { success: false, message: "This instance has no tabs.", tabCount: 0 }
  }

  const opened = await replaceTabs(
    target.tabs.map((tab, index) => ({
      id: index,
      title: tab.title,
      url: tab.url,
      groupId: tab.groupId
    })),
    append
  )

  if (!opened) {
    return { success: false, message: "Failed to open tabs.", tabCount: 0 }
  }

  target.lastOpenedAt = toIsoNow()
  target.modifiedAt = toIsoNow()
  await saveInstances(all)

  return {
    success: true,
    message: append
      ? `Appended ${target.tabs.length} tab(s).`
      : `Opened ${target.tabs.length} tab(s).`,
    tabCount: target.tabs.length
  }
}

export const addActiveTabToInstance = async (
  instanceId: string,
  closeTabAfter = false
): Promise<{ success: boolean; message: string; tabCount: number }> => {
  const all = await loadInstances()
  const target = all.find((entry) => entry.id === instanceId)

  if (!target) {
    return { success: false, message: "Instance not found.", tabCount: 0 }
  }

  const activeTab = await getActiveTab()
  if (!activeTab || !activeTab.url || !activeTab.url.startsWith("http")) {
    return { success: false, message: "No valid web tab active.", tabCount: target.tabs.length }
  }

  const newTab = {
    title: activeTab.title || activeTab.url,
    url: activeTab.url,
    groupId: activeTab.groupId !== undefined && activeTab.groupId !== -1 ? activeTab.groupId : null
  }

  // Prepend to top of list
  target.tabs = [newTab, ...target.tabs]
  const now = toIsoNow()
  target.modifiedAt = now
  target.lastSavedAt = now

  const saved = await saveInstances(all)
  if (!saved) {
    return { success: false, message: "Failed to update instance.", tabCount: target.tabs.length }
  }

  if (closeTabAfter && activeTab.id) {
    try {
      await chrome.tabs.remove(activeTab.id)
    } catch {
      // ignore
    }
  }

  return {
    success: true,
    message: closeTabAfter
      ? `Pushed tab into "${target.name}".`
      : `Added tab to "${target.name}".`,
    tabCount: target.tabs.length
  }
}

export const addMultipleUrlsToInstance = async (
  instanceId: string,
  urls: string[]
): Promise<{ success: boolean; message: string; instance?: InstanceRecord }> => {
  const all = await loadInstances()
  const target = all.find((entry) => entry.id === instanceId)

  if (!target) {
    return { success: false, message: "Instance not found." }
  }

  const validUrls = urls.map((u) => u.trim()).filter(Boolean)
  if (validUrls.length === 0) {
    return { success: false, message: "No valid URLs to add." }
  }

  const newTabs = validUrls.map((u) => {
    let title = u
    try {
      title = new URL(u.startsWith("http") ? u : `https://${u}`).hostname
    } catch {
      // ignore
    }
    return { title, url: u, groupId: null }
  })

  target.tabs = [...newTabs, ...target.tabs]
  const now = toIsoNow()
  target.modifiedAt = now
  target.lastSavedAt = now

  const saved = await saveInstances(all)
  if (!saved) {
    return { success: false, message: "Failed to update instance." }
  }

  return {
    success: true,
    message: `Added ${validUrls.length} URL(s) to "${target.name}".`,
    instance: target
  }
}

export const popTabFromInstance = async (
  instanceId: string
): Promise<{ success: boolean; message: string; tabCount: number }> => {
  const all = await loadInstances()
  const target = all.find((entry) => entry.id === instanceId)

  if (!target) {
    return { success: false, message: "Instance not found.", tabCount: 0 }
  }

  if (target.tabs.length === 0) {
    return { success: false, message: "Instance has no tabs to pop.", tabCount: 0 }
  }

  // Pop top tab
  const [poppedTab, ...remainingTabs] = target.tabs
  target.tabs = remainingTabs
  const now = toIsoNow()
  target.modifiedAt = now

  const saved = await saveInstances(all)
  if (!saved) {
    return { success: false, message: "Failed to update instance.", tabCount: target.tabs.length }
  }

  // Open popped tab in browser
  try {
    if (typeof chrome !== "undefined" && chrome.tabs?.create) {
      await chrome.tabs.create({ url: poppedTab.url, active: true })
    } else {
      window.open(poppedTab.url, "_blank")
    }
  } catch (error) {
    console.error("Failed to open popped tab", error)
  }

  return {
    success: true,
    message: `Popped tab "${poppedTab.title || poppedTab.url}".`,
    tabCount: target.tabs.length
  }
}

export const initializeInstanceSystem = async (): Promise<void> => {
  const all = await loadInstances()
  if (all.length > 0) {
    return
  }

  await createNewInstance(
    {
      name: "Default Instance",
      color: DEFAULT_COLOR,
      icon: DEFAULT_ICON
    },
    true
  )
}

export const getMostRecentlySaved = (instances: InstanceRecord[]): InstanceRecord | null => {
  return instances.reduce<InstanceRecord | null>((latest, item) => {
    if (!item.lastSavedAt) {
      return latest
    }

    if (!latest?.lastSavedAt) {
      return item
    }

    return new Date(item.lastSavedAt).getTime() >
      new Date(latest.lastSavedAt).getTime()
      ? item
      : latest
  }, null)
}

export const getMostRecentlyOpened = (instances: InstanceRecord[]): InstanceRecord | null => {
  return instances.reduce<InstanceRecord | null>((latest, item) => {
    if (!item.lastOpenedAt) {
      return latest
    }

    if (!latest?.lastOpenedAt) {
      return item
    }

    return new Date(item.lastOpenedAt).getTime() >
      new Date(latest.lastOpenedAt).getTime()
      ? item
      : latest
  }, null)
}

export const emptyInstanceTabs = async (
  instanceId: string
): Promise<{ success: boolean; message: string }> => {
  const all = await loadInstances()
  const target = all.find((entry) => entry.id === instanceId)

  if (!target) {
    return { success: false, message: "Instance not found." }
  }

  target.tabs = []
  const now = toIsoNow()
  target.modifiedAt = now
  target.lastSavedAt = now

  const saved = await saveInstances(all)
  if (!saved) {
    return { success: false, message: "Failed to empty instance." }
  }

  return { success: true, message: `Emptied all tabs in "${target.name}".` }
}

