import { describe, expect, test, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ActionFab } from "./ActionFab"
import { CurrentScreenMenu } from "./ScreenMenu"
import { SearchActionsScope } from "@/components/search"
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

/** Como en el marco: el «⋯» de la cabecera y, abajo, el botón. */
const show = (props: Partial<React.ComponentProps<typeof ActionFab>> = {}) =>
  render(
    <>
      <CurrentScreenMenu />
      <SearchActionsScope>
        <ActionFab actions={ACTIONS} selectedCount={0} onClearSelection={() => undefined} {...props} />
      </SearchActionsScope>
    </>
  )

describe("ActionFab", () => {
  test("es la acción principal y un toque la hace, sin abanico", async () => {
    show()
    await userEvent.setup().click(screen.getByRole("button", { name: "Crear proceso" }))
    expect(create).toHaveBeenCalledTimes(1)
  })

  test("sin acción principal no hay botón redondo, y lo demás sigue en el «⋯»", () => {
    show({ actions: ACTIONS.slice(1) })
    expect(document.querySelector("[data-action-fab]")).toBeNull()
    expect(screen.getByTestId("screen-menu")).toBeInTheDocument()
  })

  test("con un registro marcado manda la barra de selección y el «⋯» se quita", async () => {
    const onClearSelection = vi.fn()
    show({ selectedCount: 1, onClearSelection })
    const bar = within(screen.getByRole("toolbar"))
    expect(bar.getByRole("button", { name: "Editar" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Crear proceso" })).not.toBeInTheDocument()
    expect(screen.queryByTestId("screen-menu")).not.toBeInTheDocument()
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

describe("el «⋯» de la pantalla", () => {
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
    const user = userEvent.setup()
    show()
    await user.click(screen.getByTestId("screen-menu"))
    await user.click(await screen.findByText("Cargar"))
    await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(1))
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })
})
