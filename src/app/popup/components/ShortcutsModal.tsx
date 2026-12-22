import { AppWindow, Keyboard, Layers } from "lucide-react"
import { useState } from "react"

import { APP_SHORTCUTS } from "../../../core"
import {
  Button,
  Modal,
  ModalFooter,
  ModalHeader,
  SegmentedSwitch,
  type SegmentedSwitchOption
} from "../../../ui"
import { ExtensionShortcutsTab } from "./shortcuts/ExtensionShortcutsTab"
import { ShortcutRow } from "./shortcuts/ShortcutRow"
import { useExtensionCommands } from "./shortcuts/useExtensionCommands"

type ShortcutsTabId = "popup" | "extension"

const SHORTCUT_TAB_OPTIONS: SegmentedSwitchOption<ShortcutsTabId>[] = [
  {
    value: "popup",
    label: "Popup",
    icon: <Layers className="h-3.5 w-3.5" />
  },
  {
    value: "extension",
    label: "Extension",
    icon: <AppWindow className="h-3.5 w-3.5" />
  }
]

interface ShortcutsModalProps {
  open: boolean
  onClose: () => void
}

export const ShortcutsModal = ({ open, onClose }: ShortcutsModalProps) => {
  const [activeTab, setActiveTab] = useState<ShortcutsTabId>("popup")
  const { commands, loading } = useExtensionCommands(
    open && activeTab === "extension"
  )

  return (
    <Modal
      className="max-h-[520px] max-w-[440px]"
      onClose={onClose}
      open={open}>
      <ModalHeader
        description="Popup navigation and global extension hotkeys"
        icon={<Keyboard className="h-4 w-4" />}
        onClose={onClose}
        title="Keyboard Shortcuts"
      />

      <div className="border-b border-heta-border-subtle px-4 py-2">
        <SegmentedSwitch
          className="grid w-full grid-cols-2"
          onChange={setActiveTab}
          options={SHORTCUT_TAB_OPTIONS}
          size="sm"
          value={activeTab}
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === "popup" ? (
          <div className="divide-y divide-heta-border-subtle px-4 py-1 text-xs">
            {APP_SHORTCUTS.map((item) => (
              <ShortcutRow
                description={item.description}
                key={item.key}
                shortcut={item.key}
                title={item.title}
              />
            ))}
          </div>
        ) : (
          <ExtensionShortcutsTab commands={commands} loading={loading} />
        )}
      </div>

      <ModalFooter>
        <Button onClick={onClose} size="sm" variant="ghost">
          Close
        </Button>
      </ModalFooter>
    </Modal>
  )
}
