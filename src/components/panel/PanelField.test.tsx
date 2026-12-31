import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { PanelField } from "./PanelField"

const ADDRESS = "Calle 63 n.º 13-20, apartamento 402, Chapinero, Bogotá"

describe("PanelField", () => {
  it("shows the whole value when it cannot be opened", () => {
    render(<PanelField eyebrow="Dirección" value={ADDRESS} />)
    expect(screen.getByText(ADDRESS)).not.toHaveClass("truncate")
  })

  it("keeps one line when it opens its list", () => {
    render(<PanelField eyebrow="Dirección" value={ADDRESS} onOpen={() => {}} />)
    expect(screen.getByText(ADDRESS)).toHaveClass("truncate")
  })
})
