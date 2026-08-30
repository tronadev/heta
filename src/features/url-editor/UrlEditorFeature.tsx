import { useEffect, useMemo, useState } from "react"

import { getActiveTab, updateActiveTabUrl } from "../../core"
import { Alert, Button, Input, Section, Textarea } from "../../ui"

interface ParsedUrl {
  scheme: string
  host: string
  port: string
  path: string
  query: string
  fragment: string
}

const parseUrlSafe = (url: string): ParsedUrl | null => {
  try {
    const parsed = new URL(url)
    return {
      scheme: parsed.protocol.replace(":", ""),
      host: parsed.hostname,
      port: parsed.port,
      path: parsed.pathname,
      query: parsed.search.replace(/^\?/, ""),
      fragment: parsed.hash.replace(/^#/, "")
    }
  } catch {
    return null
  }
}

const buildUrl = (parts: ParsedUrl): string => {
  const protocol = `${parts.scheme.replace(":", "") || "https"}://`
  const hostPart = parts.port ? `${parts.host}:${parts.port}` : parts.host
  const pathPart = parts.path.startsWith("/") ? parts.path : `/${parts.path}`
  const queryPart = parts.query ? `?${parts.query}` : ""
  const fragmentPart = parts.fragment ? `#${parts.fragment}` : ""

  return `${protocol}${hostPart}${pathPart}${queryPart}${fragmentPart}`
}

export const UrlEditorFeature = () => {
  const [sourceUrl, setSourceUrl] = useState("")
  const [parts, setParts] = useState<ParsedUrl>({
    scheme: "https",
    host: "",
    port: "",
    path: "/",
    query: "",
    fragment: ""
  })
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  useEffect(() => {
    const loadActive = async () => {
      const tab = await getActiveTab()
      const url = tab?.url ?? ""
      setSourceUrl(url)

      const parsed = parseUrlSafe(url)
      if (parsed) {
        setParts(parsed)
      }
    }

    void loadActive()
  }, [])

  useEffect(() => {
    const parsed = parseUrlSafe(sourceUrl)
    if (parsed) {
      setParts(parsed)
    }
  }, [sourceUrl])

  const previewUrl = useMemo(() => buildUrl(parts), [parts])

  return (
    <Section
      description="Edit active tab URL by changing protocol, host, path, query and fragment."
      title="URL Editor">
      <div className="grid grid-cols-1 gap-2">
        <Input
          onChange={(event) => setSourceUrl(event.target.value)}
          placeholder="Current URL"
          value={sourceUrl}
        />

        <div className="grid grid-cols-4 gap-2">
          <Input
            onChange={(event) =>
              setParts((prev) => ({
                ...prev,
                scheme: event.target.value
              }))
            }
            placeholder="https"
            value={parts.scheme}
          />
          <Input
            className="col-span-2"
            onChange={(event) =>
              setParts((prev) => ({
                ...prev,
                host: event.target.value
              }))
            }
            placeholder="example.com"
            value={parts.host}
          />
          <Input
            onChange={(event) =>
              setParts((prev) => ({
                ...prev,
                port: event.target.value
              }))
            }
            placeholder="443"
            value={parts.port}
          />
        </div>

        <Input
          onChange={(event) =>
            setParts((prev) => ({
              ...prev,
              path: event.target.value
            }))
          }
          placeholder="/path"
          value={parts.path}
        />
        <Input
          onChange={(event) =>
            setParts((prev) => ({
              ...prev,
              query: event.target.value
            }))
          }
          placeholder="query=1&foo=bar"
          value={parts.query}
        />
        <Input
          onChange={(event) =>
            setParts((prev) => ({
              ...prev,
              fragment: event.target.value
            }))
          }
          placeholder="section-name"
          value={parts.fragment}
        />

        <Textarea
          className="font-mono text-xs"
          readOnly
          rows={3}
          value={previewUrl}
        />

        <div className="flex gap-2">
          <Button
            onClick={() => {
              void navigator.clipboard
                .writeText(previewUrl)
                .then(() => {
                  setError("")
                  setMessage("Preview URL copied.")
                })
                .catch(() => {
                  setMessage("")
                  setError("Failed to copy URL.")
                })
            }}
            size="sm"
            variant="ghost">
            Copy Preview
          </Button>
          <Button
            onClick={() => {
              if (!parts.host.trim()) {
                setMessage("")
                setError("Host is required.")
                return
              }

              void updateActiveTabUrl(previewUrl)
                .then((success) => {
                  if (!success) {
                    setMessage("")
                    setError("Failed to apply URL to active tab.")
                    return
                  }

                  setError("")
                  setMessage("Applied URL to active tab.")
                })
                .catch(() => {
                  setMessage("")
                  setError("Failed to apply URL to active tab.")
                })
            }}
            size="sm">
            Apply to Active Tab
          </Button>
        </div>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}
    </Section>
  )
}
