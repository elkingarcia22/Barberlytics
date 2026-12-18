import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"
import { ChartLegend } from "./ChartLegend"

const ITEMS = [
  { id: "ok", label: "Al día", value: 14, color: "var(--color-brand)" },
  { id: "lost", label: "Perdido", value: 0, color: "var(--color-negative)", disabled: true },
]

describe("ChartLegend", () => {
  test("sin onSelect solo se lee", () => {
    render(<ChartLegend items={ITEMS} />)
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
    expect(screen.getByText("Al día")).toBeInTheDocument()
  })

  test("tocar una parte la elige y la que no tiene nada detrás no se toca", async () => {
    const onSelect = vi.fn()
    render(<ChartLegend items={ITEMS} onSelect={onSelect} testId="parte" />)
    await userEvent.click(screen.getByTestId("parte-ok"))
    expect(onSelect).toHaveBeenCalledWith("ok")
    expect(screen.getAllByRole("button")).toHaveLength(1)
    expect(screen.getByTestId("parte-ok")).not.toHaveAttribute("aria-pressed")
  })

  test("recorrerla con el teclado destaca la parte en la gráfica", async () => {
    const onFocusChange = vi.fn()
    render(<ChartLegend items={ITEMS} onSelect={vi.fn()} onFocusChange={onFocusChange} />)
    await userEvent.tab()
    expect(onFocusChange).toHaveBeenLastCalledWith("ok")
    await userEvent.tab()
    expect(onFocusChange).toHaveBeenLastCalledWith(null)
  })

  test("cuando filtra dice cuál está puesta", () => {
    render(<ChartLegend items={ITEMS} onSelect={vi.fn()} selectedId="ok" />)
    expect(screen.getByRole("button", { name: /Al día/ })).toHaveAttribute("aria-pressed", "true")
  })
})
