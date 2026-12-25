import { FolderTree, Globe, Hash, Link, Lock, Radio } from "lucide-react"
import type { ReactNode } from "react"

import { useTranslation } from "../../../core/i18n/react"
import { cn, Input } from "../../../ui"
import type { UrlValidationField } from "../types"

interface UrlComponentsFormProps {
  currentUrl: string
  currentUrlError: string | null
  scheme: string
  host: string
  port: string
  path: string
  fragment: string
  invalidField: UrlValidationField
  buildError: string | null
  queryParamsSlot: ReactNode
  onCurrentUrlChange: (value: string) => void
  onSchemeChange: (value: string) => void
  onHostChange: (value: string) => void
  onPortChange: (value: string) => void
  onPathChange: (value: string) => void
  onFragmentChange: (value: string) => void
}

const errorBorderClass =
  "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20"

export const UrlComponentsForm = ({
  currentUrl,
  currentUrlError,
  scheme,
  host,
  port,
  path,
  fragment,
  invalidField,
  buildError,
  queryParamsSlot,
  onCurrentUrlChange,
  onSchemeChange,
  onHostChange,
  onPortChange,
  onPathChange,
  onFragmentChange
}: UrlComponentsFormProps) => {
  const { t } = useTranslation()
  const showFieldError =
    invalidField === "scheme" ||
    invalidField === "host" ||
    invalidField === "port"

  return (
    <>
      <div className="space-y-1">
        <label
          className="flex items-center gap-1.5 text-[11px] font-semibold text-heta-text-secondary"
          htmlFor="url-editor-current-url">
          <Link className="h-3.5 w-3.5 text-heta-muted" />
          <span>{t("urlEditor.form.currentUrl")}</span>
        </label>
        <Input
          aria-invalid={Boolean(currentUrlError)}
          className={cn(
            "h-8 font-mono text-xs",
            currentUrlError && errorBorderClass
          )}
          id="url-editor-current-url"
          onChange={(event) => onCurrentUrlChange(event.target.value)}
          placeholder={t("urlEditor.form.currentUrlPlaceholder")}
          value={currentUrl}
        />
        {currentUrlError ? (
          <p className="text-[11px] text-rose-600 dark:text-rose-400">
            {currentUrlError}
          </p>
        ) : null}
      </div>

      <div className="space-y-1">
        <div className="grid grid-cols-12 gap-1.5">
          <div className="col-span-3 space-y-1">
            <label
              className="flex items-center gap-1 text-[11px] font-semibold text-heta-text-secondary"
              htmlFor="url-editor-scheme">
              <Lock className="h-3 w-3 text-heta-muted" />
              <span>{t("urlEditor.form.scheme")}</span>
            </label>
            <Input
              aria-invalid={invalidField === "scheme"}
              className={cn(
                "h-8 px-2 font-mono text-xs",
                invalidField === "scheme" && errorBorderClass
              )}
              id="url-editor-scheme"
              onChange={(event) => onSchemeChange(event.target.value)}
              placeholder={t("urlEditor.form.schemePlaceholder")}
              value={scheme}
            />
          </div>

          <div className="col-span-6 space-y-1">
            <label
              className="flex items-center gap-1 text-[11px] font-semibold text-heta-text-secondary"
              htmlFor="url-editor-host">
              <Globe className="h-3 w-3 text-heta-muted" />
              <span>{t("urlEditor.form.host")}</span>
            </label>
            <Input
              aria-invalid={invalidField === "host"}
              className={cn(
                "h-8 px-2 font-mono text-xs",
                invalidField === "host" && errorBorderClass
              )}
              id="url-editor-host"
              onChange={(event) => onHostChange(event.target.value)}
              placeholder={t("urlEditor.form.hostPlaceholder")}
              value={host}
            />
          </div>

          <div className="col-span-3 space-y-1">
            <label
              className="flex items-center gap-1 text-[11px] font-semibold text-heta-text-secondary"
              htmlFor="url-editor-port">
              <Radio className="h-3 w-3 text-heta-muted" />
              <span>{t("urlEditor.form.port")}</span>
            </label>
            <Input
              aria-invalid={invalidField === "port"}
              className={cn(
                "h-8 px-2 font-mono text-xs",
                invalidField === "port" && errorBorderClass
              )}
              id="url-editor-port"
              onChange={(event) => onPortChange(event.target.value)}
              placeholder={t("urlEditor.form.portPlaceholder")}
              value={port}
            />
          </div>
        </div>
        {showFieldError && buildError ? (
          <p className="text-[11px] text-rose-600 dark:text-rose-400">
            {buildError}
          </p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label
          className="flex items-center gap-1.5 text-[11px] font-semibold text-heta-text-secondary"
          htmlFor="url-editor-path">
          <FolderTree className="h-3.5 w-3.5 text-heta-muted" />
          <span>{t("urlEditor.form.path")}</span>
        </label>
        <Input
          className="h-8 font-mono text-xs"
          id="url-editor-path"
          onChange={(event) => onPathChange(event.target.value)}
          placeholder={t("urlEditor.form.pathPlaceholder")}
          value={path}
        />
      </div>

      {queryParamsSlot}

      <div className="space-y-1">
        <label
          className="flex items-center gap-1.5 text-[11px] font-semibold text-heta-text-secondary"
          htmlFor="url-editor-fragment">
          <Hash className="h-3.5 w-3.5 text-heta-muted" />
          <span>{t("urlEditor.form.fragment")}</span>
        </label>
        <Input
          className="h-8 font-mono text-xs"
          id="url-editor-fragment"
          onChange={(event) => onFragmentChange(event.target.value)}
          placeholder={t("urlEditor.form.fragmentPlaceholder")}
          value={fragment}
        />
      </div>
    </>
  )
}
