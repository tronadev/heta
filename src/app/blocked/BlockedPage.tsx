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

const hasHttpScheme = (value: string) =>
  value.startsWith("http://") || value.startsWith("https://")

const resolveRetryUrl = (rawUrl: string): string | null => {
  const trimmed = rawUrl.trim()
  if (!trimmed || trimmed.includes("*")) {
    return null
  }
  const candidate = hasHttpScheme(trimmed) ? trimmed : `https://${trimmed}`
  try {
    const parsed = new URL(candidate)
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href
    }
    return null
  } catch {
    return null
  }
}

interface DisplayTarget {
  label: string
  primary: string
  secondary: string
  isPattern: boolean
}

const resolveDisplayTarget = (rawUrl: string): DisplayTarget => {
  const trimmed = rawUrl.trim()
  if (!trimmed) {
    return { label: "Blocked Target", primary: "", secondary: "", isPattern: false }
  }
  if (trimmed.includes("*")) {
    return {
      label: "Blocked Pattern",
      primary: trimmed,
      secondary: "",
      isPattern: true
    }
  }
  try {
    const parsed = new URL(
      hasHttpScheme(trimmed) ? trimmed : `https://${trimmed}`
    )
    return {
      label: "Blocked Target",
      primary: parsed.hostname,
      secondary: trimmed !== parsed.hostname ? trimmed : "",
      isPattern: false
    }
  } catch {
    return {
      label: "Blocked Target",
      primary: trimmed,
      secondary: "",
      isPattern: false
    }
  }
}

export const parseBlockedPageParams = (
  search: string,
  hash = ""
): { rawUrl: string; rawRule: string } => {
  const fullTail = `${search}${hash}`
  const params = new URLSearchParams(search)
  const rawRule = params.get("rule") || ""

  // Extract trailing `url=` verbatim so unencoded `&` and `#` appended by
  // DNR regexSubstitution remain intact.
  const match = fullTail.match(/[?&]url=([\s\S]*)$/)
  if (match) {
    const rawValue = match[1]
    if (/^https?:\/\//i.test(rawValue)) {
      return { rawUrl: rawValue, rawRule }
    }
    try {
      return { rawUrl: decodeURIComponent(rawValue), rawRule }
    } catch {
      return { rawUrl: rawValue, rawRule }
    }
  }

  return { rawUrl: params.get("url") || "", rawRule }
}

export default function BlockedPage() {
  useTheme()

  const [blockedUrl, setBlockedUrl] = useState<string>("")
  const [blockedRule, setBlockedRule] = useState<string>("")

  useEffect(() => {
    try {
      const { rawUrl, rawRule } = parseBlockedPageParams(
        window.location.search,
        window.location.hash
      )
      setBlockedUrl(rawUrl)
      setBlockedRule(rawRule)
    } catch (e) {
      console.error(e)
    }
  }, [])

  const target = resolveDisplayTarget(blockedUrl)
  const retryUrl = resolveRetryUrl(blockedUrl)
  const showRuleHint =
    blockedRule && blockedRule !== target.primary && blockedRule !== blockedUrl

  const handleGoBack = () => {
    if (window.history.length > 1) {
      window.history.back()
    } else {
      window.close()
    }
  }

  const handleTryAgain = () => {
    if (retryUrl) {
      window.location.replace(retryUrl)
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
          Access to this {target.isPattern ? "pattern" : "domain"} has been
          restricted by your{" "}
          <span className="font-semibold text-heta-accent">{APP_NAME}</span>{" "}
          settings.
        </p>

        {/* Target Details */}
        {target.primary ? (
          <div className="mb-6 rounded-xl border border-heta-border bg-heta-surface-subtle/60 p-3.5 text-left">
            <div className="mb-1 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-heta-muted">
              <Globe className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
              <span>{target.label}</span>
            </div>
            <p className="truncate font-mono text-sm font-bold text-rose-600 dark:text-rose-400">
              {target.primary}
            </p>
            {target.secondary ? (
              <p className="mt-1 truncate font-mono text-[11px] text-heta-muted">
                {target.secondary}
              </p>
            ) : null}
            {showRuleHint ? (
              <p className="mt-1.5 truncate border-t border-heta-border-subtle pt-1.5 font-mono text-[10.5px] text-heta-muted">
                Matched rule: {blockedRule}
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

          <div
            className={
              retryUrl ? "grid grid-cols-2 gap-2" : "grid grid-cols-1 gap-2"
            }>
            {retryUrl ? (
              <Button
                className="py-2 text-xs"
                onClick={handleTryAgain}
                title="Retry opening this target after disabling its block rule"
                variant="ghost">
                <RefreshCw className="h-3.5 w-3.5 text-heta-accent" />
                <span>Try Again</span>
              </Button>
            ) : null}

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
