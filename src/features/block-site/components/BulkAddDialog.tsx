import { FilePlus2 } from "lucide-react"
import { useCallback, useEffect, useState } from "react"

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
        closeTitle="Close (`)"
        description="Paste multiple domains or URL paths (one per line)"
        icon={<FilePlus2 className="h-4 w-4" />}
        onClose={onClose}
        title="Add Multiple Domains / URLs"
      />

      <div className="space-y-2.5 p-4 text-xs">
        <label className="block text-[11px] font-semibold text-heta-text-secondary">
          Domain & URL Pattern List
        </label>
        <Textarea
          autoFocus
          className="h-[180px] resize-none p-2.5 font-mono text-xs leading-relaxed"
          onChange={(event) => setInputText(event.target.value)}
          placeholder={`example.com\nyoutube.com/shorts\nfacebook.com/reel/*`}
          value={inputText}
        />
        <p className="text-[11px] text-heta-muted">
          Duplicate or invalid items will be automatically reported.
        </p>
      </div>

      <ModalFooter>
        <Button onClick={onClose} size="sm" variant="ghost">
          Cancel
        </Button>
        <Button
          disabled={!inputText.trim()}
          onClick={handleConfirm}
          size="sm"
          title="Add Domains (Ctrl+Enter)">
          Add Domains
        </Button>
      </ModalFooter>
    </Modal>
  )
}
