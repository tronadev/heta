import { AppWindow, Keyboard, Layers } from "lucide-react"
import { useState } from "react"

import { DEFAULT_SHORTCUTS } from "../../../core"
import { useTranslation } from "../../../core/i18n/react"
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

interface ShortcutsModalProps {
  open: boolean
  onClose: () => void
}

export const ShortcutsModal = ({ open, onClose }: ShortcutsModalProps) => {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<ShortcutsTabId>("popup")
  const { commands, loading } = useExtensionCommands(
    open && activeTab === "extension"
  )

  const tabOptions: SegmentedSwitchOption<ShortcutsTabId>[] = [
    {
      value: "popup",
      label: t("app.shortcuts.tabs.popup"),
      icon: <Layers className="h-3.5 w-3.5" />
    },
    {
      value: "extension",
      label: t("app.shortcuts.tabs.extension"),
      icon: <AppWindow className="h-3.5 w-3.5" />
    }
  ]

  const popupShortcuts = [
    {
      key: DEFAULT_SHORTCUTS.switchWorkspace,
      title: t("app.shortcuts.popup.switchWorkspace.title"),
      description: t("app.shortcuts.popup.switchWorkspace.description")
    },
    {
      key: DEFAULT_SHORTCUTS.switchActiveTab,
      title: t("app.shortcuts.popup.switchActiveTab.title"),
      description: t("app.shortcuts.popup.switchActiveTab.description")
    },
    {
      key: DEFAULT_SHORTCUTS.prevTab.toUpperCase(),
      title: t("app.shortcuts.popup.prevTab.title"),
      description: t("app.shortcuts.popup.prevTab.description")
    },
    {
      key: DEFAULT_SHORTCUTS.nextTab.toUpperCase(),
      title: t("app.shortcuts.popup.nextTab.title"),
      description: t("app.shortcuts.popup.nextTab.description")
    },
    {
      key: DEFAULT_SHORTCUTS.closeDialog,
      title: t("app.shortcuts.popup.closeDialog.title"),
      description: t("app.shortcuts.popup.closeDialog.description")
    }
  ]

  return (
    <Modal
      className="max-h-[520px] max-w-[440px]"
      onClose={onClose}
      open={open}>
      <ModalHeader
        closeAriaLabel={t("common.modal.close")}
        closeTitle={t("common.modal.closeWithKeys")}
        description={t("app.shortcuts.description")}
        icon={<Keyboard className="h-4 w-4" />}
        onClose={onClose}
        title={t("app.shortcuts.title")}
      />

      <div className="border-b border-heta-border-subtle px-4 py-2">
        <SegmentedSwitch
          className="grid w-full grid-cols-2"
          onChange={setActiveTab}
          options={tabOptions}
          size="sm"
          value={activeTab}
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === "popup" ? (
          <div className="divide-y divide-heta-border-subtle px-4 py-1 text-xs">
            {popupShortcuts.map((item) => (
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
          {t("common.actions.close")}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
