import { captureCurrentWindowSnapshot } from "../browser/tabsApi"
import {
  DEFAULT_INSTANCE_COLOR,
  DEFAULT_INSTANCE_ICON
} from "../constants/instance"
import {
  getInstances,
  getInstancesInitialized,
  saveInstances,
  saveInstancesInitialized
} from "../storage/stateStore"
import type { InstanceRecord } from "../types"
import { toIsoNow } from "../utils/date"
import { createId } from "../utils/id"
import { normalizeInstance } from "./instanceDomain"

// Serialize read-modify-write mutations within the current JS context
// to avoid lost updates from overlapping async operations.
let mutationQueue: Promise<unknown> = Promise.resolve()

export const mutateInstances = <T>(
  mutator: (
    current: InstanceRecord[]
  ) =>
    | Promise<{ next: InstanceRecord[]; save: boolean; result: T }>
    | { next: InstanceRecord[]; save: boolean; result: T }
): Promise<T> => {
  const run = async (): Promise<T> => {
    const current = await loadInstances()
    const { next, save, result } = await mutator(current)
    if (save) {
      await saveInstances(next)
    }
    return result
  }

  const nextPromise = mutationQueue.then(run, run)
  mutationQueue = nextPromise.catch(() => {})
  return nextPromise
}

export const loadInstances = async (): Promise<InstanceRecord[]> => {
  const records = await getInstances()
  return records.map(normalizeInstance)
}

export const saveInstanceRecord = async (
  instance: InstanceRecord
): Promise<boolean> => {
  let saved = false
  await mutateInstances(async (all) => {
    const index = all.findIndex((entry) => entry.id === instance.id)
    const normalized = normalizeInstance(instance)

    if (index >= 0) {
      all[index] = {
        ...normalized,
        modifiedAt: toIsoNow()
      }
    } else {
      all.push(normalized)
    }

    saved = await saveInstances(all)
    return { next: all, save: false, result: saved }
  })
  return saved
}

export const removeInstanceRecord = async (
  instanceId: string
): Promise<boolean> => {
  let saved = false
  await mutateInstances(async (all) => {
    const next = all.filter((entry) => entry.id !== instanceId)
    saved = await saveInstances(next)
    return { next, save: false, result: saved }
  })
  return saved
}

export const replaceAllInstances = async (
  instances: InstanceRecord[]
): Promise<boolean> => {
  let saved = false
  await mutateInstances(async () => {
    const normalized = instances.map(normalizeInstance)
    saved = await saveInstances(normalized)
    if (saved) {
      await saveInstancesInitialized(true)
    }
    return { next: normalized, save: false, result: saved }
  })
  return saved
}

export const initializeInstanceSystem = async (): Promise<void> => {
  const alreadyInitialized = await getInstancesInitialized()
  if (alreadyInitialized) {
    return
  }

  const existing = await loadInstances()
  if (existing.length > 0) {
    await saveInstancesInitialized(true)
    return
  }

  const snapshot = await captureCurrentWindowSnapshot()
  const now = toIsoNow()
  const defaultInstance: InstanceRecord = {
    id: createId(),
    name: "Default Instance",
    color: DEFAULT_INSTANCE_COLOR,
    icon: DEFAULT_INSTANCE_ICON,
    tabs: snapshot.tabs,
    ...(snapshot.groups.length > 0 ? { groups: snapshot.groups } : {}),
    createdAt: now,
    modifiedAt: now,
    lastSavedAt: snapshot.tabs.length > 0 ? now : null,
    lastOpenedAt: null
  }

  const saved = await saveInstanceRecord(defaultInstance)
  if (saved) {
    await saveInstancesInitialized(true)
  }
}
