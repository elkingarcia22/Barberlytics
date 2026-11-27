import { describe, expect, test, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { SegmentDonut } from "./SegmentDonut"

const SEGMENTS = [
  { id: "a", value: 3, color: "red" },
  { id: "b", value: 0, color: "blue" },
  { id: "c", value: 1, color: "green" },
]

describe("SegmentDonut", () => {
  test("pinta una porción por segmento con valor y su centro", () => {
    const { container } = render(<SegmentDonut segments={SEGMENTS}><span>4</span></SegmentDonut>)
    expect(container.querySelectorAll("[data-segment]")).toHaveLength(2)
    expect(screen.getByText("4")).toBeInTheDocument()
  })

  test("destaca la porción enfocada y avisa al pasar el ratón y al tocar", () => {
    const onFocusChange = vi.fn()
    const onSelect = vi.fn()
    const { container } = render(<SegmentDonut segments={SEGMENTS} focusId="a" onFocusChange={onFocusChange} onSelect={onSelect} />)
    const [a, c] = Array.from(container.querySelectorAll<SVGCircleElement>("[data-segment]"))
    expect(c.style.opacity).toBe("0.3")
    expect(a.style.opacity).toBe("1")
    fireEvent.mouseEnter(c)
    fireEvent.click(c)
    expect(onFocusChange).toHaveBeenCalledWith("c")
    expect(onSelect).toHaveBeenCalledWith("c")
  })
})
