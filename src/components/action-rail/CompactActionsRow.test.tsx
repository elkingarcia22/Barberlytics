import { describe, expect, test, vi } from "vitest"
import { toast } from "sonner"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { SearchActionsScope } from "@/components/search"
import { useCompactViewportInTests } from "@/test/compactViewport"
import { CompactActionsRow, ScreenActionsRow } from "./CompactActionsRow"
import { DataListActionRail } from "./DataListActionRail"
import type { RailActionSpec } from "./railActions"

const ICON = <span data-testid="icono" />
const create = vi.fn()
const load = vi.fn()

const ACTIONS: readonly RailActionSpec[] = [
  { id: "create", label: "Crear proceso", icon: ICON, scope: ["screen"], primary: true, onSelect: create },
  { id: "wipe", label: "Vaciar", icon: ICON, scope: ["screen"], tone: "danger" },
  { id: "import", label: "Cargar", icon: ICON, scope: ["screen"], onSelect: load },
  { id: "rules", label: "Reglas", icon: ICON, scope: ["screen"], group: "settings" },
  { id: "late", label: "Van tarde", icon: ICON, scope: ["screen"], filter: true, active: true },
  { id: "block", label: "Bloquear", icon: ICON, scope: ["screen"], blockedReason: "Sin conexión" },
  { id: "delete", label: "Eliminar", icon: ICON, scope: ["single", "bulk"], tone: "danger" },
]

const search = (isActive = false) => {
  const onClear = vi.fn()
  return { onClear, label: "Buscar por nombre", isActive, field: ({ onClose }: { onClose: () => void }) => <><input aria-label="Campo" /><button type="button" onClick={onClose}>Cancelar</button></> }
}
const show = (props: Partial<React.ComponentProps<typeof CompactActionsRow>> = {}) => render(<CompactActionsRow actions={ACTIONS} {...props} />)

describe("CompactActionsRow", () => {
  test("de izquierda a derecha: buscar, filtros, «⋮» y la principal, todo en iconos con nombre", async () => {
    show({ search: search(), filters: <button type="button">Filtros</button> })
    const order = ["Buscar por nombre", "Filtros", "Más acciones", "Crear proceso"].map((name) => screen.getByRole("button", { name }))
    order.slice(1).forEach((element, index) => expect(order[index].compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy())
    expect(order[3]).toHaveTextContent("")
    await userEvent.setup().click(order[3])
    expect(create).toHaveBeenCalledTimes(1)
  })

  test("el icono de buscar abre el campo; «Cancelar» lo vacía, lo guarda y devuelve el foco", async () => {
    const user = userEvent.setup()
    const spec = search()
    show({ search: spec })
    const button = screen.getByRole("button", { name: "Buscar por nombre" })
    expect(screen.queryByRole("textbox")).toBeNull()
    await user.click(button)
    expect(screen.getByRole("textbox")).toBeInTheDocument()
    expect(button).toHaveAttribute("aria-expanded", "true")
    await user.click(screen.getByRole("button", { name: "Cancelar" }))
    expect(spec.onClear).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("textbox")).toBeNull()
    expect(button).toHaveFocus()
  })

  test("con algo escrito, el campo se queda a la vista", () => {
    show({ search: search(true) })
    expect(screen.getByRole("textbox")).toBeInTheDocument()
  })

  test("si queda una sola acción va directa, sin «⋮»", async () => {
    show({ actions: [ACTIONS[0], ACTIONS[2]] })
    expect(screen.queryByTestId("screen-menu")).toBeNull()
    load.mockClear()
    await userEvent.setup().click(screen.getByRole("button", { name: "Cargar" }))
    expect(load).toHaveBeenCalledTimes(1)
  })

  test("bloqueada, tocarla dice el motivo y no la hace", async () => {
    const info = vi.spyOn(toast, "info")
    const onSelect = vi.fn()
    show({ actions: [{ ...ACTIONS[0], onSelect, blockedReason: "Quita el bloqueo para agendarle" }] })
    const button = screen.getByRole("button", { name: "Crear proceso" })
    expect(button).toHaveAttribute("aria-disabled", "true")
    await userEvent.setup().click(button)
    expect(info).toHaveBeenCalledWith("Quita el bloqueo para agendarle")
    expect(onSelect).not.toHaveBeenCalled()
  })
})

describe("quién pinta la fila", () => {
  useCompactViewportInTests()

  const screenWith = (props: Partial<React.ComponentProps<typeof DataListActionRail>> = {}) => (
    <>
      <ScreenActionsRow place="shell" className="marco" />
      <ScreenActionsRow place="module" className="modulo" />
      <ScreenActionsRow place="module" className="segundo" />
      <SearchActionsScope>
        <DataListActionRail actions={ACTIONS} selectedCount={0} onClearSelection={() => undefined} {...props} />
      </SearchActionsScope>
    </>
  )
  const rows = () => [...document.querySelectorAll("[data-slot=compact-actions-row]")].map((row) => row.className.split(" ").at(-1))

  test("solo una: la más cercana a lo que se hace y, entre iguales, la primera", () => {
    render(screenWith())
    expect(rows()).toEqual(["modulo"])
    expect(document.querySelector("[data-action-fab]")).toBeNull()
  })

  test("con un panel encima se queda en su sitio; con filas marcadas manda la barra de selección", () => {
    const { rerender } = render(screenWith({ isBlocked: true }))
    expect(rows()).toEqual(["modulo"])
    rerender(screenWith({ selectedCount: 2 }))
    expect(rows()).toEqual([])
    expect(screen.getByRole("toolbar")).toBeInTheDocument()
  })

  test("`roundPrimary` deja el botón redondo y ninguna fila", () => {
    render(screenWith({ roundPrimary: true }))
    expect(rows()).toEqual([])
    expect(document.querySelector("[data-action-fab]")).not.toBeNull()
  })
})

describe("la hoja del «⋮»", () => {
  test("abre una hoja con todo menos la principal, por grupos y con lo peligroso al final", async () => {
    show()
    await userEvent.setup().click(screen.getByTestId("screen-menu"))
    const sheet = within(await screen.findByRole("dialog"))
    const labels = ["Van tarde", "Cargar", "Bloquear", "Reglas", "Vaciar"].map((label) => sheet.getByText(label))
    labels.slice(1).forEach((label, index) => {
      expect(labels[index].compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    })
    expect(sheet.queryByText("Crear proceso")).not.toBeInTheDocument()
    expect(sheet.getByText("Sin conexión")).toBeInTheDocument()
  })

  test("el título de la hoja no se repite en sus bloques", async () => {
    const user = userEvent.setup()
    const { unmount } = show()
    await user.click(screen.getByTestId("screen-menu"))
    expect((await screen.findAllByRole("heading")).map((heading) => heading.textContent)).toEqual(["En esta pantalla", "Ver", "Acciones", "Ajustes"])
    unmount()
    show({ actions: ACTIONS.filter(({ id }) => ["import", "wipe"].includes(id)) })
    await user.click(screen.getByTestId("screen-menu"))
    expect((await screen.findAllByRole("heading")).map((heading) => heading.textContent)).toEqual(["Acciones"])
  })

  test("tocar una acción la hace y cierra la hoja", async () => {
    load.mockClear()
    const user = userEvent.setup()
    show()
    await user.click(screen.getByTestId("screen-menu"))
    await user.click(await screen.findByText("Cargar"))
    await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(1))
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })
})
