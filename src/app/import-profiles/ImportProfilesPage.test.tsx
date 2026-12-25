// @vitest-environment happy-dom
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it } from "vitest"
import { fakeBrowser } from "wxt/testing/fake-browser"

import { loadProfiles } from "../../features/profiles/profileRepository"
import ImportProfilesPage from "./ImportProfilesPage"

const LEGACY_V1_PROFILE = JSON.stringify({
  id: "legacy-v1-1",
  name: "DefProf",
  description: "AVC1",
  modifiedAt: "2026-12-22T05:47:21.036Z",
  data: {
    batchUrl: {
      batchSize: 1,
      currentOpenIndex: 1,
      endId: "",
      expanded: true,
      generatedUrls: ["https://example.com/1"],
      startId: "",
      urlPattern: ""
    },
    blockedDomains: [
      { id: "b1", domain: "abc.com", modifiedAt: "2026-12-22T05:45:33.214Z" }
    ],
    exportFormat: "<url>",
    instances: {
      appendMode: false,
      value: [
        {
          id: "inst-1",
          name: "Default",
          color: "#1976d2",
          icon: "WorkspacesIcon",
          tabs: [{ groupId: null, title: "Example", url: "https://example.com" }]
        }
      ]
    },
    redirectRules: [
      {
        id: "r1",
        fromUrl: "abc.test",
        toUrl: "https://www.example.com",
        modifiedAt: "2026-12-22T05:46:05.639Z"
      }
    ]
  }
})

describe("ImportProfilesPage", () => {
  beforeEach(async () => {
    await fakeBrowser.storage.local.clear()
  })

  it("imports a v1 profile JSON via file upload and maps legacy icon and color", async () => {
    const user = userEvent.setup()
    const { container } = render(<ImportProfilesPage />)

    const fileInput = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement
    const file = new File([LEGACY_V1_PROFILE], "DefProf-export-v1.json", {
      type: "application/json"
    })

    await user.upload(fileInput, file)

    expect(await screen.findByText(/Imported 1 profile/i)).toBeTruthy()
    expect(screen.getByText("DefProf")).toBeTruthy()

    await waitFor(async () => {
      const profiles = await loadProfiles()
      expect(profiles).toHaveLength(1)
      expect(profiles[0]?.name).toBe("DefProf")
      expect(profiles[0]?.data.instanceOpenMode).toBe("replace")
      expect(profiles[0]?.data.instances?.[0]).toMatchObject({
        icon: "grid",
        color: "#2563eb"
      })
    })
  })

  it("shows an error for invalid JSON pasted into the textarea", async () => {
    const user = userEvent.setup()
    render(<ImportProfilesPage />)

    const textarea = screen.getByLabelText("JSON")
    await user.type(textarea, "{{broken")
    await user.click(
      screen.getByRole("button", { name: /Import profiles from JSON/i })
    )

    expect(await screen.findByText(/Expected property/i)).toBeTruthy()
    expect(await loadProfiles()).toEqual([])
  })
})
