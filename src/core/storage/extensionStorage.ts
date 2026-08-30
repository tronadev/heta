import { Storage } from "@plasmohq/storage"

export const storage = new Storage({
  area: "local"
})

export const getFromStorage = async <T>(key: string): Promise<T | null> => {
  try {
    const value = await storage.get<T>(key)
    return value ?? null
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
    await storage.set(key, value)
    return true
  } catch (error) {
    console.error("Failed to save value to storage", { key, error })
    return false
  }
}

export const removeFromStorage = async (key: string): Promise<boolean> => {
  try {
    await storage.remove(key)
    return true
  } catch (error) {
    console.error("Failed to remove value from storage", { key, error })
    return false
  }
}
