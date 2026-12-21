import { Lock, ShieldAlert, type LucideIcon } from "lucide-react"

import type { FreezeMode, FreezeModeDefinition } from "../../../core"

export const FREEZE_MODE_ICON_MAP: Record<FreezeMode, LucideIcon> = {
  freeze: Lock,
  "anti-redirect": ShieldAlert
}

export const FREEZE_MODE_TONE_STYLES: Record<
  FreezeModeDefinition["tone"],
  {
    activeCard: string
    idleCard: string
    activeIcon: string
    activeLabel: string
    activeBadge: string
    listBadge: string
    ping: string
    dot: string
    openButton: string
    openTitle: string
    openIcon: string
    openDesc: string
  }
> = {
  amber: {
    activeCard:
      "border-amber-400 bg-amber-50 dark:border-amber-500/60 dark:bg-amber-500/15",
    idleCard:
      "border-heta-border bg-transparent hover:border-amber-300 hover:bg-amber-50/50 dark:hover:border-amber-500/40 dark:hover:bg-amber-500/10",
    activeIcon: "text-amber-600 dark:text-amber-400",
    activeLabel: "text-amber-900 dark:text-amber-200",
    activeBadge: "bg-amber-500 px-1.5 py-0 text-[9px] text-white",
    listBadge: "shrink-0 bg-amber-500 px-1 py-0 font-mono text-[9px] text-white",
    ping: "bg-amber-400",
    dot: "bg-amber-500",
    openButton:
      "border-amber-200 bg-amber-50/70 hover:border-amber-300 hover:bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10 dark:hover:border-amber-500/50 dark:hover:bg-amber-500/15",
    openTitle: "text-amber-900 dark:text-amber-200",
    openIcon: "text-amber-600 dark:text-amber-400",
    openDesc: "text-amber-800/80 dark:text-amber-300/80"
  },
  violet: {
    activeCard:
      "border-violet-400 bg-violet-50 dark:border-violet-500/60 dark:bg-violet-500/15",
    idleCard:
      "border-heta-border bg-transparent hover:border-violet-300 hover:bg-violet-50/50 dark:hover:border-violet-500/40 dark:hover:bg-violet-500/10",
    activeIcon: "text-violet-600 dark:text-violet-400",
    activeLabel: "text-violet-900 dark:text-violet-200",
    activeBadge: "bg-violet-500 px-1.5 py-0 text-[9px] text-white",
    listBadge:
      "shrink-0 bg-violet-500 px-1 py-0 font-mono text-[9px] text-white",
    ping: "bg-violet-400",
    dot: "bg-violet-500",
    openButton:
      "border-violet-200 bg-violet-50/70 hover:border-violet-300 hover:bg-violet-50 dark:border-violet-500/30 dark:bg-violet-500/10 dark:hover:border-violet-500/50 dark:hover:bg-violet-500/15",
    openTitle: "text-violet-900 dark:text-violet-200",
    openIcon: "text-violet-600 dark:text-violet-400",
    openDesc: "text-violet-800/80 dark:text-violet-300/80"
  }
}
