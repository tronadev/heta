import {
  ArrowLeft,
  Globe,
  RefreshCw,
  Settings,
  ShieldAlert
} from "lucide-react"
import { useEffect, useState } from "react"

import {
  APP_ASSETS,
  APP_NAME,
  APP_TABS,
  openPopupWithNavigation,
  PROJECT_LINKS,
  useTheme
} from "../../core"
import { Button } from "../../ui"

export default function BlockedPage() {
  useTheme()

  const [blockedUrl, setBlockedUrl] = useState<string>("")
  const [blockedDomain, setBlockedDomain] = useState<string>("")

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const url = params.get("url") || ""
      setBlockedUrl(url)

      if (url) {
        try {
          const parsed = new URL(
            url.startsWith("http") ? url : `https://${url}`
          )
          setBlockedDomain(parsed.hostname)
        } catch {
          setBlockedDomain(url)
        }
      }
    } catch (e) {
      console.error(e)
    }
  }, [])

  const handleGoBack = () => {
    if (window.history.length > 1) {
      window.history.back()
    } else {
      window.close()
    }
  }

  const handleReloadOriginal = () => {
    if (blockedUrl) {
      const target = blockedUrl.startsWith("http")
        ? blockedUrl
        : `https://${blockedUrl}`
      window.location.replace(target)
    } else if (blockedDomain) {
      window.location.replace(`https://${blockedDomain}`)
    } else {
      window.location.reload()
    }
  }

  const handleOpenDashboard = () => {
    void openPopupWithNavigation({
      tabId: APP_TABS.BLOCK_SITE,
      mode: "workspace"
    })
  }

  return (
    <div className="flex min-h-screen w-screen flex-col items-center justify-center bg-heta-bg p-4 font-sans text-heta-text selection:bg-heta-primary selection:text-white">
      <div className="w-full max-w-md rounded-2xl border border-heta-border bg-heta-surface p-6 text-center sm:p-8">
        {/* Shield Icon */}
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400">
          <ShieldAlert className="h-8 w-8" />
        </div>

        {/* Title & Subtitle */}
        <h1 className="mb-2 text-2xl font-bold tracking-tight text-heta-text">
          Website Blocked
        </h1>
        <p className="mb-6 text-xs leading-relaxed text-heta-muted sm:text-sm">
          Access to this domain has been restricted by your{" "}
          <span className="font-semibold text-heta-accent">{APP_NAME}</span>{" "}
          settings.
        </p>

        {/* Target Details */}
        {blockedDomain ? (
          <div className="mb-6 rounded-xl border border-heta-border bg-heta-surface-subtle/60 p-3.5 text-left">
            <div className="mb-1 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-heta-muted">
              <Globe className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
              <span>Blocked Target</span>
            </div>
            <p className="truncate font-mono text-sm font-bold text-rose-600 dark:text-rose-400">
              {blockedDomain}
            </p>
            {blockedUrl && blockedUrl !== blockedDomain ? (
              <p className="mt-1 truncate font-mono text-[11px] text-heta-muted">
                {blockedUrl}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <Button
            className="w-full py-2.5"
            onClick={handleGoBack}
            variant="primary">
            <ArrowLeft className="h-4 w-4" />
            <span>Go Back Safely</span>
          </Button>

          <div className="grid grid-cols-2 gap-2">
            <Button
              className="py-2 text-xs"
              onClick={handleReloadOriginal}
              title="Reload the original website URL"
              variant="ghost">
              <RefreshCw className="h-3.5 w-3.5 text-heta-accent" />
              <span>Reload URL</span>
            </Button>

            <Button
              className="py-2 text-xs"
              onClick={handleOpenDashboard}
              title="Open Heta dashboard to manage block rules"
              variant="ghost">
              <Settings className="h-3.5 w-3.5 text-heta-accent" />
              <span>Manage Rules</span>
            </Button>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-6 flex items-center justify-center gap-2 border-t border-heta-border pt-4 text-[11px] text-heta-muted">
          <img
            alt="Heta"
            className="h-4 w-4 rounded"
            src={APP_ASSETS.APP_ICON}
          />
          <span className="font-medium text-heta-text-secondary">
            {APP_NAME}
          </span>
          <span>•</span>
          <span>v{PROJECT_LINKS.VERSION}</span>
        </div>
      </div>
    </div>
  )
}
