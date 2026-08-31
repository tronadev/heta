import {
  getCurrentState,
  getInstances,
  getLinkedContextMenuInstanceId,
  saveCurrentState,
  saveInstances
} from "../storage/stateStore"
import type { BlockedDomain, InstanceRecord } from "../types"
import { toIsoNow } from "../utils/date"
import { createId } from "../utils/id"
import { applyBlockRules } from "./dnr"
import { getActiveTab } from "./tabsApi"

const PARENT_MENU_ID = "heta_root"
const MENU_ADD_TAB = "heta_instance_add"
const MENU_PUSH_TAB = "heta_instance_push"
const MENU_POP_TAB = "heta_instance_pop"
const MENU_SEPARATOR_1 = "heta_sep_1"
const MENU_ADD_TO_BATCH = "heta_batch_add"
const MENU_SEPARATOR_2 = "heta_sep_2"
const MENU_BLOCK_DOMAIN = "heta_block_domain"

/**
 * Rebuild and sync browser context menus based on linked instance & current state
 */
export const updateContextMenus = async (): Promise<void> => {
  if (typeof chrome === "undefined" || !chrome.contextMenus) {
    return
  }

  try {
    await chrome.contextMenus.removeAll()

    const linkedInstanceId = await getLinkedContextMenuInstanceId()
    const instances = await getInstances()
    const linkedInstance = linkedInstanceId
      ? instances.find((inst: InstanceRecord) => inst.id === linkedInstanceId)
      : null

    const currentState = await getCurrentState()
    const isBatchIdle = (currentState.batchUrl.currentOpenIndex ?? 0) === 0

    // Create Root Menu Item
    chrome.contextMenus.create({
      id: PARENT_MENU_ID,
      title: "Heta - Tab Helper",
      contexts: ["page", "link", "selection"]
    })

    // Section 1: Linked Instance Actions (if linked)
    if (linkedInstance) {
      chrome.contextMenus.create({
        id: MENU_ADD_TAB,
        parentId: PARENT_MENU_ID,
        title: `Add to "${linkedInstance.name}" (Keep tab)`,
        contexts: ["page", "link"]
      })

      chrome.contextMenus.create({
        id: MENU_PUSH_TAB,
        parentId: PARENT_MENU_ID,
        title: `Push to "${linkedInstance.name}" (Add & close)`,
        contexts: ["page", "link"]
      })

      chrome.contextMenus.create({
        id: MENU_POP_TAB,
        parentId: PARENT_MENU_ID,
        title: `Pop tab from "${linkedInstance.name}" (${linkedInstance.tabs.length} tabs)`,
        contexts: ["page", "link"]
      })

      chrome.contextMenus.create({
        id: MENU_SEPARATOR_1,
        parentId: PARENT_MENU_ID,
        type: "separator",
        contexts: ["page", "link"]
      })
    }

    // Section 2: Add to Batch URL (if idle / progress === 0)
    if (isBatchIdle) {
      chrome.contextMenus.create({
        id: MENU_ADD_TO_BATCH,
        parentId: PARENT_MENU_ID,
        title: "Add URL to Batch Links",
        contexts: ["page", "link"]
      })

      chrome.contextMenus.create({
        id: MENU_SEPARATOR_2,
        parentId: PARENT_MENU_ID,
        type: "separator",
        contexts: ["page", "link"]
      })
    }

    // Section 3: Block Site Domain
    chrome.contextMenus.create({
      id: MENU_BLOCK_DOMAIN,
      parentId: PARENT_MENU_ID,
      title: "Block this site / domain",
      contexts: ["page", "link"]
    })
  } catch (error) {
    console.error("Failed to update context menus", error)
  }
}

/**
 * Handle clicks on context menu items
 */
export const handleContextMenuClick = async (
  info: chrome.contextMenus.OnClickData,
  tab?: chrome.tabs.Tab
): Promise<void> => {
  const targetUrl = info.linkUrl || info.pageUrl || tab?.url || ""
  const linkedInstanceId = await getLinkedContextMenuInstanceId()

  switch (info.menuItemId) {
    case MENU_ADD_TAB: {
      if (linkedInstanceId) {
        const instances = await getInstances()
        const target = instances.find((i: InstanceRecord) => i.id === linkedInstanceId)
        if (target) {
          const active = await getActiveTab()
          const urlToSave = targetUrl || active?.url || ""
          const titleToSave = active?.title || urlToSave
          if (urlToSave && urlToSave.startsWith("http")) {
            target.tabs = [
              {
                title: titleToSave,
                url: urlToSave,
                groupId: active?.groupId !== undefined && active?.groupId !== -1 ? active.groupId : null
              },
              ...target.tabs
            ]
            const now = toIsoNow()
            target.modifiedAt = now
            target.lastSavedAt = now
            await saveInstances(instances)
            await updateContextMenus()
          }
        }
      }
      break
    }
    case MENU_PUSH_TAB: {
      if (linkedInstanceId) {
        const instances = await getInstances()
        const target = instances.find((i: InstanceRecord) => i.id === linkedInstanceId)
        if (target) {
          const active = await getActiveTab()
          const urlToSave = targetUrl || active?.url || ""
          const titleToSave = active?.title || urlToSave
          if (urlToSave && urlToSave.startsWith("http")) {
            target.tabs = [
              {
                title: titleToSave,
                url: urlToSave,
                groupId: active?.groupId !== undefined && active?.groupId !== -1 ? active.groupId : null
              },
              ...target.tabs
            ]
            const now = toIsoNow()
            target.modifiedAt = now
            target.lastSavedAt = now
            await saveInstances(instances)

            if (active?.id) {
              try {
                await chrome.tabs.remove(active.id)
              } catch {
                // ignore
              }
            }

            await updateContextMenus()
          }
        }
      }
      break
    }
    case MENU_POP_TAB: {
      if (linkedInstanceId) {
        const instances = await getInstances()
        const target = instances.find((i: InstanceRecord) => i.id === linkedInstanceId)
        if (target && target.tabs.length > 0) {
          const [poppedTab, ...remaining] = target.tabs
          target.tabs = remaining
          target.modifiedAt = toIsoNow()
          await saveInstances(instances)

          try {
            if (typeof chrome !== "undefined" && chrome.tabs?.create) {
              await chrome.tabs.create({ url: poppedTab.url, active: true })
            }
          } catch {
            // ignore
          }

          await updateContextMenus()
        }
      }
      break
    }
    case MENU_ADD_TO_BATCH: {
      if (targetUrl) {
        const state = await getCurrentState()
        const existing = state.batchUrl.generatedUrls || []
        if (!existing.includes(targetUrl)) {
          state.batchUrl.generatedUrls = [...existing, targetUrl]
          await saveCurrentState(state)
        }
      }
      break
    }
    case MENU_BLOCK_DOMAIN: {
      if (targetUrl) {
        try {
          const urlObj = new URL(targetUrl)
          const domain = urlObj.hostname
          if (domain) {
            const state = await getCurrentState()
            const exists = (state.blockedDomains || []).some(
              (d: BlockedDomain) => d.domain.toLowerCase() === domain.toLowerCase()
            )
            if (!exists) {
              const newDomain: BlockedDomain = {
                id: createId(),
                domain: domain.toLowerCase(),
                enabled: true,
                modifiedAt: toIsoNow()
              }
              state.blockedDomains = [newDomain, ...(state.blockedDomains || [])]
              await saveCurrentState(state)
              await applyBlockRules(state.blockedDomains)
            }
          }
        } catch {
          // ignore invalid url
        }
      }
      break
    }
  }
}
