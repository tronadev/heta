import { useState } from "react"

import { applyBlockRules, type BlockedDomain } from "../../core"
import { Alert, Badge, Button, Input, Section, Textarea } from "../../ui"
import {
  createBlockedDomain,
  parseBulkDomains,
  validateDomain
} from "./blockSiteService"

interface BlockSiteFeatureProps {
  value: BlockedDomain[]
  onChange: (domains: BlockedDomain[]) => void | Promise<void>
}

export const BlockSiteFeature = ({ value, onChange }: BlockSiteFeatureProps) => {
  const [domain, setDomain] = useState("")
  const [bulkText, setBulkText] = useState("")
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  const update = (domains: BlockedDomain[]) => {
    void onChange(domains)
  }

  const handleAdd = () => {
    const validation = validateDomain(domain, value)
    if (!validation.valid || !validation.domain) {
      setMessage("")
      setError(validation.error ?? "Invalid domain.")
      return
    }

    update([...value, createBlockedDomain(validation.domain)])
    setDomain("")
    setError("")
    setMessage("Domain added to local list.")
  }

  const handleBulkAdd = () => {
    const lines = parseBulkDomains(bulkText)
    if (lines.length === 0) {
      setError("Bulk input is empty.")
      return
    }

    const next = [...value]
    let success = 0
    let failed = 0

    lines.forEach((item) => {
      const validation = validateDomain(item, next)
      if (validation.valid && validation.domain) {
        next.push(createBlockedDomain(validation.domain))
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
    const result = await applyBlockRules(value)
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
      actions={<Badge>{value.length} domains</Badge>}
      description="Maintain blocked domains, then apply dynamic rules to browser."
      title="Domain Blocker">
      <div className="grid grid-cols-1 gap-2">
        <div className="grid grid-cols-4 gap-2">
          <Input
            className="col-span-3"
            onChange={(event) => setDomain(event.target.value)}
            placeholder="example.com"
            value={domain}
          />
          <Button
            onClick={handleAdd}
            variant="secondary">
            Add
          </Button>
        </div>

        <Textarea
          onChange={(event) => setBulkText(event.target.value)}
          placeholder="Bulk add domains, one line each"
          rows={3}
          value={bulkText}
        />

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={handleBulkAdd}
            size="sm"
            variant="ghost">
            Bulk Add
          </Button>
          <Button
            onClick={() => {
              update([])
              setMessage("Local block list cleared.")
              setError("")
            }}
            size="sm"
            variant="ghost">
            Clear List
          </Button>
          <Button
            onClick={() => {
              void handleApplyRules()
            }}
            size="sm">
            Apply Rules
          </Button>
        </div>

        <div className="max-h-[180px] space-y-1 overflow-auto rounded-lg border border-[var(--heta-border)] bg-white/70 p-2 text-xs">
          {value.map((entry) => (
            <div
              className="flex items-center justify-between gap-2 rounded-md bg-white px-2 py-1"
              key={entry.id}>
              <span className="truncate font-medium text-slate-700">{entry.domain}</span>
              <Button
                onClick={() => {
                  update(value.filter((item) => item.id !== entry.id))
                }}
                size="sm"
                variant="danger">
                Remove
              </Button>
            </div>
          ))}
          {value.length === 0 ? (
            <p className="text-slate-500">No domain in list.</p>
          ) : null}
        </div>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}
    </Section>
  )
}
