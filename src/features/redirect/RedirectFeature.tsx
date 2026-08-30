import { useState } from "react"

import { applyRedirectRules, type RedirectRule } from "../../core"
import { Alert, Badge, Button, Input, Section, Textarea } from "../../ui"
import {
  createRedirectRule,
  parseBulkRedirectRules,
  validateRedirectRule
} from "./redirectService"

interface RedirectFeatureProps {
  value: RedirectRule[]
  onChange: (rules: RedirectRule[]) => void | Promise<void>
}

export const RedirectFeature = ({ value, onChange }: RedirectFeatureProps) => {
  const [fromUrl, setFromUrl] = useState("")
  const [toUrl, setToUrl] = useState("")
  const [bulkText, setBulkText] = useState("")
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  const update = (nextRules: RedirectRule[]) => {
    void onChange(nextRules)
  }

  const handleAdd = () => {
    const validation = validateRedirectRule(fromUrl, toUrl, value)
    if (!validation.valid || !validation.fromUrl || !validation.toUrl) {
      setMessage("")
      setError(validation.error ?? "Invalid rule.")
      return
    }

    update([...value, createRedirectRule(validation.fromUrl, validation.toUrl)])
    setFromUrl("")
    setToUrl("")
    setError("")
    setMessage("Redirect rule added to local list.")
  }

  const handleBulkAdd = () => {
    const rows = parseBulkRedirectRules(bulkText)
    if (rows.length === 0) {
      setError("Bulk input is empty.")
      return
    }

    const next = [...value]
    let success = 0
    let failed = 0

    rows.forEach((row) => {
      const validation = validateRedirectRule(row.from, row.to, next)
      if (validation.valid && validation.fromUrl && validation.toUrl) {
        next.push(createRedirectRule(validation.fromUrl, validation.toUrl))
        success += 1
      } else {
        failed += 1
      }
    })

    update(next)
    setBulkText("")
    setError("")
    setMessage(`Bulk add done: ${success} success, ${failed} skipped.`)
  }

  const handleApplyRules = async () => {
    const result = await applyRedirectRules(value)
    if (result.success) {
      setError("")
      setMessage(result.message)
      return
    }

    setMessage("")
    setError(result.message)
  }

  return (
    <Section
      actions={<Badge>{value.length} rules</Badge>}
      description="Define redirect patterns and push them to dynamic browser rules."
      title="URL Redirect Rules">
      <div className="grid grid-cols-1 gap-2">
        <Input
          onChange={(event) => setFromUrl(event.target.value)}
          placeholder="source domain or wildcard (example.com or *.example.com)"
          value={fromUrl}
        />
        <Input
          onChange={(event) => setToUrl(event.target.value)}
          placeholder="https://target-domain.com"
          value={toUrl}
        />

        <div className="flex gap-2">
          <Button
            onClick={handleAdd}
            variant="secondary">
            Add Rule
          </Button>
          <Button
            onClick={() => {
              update([])
              setMessage("Local redirect list cleared.")
              setError("")
            }}
            variant="ghost">
            Clear List
          </Button>
        </div>

        <Textarea
          onChange={(event) => setBulkText(event.target.value)}
          placeholder="Bulk add format: from-pattern to-url"
          rows={3}
          value={bulkText}
        />

        <div className="flex gap-2">
          <Button
            onClick={handleBulkAdd}
            size="sm"
            variant="ghost">
            Bulk Add
          </Button>
          <Button
            onClick={() => {
              void handleApplyRules()
            }}
            size="sm">
            Apply Rules
          </Button>
        </div>

        <div className="max-h-[170px] space-y-1 overflow-auto rounded-lg border border-[var(--heta-border)] bg-white/70 p-2 text-xs">
          {value.map((rule) => (
            <div
              className="space-y-1 rounded-md bg-white px-2 py-2"
              key={rule.id}>
              <p className="truncate font-semibold text-slate-700">{rule.fromUrl}</p>
              <p className="truncate text-slate-500">{rule.toUrl}</p>
              <Button
                onClick={() => {
                  update(value.filter((item) => item.id !== rule.id))
                }}
                size="sm"
                variant="danger">
                Remove
              </Button>
            </div>
          ))}
          {value.length === 0 ? (
            <p className="text-slate-500">No redirect rule in list.</p>
          ) : null}
        </div>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}
    </Section>
  )
}
