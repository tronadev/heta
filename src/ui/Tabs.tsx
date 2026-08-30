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
  <div className="grid grid-cols-7 gap-1 rounded-xl border border-[var(--heta-border)] bg-white/70 p-1 shadow-soft">
    {items.map((item) => (
      <button
        className={cn(
          "group flex flex-col items-center justify-center rounded-lg px-2 py-1.5 text-[10px] font-semibold transition",
          activeTab === item.id
            ? "bg-[var(--heta-primary)] text-white"
            : "text-slate-500 hover:bg-white hover:text-slate-700"
        )}
        key={item.id}
        onClick={() => onChange(item.id)}
        title={item.label}
        type="button">
        <span className="mb-1 h-4 w-4">{item.icon}</span>
        <span className="truncate">{item.label}</span>
      </button>
    ))}
  </div>
)
