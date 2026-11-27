import { describe, expect, test } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { HeatmapExplorer } from "./HeatmapExplorer"
import type { HeatmapColumn, HeatmapRow } from "./HeatmapMatrix"

const COLUMNS: readonly HeatmapColumn[] = [
  { id: "d30", label: "A 30 días" },
  { id: "d90", label: "A 90 días" },
]

const ROWS: readonly HeatmapRow[] = [
  { id: "jun", label: "Junio", total: 7, values: { d30: 10, d90: 90 }, hints: { d30: "1 de 7 volvieron." } },
  { id: "jul", label: "Julio", total: 3, values: { d30: 60, d90: null } },
]

function renderExplorer() {
  return render(<HeatmapExplorer title="Cohortes" description="10 nuevos" columns={COLUMNS} rows={ROWS} rowHeaderLabel="Mes" totalColumn={{ label: "Nuevos", tone: "plain", formatValue: String }} actions={<button type="button">Ver por</button>} />)
}

describe("HeatmapExplorer", () => {
  test("pinta título, controles de la pantalla, la columna de total y la pista de cada celda", () => {
    renderExplorer()
    expect(screen.getByRole("region", { name: "Cohortes" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Ver por" })).toBeInTheDocument()
    expect(screen.getByRole("columnheader", { name: "Nuevos" })).toBeInTheDocument()
    expect(screen.getByLabelText("Junio, A 30 días: 10 %. Crítico. 1 de 7 volvieron.")).toBeInTheDocument()
  })

  test("Personalizar oculta una columna y atenúa una banda sin cambiar el número; Restablecer lo deshace", async () => {
    const user = userEvent.setup()
    renderExplorer()
    await user.click(screen.getByTestId("heatmap-customize"))
    await user.click(screen.getByRole("checkbox", { name: "A 90 días" }))
    await user.click(screen.getByRole("checkbox", { name: /Crítico/ }))
    expect(screen.queryByRole("columnheader", { name: "A 90 días" })).not.toBeInTheDocument()
    const cell = screen.getByLabelText(/^Junio, A 30 días: 10 %/)
    expect(cell).toHaveAttribute("data-muted", "true")
    expect(cell).toHaveTextContent("10 %")
    await user.keyboard("{Escape}")
    await user.click(screen.getByTestId("heatmap-reset"))
    expect(screen.getByRole("columnheader", { name: "A 90 días" })).toBeInTheDocument()
    expect(screen.getByLabelText(/^Junio, A 30 días: 10 %/)).not.toHaveAttribute("data-muted")
  })

  test("resaltar una fila atenúa las demás", async () => {
    const user = userEvent.setup()
    renderExplorer()
    await user.click(screen.getByRole("button", { name: "Resaltar solo Junio" }))
    expect(screen.getByLabelText(/^Julio, A 30 días/)).toHaveAttribute("data-muted", "true")
    expect(screen.getByLabelText(/^Junio, A 30 días/)).not.toHaveAttribute("data-muted")
    expect(screen.getByRole("button", { name: "Quitar el resaltado de Junio" })).toHaveAttribute("aria-pressed", "true")
  })

  test("se abre en pantalla completa con los mismos controles", async () => {
    const user = userEvent.setup()
    renderExplorer()
    await user.click(screen.getByTestId("heatmap-expand"))
    const dialog = await screen.findByRole("dialog")
    expect(within(dialog).getByTestId("heatmap-fullscreen")).toBeInTheDocument()
    expect(within(dialog).getByRole("button", { name: "Ver por" })).toBeInTheDocument()
    expect(within(dialog).getByRole("table")).toBeInTheDocument()
  })
})
