import { fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { FormDrawer } from "@/components/blocks/FormDrawer"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Stepper } from "@/components/navigation/Stepper"
import { ThemaTabs } from "@/components/navigation/ThemaTabs"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ConfirmDialog } from "./ConfirmDialog"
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

  // El «atrás» del teléfono llega como Escape (`back-button.tsx`).
  it("goes back one step when an inner page is open, instead of closing", () => {
    mockViewport(true)
    const onOpenChange = vi.fn()
    const compactBack = vi.fn()
    render(<DrawerShell open onOpenChange={onOpenChange} compactAs="page" compactBack={compactBack} title="Historial">x</DrawerShell>)
    fireEvent.keyDown(document, { key: "Escape" })
    expect(compactBack).toHaveBeenCalledTimes(1)
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it.each([DrawerShell, ModalShell])("stays open while it saves", (Shell) => {
    mockViewport(true)
    const onOpenChange = vi.fn()
    render(<Shell open onOpenChange={onOpenChange} compactCancelLabel="Cancelar" closeDisabled title="Crear cliente">x</Shell>)
    fireEvent.keyDown(document, { key: "Escape" })
    expect(onOpenChange).not.toHaveBeenCalled()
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

  it("covers the screen at full size instead of keeping the centered offset", () => {
    mockViewport(true)
    render(<ModalShell open onOpenChange={() => {}} title="Informe" size="full">x</ModalShell>)
    expect(sheet()?.dataset.compactSheet).toBe("page")
    expect(sheet()).toHaveClass("translate-x-0", "translate-y-0")
    expect(sheet()).not.toHaveClass("-translate-x-1/2")
  })
})

describe("what a compact window promises", () => {
  it("puts «Cancelar» at the top of a form and leaves one button at the bottom", () => {
    mockViewport(true)
    render(<FormDrawer open onClose={() => {}} title="Nuevo gasto" submitLabel="Guardar" onSubmit={() => {}}><input aria-label="Nombre" /></FormDrawer>)
    const footer = document.querySelector<HTMLElement>('[data-slot="sheet-footer"]')!
    expect(footer.querySelectorAll("button")).toHaveLength(1)
    expect(footer.contains(screen.getByRole("button", { name: "Cancelar" }))).toBe(false)
  })

  it("asks before throwing away what was typed, and only then", () => {
    mockViewport(true)
    const onClose = vi.fn()
    render(<FormDrawer open onClose={onClose} title="Nuevo gasto" submitLabel="Guardar" onSubmit={() => {}}><input aria-label="Nombre" /></FormDrawer>)
    fireEvent.input(screen.getByLabelText("Nombre"), { target: { value: "Luz" } })
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Descartar" }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it("closes an untouched form without asking", () => {
    mockViewport(true)
    const onClose = vi.fn()
    render(<FormDrawer open onClose={onClose} title="Nuevo gasto" submitLabel="Guardar" onSubmit={() => {}}><input aria-label="Nombre" /></FormDrawer>)
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it("replaces the sheet below with the second step, which goes back", () => {
    mockViewport(true)
    render(<DrawerShell open onOpenChange={() => {}} title="Cliente">x</DrawerShell>)
    const first = sheet()!
    render(<DrawerShell open onOpenChange={() => {}} title="Editar nota">y</DrawerShell>)
    expect(first.hasAttribute("data-covered")).toBe(true)
    const [, second] = document.querySelectorAll<HTMLElement>("[data-compact-sheet]")
    expect(second.hasAttribute("data-covered")).toBe(false)
    expect(second.textContent).toContain("Volver")
  })

  it("turns a popover and a menu into a sheet named after their button", () => {
    mockViewport(true)
    render(<Popover open><PopoverTrigger>Fechas</PopoverTrigger><PopoverContent>Calendario</PopoverContent></Popover>)
    expect(screen.getByRole("dialog", { name: "Fechas" }).dataset.compactSheet).toBe("step")
    render(<DropdownMenu open><DropdownMenuTrigger>Más</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>Borrar</DropdownMenuItem></DropdownMenuContent></DropdownMenu>)
    expect(screen.getByRole("menu").dataset.compactSheet).toBe("menu")
  })

  it("leaves popovers, menus and forms as they were on a wide screen", () => {
    mockViewport(false)
    render(<Popover open><PopoverTrigger>Fechas</PopoverTrigger><PopoverContent>Calendario</PopoverContent></Popover>)
    render(<FormDrawer open onClose={() => {}} title="Nuevo gasto" submitLabel="Guardar" onSubmit={() => {}}>x</FormDrawer>)
    render(<ConfirmDialog open onOpenChange={() => {}} title="¿Borrar?" confirmLabel="Borrar" onConfirm={() => {}} />)
    expect(document.querySelector("[data-compact-sheet]")).toBeNull()
    expect(document.querySelectorAll('[data-slot="sheet-footer"] button')).toHaveLength(2)
  })
})

describe("navigation below 1024 px", () => {
  const steps = [{ id: "a", label: "Servicio" }, { id: "b", label: "Barbero" }, { id: "c", label: "Hora" }]
  const tabs = [{ id: "a", label: "Pendientes", badge: 12 }, { id: "b", label: "Aprobadas", badge: 48 }]

  it("turns the row of circles into «Paso 2 de 3» and a bar", () => {
    mockViewport(true)
    render(<Stepper steps={steps} current={1} />)
    expect(screen.getByRole("group", { name: "Progreso" })).toHaveTextContent("Paso 2 de 3 · Barbero")
    expect(screen.queryAllByRole("listitem")).toHaveLength(0)
  })

  it("keeps the vertical list of steps", () => {
    mockViewport(true)
    render(<Stepper steps={steps} current={1} orientation="vertical" />)
    expect(screen.getAllByRole("listitem")).toHaveLength(3)
  })

  it("lets tabs scroll instead of squeezing their names, on any screen", () => {
    mockViewport(true)
    const { unmount } = render(<ThemaTabs tabs={tabs} activeTabId="a" onTabChange={() => {}} />)
    expect(screen.getByRole("tablist")).toHaveClass("min-w-max")
    unmount()
    mockViewport(false)
    render(<ThemaTabs tabs={tabs} activeTabId="a" onTabChange={() => {}} />)
    // En un cajón o una tarjeta angosta la ventana es ancha, pero los nombres tampoco se montan.
    expect(screen.getByRole("tablist")).toHaveClass("min-w-max")
  })

  it("fades the edge where more tabs are hidden, and only that one", () => {
    mockViewport(true)
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(500)
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300)
    render(<ThemaTabs tabs={tabs} activeTabId="a" onTabChange={() => {}} />)
    const strip = screen.getByRole("tablist").parentElement!
    strip.scrollLeft = 0
    fireEvent.scroll(strip)
    expect(strip).toHaveAttribute("data-hidden-end")
    expect(strip).not.toHaveAttribute("data-hidden-start")
    strip.scrollLeft = 200
    fireEvent.scroll(strip)
    expect(strip).toHaveAttribute("data-hidden-start")
    expect(strip).not.toHaveAttribute("data-hidden-end")
  })
})
