import { describe, expect, test, vi } from "vitest"
import { toast } from "sonner"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ActionFab } from "./ActionFab"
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
  { id: "edit", label: "Editar", icon: ICON, scope: ["single"] },
  { id: "delete", label: "Eliminar", icon: ICON, scope: ["single", "bulk"], tone: "danger", countInLabel: true },
]

const show = (props: Partial<React.ComponentProps<typeof ActionFab>> = {}) =>
  render(<ActionFab actions={ACTIONS} selectedCount={0} onClearSelection={() => undefined} {...props} />)

describe("ActionFab", () => {
  test("es la acción principal y un toque la hace, sin abanico", async () => {
    show()
    await userEvent.setup().click(screen.getByRole("button", { name: "Crear proceso" }))
    expect(create).toHaveBeenCalledTimes(1)
  })

  test("bloqueada, tocarla dice el motivo y no la hace: el dedo no abre un `title`", async () => {
    const info = vi.spyOn(toast, "info")
    const onSelect = vi.fn()
    show({ actions: [{ ...ACTIONS[0], onSelect, blockedReason: "Quita el bloqueo para agendarle" }] })
    const button = screen.getByRole("button", { name: "Crear proceso" })
    expect(button).toHaveAttribute("aria-disabled", "true")
    await userEvent.setup().click(button)
    expect(info).toHaveBeenCalledWith("Quita el bloqueo para agendarle")
    expect(onSelect).not.toHaveBeenCalled()
  })

  test("en la barra de selección, lo bloqueado también dice el motivo", async () => {
    const info = vi.spyOn(toast, "info")
    show({ selectedCount: 1, actions: [{ ...ACTIONS[6], blockedReason: "Sin permiso" }] })
    await userEvent.setup().click(within(screen.getByRole("toolbar")).getByRole("button", { name: "Editar" }))
    expect(info).toHaveBeenCalledWith("Sin permiso")
  })

  test("sin acción principal no hay botón redondo", () => {
    show({ actions: ACTIONS.slice(1) })
    expect(document.querySelector("[data-action-fab]")).toBeNull()
  })

  test("con un registro marcado manda la barra de selección", async () => {
    const onClearSelection = vi.fn()
    show({ selectedCount: 1, onClearSelection })
    const bar = within(screen.getByRole("toolbar"))
    expect(bar.getByRole("button", { name: "Editar" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Crear proceso" })).not.toBeInTheDocument()
    await userEvent.setup().click(bar.getByRole("button", { name: "Quitar la selección" }))
    expect(onClearSelection).toHaveBeenCalledTimes(1)
  })

  test("con varios se cae lo individual y el recuento concuerda en género", () => {
    show({ selectedCount: 3, gender: "f" })
    expect(screen.queryByRole("button", { name: "Editar" })).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Eliminar (3)" })).toBeInTheDocument()
    expect(screen.getByText("3 seleccionadas")).toBeInTheDocument()
  })
})
