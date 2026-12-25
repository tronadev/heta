import { Coffee, ExternalLink, Heart, QrCode } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { DONATION_LINKS } from "../../../core"
import { useTranslation } from "../../../core/i18n/react"
import { cn, IconButton } from "../../../ui"

interface DonateOption {
  id: string
  labelKey: string
  href: string
  icon: ReactNode
}

const DONATE_OPTIONS: DonateOption[] = [
  {
    id: "buy-me-a-coffee",
    labelKey: "app.donate.buyMeACoffee",
    href: DONATION_LINKS.BUY_ME_A_COFFEE,
    icon: <Coffee className="h-4 w-4 text-amber-500 dark:text-amber-400" />
  },
  {
    id: "github-sponsors",
    labelKey: "app.donate.githubSponsors",
    href: DONATION_LINKS.GITHUB_SPONSORS,
    icon: (
      <svg
        aria-hidden="true"
        className="h-4 w-4 fill-current text-slate-800 dark:text-slate-100"
        viewBox="0 0 24 24">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
      </svg>
    )
  },
  {
    id: "vietqr",
    labelKey: "app.donate.vietqr",
    href: DONATION_LINKS.VIETQR,
    icon: <QrCode className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
  },
  {
    id: "author-donation",
    labelKey: "app.donate.authorPage",
    href: DONATION_LINKS.AUTHOR_SPONSOR,
    icon: <Heart className="h-4 w-4 text-rose-500 dark:text-rose-400" />
  }
]

const OPEN_DELAY_MS = 120
const CLOSE_DELAY_MS = 150

export const DonatePopover = () => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimers = () => {
    if (openTimerRef.current !== null) {
      clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      clearTimers()
    }
  }, [])

  useEffect(() => {
    if (!open) return

    const handleMouseDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        clearTimers()
        setOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation()
        clearTimers()
        setOpen(false)
      }
    }

    document.addEventListener("mousedown", handleMouseDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleMouseDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  const handleMouseEnter = () => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    if (!open && openTimerRef.current === null) {
      openTimerRef.current = setTimeout(() => {
        openTimerRef.current = null
        setOpen(true)
      }, OPEN_DELAY_MS)
    }
  }

  const handleMouseLeave = () => {
    if (openTimerRef.current !== null) {
      clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    if (open && closeTimerRef.current === null) {
      closeTimerRef.current = setTimeout(() => {
        closeTimerRef.current = null
        setOpen(false)
      }, CLOSE_DELAY_MS)
    }
  }

  const closeMenu = () => {
    clearTimers()
    setOpen(false)
  }

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      ref={containerRef}>
      <IconButton
        aria-expanded={open}
        aria-haspopup="menu"
        className="group"
        onClick={() => {
          clearTimers()
          setOpen((prev) => !prev)
        }}
        size="sm"
        title={t("app.donate.title")}
        tone="neutral"
        variant="ghost">
        <Heart className="h-4 w-4 transition group-hover:scale-110" />
      </IconButton>

      {open && (
        <div
          className="absolute right-0 top-full z-50 pt-1.5"
          role="menu">
          <div className="w-56 rounded-xl border border-heta-border bg-heta-surface p-2 shadow-lg animate-pop-in dark:shadow-black/50">
            <div className="mb-1 px-2 pt-0.5 text-[10px] font-semibold uppercase tracking-wide text-heta-muted">
              {t("app.donate.title")}
            </div>

            <div className="space-y-0.5">
              {DONATE_OPTIONS.map((option) => {
                const label = t(option.labelKey)
                const hasUrl = option.href.trim().length > 0
                const rowClassName = cn(
                  "group flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-xs font-medium transition",
                  hasUrl
                    ? "cursor-pointer text-heta-text hover:bg-heta-surface-subtle"
                    : "cursor-not-allowed text-heta-muted opacity-60"
                )

                if (!hasUrl) {
                  return (
                    <button
                      aria-disabled="true"
                      className={rowClassName}
                      disabled
                      key={option.id}
                      role="menuitem"
                      title={t("app.donate.comingSoon")}
                      type="button">
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span aria-hidden="true" className="shrink-0">
                          {option.icon}
                        </span>
                        <span className="truncate">{label}</span>
                      </span>
                      <ExternalLink
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-heta-muted"
                      />
                    </button>
                  )
                }

                return (
                  <a
                    className={rowClassName}
                    href={option.href}
                    key={option.id}
                    onClick={closeMenu}
                    rel="noopener noreferrer"
                    role="menuitem"
                    target="_blank">
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span aria-hidden="true" className="shrink-0">
                        {option.icon}
                      </span>
                      <span className="truncate">{label}</span>
                    </span>
                    <ExternalLink
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-heta-muted transition group-hover:text-heta-text"
                    />
                  </a>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
