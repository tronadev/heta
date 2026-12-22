import {
  ArrowLeft,
  ArrowRight,
  CaseUpper,
  ChevronRight,
  Sparkles,
  Wand2
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import { LocalizedError, resolveLocalizedMessage } from "../../../core"
import { useTranslation } from "../../../core/i18n/react"
import {
  Alert,
  Badge,
  Button,
  Input,
  Modal,
  ModalFooter,
  ModalHeader,
  useKeyboardShortcuts
} from "../../../ui"
import { generateBatchUrls } from "../batchUrlService"

interface PatternImportDialogProps {
  open: boolean
  onClose: () => void
  initialPattern?: string
  initialStartId?: string
  initialEndId?: string
  onImport: (
    urls: string[],
    meta: { pattern: string; startId: string; endId: string }
  ) => void
}

export const PatternImportDialog = ({
  open,
  onClose,
  initialPattern = "",
  initialStartId = "",
  initialEndId = "",
  onImport
}: PatternImportDialogProps) => {
  const { t, tPlural } = useTranslation()
  const [step, setStep] = useState<1 | 2>(1)
  const [pattern, setPattern] = useState("")
  const [startId, setStartId] = useState("")
  const [endId, setEndId] = useState("")
  const [generatedUrls, setGeneratedUrls] = useState<string[]>([])
  const [error, setError] = useState("")

  useEffect(() => {
    if (open) {
      setStep(1)
      setPattern(initialPattern)
      setStartId(initialStartId)
      setEndId(initialEndId)
      setGeneratedUrls([])
      setError("")
    }
  }, [open, initialPattern, initialStartId, initialEndId])

  const handleContinue = useCallback(() => {
    setError("")
    try {
      const urls = generateBatchUrls(pattern, startId, endId)
      if (urls.length === 0) {
        setError(t("batchUrl.patternDialog.noUrlsGenerated"))
        return
      }
      setGeneratedUrls(urls)
      setStep(2)
    } catch (err) {
      if (err instanceof LocalizedError) {
        setError(
          resolveLocalizedMessage(
            err,
            t,
            t("batchUrl.patternDialog.generateFailed")
          )
        )
        return
      }
      setError(
        err instanceof Error
          ? err.message
          : t("batchUrl.patternDialog.generateFailed")
      )
    }
  }, [pattern, startId, endId, t])

  const handleImportAction = useCallback(() => {
    onImport(generatedUrls, { pattern, startId, endId })
    onClose()
  }, [generatedUrls, onImport, pattern, startId, endId, onClose])

  // Support Ctrl+Enter (or Cmd+Enter) to Continue (Step 1) or Import (Step 2)
  useKeyboardShortcuts(
    [
      {
        key: "Enter",
        ctrlOrMeta: true,
        handler: () => {
          if (step === 1) {
            if (pattern.trim() && startId.trim() && endId.trim()) {
              handleContinue()
            }
          } else if (step === 2) {
            if (generatedUrls.length > 0) {
              handleImportAction()
            }
          }
        }
      }
    ],
    { enabled: open }
  )

  const handleShiftRange = () => {
    const s = Number.parseInt(startId, 10)
    const e = Number.parseInt(endId, 10)
    if (!Number.isNaN(s) && !Number.isNaN(e)) {
      const delta = e - s
      setStartId(String(s + delta + 1))
      setEndId(String(e + delta + 1))
    }
  }

  const previewItems =
    generatedUrls.length <= 4
      ? generatedUrls
      : [
          ...generatedUrls.slice(0, 2),
          t("batchUrl.patternDialog.previewMore", {
            count: generatedUrls.length - 4
          }),
          ...generatedUrls.slice(-2)
        ]

  return (
    <Modal className="max-w-[440px]" onClose={onClose} open={open}>
      <ModalHeader
        badge={
          <Badge className="bg-teal-50 text-[10px] font-medium text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
            {step}/2
          </Badge>
        }
        closeAriaLabel={t("common.modal.close")}
        closeTitle={t("common.modal.closeWithKey")}
        description={
          step === 1
            ? t("batchUrl.patternDialog.step1Desc")
            : t("batchUrl.patternDialog.step2Desc")
        }
        icon={<Wand2 className="h-4 w-4" />}
        onClose={onClose}
        title={t("batchUrl.patternDialog.title")}
      />

      {/* Modal Body */}
      <div className="space-y-3.5 p-4 text-xs">
        {step === 1 ? (
          <div className="space-y-3">
            {/* Pattern Input with Fast ID Insert Button */}
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-heta-text-secondary">
                {t("batchUrl.patternDialog.urlPatternLabel")}
              </label>
              <div className="flex gap-1.5">
                <Input
                  className="flex-1 font-mono text-xs"
                  onChange={(event) => setPattern(event.target.value)}
                  placeholder={t("batchUrl.patternDialog.urlPatternPlaceholder")}
                  value={pattern}
                />
                <Button
                  className="shrink-0 px-2 font-mono text-[11px] font-semibold"
                  onClick={() => {
                    if (
                      !pattern.startsWith("https://www.") &&
                      !pattern.startsWith("http://www.")
                    ) {
                      if (pattern.startsWith("https://")) {
                        setPattern((prev) =>
                          prev.replace(/^https:\/\//, "https://www.")
                        )
                      } else if (pattern.startsWith("http://")) {
                        setPattern((prev) =>
                          prev.replace(/^http:\/\//, "http://www.")
                        )
                      } else {
                        setPattern((prev) => `https://www.${prev}`)
                      }
                    }
                  }}
                  size="sm"
                  title={t("batchUrl.patternDialog.prependWwwTitle")}
                  type="button"
                  variant="secondary">
                  <CaseUpper className="h-5 w-5" color="white" />
                </Button>
                <Button
                  className="shrink-0 px-2.5 font-mono font-bold"
                  onClick={() => {
                    if (!pattern.includes("{id}")) {
                      setPattern((prev) => `${prev}{id}`)
                    }
                  }}
                  size="sm"
                  title={t("batchUrl.patternDialog.insertIdTitle")}
                  type="button"
                  variant="secondary">
                  {`{id}`}
                </Button>
              </div>
            </div>

            {/* ID Range Inputs */}
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-heta-text-secondary">
                {t("batchUrl.patternDialog.idRangeLabel")}
              </label>
              <div className="flex items-center gap-1.5">
                <Input
                  className="w-full font-mono text-xs"
                  onChange={(event) => setStartId(event.target.value)}
                  placeholder={t("batchUrl.patternDialog.startIdPlaceholder")}
                  type="number"
                  value={startId}
                />
                <Button
                  className="shrink-0 px-2.5"
                  onClick={handleShiftRange}
                  size="sm"
                  title={t("batchUrl.patternDialog.shiftRangeTitle")}
                  type="button"
                  variant="ghost">
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Input
                  className="w-full font-mono text-xs"
                  onChange={(event) => setEndId(event.target.value)}
                  placeholder={t("batchUrl.patternDialog.endIdPlaceholder")}
                  type="number"
                  value={endId}
                />
              </div>
            </div>

            {error ? <Alert tone="error">{error}</Alert> : null}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-semibold text-heta-text-secondary">
                <Sparkles className="h-3.5 w-3.5 text-heta-accent" />
                <span>{t("batchUrl.patternDialog.previewLabel")}</span>
              </div>
              <Badge className="bg-teal-50 font-bold text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                {tPlural("batchUrl.linkCountBare", generatedUrls.length)}
              </Badge>
            </div>

            <div className="max-h-[160px] space-y-1 overflow-y-auto rounded-lg border border-heta-border bg-heta-surface-subtle/60 p-2.5 font-mono text-[11px] leading-relaxed text-heta-text">
              {previewItems.map((url, idx) => (
                <div className="truncate" key={idx}>
                  {url}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <ModalFooter className="justify-between">
        {step === 1 ? (
          <>
            <Button onClick={onClose} size="sm" variant="ghost">
              {t("common.actions.cancel")}
            </Button>
            <Button
              className="gap-1.5"
              disabled={!pattern.trim() || !startId.trim() || !endId.trim()}
              onClick={handleContinue}
              size="sm"
              title={t("batchUrl.patternDialog.continueTitle")}>
              <span>{t("common.actions.continue")}</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <>
            <Button
              className="gap-1.5"
              onClick={() => setStep(1)}
              size="sm"
              variant="ghost">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t("common.actions.back")}</span>
            </Button>
            <Button
              onClick={handleImportAction}
              size="sm"
              title={t("batchUrl.patternDialog.importTitle")}>
              {t("batchUrl.patternDialog.importButton", {
                count: generatedUrls.length
              })}
            </Button>
          </>
        )}
      </ModalFooter>
    </Modal>
  )
}
