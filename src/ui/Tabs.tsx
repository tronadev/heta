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
}

export const Tabs = <T extends string>({
  items,
  activeTab,
  onChange
}: TabsProps<T>) => (
  <div
    className="grid gap-1 border-b border-[var(--heta-border)] bg-slate-50/85 px-2 py-1 backdrop-blur-sm"
    style={{
      gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`
    }}>
    {items.map((item) => (
      <button
        className={cn(
          "group flex items-center justify-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-semibold transition-all duration-150 overflow-hidden",
          activeTab === item.id
            ? "bg-[var(--heta-primary)] text-white shadow-2xs"
            : "text-slate-600 hover:bg-white hover:text-slate-900"
        )}
        key={item.id}
        onClick={() => onChange(item.id)}
        title={item.label}
        type="button">
        <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
          {item.icon}
        </span>
        <span className="truncate leading-tight">{item.label}</span>
      </button>
    ))}
  </div>
)
