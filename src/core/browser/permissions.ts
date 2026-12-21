export const ALL_SITES_ORIGINS = ["http://*/*", "https://*/*"] as const

const hasPermissionsApi = () =>
  typeof chrome !== "undefined" &&
  typeof chrome.permissions !== "undefined" &&
  typeof chrome.permissions.contains === "function"

/**
 * Check whether the extension currently holds host permissions for all HTTP/HTTPS sites.
 * Returns true if the permissions API is unavailable (e.g. non-extension test environments).
 */
export const hasAllSitesHostPermission = async (): Promise<boolean> => {
  if (!hasPermissionsApi()) {
    return true
  }

  try {
    return await chrome.permissions.contains({
      origins: [...ALL_SITES_ORIGINS]
    })
  } catch (error) {
    console.warn("Failed to check host permissions", error)
    return true
  }
}

/**
 * Request host permissions for all HTTP/HTTPS sites (used on Firefox MV3 when
 * the user has not granted optional site access yet).
 */
export const requestAllSitesHostPermission = async (): Promise<boolean> => {
  if (
    typeof chrome === "undefined" ||
    typeof chrome.permissions?.request !== "function"
  ) {
    return false
  }

  try {
    return await chrome.permissions.request({
      origins: [...ALL_SITES_ORIGINS]
    })
  } catch (error) {
    console.error("Failed to request host permissions", error)
    return false
  }
}
