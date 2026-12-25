import {
  normalizeInstanceIcon,
  normalizeLegacyInstanceColor
} from "../constants/instance"
import { resolveOpenableUrl } from "../browser/tabsApi"
import type { LocalizedMessage } from "../i18n/types"
import type {
  InstanceRecord,
  InstanceTab,
  InstanceTabGroup
} from "../types"
import { toIsoNow } from "../utils/date"
import { createId } from "../utils/id"

const normalizeGroup = (raw: Partial<InstanceTabGroup>): InstanceTabGroup | null => {
  if (!raw || typeof raw.id !== "string" || !raw.id) return null
  return {
    id: raw.id,
    title: typeof raw.title === "string" ? raw.title : "",
    color: raw.color ?? "grey",
    collapsed: Boolean(raw.collapsed)
  }
}

export const normalizeInstance = (
  raw: Partial<InstanceRecord>
): InstanceRecord => {
  const groups = Array.isArray(raw.groups)
    ? raw.groups
        .map(normalizeGroup)
        .filter((g): g is InstanceTabGroup => g !== null)
    : []

  const tabs: InstanceTab[] = Array.isArray(raw.tabs)
    ? raw.tabs
        .filter((tab): tab is InstanceTab => Boolean(tab && typeof tab.url === "string"))
        .map((tab) => ({
          ...(tab.id !== undefined ? { id: tab.id } : {}),
          title: tab.title || tab.url,
          url: tab.url,
          groupId: tab.groupId ?? null,
          ...(tab.groupKey ? { groupKey: tab.groupKey } : {}),
          ...(tab.pinned !== undefined ? { pinned: Boolean(tab.pinned) } : {})
        }))
    : []

  return {
    id: raw.id ?? createId(),
    name: (raw.name ?? "Untitled Instance").trim(),
    color: normalizeLegacyInstanceColor(raw.color),
    icon: normalizeInstanceIcon(raw.icon),
    tabs,
    ...(groups.length > 0 ? { groups } : {}),
    createdAt: raw.createdAt ?? toIsoNow(),
    modifiedAt: raw.modifiedAt ?? toIsoNow(),
    lastSavedAt: raw.lastSavedAt ?? null,
    lastOpenedAt: raw.lastOpenedAt ?? null
  }
}

export const validateInstanceName = (
  name: string
): { valid: boolean; error?: string } & LocalizedMessage => {
  const trimmed = name.trim()
  if (!trimmed) {
    return {
      valid: false,
      error: "Instance name is required.",
      messageKey: "instances.validation.nameRequired"
    }
  }

  if (trimmed.length < 2) {
    return {
      valid: false,
      error: "Instance name must be at least 2 characters.",
      messageKey: "instances.validation.nameMinLength"
    }
  }

  return { valid: true }
}

export const getMostRecentInstanceBy = (
  instances: InstanceRecord[],
  field: "lastSavedAt" | "lastOpenedAt"
): InstanceRecord | null => {
  return instances.reduce<InstanceRecord | null>((latest, item) => {
    const candidateTs = item[field]
    if (!candidateTs) {
      return latest
    }

    const latestTs = latest?.[field]
    if (!latestTs) {
      return item
    }

    return new Date(candidateTs).getTime() > new Date(latestTs).getTime()
      ? item
      : latest
  }, null)
}

export const getMostRecentlySaved = (
  instances: InstanceRecord[]
): InstanceRecord | null => getMostRecentInstanceBy(instances, "lastSavedAt")

export const getMostRecentlyOpened = (
  instances: InstanceRecord[]
): InstanceRecord | null => getMostRecentInstanceBy(instances, "lastOpenedAt")

export const buildTabsFromUrls = (urls: string[]): InstanceTab[] => {
  const result: InstanceTab[] = []

  for (const raw of urls) {
    const trimmed = raw.trim()
    if (!trimmed) continue

    const normalizedUrl = resolveOpenableUrl(trimmed)
    if (!normalizedUrl) continue

    let title = normalizedUrl
    try {
      title = new URL(normalizedUrl).hostname || normalizedUrl
    } catch {
      // keep normalizedUrl as title fallback
    }

    result.push({
      title,
      url: normalizedUrl,
      groupId: null,
      groupKey: null,
      pinned: false
    })
  }

  return result
}

export const getSavedGroupCount = (instance: InstanceRecord): number =>
  Array.isArray(instance.groups) ? instance.groups.length : 0
