import { FilePlus2 } from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import {
  Button,
  Checkbox,
  Modal,
  ModalFooter,
  ModalHeader,
  Textarea,
  useKeyboardShortcuts
} from "../../../ui"

interface BulkAddRedirectDialogProps {
  open: boolean
  onClose: () => void
  onAdd: (text: string, preservePath: boolean) => void
}

export const BulkAddRedirectDialog = ({
  open,
  onClose,
  onAdd
}: BulkAddRedirectDialogProps) => {
  const [inputText, setInputText] = useState("")
  const [preservePath, setPreservePath] = useState(false)

  useEffect(() => {
    if (open) {
      setInputText("")
      setPreservePath(false)
    }
  }, [open])

  const handleConfirm = useCallback(() => {
    if (!inputText.trim()) return
    onAdd(inputText, preservePath)
    onClose()
  }, [inputText, onAdd, onClose, preservePath])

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
    <Modal className="max-w-[460px]" onClose={onClose} open={open}>
      <ModalHeader
        closeTitle="Close (`)"
        description="Enter each redirect rule on a new line (fromUrl and toUrl separated by space)"
        icon={<FilePlus2 className="h-4 w-4" />}
        onClose={onClose}
        title="Add Multiple Redirect Rules"
      />

      <div className="space-y-2.5 p-4 text-xs">
        <label className="block text-[11px] font-semibold text-heta-text-secondary">
          Rules List (fromUrl toUrl)
        </label>
        <Textarea
          autoFocus
          className="h-[180px] resize-none p-2.5 font-mono text-xs leading-relaxed"
          onChange={(event) => setInputText(event.target.value)}
          placeholder={`old.example.com https://new.example.com\n*.ads.com https://blank.page\nexample.com example.net`}
          value={inputText}
        />
        <p className="text-[11px] text-heta-muted">
          Tip: Target URLs without <code>http://</code> or{" "}
          <code>https://</code> will automatically be prefixed with{" "}
          <code>https://</code>.
        </p>
      </div>

      <ModalFooter className="justify-between">
        <Checkbox
          checked={preservePath}
          label="Keep path & query"
          onChange={(event) => setPreservePath(event.target.checked)}
        />
        <div className="flex items-center gap-2">
          <Button onClick={onClose} size="sm" variant="ghost">
            Cancel
          </Button>
          <Button
            disabled={!inputText.trim()}
            onClick={handleConfirm}
            size="sm"
            title="Add Rules (Ctrl+Enter)">
            Add Rules
          </Button>
        </div>
      </ModalFooter>
    </Modal>
  )
}
