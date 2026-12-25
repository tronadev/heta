import { ChevronLeft, ChevronRight } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "./cn"

export interface TabItem<T extends string> {
  id: T
  label: string
  icon: ReactNode
}

interface TabsProps<T extends string> {
  items: TabItem<T>[]
  activeTab: T
  onChange: (tab: T) => void
  onPrevGroup?: () => void
  onNextGroup?: () => void
  prevGroupTitle?: string
  nextGroupTitle?: string
}

export const Tabs = <T extends string>({
  items,
  activeTab,
  onChange,
  onPrevGroup,
  onNextGroup,
  prevGroupTitle = "Previous tab group",
  nextGroupTitle = "Next tab group"
}: TabsProps<T>) => (
  <div className="flex items-stretch gap-1 border-b border-heta-border bg-heta-bg px-1.5 py-1">
    {onPrevGroup ? (
      <button
        aria-label={prevGroupTitle}
        className="flex w-6 shrink-0 items-center justify-center rounded-md text-heta-muted transition hover:bg-heta-surface-subtle hover:text-heta-text active:scale-95"
        onClick={onPrevGroup}
        title={prevGroupTitle}
        type="button">
        <ChevronLeft className="h-4 w-4" />
      </button>
    ) : null}

    <div
      className="grid flex-1 gap-1"
      style={{
        gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`
      }}>
      {items.map((item) => (
        <button
          className={cn(
            "group flex flex-col items-center justify-center overflow-hidden rounded-md px-1 py-1 text-[10px] font-semibold transition-colors duration-150",
            activeTab === item.id
              ? "bg-heta-primary text-white"
              : "text-heta-muted hover:bg-heta-surface-subtle hover:text-heta-text"
          )}
          key={item.id}
          onClick={() => onChange(item.id)}
          title={item.label}
          type="button">
          <span className="mb-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
            {item.icon}
          </span>
          <span className="w-full truncate text-center leading-tight">
            {item.label}
          </span>
        </button>
      ))}
    </div>

    {onNextGroup ? (
      <button
        aria-label={nextGroupTitle}
        className="flex w-6 shrink-0 items-center justify-center rounded-md text-heta-muted transition hover:bg-heta-surface-subtle hover:text-heta-text active:scale-95"
        onClick={onNextGroup}
        title={nextGroupTitle}
        type="button">
        <ChevronRight className="h-4 w-4" />
      </button>
    ) : null}
  </div>
)
