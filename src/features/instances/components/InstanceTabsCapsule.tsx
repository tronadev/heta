import { Layers, PanelTop } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

import {
  getSavedGroupCount,
  type InstanceRecord,
  type InstanceTab,
  type InstanceTabGroup,
  type TabGroupColor
} from "../../../core"
import { useTranslation } from "../../../core/i18n/react"
import { cn } from "../../../ui"

const TAB_GROUP_DOT_CLASS: Record<TabGroupColor, string> = {
  grey: "bg-slate-400",
  blue: "bg-blue-500",
  red: "bg-red-500",
  yellow: "bg-amber-400",
  green: "bg-emerald-500",
  pink: "bg-pink-500",
  purple: "bg-purple-500",
  cyan: "bg-cyan-500",
  orange: "bg-orange-500"
}

const MAX_PREVIEW_TABS = 12

interface PopoverSection {
  group: InstanceTabGroup | null
  tabs: InstanceTab[]
}

const buildSections = (instance: InstanceRecord): PopoverSection[] => {
  const groups = instance.groups ?? []
  if (instance.tabs.length === 0) {
    return []
  }

  const groupById = new Map<string, InstanceTabGroup>(
    groups.map((group) => [group.id, group])
  )

  const sections: PopoverSection[] = []

  for (const tab of instance.tabs) {
    const group = tab.groupKey ? groupById.get(tab.groupKey) ?? null : null
    const prev = sections[sections.length - 1]

    if (prev && (prev.group?.id ?? null) === (group?.id ?? null)) {
      prev.tabs.push(tab)
    } else {
      sections.push({ group, tabs: [tab] })
    }
  }

  return sections
}

interface InstanceTabsCapsuleProps {
  instance: InstanceRecord
  openUpward?: boolean
  onClick: () => void
}

export const InstanceTabsCapsule = ({
  instance,
  openUpward = false,
  onClick
}: InstanceTabsCapsuleProps) => {
  const { t, tPlural } = useTranslation()
  const [open, setOpen] = useState(false)
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const tabCount = instance.tabs.length
  const groupCount = getSavedGroupCount(instance)
  const sections = useMemo(() => buildSections(instance), [instance])

  const clearTimers = () => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  useEffect(() => clearTimers, [])

  const handleMouseEnter = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    if (!open) {
      openTimerRef.current = setTimeout(() => setOpen(true), 120)
    }
  }

  const handleMouseLeave = () => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    closeTimerRef.current = setTimeout(() => setOpen(false), 150)
  }

  const tabsLabel = tPlural("instances.capsule.tabs", tabCount)
  const ariaLabel =
    groupCount > 0
      ? `${tabsLabel}, ${tPlural("instances.capsule.groups", groupCount)}`
      : tabsLabel

  let renderedTabs = 0

  return (
    <div
      className="relative shrink-0"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}>
      <button
        aria-label={ariaLabel}
        className="inline-flex h-[18px] cursor-pointer items-center overflow-hidden whitespace-nowrap rounded-full border border-heta-border bg-heta-surface-subtle font-mono text-[10px] font-semibold leading-none text-heta-text-secondary transition hover:border-teal-500/40 hover:bg-heta-primary-soft hover:text-heta-accent"
        onClick={(e) => {
          e.stopPropagation()
          setOpen(false)
          onClick()
        }}
        type="button">
        <span className="inline-flex items-center gap-0.5 px-1.5">
          <PanelTop className="h-2.5 w-2.5 shrink-0 opacity-75" />
          <span>{tabCount}</span>
        </span>

        {groupCount > 0 ? (
          <>
            <span className="h-2.5 w-[1px] bg-heta-border" />
            <span className="inline-flex items-center gap-0.5 bg-teal-500/10 px-1.5 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300">
              <Layers className="h-2.5 w-2.5 shrink-0" />
              <span>{groupCount}</span>
            </span>
          </>
        ) : null}
      </button>

      {open ? (
        <div
          className={cn(
            "animate-pop-in absolute left-0 z-40 w-60 rounded-md border border-heta-border bg-heta-surface p-2 text-left text-[11px] shadow-lg dark:shadow-black/50",
            openUpward ? "bottom-full mb-1.5" : "top-full mt-1.5"
          )}
          onClick={(e) => e.stopPropagation()}
          role="tooltip">
          <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-heta-border-subtle pb-1">
            <span className="font-semibold text-heta-text">{ariaLabel}</span>
            <span className="text-[9.5px] text-heta-muted">
              {t("instances.capsule.clickToView")}
            </span>
          </div>

          {tabCount === 0 ? (
            <p className="py-1 text-[10.5px] text-heta-muted">
              {t("instances.capsule.empty")}
            </p>
          ) : (
            <div className="max-h-52 space-y-1.5 overflow-y-auto pr-0.5">
              {sections.map((section, sectionIdx) => {
                if (renderedTabs >= MAX_PREVIEW_TABS) return null
                const remainingBudget = MAX_PREVIEW_TABS - renderedTabs
                const visibleTabs = section.tabs.slice(0, remainingBudget)
                renderedTabs += visibleTabs.length

                return (
                  <div
                    className="space-y-0.5"
                    key={section.group?.id ?? `ungrouped-${sectionIdx}`}>
                    {section.group ? (
                      <div className="flex items-center gap-1.5 font-semibold text-heta-text">
                        <span
                          className={cn(
                            "h-2 w-2 shrink-0 rounded-full",
                            TAB_GROUP_DOT_CLASS[section.group.color] ??
                              TAB_GROUP_DOT_CLASS.grey
                          )}
                        />
                        <span className="truncate">
                          {section.group.title ||
                            t("instances.capsule.untitledGroup")}
                        </span>
                        <span className="ml-auto shrink-0 font-mono text-[9.5px] font-normal text-heta-muted">
                          {section.tabs.length}
                        </span>
                      </div>
                    ) : null}

                    <ul
                      className={cn(
                        "space-y-0.5",
                        section.group
                          ? "ml-1 border-l border-heta-border pl-2"
                          : ""
                      )}>
                      {visibleTabs.map((tab, idx) => (
                        <li
                          className="truncate text-[10.5px] text-heta-text-secondary"
                          key={`${tab.url}-${idx}`}>
                          {tab.title || tab.url}
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}

              {tabCount > MAX_PREVIEW_TABS ? (
                <p className="pt-0.5 text-[10px] text-heta-muted">
                  {t("instances.capsule.more", {
                    count: tabCount - MAX_PREVIEW_TABS
                  })}
                </p>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}
