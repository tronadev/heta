import { FilePlus2, X } from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import { Button, IconButton, Modal, Textarea, useKeyboardShortcuts } from "../../../ui"

interface BulkAddRedirectDialogProps {
  open: boolean
  onClose: () => void
  onAdd: (text: string) => void
}

export const BulkAddRedirectDialog = ({
  open,
  onClose,
  onAdd
}: BulkAddRedirectDialogProps) => {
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

  // Support Ctrl+Enter (or Cmd+Enter) to submit bulk rules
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
      {/* Header */}
      <div className="relative border-b border-teal-100/80 bg-teal-50/85 px-4 py-3 text-slate-800">
        <IconButton
          className="absolute right-3 top-3 text-slate-400 hover:bg-teal-100 hover:text-slate-700"
          onClick={onClose}
          size="xs"
          title="Close (`)"
          tone="neutral"
          variant="ghost">
          <X className="h-4 w-4" />
        </IconButton>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
            <FilePlus2 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-800">
              Add Multiple Redirect Rules
            </h2>
            <p className="text-[11px] text-slate-500">
              Enter each redirect rule on a new line (fromUrl and toUrl separated by space)
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-2.5 p-4 text-xs">
        <label className="block text-[11px] font-semibold text-slate-700">
          Rules List (fromUrl toUrl)
        </label>
        <Textarea
          autoFocus
          className="h-[180px] font-mono text-xs leading-relaxed p-2.5 bg-white resize-none"
          onChange={(event) => setInputText(event.target.value)}
          placeholder={`old.example.com https://new.example.com\n*.ads.com https://blank.page\nexample.com example.net`}
          value={inputText}
        />
        <p className="text-[11px] text-slate-400">
          Tip: Target URLs without <code>http://</code> or <code>https://</code> will automatically be prefixed with <code>https://</code>.
        </p>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/75 p-3">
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
    </Modal>
  )
}
