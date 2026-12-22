import { CheckCircle2, Lock, Shield, ShieldAlert } from "lucide-react"

import { useTranslation } from "../../../core/i18n/react"
import { Button, Modal, ModalFooter, ModalHeader } from "../../../ui"

interface FreezeTabInfoDialogProps {
  open: boolean
  onClose: () => void
}

export const FreezeTabInfoDialog = ({
  open,
  onClose
}: FreezeTabInfoDialogProps) => {
  const { t } = useTranslation()

  return (
    <Modal
      className="max-h-[520px] max-w-[460px]"
      onClose={onClose}
      open={open}>
      <ModalHeader
        closeAriaLabel={t("common.modal.close")}
        closeTitle={t("common.modal.closeWithKey")}
        description={t("freezeTab.infoDialog.description")}
        icon={<Shield className="h-4 w-4" />}
        onClose={onClose}
        title={t("freezeTab.infoDialog.title")}
      />

      <div className="flex-1 divide-y divide-heta-border-subtle overflow-y-auto px-4 text-xs text-heta-text-secondary">
        <div className="space-y-1.5 py-3">
          <div className="flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-400">
            <Lock className="h-3.5 w-3.5" />
            <span>{t("freezeTab.infoDialog.freezeTitle")}</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            {t("freezeTab.infoDialog.freezeIntro")}
          </p>
          <ul className="list-inside list-disc space-y-0.5 pl-1 text-[11px] text-heta-muted">
            <li>{t("freezeTab.infoDialog.freezePoint1")}</li>
            <li>{t("freezeTab.infoDialog.freezePoint2")}</li>
            <li>{t("freezeTab.infoDialog.freezePoint3")}</li>
          </ul>
        </div>

        <div className="space-y-1.5 py-3">
          <div className="flex items-center gap-1.5 font-bold text-violet-700 dark:text-violet-400">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>{t("freezeTab.infoDialog.antiTitle")}</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            {t("freezeTab.infoDialog.antiIntro")}
          </p>
          <ul className="list-inside list-disc space-y-0.5 pl-1 text-[11px] text-heta-muted">
            <li>{t("freezeTab.infoDialog.antiPoint1")}</li>
            <li>{t("freezeTab.infoDialog.antiPoint2")}</li>
            <li>{t("freezeTab.infoDialog.antiPoint3")}</li>
          </ul>
        </div>

        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <CheckCircle2 className="h-3.5 w-3.5 text-heta-accent" />
            <span>{t("freezeTab.infoDialog.badgeTitle")}</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            {t("freezeTab.infoDialog.badgeDescription")}
          </p>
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
