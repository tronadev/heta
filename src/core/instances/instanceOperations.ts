import { updateContextMenus } from "../browser/context-menus/builder"
import {
  captureCurrentWindowSnapshot,
  closeTabs,
  getActiveTab,
  isHttpUrl,
  openTab,
  openTabsWithMode,
  resolveOpenableUrl
} from "../browser/tabsApi"
import {
  DEFAULT_INSTANCE_COLOR,
  DEFAULT_INSTANCE_ICON
} from "../constants/instance"
import {
  getLinkedContextMenuInstanceId,
  saveInstances,
  saveInstancesInitialized,
  saveLinkedContextMenuInstanceId
} from "../storage/stateStore"
import type {
  InstanceOpenMode,
  InstanceOperationResult,
  InstanceRecord,
  InstanceTab
} from "../types"
import { toIsoNow } from "../utils/date"
import { createId } from "../utils/id"
import { buildTabsFromUrls } from "./instanceDomain"
import {
  loadInstances,
  mutateInstances,
  removeInstanceRecord,
  saveInstanceRecord
} from "./instanceRepository"

export interface CreateInstanceOptions {
  name: string
  color: string
  icon: string
}

export const OPEN_INSTANCE_TABS_MESSAGE = "HETA_OPEN_INSTANCE_TABS"

const OPEN_MODE_RESULT_LABEL: Record<
  InstanceOpenMode,
  (count: number) => string
> = {
  append: (count) => `Appended ${count} tab(s).`,
  replace: (count) => `Replaced workspace with ${count} tab(s).`,
  group: (count) => `Opened ${count} tab(s) in a new tab group.`,
  "new-window": (count) => `Opened ${count} tab(s) in a new window.`
}

export const syncContextMenuForInstance = async (
  instanceId?: string
): Promise<void> => {
  const linkedId = await getLinkedContextMenuInstanceId()
  if (!instanceId || linkedId === instanceId) {
    await updateContextMenus()
  }
}

export const reconcileLinkedInstanceAfterBulkReplace =
  async (): Promise<void> => {
    const linkedId = await getLinkedContextMenuInstanceId()
    if (linkedId) {
      const all = await loadInstances()
      if (!all.some((item) => item.id === linkedId)) {
        await saveLinkedContextMenuInstanceId(null)
      }
    }
    await updateContextMenus()
  }

export const createNewInstance = async (
  options: CreateInstanceOptions,
  withCurrentTabs: boolean,
  initialTabs?: InstanceTab[]
): Promise<InstanceOperationResult<InstanceRecord>> => {
  const now = toIsoNow()
  const snapshot = initialTabs
    ? {
        tabs: initialTabs.map((tab) => ({
          title: tab.title || tab.url,
          url: resolveOpenableUrl(tab.url),
          groupId: tab.groupId ?? null,
          ...(tab.groupKey ? { groupKey: tab.groupKey } : {}),
          ...(tab.pinned !== undefined ? { pinned: Boolean(tab.pinned) } : {})
        })),
        groups: []
      }
    : withCurrentTabs
      ? await captureCurrentWindowSnapshot()
      : { tabs: [], groups: [] }

  const validTabs = snapshot.tabs.filter((tab) => Boolean(tab.url))
  const instance: InstanceRecord = {
    id: createId(),
    name: options.name.trim(),
    color: options.color || DEFAULT_INSTANCE_COLOR,
    icon: options.icon || DEFAULT_INSTANCE_ICON,
    tabs: validTabs,
    ...(snapshot.groups.length > 0 ? { groups: snapshot.groups } : {}),
    createdAt: now,
    modifiedAt: now,
    lastSavedAt: validTabs.length > 0 ? now : null,
    lastOpenedAt: null
  }

  const saved = await saveInstanceRecord(instance)
  if (!saved) {
    return {
      success: false,
      message: "Failed to create instance.",
      tabCount: 0
    }
  }

  await saveInstancesInitialized(true)
  return {
    success: true,
    message: `Created instance "${instance.name}".`,
    tabCount: instance.tabs.length,
    data: instance
  }
}

export const saveCurrentTabsToInstance = async (
  instanceId: string
): Promise<InstanceOperationResult> => {
  const snapshot = await captureCurrentWindowSnapshot()
  if (snapshot.tabs.length === 0) {
    return {
      success: false,
      message: "No tabs available to save.",
      tabCount: 0
    }
  }

  const result = await mutateInstances<InstanceOperationResult>(async (all) => {
    const target = all.find((entry) => entry.id === instanceId)
    if (!target) {
      return {
        next: all,
        save: false,
        result: { success: false, message: "Instance not found.", tabCount: 0 }
      }
    }

    const now = toIsoNow()
    target.tabs = snapshot.tabs
    target.groups = snapshot.groups.length > 0 ? snapshot.groups : undefined
    target.modifiedAt = now
    target.lastSavedAt = now

    const saved = await saveInstances(all)
    if (!saved) {
      return {
        next: all,
        save: false,
        result: {
          success: false,
          message: "Failed to save instance.",
          tabCount: 0
        }
      }
    }

    const groupSuffix =
      snapshot.groups.length > 0
        ? ` (${snapshot.groups.length} group(s))`
        : ""
    return {
      next: all,
      save: false,
      result: {
        success: true,
        message: `Saved ${snapshot.tabs.length} tab(s)${groupSuffix}.`,
        tabCount: snapshot.tabs.length
      }
    }
  })

  if (result.success) {
    await syncContextMenuForInstance(instanceId)
  }

  return result
}

export const openInstanceTabs = async (
  instanceId: string,
  mode: InstanceOpenMode,
  windowId?: number
): Promise<InstanceOperationResult> => {
  const all = await loadInstances()
  const target = all.find((entry) => entry.id === instanceId)

  if (!target) {
    return { success: false, message: "Instance not found.", tabCount: 0 }
  }

  if (target.tabs.length === 0) {
    return {
      success: false,
      message: "This instance has no tabs.",
      tabCount: 0
    }
  }

  const opened = await openTabsWithMode({
    tabs: target.tabs,
    groups: target.groups,
    mode,
    windowId,
    instanceName: target.name,
    instanceColor: target.color
  })

  if (!opened) {
    return { success: false, message: "Failed to open tabs.", tabCount: 0 }
  }

  // Only update lastOpenedAt; opening does not modify saved content.
  await mutateInstances(async (current) => {
    const entry = current.find((item) => item.id === instanceId)
    if (!entry) {
      return { next: current, save: false, result: undefined }
    }
    entry.lastOpenedAt = toIsoNow()
    return { next: current, save: true, result: undefined }
  })

  return {
    success: true,
    message: OPEN_MODE_RESULT_LABEL[mode](target.tabs.length),
    tabCount: target.tabs.length
  }
}

export const requestOpenInstanceTabs = async (
  instanceId: string,
  mode: InstanceOpenMode
): Promise<InstanceOperationResult> => {
  let windowId: number | undefined
  try {
    if (
      typeof chrome !== "undefined" &&
      typeof chrome.windows?.getCurrent === "function"
    ) {
      const currentWindow = await chrome.windows.getCurrent()
      if (typeof currentWindow?.id === "number") {
        windowId = currentWindow.id
      }
    }
  } catch {
    // proceed without explicit windowId
  }

  if (
    typeof chrome !== "undefined" &&
    typeof chrome.runtime?.sendMessage === "function"
  ) {
    try {
      const response = (await chrome.runtime.sendMessage({
        type: OPEN_INSTANCE_TABS_MESSAGE,
        instanceId,
        mode,
        windowId
      })) as { result?: InstanceOperationResult } | undefined

      if (response?.result && typeof response.result.success === "boolean") {
        return response.result
      }
    } catch {
      // fall through to direct execution when background listener is unavailable
    }
  }

  return openInstanceTabs(instanceId, mode, windowId)
}

export const addTabToInstance = async (
  instanceId: string,
  options: { tab?: chrome.tabs.Tab | null; closeTabAfter?: boolean } = {}
): Promise<InstanceOperationResult> => {
  const targetTab = options.tab ?? (await getActiveTab())
  if (!targetTab || !isHttpUrl(targetTab.url)) {
    return {
      success: false,
      message: "No valid web tab active."
    }
  }

  const newTab: InstanceTab = {
    title: targetTab.title || targetTab.url,
    url: targetTab.url,
    groupId:
      targetTab.groupId !== undefined && targetTab.groupId !== -1
        ? targetTab.groupId
        : null,
    groupKey: null,
    pinned: false
  }

  const result = await mutateInstances<InstanceOperationResult>(async (all) => {
    const target = all.find((entry) => entry.id === instanceId)
    if (!target) {
      return {
        next: all,
        save: false,
        result: { success: false, message: "Instance not found.", tabCount: 0 }
      }
    }

    target.tabs = [newTab, ...target.tabs]
    const now = toIsoNow()
    target.modifiedAt = now
    target.lastSavedAt = now

    const saved = await saveInstances(all)
    if (!saved) {
      return {
        next: all,
        save: false,
        result: {
          success: false,
          message: "Failed to update instance.",
          tabCount: target.tabs.length
        }
      }
    }

    return {
      next: all,
      save: false,
      result: {
        success: true,
        message: options.closeTabAfter
          ? `Pushed tab into "${target.name}".`
          : `Added tab to "${target.name}".`,
        tabCount: target.tabs.length
      }
    }
  })

  if (result.success) {
    if (options.closeTabAfter && typeof targetTab.id === "number") {
      await closeTabs([targetTab.id])
    }
    await syncContextMenuForInstance(instanceId)
  }

  return result
}

export const addActiveTabToInstance = (
  instanceId: string,
  closeTabAfter = false
): Promise<InstanceOperationResult> =>
  addTabToInstance(instanceId, { closeTabAfter })

export const addMultipleUrlsToInstance = async (
  instanceId: string,
  urls: string[]
): Promise<InstanceOperationResult<InstanceRecord>> => {
  const newTabs = buildTabsFromUrls(urls)
  if (newTabs.length === 0) {
    return { success: false, message: "No valid URLs to add." }
  }

  const result = await mutateInstances<InstanceOperationResult<InstanceRecord>>(
    async (all) => {
      const target = all.find((entry) => entry.id === instanceId)
      if (!target) {
        return {
          next: all,
          save: false,
          result: { success: false, message: "Instance not found." }
        }
      }

      target.tabs = [...newTabs, ...target.tabs]
      const now = toIsoNow()
      target.modifiedAt = now
      target.lastSavedAt = now

      const saved = await saveInstances(all)
      if (!saved) {
        return {
          next: all,
          save: false,
          result: { success: false, message: "Failed to update instance." }
        }
      }

      return {
        next: all,
        save: false,
        result: {
          success: true,
          message: `Added ${newTabs.length} URL(s) to "${target.name}".`,
          tabCount: target.tabs.length,
          data: target
        }
      }
    }
  )

  if (result.success) {
    await syncContextMenuForInstance(instanceId)
  }

  return result
}

export const popTabFromInstance = async (
  instanceId: string
): Promise<InstanceOperationResult> => {
  const popped = await mutateInstances<{
    result: InstanceOperationResult
    tab?: InstanceTab
  }>(async (all) => {
    const target = all.find((entry) => entry.id === instanceId)
    if (!target) {
      return {
        next: all,
        save: false,
        result: {
          result: { success: false, message: "Instance not found.", tabCount: 0 }
        }
      }
    }

    if (target.tabs.length === 0) {
      return {
        next: all,
        save: false,
        result: {
          result: {
            success: false,
            message: "Instance has no tabs to pop.",
            tabCount: 0
          }
        }
      }
    }

    const [poppedTab, ...remainingTabs] = target.tabs
    target.tabs = remainingTabs
    target.modifiedAt = toIsoNow()

    const saved = await saveInstances(all)
    if (!saved) {
      return {
        next: all,
        save: false,
        result: {
          result: {
            success: false,
            message: "Failed to update instance.",
            tabCount: target.tabs.length
          }
        }
      }
    }

    return {
      next: all,
      save: false,
      result: {
        tab: poppedTab,
        result: {
          success: true,
          message: `Popped tab "${poppedTab.title || poppedTab.url}".`,
          tabCount: target.tabs.length
        }
      }
    }
  })

  if (popped.result.success && popped.tab) {
    await openTab(popped.tab.url, { active: true })
    await syncContextMenuForInstance(instanceId)
  }

  return popped.result
}

export const emptyInstanceTabs = async (
  instanceId: string
): Promise<InstanceOperationResult> => {
  const result = await mutateInstances<InstanceOperationResult>(async (all) => {
    const target = all.find((entry) => entry.id === instanceId)
    if (!target) {
      return {
        next: all,
        save: false,
        result: { success: false, message: "Instance not found." }
      }
    }

    target.tabs = []
    target.groups = undefined
    // Clearing tabs updates modifiedAt, not lastSavedAt.
    target.modifiedAt = toIsoNow()

    const saved = await saveInstances(all)
    if (!saved) {
      return {
        next: all,
        save: false,
        result: { success: false, message: "Failed to empty instance." }
      }
    }

    return {
      next: all,
      save: false,
      result: {
        success: true,
        message: `Emptied all tabs in "${target.name}".`,
        tabCount: 0
      }
    }
  })

  if (result.success) {
    await syncContextMenuForInstance(instanceId)
  }

  return result
}

export const deleteInstance = async (
  instanceId: string
): Promise<InstanceOperationResult> => {
  const all = await loadInstances()
  const target = all.find((item) => item.id === instanceId)
  const deleted = await removeInstanceRecord(instanceId)
  if (!deleted) {
    return { success: false, message: "Failed to delete instance." }
  }

  const linkedId = await getLinkedContextMenuInstanceId()
  if (linkedId === instanceId) {
    await saveLinkedContextMenuInstanceId(null)
    await updateContextMenus()
  }

  return {
    success: true,
    message: `Deleted instance "${target?.name ?? "Instance"}".`
  }
}

export const toggleLinkedContextMenuInstance = async (
  instanceId: string,
  instanceName?: string
): Promise<InstanceOperationResult<{ linkedId: string | null }>> => {
  const currentLinkedId = await getLinkedContextMenuInstanceId()
  const isCurrentlyLinked = currentLinkedId === instanceId
  const nextLinkedId = isCurrentlyLinked ? null : instanceId

  await saveLinkedContextMenuInstanceId(nextLinkedId)
  await updateContextMenus()

  const label = instanceName ? `"${instanceName}"` : "instance"
  return {
    success: true,
    message: isCurrentlyLinked
      ? `Unlinked ${label} from context menu.`
      : `Linked ${label} to browser context menu!`,
    data: { linkedId: nextLinkedId }
  }
}
