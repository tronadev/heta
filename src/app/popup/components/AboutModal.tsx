import {
  ExternalLink,
  FileText,
  Globe,
  History,
  ShieldCheck
} from "lucide-react"
import { useMemo } from "react"

import {
  APP_ASSETS,
  ATTRIBUTIONS,
  getDeclaredManifestPermissions,
  PROJECT_LINKS
} from "../../../core"
import { useTranslation } from "../../../core/i18n/react"
import { Badge, Button, Modal, ModalFooter, ModalHeader } from "../../../ui"

interface AboutModalProps {
  open: boolean
  onClose: () => void
}

export const AboutModal = ({ open, onClose }: AboutModalProps) => {
  const { t, tPlural } = useTranslation()

  const declaredPermissions = useMemo(
    () => getDeclaredManifestPermissions(),
    []
  )
  const permissionCount =
    declaredPermissions.required.length + declaredPermissions.optional.length

  return (
    <Modal
      className="max-h-[530px] max-w-[470px]"
      onClose={onClose}
      open={open}>
      <ModalHeader
        badge={
          <a
            aria-label={t("app.about.viewChangelog")}
            className="inline-flex rounded-full transition hover:opacity-80"
            href={PROJECT_LINKS.CHANGELOG}
            rel="noopener noreferrer"
            target="_blank"
            title={t("app.about.viewChangelog")}>
            <Badge className="bg-teal-50 font-mono text-[9.5px] text-teal-700 hover:bg-teal-100 dark:bg-teal-500/15 dark:text-teal-300 dark:hover:bg-teal-500/25">
              v{PROJECT_LINKS.VERSION}
            </Badge>
          </a>
        }
        closeAriaLabel={t("common.modal.close")}
        closeTitle={t("common.modal.closeWithKeys")}
        description={t("app.aboutSubtitle")}
        icon={
          <img
            alt={t("app.brand")}
            className="h-8 w-8 rounded-lg"
            src={APP_ASSETS.APP_ICON}
          />
        }
        onClose={onClose}
        title={t("app.name")}
      />

      {/* Flat divided body */}
      <div className="flex-1 divide-y divide-heta-border overflow-y-auto px-4 text-xs text-heta-text-secondary">
        {/* About */}
        <section className="space-y-1.5 py-3.5">
          <p className="leading-relaxed">{t("app.description")}</p>
          <p className="text-[11px] text-heta-muted">
            {t("app.about.author")}{" "}
            <strong className="font-semibold text-heta-text-secondary">
              {PROJECT_LINKS.AUTHOR}
            </strong>{" "}
            • {t("app.about.license")}{" "}
            <strong className="font-semibold text-heta-text-secondary">
              {PROJECT_LINKS.LICENSE}
            </strong>
          </p>
        </section>

        {/* Links */}
        <section className="space-y-2 py-3.5">
          <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-heta-muted">
            {t("app.about.linksTitle")}
          </h3>

          <div className="grid grid-cols-2 gap-1.5">
            <a
              className="flex items-center gap-2 rounded-lg border border-heta-border px-2.5 py-1.5 font-medium text-heta-text-secondary transition hover:border-teal-500/40 hover:bg-heta-primary-soft hover:text-heta-accent"
              href={PROJECT_LINKS.GITHUB}
              rel="noopener noreferrer"
              target="_blank">
              <svg
                className="h-3.5 w-3.5 shrink-0 fill-current"
                viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              <span className="truncate text-xs">
                {t("app.about.sourceCode")}
              </span>
              <ExternalLink className="ml-auto h-3 w-3 shrink-0 opacity-50" />
            </a>

            <a
              className="flex items-center gap-2 rounded-lg border border-heta-border px-2.5 py-1.5 font-medium text-heta-text-secondary transition hover:border-teal-500/40 hover:bg-heta-primary-soft hover:text-heta-accent"
              href={PROJECT_LINKS.HOMEPAGE}
              rel="noopener noreferrer"
              target="_blank">
              <Globe className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
              <span className="truncate text-xs">{t("app.about.homePage")}</span>
              <ExternalLink className="ml-auto h-3 w-3 shrink-0 opacity-50" />
            </a>

            <a
              className="flex items-center gap-2 rounded-lg border border-heta-border px-2.5 py-1.5 font-medium text-heta-text-secondary transition hover:border-teal-500/40 hover:bg-heta-primary-soft hover:text-heta-accent"
              href={PROJECT_LINKS.TERMS}
              rel="noopener noreferrer"
              target="_blank">
              <FileText className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <span className="truncate text-xs">{t("app.about.terms")}</span>
              <ExternalLink className="ml-auto h-3 w-3 shrink-0 opacity-50" />
            </a>

            <a
              className="flex items-center gap-2 rounded-lg border border-heta-border px-2.5 py-1.5 font-medium text-heta-text-secondary transition hover:border-teal-500/40 hover:bg-heta-primary-soft hover:text-heta-accent"
              href={PROJECT_LINKS.PRIVACY}
              rel="noopener noreferrer"
              target="_blank">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
              <span className="truncate text-xs">{t("app.about.privacy")}</span>
              <ExternalLink className="ml-auto h-3 w-3 shrink-0 opacity-50" />
            </a>

            <a
              className="col-span-2 flex items-center gap-2 rounded-lg border border-heta-border px-2.5 py-1.5 font-medium text-heta-text-secondary transition hover:border-teal-500/40 hover:bg-heta-primary-soft hover:text-heta-accent"
              href={PROJECT_LINKS.CHANGELOG}
              rel="noopener noreferrer"
              target="_blank">
              <History className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
              <span className="truncate text-xs">
                {t("app.about.changelog")}
              </span>
              <ExternalLink className="ml-auto h-3 w-3 shrink-0 opacity-50" />
            </a>
          </div>
        </section>

        {/* Compact Permissions */}
        {permissionCount > 0 || declaredPermissions.hosts.length > 0 ? (
          <section className="space-y-2 py-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-heta-muted">
                {t("app.about.permissionsTitle")}
              </h3>
              <span className="text-[10px] text-heta-muted">
                {permissionCount}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {declaredPermissions.required.map((perm) => (
                <span
                  className="rounded border border-heta-border bg-heta-surface-subtle px-1.5 py-0.5 font-mono text-[10px] text-heta-text-secondary"
                  key={`req-${perm}`}>
                  {perm}
                </span>
              ))}
              {declaredPermissions.optional.map((perm) => (
                <span
                  className="rounded border border-dashed border-heta-border bg-heta-surface-subtle px-1.5 py-0.5 font-mono text-[10px] text-heta-muted"
                  key={`opt-${perm}`}>
                  {perm} ({t("app.about.permissionsOptional")})
                </span>
              ))}
            </div>

            {declaredPermissions.hosts.length > 0 ? (
              <p className="text-[10.5px] leading-tight text-heta-muted">
                {t("app.about.permissionsHosts")}{" "}
                <span className="font-mono text-[10px] text-heta-text-secondary">
                  {declaredPermissions.hosts.join(", ")}
                </span>
              </p>
            ) : null}
          </section>
        ) : null}

        {/* Flat Open Source Attributions */}
        <section className="py-3.5">
          <div className="mb-1 flex items-center justify-between">
            <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-heta-muted">
              {t("app.about.attributionsTitle")}
            </h3>
            <span className="text-[10px] text-heta-muted">
              {tPlural("app.about.libraryCount", ATTRIBUTIONS.length)}
            </span>
          </div>

          <div className="divide-y divide-heta-border-subtle">
            {ATTRIBUTIONS.map((lib) => (
              <a
                className="group block py-2 transition hover:text-heta-accent"
                href={lib.url}
                key={lib.name}
                rel="noopener noreferrer"
                target="_blank">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-heta-text group-hover:text-heta-accent">
                    {lib.name}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="rounded bg-heta-surface-subtle px-1.5 py-0.5 font-mono text-[9px] text-heta-muted">
                      {lib.version}
                    </span>
                    <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[9px] font-medium text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                      {lib.license}
                    </span>
                  </div>
                </div>
                <p className="mt-0.5 text-[10.5px] leading-tight text-heta-muted">
                  {lib.description}
                </p>
              </a>
            ))}
          </div>
        </section>
      </div>

      <ModalFooter>
        <Button onClick={onClose} size="sm" variant="ghost">
          {t("common.actions.close")}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
