import { CheckCircle2, Globe, HelpCircle, Shield } from "lucide-react"

import { useTranslation } from "../../../core/i18n/react"
import { Button, Modal, ModalFooter, ModalHeader } from "../../../ui"

interface BlockSiteInfoDialogProps {
  open: boolean
  onClose: () => void
}

export const BlockSiteInfoDialog = ({
  open,
  onClose
}: BlockSiteInfoDialogProps) => {
  const { t } = useTranslation()

  return (
    <Modal
      className="max-h-[520px] max-w-[460px]"
      onClose={onClose}
      open={open}>
      <ModalHeader
        closeAriaLabel={t("common.modal.close")}
        closeTitle={t("common.modal.closeWithKey")}
        description={t("blockSite.infoDialog.description")}
        icon={<Shield className="h-4 w-4" />}
        onClose={onClose}
        title={t("blockSite.infoDialog.title")}
      />

      <div className="flex-1 divide-y divide-heta-border-subtle overflow-y-auto px-4 text-xs text-heta-text-secondary">
        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <HelpCircle className="h-3.5 w-3.5 text-heta-accent" />
            <span>{t("common.dialog.usefulFor")}</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 pl-1">
            <li>{t("blockSite.infoDialog.useful1")}</li>
            <li>{t("blockSite.infoDialog.useful2")}</li>
            <li>{t("blockSite.infoDialog.useful3")}</li>
            <li>{t("blockSite.infoDialog.useful4")}</li>
          </ul>
        </div>

        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <CheckCircle2 className="h-3.5 w-3.5 text-heta-accent" />
            <span>{t("common.dialog.howToUse")}</span>
          </div>
          <ol className="list-inside list-decimal space-y-0.5 pl-1">
            <li>{t("blockSite.infoDialog.step1")}</li>
            <li>{t("blockSite.infoDialog.step2")}</li>
            <li>{t("blockSite.infoDialog.step3")}</li>
            <li>{t("blockSite.infoDialog.step4")}</li>
          </ol>
        </div>

        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <Globe className="h-3.5 w-3.5 text-heta-accent" />
            <span>{t("common.dialog.features")}</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 pl-1">
            <li>{t("blockSite.infoDialog.feature1")}</li>
            <li>{t("blockSite.infoDialog.feature2")}</li>
            <li>{t("blockSite.infoDialog.feature3")}</li>
            <li>{t("blockSite.infoDialog.feature4")}</li>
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
