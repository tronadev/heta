import { ExternalLink } from "lucide-react"
import { useCallback, useMemo } from "react"

import {
  Button,
  CopyButton,
  useConfirm,
  useDialog,
  useKeyboardShortcuts,
  useToast,
  useTransientFlag
} from "../../ui"
import { UrlComponentsForm } from "./components/UrlComponentsForm"
import { UrlEditorHeader } from "./components/UrlEditorHeader"
import { UrlEditorInfoDialog } from "./components/UrlEditorInfoDialog"
import { UrlPreviewBox } from "./components/UrlPreviewBox"
import { UrlQueryParamsSection } from "./components/UrlQueryParamsSection"
import { useUrlEditor } from "./hooks/useUrlEditor"

export const UrlEditorFeature = () => {
  const {
    currentUrl,
    currentUrlError,
    scheme,
    host,
    port,
    path,
    fragment,
    queryParams,
    isPinned,
    previewUrl,
    buildError,
    invalidField,
    cleanResult,
    setScheme,
    setHost,
    setPort,
    setPath,
    setFragment,
    handleCurrentUrlChange,
    reloadActiveTab,
    updateQueryKey,
    updateQueryValue,
    addQueryRow,
    removeQueryRow,
    clearAllQueryRows,
    cleanUrl,
    togglePin,
    copyPreview,
    applyToActiveTab
  } = useUrlEditor()

  const toast = useToast()
  const confirm = useConfirm()
  const infoDialog = useDialog()
  const [copied, triggerCopied] = useTransientFlag(1800)
  const [reloaded, triggerReloaded] = useTransientFlag(1200)

  const handleReload = useCallback(async () => {
    const result = await reloadActiveTab()
    if (result.loaded) {
      triggerReloaded()
    } else {
      toast.error("No active tab URL to reload.")
    }
  }, [reloadActiveTab, toast, triggerReloaded])

  const handleClean = useCallback(() => {
    const result = cleanUrl()
    if (!result) return

    const details: string[] = []
    if (result.unwrappedFrom) {
      details.push(`unwrapped ${result.unwrappedFrom}`)
    }
    if (result.pathCleaned) {
      details.push("cleaned path")
    }
    if (result.removedParamCount > 0) {
      details.push(
        `removed ${result.removedParamCount} tracking param${result.removedParamCount === 1 ? "" : "s"}`
      )
    }

    toast.success(`Cleaned URL: ${details.join(", ")}.`)
  }, [cleanUrl, toast])

  const handleClearAllParams = useCallback(async () => {
    if (queryParams.length === 0) return

    const ok = await confirm({
      title: "Clear all parameters?",
      description: `Remove all ${queryParams.length} query parameter${queryParams.length > 1 ? "s" : ""}? This cannot be undone.`,
      confirmLabel: "Clear All",
      variant: "danger",
      defaultFocus: "cancel"
    })

    if (ok) {
      clearAllQueryRows()
    }
  }, [clearAllQueryRows, confirm, queryParams.length])

  const handleTogglePin = useCallback(() => {
    void togglePin().then((saved) => {
      if (!saved) {
        toast.error("Failed to save preview pin preference.")
      }
    })
  }, [toast, togglePin])

  const handleCopy = useCallback(async () => {
    if (!previewUrl) return
    const ok = await copyPreview()
    if (ok) {
      triggerCopied()
    } else {
      toast.error("Failed to copy URL.")
    }
  }, [copyPreview, previewUrl, toast, triggerCopied])

  const handleApply = useCallback(async () => {
    const result = await applyToActiveTab()
    if (result.success) {
      toast.success(result.message)
    } else {
      toast.error(result.message)
    }
  }, [applyToActiveTab, toast])

  const shortcuts = useMemo(
    () => [
      {
        key: "Enter",
        ctrlOrMeta: true,
        handler: () => {
          void handleApply()
        }
      }
    ],
    [handleApply]
  )

  useKeyboardShortcuts(shortcuts, { enabled: !infoDialog.open })

  return (
    <div className="flex h-full flex-col space-y-2">
      <UrlEditorHeader
        cleanResult={cleanResult}
        onClean={handleClean}
        onOpenInfo={infoDialog.onOpen}
        onReload={() => {
          void handleReload()
        }}
        paramCount={queryParams.length}
        reloaded={reloaded}
      />

      <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto border-t border-heta-border pt-2.5">
        <UrlComponentsForm
          buildError={buildError}
          currentUrl={currentUrl}
          currentUrlError={currentUrlError}
          fragment={fragment}
          host={host}
          invalidField={invalidField}
          onCurrentUrlChange={handleCurrentUrlChange}
          onFragmentChange={setFragment}
          onHostChange={setHost}
          onPathChange={setPath}
          onPortChange={setPort}
          onSchemeChange={setScheme}
          path={path}
          port={port}
          queryParamsSlot={
            <UrlQueryParamsSection
              onAdd={addQueryRow}
              onClearAll={() => {
                void handleClearAllParams()
              }}
              onKeyChange={updateQueryKey}
              onRemove={removeQueryRow}
              onValueChange={updateQueryValue}
              queryParams={queryParams}
            />
          }
          scheme={scheme}
        />

        {!isPinned ? (
          <UrlPreviewBox
            error={buildError}
            isPinned={false}
            onTogglePin={handleTogglePin}
            previewUrl={previewUrl}
          />
        ) : null}
      </div>

      <div className="shrink-0 space-y-2 border-t border-heta-border pt-2">
        {isPinned ? (
          <UrlPreviewBox
            error={buildError}
            isPinned={true}
            onTogglePin={handleTogglePin}
            previewUrl={previewUrl}
          />
        ) : null}

        <div className="flex items-center gap-2">
          <CopyButton
            className="h-8 flex-1 gap-1.5 font-semibold"
            copied={copied}
            copiedIconClassName="text-emerald-600 dark:text-emerald-400"
            disabled={!previewUrl}
            iconClassName="text-heta-muted"
            label="Copy Preview"
            onClick={() => {
              void handleCopy()
            }}
            variant="ghost"
          />

          <Button
            className="h-8 flex-1 gap-1.5 font-semibold"
            disabled={!previewUrl}
            onClick={() => {
              void handleApply()
            }}
            size="sm"
            title="Apply to Active Tab (Ctrl+Enter)"
            type="button">
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Apply to Tab</span>
          </Button>
        </div>
      </div>

      <UrlEditorInfoDialog
        onClose={infoDialog.onClose}
        open={infoDialog.open}
      />
    </div>
  )
}
