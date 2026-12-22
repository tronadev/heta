// @vitest-environment happy-dom
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { List, Power } from "lucide-react"
import { describe, expect, it } from "vitest"

import { StatCapsule } from "./StatCapsule"

describe("StatCapsule", () => {
  it("renders icon+count segments with combined aria-label and no native title", () => {
    render(
      <StatCapsule
        segments={[
          {
            id: "active",
            icon: <Power className="h-3 w-3" />,
            value: 2,
            label: "2 active",
            tone: "accent"
          },
          {
            id: "total",
            icon: <List className="h-3 w-3" />,
            value: 5,
            label: "5 total",
            tone: "muted"
          }
        ]}
      />
    )

    const capsule = screen.getByRole("status", { name: "2 active, 5 total" })
    expect(capsule).toBeInTheDocument()
    expect(capsule).not.toHaveAttribute("title")
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
  })

  it("shows popover with all segment labels when hovering and hides on mouse leave", async () => {
    const user = userEvent.setup()

    render(
      <StatCapsule
        segments={[
          {
            id: "active",
            icon: <Power className="h-3 w-3" />,
            value: 2,
            label: "2 active",
            tone: "accent"
          },
          {
            id: "total",
            icon: <List className="h-3 w-3" />,
            value: 5,
            label: "5 total",
            tone: "muted"
          }
        ]}
      />
    )

    const capsule = screen.getByRole("status", { name: "2 active, 5 total" })
    await user.hover(capsule)

    const tooltip = await screen.findByRole("tooltip")
    expect(tooltip).toHaveTextContent("2 active")
    expect(tooltip).toHaveTextContent("5 total")

    await user.unhover(capsule)
    await new Promise((resolve) => setTimeout(resolve, 180))
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
  })
})
