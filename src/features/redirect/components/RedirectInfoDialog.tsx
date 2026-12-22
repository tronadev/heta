import { ArrowRightLeft, CheckCircle2, HelpCircle, Sparkles } from "lucide-react"

import { useTranslation } from "../../../core/i18n/react"
import { Button, Modal, ModalFooter, ModalHeader } from "../../../ui"

interface RedirectInfoDialogProps {
  open: boolean
  onClose: () => void
}

export const RedirectInfoDialog = ({
  open,
  onClose
}: RedirectInfoDialogProps) => {
  const { t } = useTranslation()

  return (
    <Modal
      className="max-h-[520px] max-w-[460px]"
      onClose={onClose}
      open={open}>
      <ModalHeader
        closeAriaLabel={t("common.modal.close")}
        closeTitle={t("common.modal.closeWithKey")}
        description={t("redirect.infoDialog.description")}
        icon={<ArrowRightLeft className="h-4 w-4" />}
        onClose={onClose}
        title={t("redirect.infoDialog.title")}
      />

      <div className="flex-1 divide-y divide-heta-border-subtle overflow-y-auto px-4 text-xs text-heta-text-secondary">
        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <HelpCircle className="h-3.5 w-3.5 text-heta-accent" />
            <span>{t("common.dialog.usefulFor")}</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 pl-1">
            <li>{t("redirect.infoDialog.useful1")}</li>
            <li>{t("redirect.infoDialog.useful2")}</li>
            <li>{t("redirect.infoDialog.useful3")}</li>
            <li>{t("redirect.infoDialog.useful4")}</li>
          </ul>
        </div>

        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <CheckCircle2 className="h-3.5 w-3.5 text-heta-accent" />
            <span>{t("common.dialog.howToUse")}</span>
          </div>
          <ol className="list-inside list-decimal space-y-0.5 pl-1">
            <li>{t("redirect.infoDialog.step1")}</li>
            <li>{t("redirect.infoDialog.step2")}</li>
            <li>{t("redirect.infoDialog.step3")}</li>
            <li>{t("redirect.infoDialog.step4")}</li>
          </ol>
        </div>

        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <Sparkles className="h-3.5 w-3.5 text-heta-accent" />
            <span>{t("common.dialog.features")}</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 pl-1">
            <li>{t("redirect.infoDialog.feature1")}</li>
            <li>{t("redirect.infoDialog.feature2")}</li>
            <li>{t("redirect.infoDialog.feature3")}</li>
            <li>{t("redirect.infoDialog.feature4")}</li>
          </ul>
        </div>
      </div>

      <ModalFooter>
        <Button onClick={onClose} size="sm" variant="ghost">
          {t("common.actions.close")}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
