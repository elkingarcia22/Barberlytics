import { afterEach, describe, expect, test, vi, beforeEach } from "vitest"
import { setActionsPlacement } from "@/components/action-rail"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { DataListBlock } from "./DataListBlock"
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config"
import { ListItem } from "@/components/data-display/ListItem"
import type { RailActionSpec } from "@/components/action-rail"
import { SortOnlyHeader } from "@/components/data-display/TableHeaderControls"
import { FilterPanel } from "@/components/filters/FilterPanel"

const EXPORTAR: readonly RailActionSpec[] = [
  { id: "export", label: "Exportar", icon: <span />, scope: ["single", "bulk"] },
]

interface Row {
  id: string
  name: string
  area: string
}

const ROWS: readonly Row[] = [
  { id: "a", name: "Plan trimestral", area: "Ventas" },
  { id: "b", name: "Seguimiento mensual", area: "Marketing" },
  { id: "c", name: "Revisión semestral", area: "Ventas" },
]

const COLUMNS: readonly TableColumnSpec[] = [
  { id: "name", label: "Nombre" },
  { id: "area", label: "Área" },
]

/** Como las tablas reales: la casilla de selección es una columna fija declarada. */
const COLUMNS_CON_FIJA: readonly TableColumnSpec[] = [
  { id: "select", label: "Selección", fixed: true },
  ...COLUMNS,
]

const CELLS: TableColumnCells<Row> = {
  name: { head: "Nombre", cell: (row) => row.name },
  area: { head: "Área", cell: (row) => row.area },
}

function renderBlock(props: Partial<React.ComponentProps<typeof DataListBlock<Row>>> = {}) {
  return render(
    <DataListBlock
      tableId={`test-${Math.random()}`}
      title="Lista de procesos"
      noun="procesos"
      rows={ROWS}
      columns={COLUMNS}
      cells={CELLS}
      getRowId={(row) => row.id}
      getRowLabel={(row) => row.name}
      {...props}
    />
  )
}

/** jsdom no trae IntersectionObserver y el centinela de «cargar al bajar» lo pide. */
class ObservadorInerte {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}

beforeEach(() => {
  window.localStorage.clear()
  // Dónde van las acciones es un ajuste de la persona, no de cada tabla.
  setActionsPlacement("rail")
  vi.stubGlobal("IntersectionObserver", ObservadorInerte)
})

describe("DataListBlock", () => {
  test("pinta la tabla con sus columnas y el total junto al título", () => {
    renderBlock()
    expect(screen.getByRole("table")).toBeInTheDocument()
    expect(screen.getByRole("columnheader", { name: "Nombre" })).toBeInTheDocument()
    expect(screen.getByText("Plan trimestral")).toBeInTheDocument()
    expect(within(screen.getByRole("heading", { name: /Lista de procesos/ })).getByText("3")).toBeInTheDocument()
  })

  test("sin searchBy no hay buscador", () => {
    renderBlock()
    expect(screen.queryByRole("button", { name: /Buscar/ })).not.toBeInTheDocument()
  })

  test("la cabecera va en este orden: buscador, vistas, filtros, acciones y columnas", async () => {
    // Arrange
    const onViewChange = vi.fn()
    const user = userEvent.setup()
    renderBlock({
      searchBy: (row) => row.name,
      views: [
        { id: "todos", label: "Todos", count: 3 },
        { id: "activos", label: "Activos", count: 2 },
      ],
      view: "todos",
      onViewChange,
      viewsLabel: "Estado",
      filters: <button type="button">Filtros</button>,
      actions: <button type="button">Agrupar</button>,
    })
    // Act
    await user.click(screen.getByRole("tab", { name: /Activos/ }))
    // Assert
    expect(onViewChange).toHaveBeenCalledWith("activos")
    expect(screen.getByRole("tab", { name: /Todos/ })).toHaveAttribute("aria-selected", "true")
    const search = screen.getByPlaceholderText("Buscar por nombre")
    const tabs = screen.getByRole("tablist", { name: "Estado" })
    const filters = screen.getByRole("button", { name: "Filtros" })
    const actions = screen.getByRole("button", { name: "Agrupar" })
    const follows = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)
    expect(follows(search, tabs) && follows(tabs, filters) && follows(filters, actions)).toBe(true)
  })

  test("con una sola vista no hay pestañas", () => {
    renderBlock({ views: [{ id: "todos", label: "Todos" }], view: "todos", onViewChange: () => {} })
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument()
  })

  test("el buscador filtra y el total lo refleja", async () => {
    const user = userEvent.setup()
    renderBlock({ searchBy: (row) => row.name })

    await user.type(screen.getByPlaceholderText("Buscar por nombre"), "mensual")

    expect(screen.getByText("Seguimiento mensual")).toBeInTheDocument()
    expect(screen.queryByText("Plan trimestral")).not.toBeInTheDocument()
    expect(within(screen.getByRole("heading", { name: /Lista de procesos/ })).getByText("1")).toBeInTheDocument()
  })

  test("al borrar la búsqueda se recupera la lista entera", async () => {
    const user = userEvent.setup()
    renderBlock({ searchBy: (row) => row.name })

    await user.type(screen.getByPlaceholderText("Buscar por nombre"), "mensual")
    await user.click(screen.getByRole("button", { name: "Borrar la búsqueda" }))

    expect(screen.getByText("Plan trimestral")).toBeInTheDocument()
  })

  test("sin selectable no hay casillas", () => {
    renderBlock()
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0)
  })

  test("la selección avisa hacia fuera y nombra la fila", async () => {
    const user = userEvent.setup()
    const onSelectedChange = vi.fn()
    renderBlock({ selectable: true, onSelectedChange })

    await user.click(screen.getByRole("checkbox", { name: "Seleccionar Plan trimestral" }))
    expect(onSelectedChange).toHaveBeenCalledWith(new Set(["a"]))
  })

  test("«seleccionar la página» marca y desmarca todas", async () => {
    const user = userEvent.setup()
    const onSelectedChange = vi.fn()
    renderBlock({ selectable: true, onSelectedChange })

    await user.click(screen.getByRole("checkbox", { name: "Seleccionar la página" }))
    expect(onSelectedChange).toHaveBeenLastCalledWith(new Set(["a", "b", "c"]))
  })

  test("con `selected` manda quien llama: el bloque no cambia por su cuenta", async () => {
    const user = userEvent.setup()
    const onSelectedChange = vi.fn()
    renderBlock({ selectable: true, selected: new Set(["a"]), onSelectedChange })

    const row = screen.getByRole("checkbox", { name: "Seleccionar Plan trimestral" })
    expect(row).toBeChecked()

    await user.click(row)
    expect(onSelectedChange).toHaveBeenCalledWith(new Set())
    expect(screen.getByRole("checkbox", { name: "Seleccionar Plan trimestral" })).toBeChecked()
  })

  test("sin renderListItem se queda en tabla aunque haya guardada una vista de lista", () => {
    window.localStorage.setItem(
      "thema.tabla.fijo-sin-lista",
      JSON.stringify({ order: [], hidden: [], pinned: [], mode: "paged", view: "list" })
    )
    renderBlock({ tableId: "fijo-sin-lista" })
    expect(screen.getByRole("table")).toBeInTheDocument()
  })

  test("con renderListItem y la vista guardada en lista, dibuja filas y no tabla", () => {
    window.localStorage.setItem(
      "thema.tabla.fijo-con-lista",
      JSON.stringify({ order: [], hidden: [], pinned: [], mode: "paged", view: "list" })
    )
    renderBlock({
      tableId: "fijo-con-lista",
      renderListItem: (row) => <ListItem title={row.name} description={row.area} />,
    })
    expect(screen.queryByRole("table")).not.toBeInTheDocument()
    expect(screen.getByRole("list")).toBeInTheDocument()
    expect(screen.getAllByRole("listitem")).toHaveLength(3)
  })

  test("todas las filas tienen tantas columnas como la cabecera, también las de carga", () => {
    // Con carga al bajar, el centinela y sus filas de esqueleto se pintan con un
    // `colSpan` calculado. Si cuenta de más —la columna fija `select` sumada
    // aparte de la casilla— aparece una columna fantasma al final que desalinea
    // la última columna respecto a la cabecera del marco.
    window.localStorage.setItem(
      "thema.tabla.colspan",
      JSON.stringify({ order: [], hidden: [], pinned: [], mode: "lazy", view: "table" })
    )
    renderBlock({ tableId: "colspan", columns: COLUMNS_CON_FIJA, selectable: true, pageSize: 1 })

    const tabla = screen.getByRole("table")
    const columnasCabecera = tabla.querySelectorAll("thead th").length
    const filas = [...tabla.querySelectorAll("tbody tr")]
    expect(filas.length).toBeGreaterThan(1)
    for (const fila of filas) {
      const ancho = [...fila.children].reduce((total, celda) => total + (celda as HTMLTableCellElement).colSpan, 0)
      expect(ancho, `fila «${fila.textContent?.slice(0, 20)}»`).toBe(columnasCabecera)
    }
  })

  test("por defecto las acciones no se pintan aquí: van al rail y se avisa de ello", async () => {
    const user = userEvent.setup()
    const onActionsPlacementChange = vi.fn()
    renderBlock({
      selectable: true,
      onActionsPlacementChange,
      recordActions: EXPORTAR,
    })

    expect(onActionsPlacementChange).toHaveBeenCalledWith("rail")
    await user.click(screen.getByRole("checkbox", { name: "Seleccionar Plan trimestral" }))
    expect(screen.queryByRole("group", { name: "Acciones de lo marcado" })).not.toBeInTheDocument()
    expect(screen.getByRole("heading", { name: /Lista de procesos/ })).toBeInTheDocument()
  })

  test("con las acciones en la tabla, la cabecera conserva el título y suma el recuento y las acciones", async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(
      "thema.tabla.inline",
      JSON.stringify({ order: [], hidden: [], pinned: [], mode: "paged", view: "table", actions: "inline" })
    )
    setActionsPlacement("inline")
    renderBlock({
      tableId: "inline",
      selectable: true,
      recordActions: EXPORTAR,
    })

    // Sin nada marcado la cabecera es la de siempre.
    expect(screen.queryByRole("group", { name: "Acciones de lo marcado" })).not.toBeInTheDocument()

    await user.click(screen.getByRole("checkbox", { name: "Seleccionar Plan trimestral" }))
    expect(screen.getByRole("button", { name: "Ver seleccionados (1)" })).toHaveAttribute("title", "1 seleccionado")
    const group = screen.getByRole("group", { name: "Acciones de lo marcado" })
    expect(within(group).getByRole("button", { name: "Exportar" })).toBeInTheDocument()

    // Y al soltar la selección se van las acciones y «Ver seleccionados».
    await user.click(screen.getByRole("checkbox", { name: "Seleccionar Plan trimestral" }))
    expect(screen.queryByRole("group", { name: "Acciones de lo marcado" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Ver seleccionados/ })).not.toBeInTheDocument()
  })

  test("en la cabecera también se caen las individuales al marcar varios", async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(
      "thema.tabla.ambitos",
      JSON.stringify({ order: [], hidden: [], pinned: [], mode: "paged", view: "table", actions: "inline" })
    )
    setActionsPlacement("inline")
    renderBlock({
      tableId: "ambitos",
      selectable: true,
      recordActions: [
        { id: "edit", label: "Editar", icon: <span />, scope: ["single"] },
        { id: "dup", label: "Duplicar", icon: <span />, scope: ["single", "bulk"], countInLabel: true },
      ],
    })

    await user.click(screen.getByRole("checkbox", { name: "Seleccionar Plan trimestral" }))
    const group = () => screen.getByRole("group", { name: "Acciones de lo marcado" })
    expect(within(group()).getByRole("button", { name: "Editar" })).toBeInTheDocument()
    expect(within(group()).getByRole("button", { name: "Duplicar" })).toBeInTheDocument()

    await user.click(screen.getByRole("checkbox", { name: "Seleccionar Seguimiento mensual" }))
    expect(within(group()).queryByRole("button", { name: "Editar" })).not.toBeInTheDocument()
    expect(within(group()).getByRole("button", { name: "Duplicar (2)" })).toBeInTheDocument()
  })

  test("picar en la fila la marca, pero un clic en un control suyo no", async () => {
    const user = userEvent.setup()
    const onSelectedChange = vi.fn()
    renderBlock({ selectable: true, onSelectedChange })

    await user.click(screen.getByText("Plan trimestral"))
    expect(onSelectedChange).toHaveBeenLastCalledWith(new Set(["a"]))

    // El buscador vive en la cabecera, pero la regla es la misma: lo que nace
    // en un control no toca la selección.
    onSelectedChange.mockClear()
    await user.click(screen.getByRole("checkbox", { name: "Seleccionar Seguimiento mensual" }))
    expect(onSelectedChange).toHaveBeenCalledTimes(1)
  })

  test("con menú por fila no hay casillas y cada fila lleva sus acciones", async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(
      "thema.tabla.menu",
      JSON.stringify({ order: [], hidden: [], pinned: [], mode: "paged", view: "table", rowControl: "menu" })
    )
    renderBlock({
      tableId: "menu",
      selectable: true,
      recordActions: [
        { id: "edit", label: "Editar", icon: <span />, scope: ["single"] },
        { id: "archive", label: "Archivar", icon: <span />, scope: ["single"] },
        { id: "dup", label: "Duplicar en lote", icon: <span />, scope: ["bulk"] },
      ],
    })

    expect(screen.queryAllByRole("checkbox")).toHaveLength(0)

    await user.click(screen.getByRole("button", { name: "Acciones de Plan trimestral" }))
    // Solo las que aplican a un registro: sin selección no hay lote.
    expect(await screen.findByRole("menuitem", { name: "Editar" })).toBeInTheDocument()
    expect(screen.queryByRole("menuitem", { name: "Duplicar en lote" })).not.toBeInTheDocument()
  })

  test("el recuento concuerda en número y en género", async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(
      "thema.tabla.genero",
      JSON.stringify({ order: [], hidden: [], pinned: [], mode: "paged", view: "table", actions: "inline" })
    )
    setActionsPlacement("inline")
    renderBlock({ tableId: "genero", selectable: true, gender: "f" })

    await user.click(screen.getByRole("checkbox", { name: "Seleccionar Plan trimestral" }))
    expect(screen.getByRole("button", { name: /Ver seleccionados/ })).toHaveAttribute("title", "1 seleccionada")

    await user.click(screen.getByRole("checkbox", { name: "Seleccionar Seguimiento mensual" }))
    expect(screen.getByRole("button", { name: /Ver seleccionados/ })).toHaveAttribute("title", "2 seleccionadas")
  })

  test("toda tabla con acciones de registro tiene su columna: el «⋮» si son varias, la acción si es una", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    renderBlock({ selectable: true, recordActions: [{ id: "open", label: "Abrir", icon: <span />, scope: ["single"], onSelect }] })

    expect(screen.getByRole("columnheader", { name: "Acciones" })).toBeInTheDocument()
    const row = screen.getByRole("row", { name: /Plan trimestral/ })
    await user.click(within(row).getByRole("button", { name: "Abrir" }))
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("button", { name: /Acciones de/ })).not.toBeInTheDocument()
  })

  test("«Ver seleccionados» deja solo lo marcado y «Ver todos» lo devuelve", async () => {
    const user = userEvent.setup()
    renderBlock({ selectable: true })

    expect(screen.queryByRole("button", { name: /Ver seleccionados/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole("checkbox", { name: "Seleccionar Plan trimestral" }))
    await user.click(screen.getByRole("button", { name: /Ver seleccionados/ }))
    expect(screen.queryByText("Seguimiento mensual")).not.toBeInTheDocument()
    expect(screen.getByText("Plan trimestral")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Ver todos" }))
    expect(screen.getByText("Seguimiento mensual")).toBeInTheDocument()
  })

  test("sin selección la opción de dónde van las acciones no se ofrece", async () => {
    const user = userEvent.setup()
    renderBlock({ noun: "procesos" })
    await user.click(screen.getByRole("button", { name: "Configurar la tabla" }))
    expect(screen.queryByText("Dónde van las acciones")).not.toBeInTheDocument()
  })

  test("una lista vacía distingue «no hay nada» de «nada coincide»", async () => {
    const user = userEvent.setup()
    const { rerender } = renderBlock({ rows: [] })
    expect(screen.getByText("Todavía no hay procesos.")).toBeInTheDocument()

    rerender(
      <DataListBlock
        tableId="vacio-buscado"
        title="Lista de procesos"
        noun="procesos"
        rows={ROWS}
        columns={COLUMNS}
        cells={CELLS}
        getRowId={(row) => row.id}
        searchBy={(row) => row.name}
      />
    )
    await user.type(screen.getByPlaceholderText("Buscar por nombre"), "zzz")
    expect(screen.getByText("Nada que coincida con esta búsqueda.")).toBeInTheDocument()
  })

  test("el total suma todas las filas que se listan, no solo las que están a la vista", async () => {
    const cells: TableColumnCells<Row> = { ...CELLS, area: { ...CELLS.area, foot: (rows) => `${rows.length} áreas` } }
    renderBlock({ cells, pageSize: 1, searchBy: (row) => row.name })
    const foot = () => screen.getAllByRole("rowgroup").at(-1) as HTMLElement
    expect(foot()).toHaveTextContent("Total3 áreas")
    await userEvent.type(screen.getByRole("searchbox"), "plan")
    expect(foot()).toHaveTextContent("Total1 áreas")
  })

  test("los totales quedan bajo su columna aunque haya casilla y detalle", () => {
    const cells: TableColumnCells<Row> = { ...CELLS, area: { ...CELLS.area, foot: "3" } }
    renderBlock({ cells, selectable: true, recordActions: EXPORTAR, renderDetail: () => "Detalle" })
    const span = (row: HTMLElement) => [...(row as HTMLTableRowElement).cells].reduce((sum, cell) => sum + cell.colSpan, 0)
    const rows = screen.getAllByRole("row")
    expect(span(rows.at(-1) as HTMLElement)).toBe(span(rows[0] as HTMLElement))
  })

  test("una fila se despliega y se recoge, y la que no tiene detalle no ofrece el botón", async () => {
    renderBlock({ renderDetail: (row) => (row.id === "a" ? "Tres citas" : null) })
    expect(screen.getAllByRole("button", { name: /^Detalle de/ })).toHaveLength(1)
    const toggle = screen.getByRole("button", { name: "Detalle de Plan trimestral" })
    expect(toggle).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(toggle)
    expect(toggle).toHaveFocus()
    expect(screen.getByText("Tres citas")).toBeInTheDocument()
    expect(document.getElementById(toggle.getAttribute("aria-controls") ?? "")).toHaveTextContent("Tres citas")
    await userEvent.click(toggle)
    expect(screen.queryByText("Tres citas")).not.toBeInTheDocument()
  })

  test("desplegar una fila no la marca", async () => {
    const onSelectedChange = vi.fn()
    renderBlock({ selectable: true, onSelectedChange, renderDetail: () => "Tres citas" })
    await userEvent.click(screen.getByRole("button", { name: "Detalle de Plan trimestral" }))
    expect(onSelectedChange).not.toHaveBeenCalled()
  })

  test("el ancho ajustado se guarda por tabla y el doble clic lo devuelve al suyo", async () => {
    renderBlock({ tableId: "anchos" })
    const handle = screen.getByRole("separator", { name: "Ancho de la columna Nombre" })
    handle.focus()
    await userEvent.keyboard("{ArrowRight}")
    const saved = () => JSON.parse(window.localStorage.getItem("thema.tabla.anchos") ?? "{}").widths
    expect(saved().name).toBeGreaterThanOrEqual(80)
    expect(screen.getByRole("columnheader", { name: /Nombre/ }).style.width).toBe(`${saved().name}px`)
    await userEvent.dblClick(handle)
    expect(saved()).toEqual({})
  })

  test("en la vista de lista también se puede cargar el resto", async () => {
    window.localStorage.setItem("thema.tabla.lista-larga", JSON.stringify({ order: ["name", "area"], hidden: [], pinned: [], mode: "lazy", view: "list" }))
    renderBlock({ tableId: "lista-larga", pageSize: 1, renderListItem: (row) => <ListItem title={row.name} /> })
    expect(screen.queryByText("Seguimiento mensual")).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Cargar más procesos" }))
    expect(screen.getByText("Seguimiento mensual")).toBeInTheDocument()
  })
})

describe("DataListBlock con datos del servidor", () => {
  const server = { total: 40, hasMore: true, loadingMore: false, onLoadMore: vi.fn(), search: "", onSearchChange: vi.fn(), resetKey: "1" }
  beforeEach(() => {
    server.onLoadMore.mockClear()
    server.onSearchChange.mockClear()
  })

  test("el total es el del servidor y buscar se lo pide a él, sin filtrar aquí", async () => {
    renderBlock({ server })
    expect(screen.getByText("40")).toBeInTheDocument()
    await userEvent.type(screen.getByRole("searchbox"), "z")
    expect(server.onSearchChange).toHaveBeenCalledWith("z")
    expect(screen.getByText("Plan trimestral")).toBeInTheDocument()
  })

  test("con filas por llegar no inventa un total, pero pinta el que ya viene calculado", () => {
    const foot = vi.fn(() => "parcial")
    const cells: TableColumnCells<Row> = { name: { ...CELLS.name, foot }, area: { ...CELLS.area, foot: "del servidor" } }
    renderBlock({ server, cells })
    expect(foot).not.toHaveBeenCalled()
    expect(screen.getByText("del servidor")).toBeInTheDocument()
  })

  test("si el tramo siguiente falla, ofrece reintentar", async () => {
    renderBlock({ server: { ...server, loadError: true } })
    await userEvent.click(within(screen.getByRole("alert")).getByRole("button", { name: "Intentar de nuevo" }))
    expect(server.onLoadMore).toHaveBeenCalledTimes(1)
  })

  test("«Ver seleccionados» conserva lo marcado aunque la búsqueda ya no lo traiga", async () => {
    const props = { tableId: "srv", title: "Lista", noun: "procesos", columns: COLUMNS, cells: CELLS, getRowId: (row: Row) => row.id, getRowLabel: (row: Row) => row.name, selectable: true, server }
    const { rerender } = render(<DataListBlock {...props} rows={ROWS} />)
    await userEvent.click(screen.getByRole("checkbox", { name: "Seleccionar Plan trimestral" }))
    rerender(<DataListBlock {...props} rows={ROWS.slice(1)} />)
    await userEvent.click(screen.getByRole("button", { name: "Ver seleccionados (1)" }))
    expect(screen.getByText("Plan trimestral")).toBeInTheDocument()
    expect(screen.queryByText("Seguimiento mensual")).not.toBeInTheDocument()
  })
})

describe("DataListBlock en pantalla chica", () => {
  function mockCompactViewport() {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query: string) =>
        ({
          matches: query.includes("max-width"),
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

  test("las casillas salen con «Seleccionar» y «Listo» suelta lo marcado", async () => {
    mockCompactViewport()
    const onSelectedChange = vi.fn()
    renderBlock({
      selectable: true,
      onSelectedChange,
      renderListItem: (row, ctx) => <ListItem leading={ctx.checkbox} title={row.name} description={row.area} />,
    })
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0)

    await userEvent.click(screen.getByRole("button", { name: "Opciones" }))
    await userEvent.click(screen.getByRole("button", { name: "Seleccionar" }))
    const boxes = screen.getAllByRole("checkbox")
    expect(boxes).toHaveLength(ROWS.length)
    await userEvent.click(boxes[0] as HTMLElement)
    expect(onSelectedChange).toHaveBeenLastCalledWith(new Set([ROWS[0]?.id]))

    await userEvent.click(screen.getByRole("button", { name: "Listo" }))
    expect(onSelectedChange).toHaveBeenLastCalledWith(new Set())
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0)
  })

  test("buscar es un icono que abre su campo con el foco puesto; «Cancelar» lo vacía y lo guarda", async () => {
    mockCompactViewport()
    renderBlock({ searchBy: (row) => row.name })
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument()
    await userEvent.click(screen.getByTestId("screen-search"))
    const search = screen.getByRole("searchbox")
    expect(search).toHaveFocus()
    expect(search).toHaveAttribute("enterkeyhint", "search")
    await userEvent.click(search)
    await userEvent.type(search, "abc")
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument()
    expect(screen.getByText(ROWS[0]!.name)).toBeInTheDocument()
  })

  test("la cabecera lleva buscar y «Filtros» con su cifra; lo demás va en la hoja", async () => {
    mockCompactViewport()
    const onViewChange = vi.fn()
    renderBlock({
      searchBy: (row) => row.name,
      views: [{ id: "all", label: "Todos" }, { id: "open", label: "Abiertos", count: 2 }],
      view: "open",
      onViewChange,
      filters: (
        <FilterPanel count={2} onClear={() => {}} testId="panel">
          <p>Sede</p>
        </FilterPanel>
      ),
      actions: <button type="button">Exportar</button>,
      renderListItem: (row) => <ListItem title={row.name} />,
    })
    // Dos del panel y la vista elegida.
    expect(screen.getByRole("button", { name: "Filtros: 3" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: /· Abiertos/ })).toBeInTheDocument()
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Exportar" })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: "Filtros: 3" }))
    const sheet = within(screen.getByRole("dialog"))
    expect(sheet.getByText("Sede")).toBeVisible()
    expect(sheet.getByRole("button", { name: "Exportar" })).toBeVisible()
    expect(sheet.queryByRole("button", { name: "Configurar la tabla" })).not.toBeInTheDocument()
    await userEvent.click(sheet.getByRole("button", { name: /Todos/ }))
    expect(onViewChange).toHaveBeenCalledWith("all")
  })

  test("el «⋮» de una fila abre sus acciones y la lista no se pone a marcar", async () => {
    mockCompactViewport()
    const onEdit = vi.fn()
    renderBlock({
      selectable: true,
      recordActions: [
        { id: "edit", label: "Editar", icon: <span />, scope: ["single"], onSelect: onEdit },
        { id: "remove", label: "Borrar", icon: <span />, scope: ["single"], onSelect: () => {} },
      ],
      renderListItem: (row, state) => <ListItem leading={state.checkbox} title={row.name} actions={state.menu} />,
    })
    await userEvent.click(screen.getAllByRole("button", { name: /^Acciones de / })[0])
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Editar" }))
    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0)
  })

  test("el orden de una columna se elige desde la hoja", async () => {
    mockCompactViewport()
    const onSort = vi.fn()
    renderBlock({
      cells: { ...CELLS, name: { ...CELLS.name, head: <SortOnlyHeader label="Por nombre" sortActive={false} onSort={onSort} /> } } as never,
      renderListItem: (row) => <ListItem title={row.name} />,
    })
    await userEvent.click(screen.getByRole("button", { name: "Filtros" }))
    await userEvent.click(screen.getByRole("button", { name: "Por nombre" }))
    expect(onSort).toHaveBeenCalled()
  })
})
