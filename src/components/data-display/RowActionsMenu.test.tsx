import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { RowActionsMenu } from "./RowActionsMenu"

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

afterEach(() => vi.restoreAllMocks())

const actions = (onEdit = vi.fn()) => [
  { id: "edit", label: "Editar", onSelect: onEdit },
  { id: "block", label: "Bloquear", blockedReason: "Tiene una cita hoy" },
  { id: "delete", label: "Eliminar", tone: "danger" as const },
]

describe("RowActionsMenu en pantalla chica", () => {
  it("abre una hoja de abajo con las acciones y la cierra al elegir", async () => {
    mockViewport(true)
    const onEdit = vi.fn()
    render(<RowActionsMenu rowLabel="Andrés Gómez" actions={actions(onEdit)} />)
    fireEvent.click(screen.getByRole("button", { name: "Acciones de Andrés Gómez" }))
    const sheet = document.querySelector<HTMLElement>('[data-slot="sheet-content"]')
    expect(sheet?.dataset.side).toBe("bottom")
    expect(screen.getByText("Tiene una cita hoy")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Bloquear/ })).toBeDisabled()
    await userEvent.click(screen.getByRole("button", { name: "Editar" }))
    expect(onEdit).toHaveBeenCalledOnce()
    expect(document.querySelector('[data-slot="sheet-content"]')).toBeNull()
  })

  it("en escritorio sigue siendo el menú anclado", () => {
    mockViewport(false)
    render(<RowActionsMenu rowLabel="Andrés Gómez" actions={actions()} />)
    fireEvent.pointerDown(screen.getByRole("button", { name: "Acciones de Andrés Gómez" }), { button: 0, ctrlKey: false })
    expect(document.querySelector('[data-slot="sheet-content"]')).toBeNull()
  })
})
