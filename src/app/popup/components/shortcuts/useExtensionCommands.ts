import { useEffect, useState } from "react"

import {
  getAllExtensionCommands,
  type ExtensionCommandEntry
} from "../../../../core"

export const useExtensionCommands = (enabled: boolean) => {
  const [commands, setCommands] = useState<ExtensionCommandEntry[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!enabled) return

    let active = true
    setLoading(true)

    void getAllExtensionCommands()
      .then((entries) => {
        if (active) {
          setCommands(entries)
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [enabled])

  return { commands, loading }
}
