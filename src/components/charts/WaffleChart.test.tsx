import { describe, expect, test, vi } from "vitest"
import { fireEvent, render } from "@testing-library/react"
import { waffleCells } from "./chartMath"
import { WaffleChart } from "./WaffleChart"

describe("WaffleChart", () => {
  test("las celdas siempre suman el total aunque los porcentajes no sean redondos", () => {
    expect(waffleCells([1, 1, 1], 100)).toEqual([34, 33, 33])
    expect(waffleCells([72, 12, 25], 100)).toEqual([66, 11, 23])
    expect(waffleCells([0, 0], 100)).toEqual([0, 0])
  })

  test("pinta cada celda de su parte y avisa cuál se tocó", () => {
    const onSelect = vi.fn()
    const { container } = render(<WaffleChart segments={[{ id: "a", value: 3, color: "red" }, { id: "b", value: 1, color: "blue" }]} onSelect={onSelect} />)
    expect(container.querySelectorAll('[data-segment="a"]')).toHaveLength(75)
    const cells = container.querySelectorAll('[data-segment="b"]')
    expect(cells).toHaveLength(25)
    fireEvent.click(cells[0])
    expect(onSelect).toHaveBeenCalledWith("b")
  })
})
