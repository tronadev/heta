import { useEffect } from "react"

export interface KeyboardShortcut {
  key: string
  ctrlOrMeta?: boolean
  alt?: boolean
  shift?: boolean
  exact?: boolean
  ignoreInput?: boolean
  preventDefault?: boolean
  stopPropagation?: boolean
  handler: (event: KeyboardEvent) => void
}

export interface UseKeyboardShortcutsOptions {
  enabled?: boolean
  target?: Window | HTMLElement | Document | null
  capture?: boolean
}

export const useKeyboardShortcuts = (
  shortcuts: KeyboardShortcut[],
  options: UseKeyboardShortcutsOptions = {}
) => {
  const { enabled = true, target, capture = false } = options

  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (event: Event) => {
      const e = event as KeyboardEvent

      // If typing inside an input/textarea, ignore shortcuts that have ignoreInput=true (e.g. backtick `)
      const targetElement = e.target as HTMLElement | null
      const isInput =
        targetElement &&
        (targetElement.tagName === "INPUT" ||
          targetElement.tagName === "TEXTAREA" ||
          targetElement.isContentEditable)

      for (const shortcut of shortcuts) {
        if (shortcut.ignoreInput && isInput) {
          continue
        }

        const keyMatch = e.key.toLowerCase() === shortcut.key.toLowerCase()

        if (!keyMatch) continue

        const ctrlOrMetaRequired = !!shortcut.ctrlOrMeta
        const ctrlOrMetaPressed = e.ctrlKey || e.metaKey

        if (ctrlOrMetaRequired !== ctrlOrMetaPressed) continue

        if (shortcut.alt !== undefined && !!shortcut.alt !== e.altKey) continue
        if (shortcut.shift !== undefined && !!shortcut.shift !== e.shiftKey) continue

        if (shortcut.preventDefault ?? true) {
          e.preventDefault()
        }

        if (shortcut.stopPropagation ?? true) {
          e.stopPropagation()
          e.stopImmediatePropagation()
        }

        shortcut.handler(e)
        break
      }
    }

    const eventTarget = target ?? window
    eventTarget.addEventListener("keydown", handleKeyDown as EventListener, { capture })

    return () => {
      eventTarget.removeEventListener("keydown", handleKeyDown as EventListener, { capture })
    }
  }, [shortcuts, enabled, target, capture])
}
