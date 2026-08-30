const LOCAL_PREFIX = "heta::"

const hasChromeStorage = () =>
  typeof chrome !== "undefined" &&
  typeof chrome.storage !== "undefined" &&
  typeof chrome.storage.local !== "undefined"

export const getFromStorage = async <T>(key: string): Promise<T | null> => {
  try {
    if (hasChromeStorage()) {
      return await new Promise<T | null>((resolve) => {
        chrome.storage.local.get([key], (result) => {
          if (chrome.runtime?.lastError) {
            resolve(null)
            return
          }
          const value = result?.[key]
          resolve((value as T) ?? null)
        })
      })
    }

    const raw = localStorage.getItem(`${LOCAL_PREFIX}${key}`)
    return raw ? (JSON.parse(raw) as T) : null
  } catch (error) {
    console.error("Failed to get value from storage", { key, error })
    return null
  }
}

export const saveToStorage = async <T>(
  key: string,
  value: T
): Promise<boolean> => {
  try {
    if (hasChromeStorage()) {
      return await new Promise<boolean>((resolve) => {
        chrome.storage.local.set({ [key]: value }, () => {
          resolve(!chrome.runtime?.lastError)
        })
      })
    }

    localStorage.setItem(`${LOCAL_PREFIX}${key}`, JSON.stringify(value))
    return true
  } catch (error) {
    console.error("Failed to save value to storage", { key, error })
    return false
  }
}

export const removeFromStorage = async (key: string): Promise<boolean> => {
  try {
    if (hasChromeStorage()) {
      return await new Promise<boolean>((resolve) => {
        chrome.storage.local.remove([key], () => {
          resolve(!chrome.runtime?.lastError)
        })
      })
    }

    localStorage.removeItem(`${LOCAL_PREFIX}${key}`)
    return true
  } catch (error) {
    console.error("Failed to remove value from storage", { key, error })
    return false
  }
}
