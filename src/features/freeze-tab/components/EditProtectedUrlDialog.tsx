import { Globe, Pencil } from "lucide-react"
import { useEffect, useState } from "react"

import {
  normalizeFreezeTargetUrl,
  resolveLocalizedMessage,
  type FreezeEntry,
  type FreezeOperationResult
} from "../../../core"
import { useTranslation } from "../../../core/i18n/react"
import {
  Button,
  Checkbox,
  Input,
  Modal,
  ModalFooter,
  ModalHeader,
  useToast
} from "../../../ui"

interface EditProtectedUrlDialogProps {
  open: boolean
  entry: FreezeEntry | null
  onClose: () => void
  onSave: (
    tabId: number,
    newUrl: string,
    navigate: boolean
  ) => Promise<FreezeOperationResult<FreezeEntry>>
}

export const EditProtectedUrlDialog = ({
  open,
  entry,
  onClose,
  onSave
}: EditProtectedUrlDialogProps) => {
  const { t } = useTranslation()
  const [url, setUrl] = useState("")
  const [navigate, setNavigate] = useState(true)
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  useEffect(() => {
    if (open && entry) {
      setUrl(entry.lockedUrl)
      setNavigate(true)
    }
  }, [open, entry])

  const handleSave = async () => {
    if (!entry || saving) return

    const normalizedUrl = normalizeFreezeTargetUrl(url)
    if (!normalizedUrl) {
      toast.error(t("freezeTab.editDialog.invalidUrl"))
      return
    }

    setSaving(true)
    try {
      const result = await onSave(entry.tabId, normalizedUrl, navigate)
      if (result.success) {
        onClose()
      } else {
        toast.error(
          resolveLocalizedMessage(
            result,
            t,
            t("freezeTab.editDialog.updateFailed")
          )
        )
      }
    } catch {
      toast.error(t("freezeTab.editDialog.updateFailed"))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      className="max-h-[420px] max-w-[440px]"
      onClose={onClose}
      open={open}>
      <ModalHeader
        closeAriaLabel={t("common.modal.close")}
        closeTitle={t("common.modal.closeWithKey")}
        description={
          entry?.title
            ? t("freezeTab.editDialog.descriptionWithTitle", {
                title: entry.title
              })
            : t("freezeTab.editDialog.descriptionFallback")
        }
        icon={<Pencil className="h-4 w-4" />}
        onClose={onClose}
        title={t("freezeTab.editDialog.title")}
      />

      <div className="space-y-3 p-4 text-xs text-heta-text-secondary">
        <div className="space-y-1.5">
          <label
            className="block text-xs font-semibold text-heta-text"
            htmlFor="heta-edit-protected-url-input">
            {t("freezeTab.editDialog.lockedUrlLabel")}
          </label>
          <div className="relative">
            <Input
              autoFocus
              className="h-9 pr-8 font-mono text-xs"
              id="heta-edit-protected-url-input"
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && url.trim() && !saving) {
                  void handleSave()
                }
              }}
              placeholder={t("freezeTab.editDialog.urlPlaceholder")}
              value={url}
            />
            <Globe className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-heta-muted" />
          </div>
          <p className="text-[10.5px] text-heta-muted">
            {t("freezeTab.editDialog.urlHint")}
          </p>
        </div>
      </div>

      <ModalFooter className="justify-between">
        <Checkbox
          checked={navigate}
          label={t("freezeTab.editDialog.navigateCheckbox")}
          onChange={(e) => setNavigate(e.target.checked)}
        />
        <div className="flex items-center gap-2">
          <Button
            disabled={saving}
            onClick={onClose}
            size="sm"
            variant="ghost">
            {t("common.actions.cancel")}
          </Button>
          <Button
            disabled={saving || !url.trim()}
            onClick={() => void handleSave()}
            size="sm">
            {saving
              ? t("common.states.saving")
              : t("freezeTab.editDialog.saveUrl")}
          </Button>
        </div>
      </ModalFooter>
    </Modal>
  )
}
