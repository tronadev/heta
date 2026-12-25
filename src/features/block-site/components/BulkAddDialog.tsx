import { FilePlus2 } from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import { useTranslation } from "../../../core/i18n/react"
import {
  Button,
  Modal,
  ModalFooter,
  ModalHeader,
  Textarea,
  useKeyboardShortcuts
} from "../../../ui"

interface BulkAddDialogProps {
  open: boolean
  onClose: () => void
  onAdd: (text: string) => void
}

export const BulkAddDialog = ({ open, onClose, onAdd }: BulkAddDialogProps) => {
  const { t } = useTranslation()
  const [inputText, setInputText] = useState("")

  useEffect(() => {
    if (open) {
      setInputText("")
    }
  }, [open])

  const handleConfirm = useCallback(() => {
    if (!inputText.trim()) return
    onAdd(inputText)
    onClose()
  }, [inputText, onAdd, onClose])

  useKeyboardShortcuts(
    [
      {
        key: "Enter",
        ctrlOrMeta: true,
        handler: () => {
          handleConfirm()
        }
      }
    ],
    { enabled: open }
  )

  return (
    <Modal className="max-w-[440px]" onClose={onClose} open={open}>
      <ModalHeader
        closeAriaLabel={t("common.modal.close")}
        closeTitle={t("common.modal.closeWithKey")}
        description={t("blockSite.bulkDialog.description")}
        icon={<FilePlus2 className="h-4 w-4" />}
        onClose={onClose}
        title={t("blockSite.bulkDialog.title")}
      />

      <div className="space-y-2.5 p-4 text-xs">
        <label className="block text-[11px] font-semibold text-heta-text-secondary">
          {t("blockSite.bulkDialog.label")}
        </label>
        <Textarea
          autoFocus
          className="h-[180px] resize-none p-2.5 font-mono text-xs leading-relaxed"
          onChange={(event) => setInputText(event.target.value)}
          placeholder={`example.com\nyoutube.com/shorts\nfacebook.com/reel/*`}
          value={inputText}
        />
        <p className="text-[11px] text-heta-muted">
          {t("blockSite.bulkDialog.hint")}
        </p>
      </div>

      <ModalFooter>
        <Button onClick={onClose} size="sm" variant="ghost">
          {t("common.actions.cancel")}
        </Button>
        <Button
          disabled={!inputText.trim()}
          onClick={handleConfirm}
          size="sm"
          title={t("blockSite.bulkDialog.confirmTitle")}>
          {t("blockSite.bulkDialog.confirm")}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
