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
    className="grid gap-1 rounded-xl border border-[var(--heta-border)] bg-white/75 p-1 shadow-soft backdrop-blur-sm"
    style={{
      gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`
    }}>
    {items.map((item) => (
      <button
        className={cn(
          "group flex flex-col items-center justify-center rounded-lg px-1 py-1.5 text-[10px] font-semibold transition-all duration-150 overflow-hidden",
          activeTab === item.id
            ? "bg-[var(--heta-primary)] text-white shadow-sm"
            : "text-slate-600 hover:bg-white hover:text-slate-900"
        )}
        key={item.id}
        onClick={() => onChange(item.id)}
        title={item.label}
        type="button">
        <span className="mb-0.5 h-4 w-4 shrink-0">{item.icon}</span>
        <span className="w-full truncate text-center leading-tight">
          {item.label}
        </span>
      </button>
    ))}
  </div>
)
