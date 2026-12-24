import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { render } from "@testing-library/react"
import { ProgressRing } from "@/components/data-display/ProgressRing"
import { BarList } from "./BarList"
import { chartMotion } from "./motion"
import { SegmentDonut } from "./SegmentDonut"
import { WaffleChart } from "./WaffleChart"

const animate = vi.fn(() => ({ cancel: vi.fn() }) as unknown as Animation)
const original = window.matchMedia
const reduceMotion = (matches: boolean) => {
  window.matchMedia = ((query: string) => ({ ...original(query), matches })) as typeof window.matchMedia
}
const segments = [{ id: "a", value: 3, color: "red" }, { id: "b", value: 1, color: "blue" }]

beforeEach(() => {
  animate.mockClear()
  // jsdom no trae la Web Animations API.
  Object.defineProperty(Element.prototype, "animate", { configurable: true, value: animate })
})
afterEach(() => {
  Reflect.deleteProperty(Element.prototype, "animate")
  window.matchMedia = original
})

describe("la entrada de las gráficas", () => {
  test("el anillo y la dona dibujan cada arco al entrar", () => {
    render(<ProgressRing value={5} pending={1} max={10} aria-label="avance" />)
    expect(animate).toHaveBeenCalledTimes(2)
    render(<SegmentDonut segments={segments} />)
    expect(animate).toHaveBeenCalledTimes(4)
  })

  test("al cambiar el valor no vuelve a empezar", () => {
    const { rerender } = render(<ProgressRing value={5} max={10} aria-label="avance" />)
    rerender(<ProgressRing value={6} max={10} aria-label="avance" />)
    expect(animate).toHaveBeenCalledTimes(1)
  })

  test("con «reducir movimiento» sale quieta, también lo de ECharts", () => {
    expect(chartMotion().animation).toBe(true)
    reduceMotion(true)
    render(<SegmentDonut segments={segments} />)
    expect(animate).not.toHaveBeenCalled()
    expect(chartMotion().animation).toBe(false)
  })

  test("la cuadrícula entra fila por fila y las barras de la lista crecen", () => {
    const { container } = render(<><WaffleChart segments={segments} side={2} /><BarList items={[{ id: "a", label: "Mateo", value: 9 }]} /></>)
    const cells = container.querySelectorAll<HTMLElement>("[data-segment]")
    expect(cells[1].style.animationDelay).toBe("0ms")
    expect(cells[2].style.animationDelay).toBe("35ms")
    expect(container.querySelectorAll(".pulse-bar-grow")).toHaveLength(1)
  })
})
