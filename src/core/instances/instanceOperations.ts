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
  (count: number) => { message: string; messageKey: string }
> = {
  append: (count) => ({
    message: `Appended ${count} tab(s).`,
    messageKey: "instances.messages.openedAppend"
  }),
  replace: (count) => ({
    message: `Replaced workspace with ${count} tab(s).`,
    messageKey: "instances.messages.openedReplace"
  }),
  group: (count) => ({
    message: `Opened ${count} tab(s) in a new tab group.`,
    messageKey: "instances.messages.openedGroup"
  }),
  "new-window": (count) => ({
    message: `Opened ${count} tab(s) in a new window.`,
    messageKey: "instances.messages.openedNewWindow"
  })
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
      messageKey: "instances.messages.createFailed",
      tabCount: 0
    }
  }

  await saveInstancesInitialized(true)
  return {
    success: true,
    message: `Created instance "${instance.name}".`,
    messageKey: "instances.messages.created",
    messageParams: { name: instance.name },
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
      messageKey: "instances.messages.noTabsToSave",
      tabCount: 0
    }
  }

  const result = await mutateInstances<InstanceOperationResult>(async (all) => {
    const target = all.find((entry) => entry.id === instanceId)
    if (!target) {
      return {
        next: all,
        save: false,
        result: {
          success: false,
          message: "Instance not found.",
          messageKey: "instances.messages.notFound",
          tabCount: 0
        }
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
          messageKey: "instances.messages.saveFailed",
          tabCount: 0
        }
      }
    }

    const hasGroups = snapshot.groups.length > 0
    const groupSuffix = hasGroups
      ? ` (${snapshot.groups.length} group(s))`
      : ""
    const operationResult: InstanceOperationResult = hasGroups
      ? {
          success: true,
          message: `Saved ${snapshot.tabs.length} tab(s)${groupSuffix}.`,
          messageKey: "instances.messages.savedTabsWithGroups",
          messageParams: {
            count: snapshot.tabs.length,
            groupCount: snapshot.groups.length
          },
          tabCount: snapshot.tabs.length
        }
      : {
          success: true,
          message: `Saved ${snapshot.tabs.length} tab(s).`,
          messageKey: "instances.messages.savedTabs",
          messageParams: { count: snapshot.tabs.length },
          tabCount: snapshot.tabs.length
        }
    return {
      next: all,
      save: false,
      result: operationResult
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
    return {
      success: false,
      message: "Instance not found.",
      messageKey: "instances.messages.notFound",
      tabCount: 0
    }
  }

  if (target.tabs.length === 0) {
    return {
      success: false,
      message: "This instance has no tabs.",
      messageKey: "instances.messages.noTabs",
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
    return {
      success: false,
      message: "Failed to open tabs.",
      messageKey: "instances.messages.openFailed",
      tabCount: 0
    }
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

  const openLabel = OPEN_MODE_RESULT_LABEL[mode](target.tabs.length)
  return {
    success: true,
    message: openLabel.message,
    messageKey: openLabel.messageKey,
    messageParams: { count: target.tabs.length },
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
      message: "No valid web tab active.",
      messageKey: "instances.messages.noValidActiveTab"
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
        result: {
          success: false,
          message: "Instance not found.",
          messageKey: "instances.messages.notFound",
          tabCount: 0
        }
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
          messageKey: "instances.messages.updateFailed",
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
        messageKey: options.closeTabAfter
          ? "instances.messages.pushedTab"
          : "instances.messages.addedTab",
        messageParams: { name: target.name },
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
    return {
      success: false,
      message: "No valid URLs to add.",
      messageKey: "instances.messages.noValidUrls"
    }
  }

  const result = await mutateInstances<InstanceOperationResult<InstanceRecord>>(
    async (all) => {
      const target = all.find((entry) => entry.id === instanceId)
      if (!target) {
        return {
          next: all,
          save: false,
          result: {
            success: false,
            message: "Instance not found.",
            messageKey: "instances.messages.notFound"
          }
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
          result: {
            success: false,
            message: "Failed to update instance.",
            messageKey: "instances.messages.updateFailed"
          }
        }
      }

      return {
        next: all,
        save: false,
        result: {
          success: true,
          message: `Added ${newTabs.length} URL(s) to "${target.name}".`,
          messageKey: "instances.messages.addedUrls",
          messageParams: { count: newTabs.length, name: target.name },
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
          result: {
            success: false,
            message: "Instance not found.",
            messageKey: "instances.messages.notFound",
            tabCount: 0
          }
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
            messageKey: "instances.messages.noTabsToPop",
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
            messageKey: "instances.messages.updateFailed",
            tabCount: target.tabs.length
          }
        }
      }
    }

    const title = poppedTab.title || poppedTab.url
    return {
      next: all,
      save: false,
      result: {
        tab: poppedTab,
        result: {
          success: true,
          message: `Popped tab "${title}".`,
          messageKey: "instances.messages.poppedTab",
          messageParams: { title },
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
        result: {
          success: false,
          message: "Instance not found.",
          messageKey: "instances.messages.notFound"
        }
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
        result: {
          success: false,
          message: "Failed to empty instance.",
          messageKey: "instances.messages.emptyFailed"
        }
      }
    }

    return {
      next: all,
      save: false,
      result: {
        success: true,
        message: `Emptied all tabs in "${target.name}".`,
        messageKey: "instances.messages.emptiedTabs",
        messageParams: { name: target.name },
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
    return {
      success: false,
      message: "Failed to delete instance.",
      messageKey: "instances.messages.deleteFailed"
    }
  }

  const linkedId = await getLinkedContextMenuInstanceId()
  if (linkedId === instanceId) {
    await saveLinkedContextMenuInstanceId(null)
    await updateContextMenus()
  }

  const deletedName = target?.name ?? "Instance"
  return {
    success: true,
    message: `Deleted instance "${deletedName}".`,
    messageKey: "instances.messages.deleted",
    messageParams: { name: deletedName }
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
    messageKey: isCurrentlyLinked
      ? instanceName
        ? "instances.messages.unlinkedMenu"
        : "instances.messages.unlinkedMenuGeneric"
      : instanceName
        ? "instances.messages.linkedMenu"
        : "instances.messages.linkedMenuGeneric",
    ...(instanceName ? { messageParams: { name: instanceName } } : {}),
    data: { linkedId: nextLinkedId }
  }
}
