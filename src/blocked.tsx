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
  PROJECT_LINKS
} from "./core"
import "./styles/globals.css"

export default function BlockedPage() {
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
    <div className="relative min-h-screen w-screen flex flex-col items-center justify-center bg-[#0d151c] text-slate-100 overflow-hidden font-sans selection:bg-teal-500 selection:text-white p-4">
      {/* Dynamic Ambient Background Glows */}
      <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-teal-500/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-rose-500/15 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-emerald-500/5 blur-[100px] pointer-events-none" />

      {/* Main Container Card */}
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-slate-700/60 bg-slate-900/80 p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-center">
        {/* Animated Shield Icon */}
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-rose-500/10 border border-rose-500/25 text-rose-400 shadow-[0_0_25px_rgba(244,63,94,0.2)]">
          <ShieldAlert className="h-10 w-10 animate-pulse" />
        </div>

        {/* Title & Subtitle */}
        <h1 className="text-2xl font-extrabold tracking-tight text-white mb-2">
          Website Blocked
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mb-6 leading-relaxed">
          Access to this domain has been restricted by your{" "}
          <span className="font-semibold text-teal-400">{APP_NAME}</span>{" "}
          settings.
        </p>

        {/* Target Details Box */}
        {blockedDomain ? (
          <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-left shadow-inner">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              <Globe className="h-3.5 w-3.5 text-rose-400" />
              <span>Blocked Target</span>
            </div>
            <p className="truncate font-mono text-sm font-bold text-rose-300">
              {blockedDomain}
            </p>
            {blockedUrl && blockedUrl !== blockedDomain ? (
              <p className="truncate font-mono text-[11px] text-slate-500 mt-1">
                {blockedUrl}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          {/* Primary Action: Go Back Safely */}
          <button
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-bold py-3 px-4 shadow-lg shadow-teal-500/20 transition-all duration-200 cursor-pointer active:scale-[0.98]"
            onClick={handleGoBack}
            type="button">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Go Back Safely</span>
          </button>

          {/* Secondary Actions: Reload Original URL & Open Dashboard */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              className="group flex items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-800/60 hover:bg-slate-800 hover:border-slate-600 text-slate-200 hover:text-white font-semibold py-2.5 px-3 text-xs shadow-md transition-all duration-200 cursor-pointer active:scale-[0.98]"
              onClick={handleReloadOriginal}
              title="Reload the original website URL"
              type="button">
              <RefreshCw className="h-3.5 w-3.5 transition-transform group-hover:rotate-45 text-teal-400" />
              <span>Reload URL</span>
            </button>

            <button
              className="group flex items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-800/60 hover:bg-slate-800 hover:border-slate-600 text-slate-200 hover:text-white font-semibold py-2.5 px-3 text-xs shadow-md transition-all duration-200 cursor-pointer active:scale-[0.98]"
              onClick={handleOpenDashboard}
              title="Open Heta dashboard to manage block rules"
              type="button">
              <Settings className="h-3.5 w-3.5 transition-transform group-hover:rotate-45 text-teal-400" />
              <span>Manage Rules</span>
            </button>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-8 flex items-center justify-center gap-2 text-[11px] text-slate-500 border-t border-slate-800/80 pt-4">
          <img
            alt="Heta"
            className="h-4 w-4 rounded shadow-xs"
            src={APP_ASSETS.APP_ICON}
          />
          <span className="font-medium text-slate-400">{APP_NAME}</span>
          <span>•</span>
          <span>v{PROJECT_LINKS.VERSION}</span>
        </div>
      </div>
    </div>
  )
}
