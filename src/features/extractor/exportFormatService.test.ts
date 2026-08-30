import { describe, expect, it } from "vitest"

import { processFormat, validateTemplate } from "./exportFormatService"

describe("exportFormatService", () => {
  it("validates template syntax", () => {
    expect(validateTemplate("").valid).toBe(false)
    expect(validateTemplate("<id>. <name> - <url>").valid).toBe(true)
  })

  it("formats tab rows according to template", () => {
    const tabs = [
      { id: 1, title: "Google Search", url: "https://www.google.com" },
      { id: 2, title: "GitHub Repo", url: "https://github.com/test" }
    ]

    const result = processFormat("<id>. <name> (<url>)", tabs)
    expect(result).toEqual([
      "1. Google Search (https://www.google.com)",
      "2. GitHub Repo (https://github.com/test)"
    ])
  })
})
