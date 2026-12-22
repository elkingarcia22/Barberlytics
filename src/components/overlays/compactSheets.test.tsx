import { fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { DrawerShell } from "./DrawerShell"
import { ModalShell } from "./ModalShell"

function mockViewport(compact: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: query.includes("max-width") ? compact : !compact,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  )
}

const sheet = () => document.querySelector<HTMLElement>('[data-slot="sheet-content"], [data-slot="dialog-content"]')

afterEach(() => vi.restoreAllMocks())

describe("DrawerShell below 1024 px", () => {
  it("opens from the bottom with a grip, whatever side it asks for", () => {
    mockViewport(true)
    render(<DrawerShell open onOpenChange={() => {}} title="Editar cliente" side="right"><input aria-label="Nombre" /></DrawerShell>)
    expect(sheet()?.dataset.side).toBe("bottom")
    expect(document.querySelector('[data-slot="sheet-grip"]')).not.toBeNull()
  })

  it("keeps the keyboard down: focus goes to the sheet, not the first field", () => {
    mockViewport(true)
    render(<DrawerShell open onOpenChange={() => {}} title="Editar cliente"><input aria-label="Nombre" /></DrawerShell>)
    expect(document.activeElement).not.toBe(screen.getByLabelText("Nombre"))
  })

  it("stays on its side on a wide screen", () => {
    mockViewport(false)
    render(<DrawerShell open onOpenChange={() => {}} title="Editar cliente" side="right">x</DrawerShell>)
    expect(sheet()?.dataset.side).toBe("right")
    expect(document.querySelector('[data-slot="sheet-grip"]')).toBeNull()
  })

  it("closes when the grip is dragged down far enough", () => {
    mockViewport(true)
    const onOpenChange = vi.fn()
    render(<DrawerShell open onOpenChange={onOpenChange} title="Editar cliente">x</DrawerShell>)
    const grip = document.querySelector<HTMLElement>('[data-slot="sheet-grip"]')!
    grip.setPointerCapture = () => {}
    fireEvent.pointerDown(grip, { pointerId: 1, clientY: 100, timeStamp: 0 })
    fireEvent.pointerMove(grip, { pointerId: 1, clientY: 260 })
    fireEvent.pointerUp(grip, { pointerId: 1, clientY: 260, timeStamp: 1000 })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("snaps back when the finger barely moves", () => {
    mockViewport(true)
    const onOpenChange = vi.fn()
    render(<DrawerShell open onOpenChange={onOpenChange} title="Editar cliente">x</DrawerShell>)
    const grip = document.querySelector<HTMLElement>('[data-slot="sheet-grip"]')!
    grip.setPointerCapture = () => {}
    fireEvent.pointerDown(grip, { pointerId: 1, clientY: 100, timeStamp: 0 })
    fireEvent.pointerMove(grip, { pointerId: 1, clientY: 120 })
    fireEvent.pointerUp(grip, { pointerId: 1, clientY: 120, timeStamp: 1000 })
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})

describe("ModalShell below 1024 px", () => {
  it("is a sheet with a grip", () => {
    mockViewport(true)
    render(<ModalShell open onOpenChange={() => {}} title="Renombrar">x</ModalShell>)
    expect(document.querySelector('[data-slot="sheet-grip"]')).not.toBeNull()
  })

  it("stays a centered dialog on a wide screen and at full size", () => {
    mockViewport(false)
    const { unmount } = render(<ModalShell open onOpenChange={() => {}} title="Renombrar">x</ModalShell>)
    expect(document.querySelector('[data-slot="sheet-grip"]')).toBeNull()
    unmount()
    mockViewport(true)
    render(<ModalShell open onOpenChange={() => {}} title="Informe" size="full">x</ModalShell>)
    expect(document.querySelector('[data-slot="sheet-grip"]')).toBeNull()
  })
})
