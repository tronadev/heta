interface ShortcutRowProps {
  title: string
  description: string
  shortcut: string
}

export const ShortcutRow = ({
  title,
  description,
  shortcut
}: ShortcutRowProps) => {
  const hasShortcut = shortcut.trim().length > 0

  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0 flex-1">
        <h3 className="text-xs font-semibold text-heta-text">{title}</h3>
        <p className="mt-0.5 text-[11px] leading-tight text-heta-muted">
          {description}
        </p>
      </div>

      {hasShortcut ? (
        <kbd className="flex min-w-[38px] shrink-0 items-center justify-center rounded-md border border-heta-border bg-heta-surface-subtle px-2 py-1 font-mono text-[11px] font-semibold text-heta-text">
          {shortcut}
        </kbd>
      ) : (
        <span className="shrink-0 rounded-md border border-dashed border-heta-border px-2 py-1 text-[10px] font-medium text-heta-muted">
          Not set
        </span>
      )}
    </div>
  )
}
