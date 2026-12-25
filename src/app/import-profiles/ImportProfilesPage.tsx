import { CheckCircle2, FileJson, Upload, X } from "lucide-react"
import { useEffect, useRef, useState, type DragEvent } from "react"

import {
  APP_ASSETS,
  APP_TABS,
  LocalizedError,
  openPopupWithNavigation,
  resolveLocalizedMessage,
  useTheme
} from "../../core"
import { useTranslation } from "../../core/i18n/react"
import {
  parseImportedProfilesJson,
  type ImportedProfileCandidate
} from "../../features/profiles/profileDomain"
import { importProfilesFromJson } from "../../features/profiles/profileService"
import { Alert, Badge, Button, Card, cn, Textarea } from "../../ui"

export default function ImportProfilesPage() {
  useTheme()
  const { t } = useTranslation()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [rawJson, setRawJson] = useState("")
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [importedCount, setImportedCount] = useState<number | null>(null)
  const [previewProfiles, setPreviewProfiles] = useState<
    ImportedProfileCandidate[] | null
  >(null)

  useEffect(() => {
    document.title = t("profiles.importPage.documentTitle")
  }, [t])

  const formatError = (err: unknown): string => {
    if (err instanceof LocalizedError) {
      return resolveLocalizedMessage(err, t, t("profiles.toasts.invalidJson"))
    }
    if (err instanceof Error && err.message) {
      return err.message
    }
    return t("profiles.toasts.invalidJson")
  }

  const runImport = async (jsonText: string, fileName?: string) => {
    setError(null)
    setImportedCount(null)

    const trimmed = jsonText.trim()
    if (!trimmed) {
      setPreviewProfiles(null)
      setError(t("profiles.toasts.invalidJson"))
      return
    }

    let parsed: ImportedProfileCandidate[]
    try {
      parsed = parseImportedProfilesJson(trimmed)
      setPreviewProfiles(parsed)
    } catch (err) {
      setPreviewProfiles(null)
      setError(formatError(err))
      return
    }

    setBusy(true)
    try {
      const count = await importProfilesFromJson(trimmed)
      setImportedCount(count)
      if (fileName) {
        setSelectedFileName(fileName)
      }
    } catch (err) {
      setError(formatError(err))
    } finally {
      setBusy(false)
    }
  }

  const handleFile = async (file: File) => {
    setSelectedFileName(file.name)
    try {
      const text = await file.text()
      setRawJson(text)
      await runImport(text, file.name)
    } catch (err) {
      setError(formatError(err))
    }
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files?.[0]
    if (file) {
      void handleFile(file)
    }
  }

  const handleOpenProfiles = () => {
    void openPopupWithNavigation({ tabId: APP_TABS.PROFILES })
  }

  return (
    <div className="min-h-screen bg-heta-bg text-heta-text flex items-center justify-center p-6">
      <Card className="w-full max-w-xl p-6 space-y-5 border-heta-border bg-heta-surface shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              alt="Heta"
              className="h-9 w-9 rounded-lg"
              src={APP_ASSETS.APP_ICON}
            />
            <div>
              <h1 className="text-base font-bold text-heta-text">
                {t("profiles.header.importTitle")}
              </h1>
              <p className="text-xs text-heta-text-muted mt-0.5">
                {t("profiles.title")} · Heta
              </p>
            </div>
          </div>

          <Button
            aria-label={t("common.actions.close")}
            onClick={() => window.close()}
            size="sm"
            title={t("common.actions.close")}
            type="button"
            variant="ghost">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div
          aria-label={t("profiles.importPage.dropzoneAria")}
          className={cn(
            "rounded-xl border border-dashed p-6 text-center transition-colors cursor-pointer",
            isDragging
              ? "border-heta-primary bg-heta-primary/5"
              : "border-heta-border bg-heta-surface-subtle hover:border-heta-primary/60"
          )}
          onClick={() => fileInputRef.current?.click()}
          onDragLeave={() => setIsDragging(false)}
          onDragOver={(event) => {
            event.preventDefault()
            setIsDragging(true)
          }}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault()
              fileInputRef.current?.click()
            }
          }}>
          <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-heta-primary/10 text-heta-primary">
            {selectedFileName ? (
              <FileJson className="h-5 w-5" />
            ) : (
              <Upload className="h-5 w-5" />
            )}
          </div>
          <p className="text-sm font-semibold text-heta-text">
            {selectedFileName ?? t("profiles.header.importTitle")}
          </p>
          <p className="mt-1 text-xs text-heta-text-muted">
            {t("profiles.importPage.dropzoneHint")}
          </p>
        </div>
        <input
          accept=".json,application/json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) {
              void handleFile(file)
            }
            if (event.target) {
              event.target.value = ""
            }
          }}
          ref={fileInputRef}
          type="file"
        />

        {error ? (
          <Alert tone="error">
            <span className="text-xs font-medium">{error}</span>
          </Alert>
        ) : null}

        {importedCount !== null ? (
          <Alert tone="success">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  {t("profiles.toasts.imported", { count: importedCount })}
                </span>
              </div>
              {previewProfiles && previewProfiles.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {previewProfiles.map((profile, idx) => (
                    <Badge key={`${profile.name}-${idx}`}>
                      {profile.name}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>
          </Alert>
        ) : null}

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              className="text-xs font-semibold text-heta-text-muted"
              htmlFor="import-profiles-json">
              JSON
            </label>
            {rawJson ? (
              <button
                className="text-[11px] font-medium text-heta-text-muted hover:text-heta-text"
                onClick={() => {
                  setRawJson("")
                  setSelectedFileName(null)
                  setError(null)
                  setImportedCount(null)
                  setPreviewProfiles(null)
                }}
                type="button">
                {t("common.actions.clear")}
              </button>
            ) : null}
          </div>
          <Textarea
            className="min-h-[140px] font-mono text-xs"
            id="import-profiles-json"
            onChange={(event) => {
              setRawJson(event.target.value)
              setSelectedFileName(null)
              setError(null)
              setImportedCount(null)
            }}
            placeholder='{"name": "My Profile", "data": { ... }}'
            value={rawJson}
          />
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <Button
            onClick={handleOpenProfiles}
            size="sm"
            type="button"
            variant="secondary">
            {t("profiles.title")}
          </Button>

          <Button
            disabled={busy || !rawJson.trim()}
            onClick={() => void runImport(rawJson)}
            size="sm"
            type="button">
            <Upload className="h-3.5 w-3.5 mr-1.5" />
            <span>{t("profiles.header.importTitle")}</span>
          </Button>
        </div>
      </Card>
    </div>
  )
}
