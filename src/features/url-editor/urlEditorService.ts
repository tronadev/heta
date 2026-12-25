import {
  getActiveTab,
  getFreezeEntryById,
  getUrlEditorPinned,
  saveUrlEditorPinned,
  updateProtectedTabUrlWithResult,
  updateTabUrl
} from "../../core"
import type { UrlEditorOperationResult } from "./types"
import { isBlockedScheme, isHttpScheme, parseUrlSafe } from "./urlEditorDomain"

/**
 * Loads the active tab's current URL.
 */
export const loadActiveTabUrl = async (): Promise<string> => {
  const tab = await getActiveTab()
  return tab?.url ?? ""
}

/**
 * Updates the active tab navigation with a new validated URL.
 * When the active tab is protected by Freeze, coordinates with the Freeze
 * controller so DNR rules update cleanly instead of blocking navigation.
 */
export const applyUrlToActiveTab = async (
  rawUrl: string
): Promise<UrlEditorOperationResult> => {
  const trimmed = rawUrl.trim()
  const parsed = parseUrlSafe(trimmed)
  if (!parsed) {
    return {
      success: false,
      message: "Please enter a valid URL.",
      messageKey: "urlEditor.messages.invalidUrl"
    }
  }

  const scheme = parsed.protocol.replace(":", "")
  if (isBlockedScheme(scheme)) {
    return {
      success: false,
      message: `Scheme "${scheme}:" is blocked for security reasons.`,
      messageKey: "urlEditor.validation.blockedScheme",
      messageParams: { scheme }
    }
  }

  const tab = await getActiveTab()
  if (tab?.id === undefined) {
    return {
      success: false,
      message: "No active tab available.",
      messageKey: "urlEditor.messages.noActiveTab"
    }
  }

  const freezeEntry = await getFreezeEntryById(tab.id)
  if (freezeEntry) {
    if (!isHttpScheme(scheme)) {
      return {
        success: false,
        message:
          "Unlock Freeze protection on this tab before navigating to a non-HTTP URL.",
        messageKey: "urlEditor.messages.unlockBeforeNonHttp"
      }
    }

    const freezeResult = await updateProtectedTabUrlWithResult(
      tab.id,
      trimmed,
      { navigate: true }
    )
    if (!freezeResult.success) {
      return {
        success: false,
        message:
          freezeResult.message || "Failed to update Freeze protection URL.",
        messageKey:
          freezeResult.messageKey ?? "urlEditor.messages.updateFreezeFailed",
        ...(freezeResult.messageParams
          ? { messageParams: freezeResult.messageParams }
          : {})
      }
    }

    return {
      success: true,
      message: "Applied and updated Freeze protection URL.",
      messageKey: "urlEditor.messages.appliedAndUpdatedFreeze",
      updatedFreeze: true
    }
  }

  const updated = await updateTabUrl(tab.id, trimmed)
  if (!updated) {
    return {
      success: false,
      message: "Failed to apply URL to active tab.",
      messageKey: "urlEditor.messages.applyFailed"
    }
  }

  return {
    success: true,
    message: "Applied to active tab.",
    messageKey: "urlEditor.messages.applied"
  }
}

/**
 * Copies a URL string to the clipboard through a safe browser adapter.
 */
export const copyUrlToClipboard = async (url: string): Promise<boolean> => {
  if (!url.trim()) return false
  try {
    if (
      typeof navigator === "undefined" ||
      typeof navigator.clipboard?.writeText !== "function"
    ) {
      return false
    }
    await navigator.clipboard.writeText(url)
    return true
  } catch {
    return false
  }
}

/**
 * Loads the pinned state for the preview panel from storage.
 */
export const loadPinnedState = async (): Promise<boolean> => {
  return getUrlEditorPinned()
}

/**
 * Saves the pinned state for the preview panel to storage.
 */
export const savePinnedState = async (pinned: boolean): Promise<boolean> => {
  return saveUrlEditorPinned(pinned)
}
