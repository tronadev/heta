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
  <div className="flex items-stretch gap-1 border-b border-[var(--heta-border)] bg-slate-50/85 px-1.5 py-1 backdrop-blur-sm">
    {onPrevGroup ? (
      <button
        aria-label={prevGroupTitle}
        className="flex w-6 shrink-0 items-center justify-center rounded-md text-slate-500 transition hover:bg-white hover:text-slate-800 hover:shadow-2xs active:scale-95"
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
            "group flex flex-col items-center justify-center rounded-md px-1 py-1 text-[10px] font-semibold transition-all duration-150 overflow-hidden",
            activeTab === item.id
              ? "bg-[var(--heta-primary)] text-white shadow-2xs"
              : "text-slate-600 hover:bg-white hover:text-slate-900"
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
        className="flex w-6 shrink-0 items-center justify-center rounded-md text-slate-500 transition hover:bg-white hover:text-slate-800 hover:shadow-2xs active:scale-95"
        onClick={onNextGroup}
        title={nextGroupTitle}
        type="button">
        <ChevronRight className="h-4 w-4" />
      </button>
    ) : null}
  </div>
)
