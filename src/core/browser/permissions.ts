export const ALL_SITES_ORIGINS = ["http://*/*", "https://*/*"] as const
export const TAB_GROUPS_PERMISSIONS = ["tabGroups"] as const

const hasPermissionsContainsApi = () =>
  typeof chrome !== "undefined" &&
  typeof chrome.permissions?.contains === "function"

const hasPermissionsRequestApi = () =>
  typeof chrome !== "undefined" &&
  typeof chrome.permissions?.request === "function"

const containsPermissions = async (
  descriptor: chrome.permissions.Permissions,
  label: string
): Promise<boolean> => {
  if (!hasPermissionsContainsApi()) {
    return true
  }

  try {
    return await chrome.permissions.contains(descriptor)
  } catch (error) {
    console.warn(`Failed to check ${label}`, error)
    return true
  }
}

const requestPermissions = async (
  descriptor: chrome.permissions.Permissions,
  label: string
): Promise<boolean> => {
  if (!hasPermissionsRequestApi()) {
    return false
  }

  try {
    return await chrome.permissions.request(descriptor)
  } catch (error) {
    console.error(`Failed to request ${label}`, error)
    return false
  }
}

/**
 * Check whether the extension currently holds host permissions for all HTTP/HTTPS sites.
 * Returns true if the permissions API is unavailable (e.g. non-extension test environments).
 */
export const hasAllSitesHostPermission = (): Promise<boolean> =>
  containsPermissions({ origins: [...ALL_SITES_ORIGINS] }, "host permissions")

/**
 * Request host permissions for all HTTP/HTTPS sites (used on Firefox MV3 when
 * the user has not granted optional site access yet).
 * Must be invoked synchronously inside a user gesture handler.
 */
export const requestAllSitesHostPermission = (): Promise<boolean> =>
  requestPermissions({ origins: [...ALL_SITES_ORIGINS] }, "host permissions")

/**
 * Check whether the extension holds the tabGroups permission.
 * Returns true when permissions API is unavailable (e.g. unit tests) or on
 * browsers where tabGroups is declared as a required permission.
 */
export const hasTabGroupsPermission = (): Promise<boolean> =>
  containsPermissions(
    { permissions: [...TAB_GROUPS_PERMISSIONS] },
    "tabGroups permission"
  )

export interface DeclaredManifestPermissions {
  required: string[]
  optional: string[]
  hosts: string[]
}

/**
 * Read permissions declared in the runtime manifest so UI views stay accurate
 * across Chrome, Edge, and Firefox (e.g. optional tabGroups on Firefox MV3).
 */
export const getDeclaredManifestPermissions =
  (): DeclaredManifestPermissions => {
    try {
      const manifest =
        typeof chrome !== "undefined"
          ? chrome.runtime?.getManifest?.()
          : undefined
      if (!manifest) {
        return { required: [], optional: [], hosts: [] }
      }
      return {
        required: Array.isArray(manifest.permissions)
          ? manifest.permissions
          : [],
        optional: Array.isArray(manifest.optional_permissions)
          ? manifest.optional_permissions
          : [],
        hosts: Array.isArray(manifest.host_permissions)
          ? manifest.host_permissions
          : []
      }
    } catch {
      return { required: [], optional: [], hosts: [] }
    }
  }

/**
 * Request the optional tabGroups permission (used on Firefox MV3 so
 * strict_min_version can stay at 113.0 without requiring tabGroups upfront).
 * Must be invoked synchronously inside a user gesture handler.
 */
export const requestTabGroupsPermission = (): Promise<boolean> =>
  requestPermissions(
    { permissions: [...TAB_GROUPS_PERMISSIONS] },
    "tabGroups permission"
  )
