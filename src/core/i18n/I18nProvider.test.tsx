// @vitest-environment happy-dom
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { I18nProvider, useI18n } from "./react"

const Consumer = () => {
  const { locale, preference, t, setPreference } = useI18n()
  return (
    <div>
      <span data-testid="locale">{locale}</span>
      <span data-testid="pref">{preference}</span>
      <span data-testid="title">{t("app.name")}</span>
      <button onClick={() => void setPreference("vi")} type="button">
        switch-vi
      </button>
      <button onClick={() => void setPreference("en")} type="button">
        switch-en
      </button>
    </div>
  )
}

describe("I18nProvider", () => {
  it("switches languages live and updates documentElement.lang", async () => {
    render(
      <I18nProvider initialLocale="en" initialPreference="en">
        <Consumer />
      </I18nProvider>
    )

    expect(screen.getByTestId("title")).toHaveTextContent("Heta - Tab Helper")

    fireEvent.click(screen.getByText("switch-vi"))
    await waitFor(() => {
      expect(screen.getByTestId("locale")).toHaveTextContent("vi")
      expect(screen.getByTestId("title")).toHaveTextContent("Heta - Trợ lý Tab")
      expect(document.documentElement.lang).toBe("vi")
    })

    fireEvent.click(screen.getByText("switch-en"))
    await waitFor(() => {
      expect(screen.getByTestId("locale")).toHaveTextContent("en")
      expect(screen.getByTestId("title")).toHaveTextContent("Heta - Tab Helper")
      expect(document.documentElement.lang).toBe("en")
    })
  })
})
