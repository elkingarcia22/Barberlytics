import * as React from "react";
import { DataListBlock, type DataListRowState } from "@/components/blocks";
import { ListItem } from "@/components/data-display/ListItem";
import { StatusBadge, type StatusType } from "@/components/data-display/StatusBadge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import type { DocVisual } from "../types";
import { MOLD_HISTORY, Miniature, Pinned } from "../layout/visuals/shared";

/**
 * La ficha de DataListBlock con la clientela de una barbería: quién está al día, quién toca llamar y
 * quién se perdió. Cada lista lleva su `tableId` propio para no mezclar preferencias.
 */

type Rhythm = "active" | "pending" | "inactive";

interface ClientRow {
  id: string;
  name: string;
  barber: string;
  lastVisit: string;
  visits: number;
  rhythm: Rhythm;
}

const RHYTHM_LABEL: Record<Rhythm, string> = { active: "Al día", pending: "Toca llamar", inactive: "Se perdió" };
const RHYTHM_STATUS: Record<Rhythm, StatusType> = { active: "active", pending: "pending", inactive: "inactive" };

const NAMES = ["Santiago Pérez", "Mateo Rojas", "Andrés Gómez", "Julián Torres", "Sebastián Castro", "Felipe Moreno", "Nicolás Herrera", "Daniel Vargas", "Alejandro Ríos", "Tomás Mejía", "Camilo Ortiz", "David Salazar"] as const;
const BARBERS = ["Mateo", "Daniela", "Camilo"] as const;
const RHYTHMS: readonly Rhythm[] = ["active", "active", "pending", "active", "inactive", "pending"];

/** Filas deterministas: la ficha no cambia entre recargas. */
const ROWS: readonly ClientRow[] = NAMES.map((name, index) => ({
  id: `c-${index + 1}`,
  name,
  barber: BARBERS[index % BARBERS.length],
  lastVisit: `${(index * 3) % 28 + 1} nov`,
  visits: 4 + ((index * 7) % 23),
  rhythm: RHYTHMS[index % RHYTHMS.length],
}));

const COLUMNS: readonly TableColumnSpec[] = [
  { id: "name", label: "Cliente" },
  { id: "barber", label: "Barbero" },
  { id: "lastVisit", label: "Última visita" },
  { id: "rhythm", label: "Ritmo" },
  { id: "visits", label: "Visitas" },
];

const CELLS: TableColumnCells<ClientRow> = {
  name: { head: "Cliente", cell: (row) => row.name, cellClassName: "font-medium text-text-primary" },
  barber: { head: "Barbero", cell: (row) => row.barber, cellClassName: "text-text-secondary" },
  lastVisit: { head: "Última visita", cell: (row) => row.lastVisit, cellClassName: "text-text-secondary tabular-nums" },
  rhythm: { head: "Ritmo", cell: (row) => <StatusBadge status={RHYTHM_STATUS[row.rhythm]} label={RHYTHM_LABEL[row.rhythm]} /> },
  visits: { head: "Visitas", headClassName: "text-right", cell: (row) => row.visits, cellClassName: "text-right tabular-nums" },
};

const renderListItem = (row: ClientRow, state: DataListRowState) => (
  <ListItem
    leading={state.checkbox}
    title={row.name}
    description={`${row.barber} · última visita ${row.lastVisit}`}
    meta={<span className="tabular-nums">{row.visits} visitas</span>}
    actions={<StatusBadge status={RHYTHM_STATUS[row.rhythm]} label={RHYTHM_LABEL[row.rhythm]} />}
    selected={state.selected}
  />
);

const count = (rhythm: Rhythm) => ROWS.filter((row) => row.rhythm === rhythm).length;

const VIEWS = [
  { id: "all", label: "Todos", count: ROWS.length },
  { id: "pending", label: "Toca llamar", count: count("pending") },
  { id: "inactive", label: "Se perdieron", count: count("inactive") },
];

type ListProps = Partial<React.ComponentProps<typeof DataListBlock<ClientRow>>> & { tableId: string };

function Clients(props: ListProps) {
  return (
    <DataListBlock<ClientRow>
      title="Clientes"
      noun="clientes"
      rows={ROWS}
      columns={COLUMNS}
      cells={CELLS}
      getRowId={(row) => row.id}
      getRowLabel={(row) => row.name}
      pageSize={6}
      {...props}
    />
  );
}

const MINI = { width: 900, height: 480, scale: 0.33 } as const;

function Mini({ children }: { children: React.ReactNode }) {
  return <Miniature {...MINI}><div className="bg-background p-2">{children}</div></Miniature>;
}

/** Las vistas como pestañas sueltas encima de la tabla: lo que no se hace. */
function TabsOverList() {
  return (
    <Mini>
      <Tabs defaultValue="all">
        <TabsList className="mb-2">
          {VIEWS.map((view) => <TabsTrigger key={view.id} value={view.id}>{view.label}</TabsTrigger>)}
        </TabsList>
      </Tabs>
      <Clients tableId="docs-rule-clients-tabs" searchBy={(row) => row.name} />
    </Mini>
  );
}

const NARROW = { width: 420, height: 480, scale: 0.42 } as const;

const SOME_SELECTED: ReadonlySet<string> = new Set(["c-2", "c-3"]);

export const dataListBlockVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La misma lista con lo que cada pantalla le pide. Toca una.",
    items: [
      { id: "full", label: "Con todo", note: "Buscador, selección y la vista de lista para móvil; la configuración se recuerda por `tableId`.", code: '<DataListBlock tableId="clientes" searchBy={(row) => row.name} renderListItem={renderListItem} selectable … />', render: () => <Mini><Clients tableId="docs-visual-clients-full" searchBy={(row) => row.name} renderListItem={renderListItem} selectable /></Mini> },
      { id: "views", label: "Con vistas", note: "`views` en la cabecera, a 32 px, nunca encima de la tabla.", code: '<DataListBlock views={[{ id: "all", label: "Todos", count: 12 }, …]} view={view} onViewChange={setView} … />', render: () => <Mini><Clients tableId="docs-visual-clients-views" views={VIEWS} view="all" searchBy={(row) => row.name} /></Mini> },
      { id: "read-only", label: "Solo lectura", note: "Lo mínimo: filas, columnas y celdas. Queda la tabla configurable y su paginación.", code: '<DataListBlock tableId="clientes-lectura" rows={rows} columns={columns} cells={cells} getRowId={(row) => row.id} />', render: () => <Mini><Clients tableId="docs-visual-clients-readonly" /></Mini> },
      { id: "list", label: "Como lista", note: "Con `fit` y un marco más angosto que `fitMinWidth`, se lee como lista.", code: "<DataListBlock fit fitMinWidth={720} renderListItem={renderListItem} … />", render: () => <Miniature width={420} height={480} scale={0.33}><div className="bg-background p-2"><Clients tableId="docs-visual-clients-list" renderListItem={renderListItem} fit selectable /></div></Miniature> },
    ],
  },
  anatomy: {
    lead: "La cabecera es igual en todas las listas: título a la izquierda y, en una línea, todo lo demás.",
    render: () => (
      <Pinned pins={[{ left: "6%", top: "7%" }, { left: "50%", top: "7%" }, { left: "70%", top: "7%" }, { left: "95%", top: "7%" }, { left: "4%", top: "40%" }, { left: "50%", top: "94%" }]}>
        <Miniature width={900} height={480} scale={0.62}><div className="bg-background p-2"><Clients tableId="docs-visual-clients-anatomy" views={VIEWS} view="all" searchBy={(row) => row.name} selectable /></div></Miniature>
      </Pinned>
    ),
    marks: [
      "El título con el total (`showCount`) y, si hace falta, una descripción debajo.",
      "El buscador, sobre el texto de `searchBy`.",
      "Las vistas (`views`), luego los filtros y las acciones propias.",
      "«Columnas»: orden, visibilidad, fijado, tabla o lista y modo de filas.",
      "La casilla de cada fila y la de «seleccionar la página».",
      "La paginación (o la carga al bajar), con `pageSize`.",
    ],
  },
  states: {
    lead: "Lo que dice la lista según sus datos. Se recorren solos.",
    items: [
      { id: "loading", label: "Cargando", note: "`loading`: la silueta de las filas mientras llegan.", render: () => <Mini><Clients tableId="docs-visual-clients-loading" loading /></Mini> },
      { id: "rows", label: "Con filas", note: "Lo normal: la primera página.", render: () => <Mini><Clients tableId="docs-visual-clients-rows" selectable /></Mini> },
      { id: "selected", label: "Con selección", note: "La cabecera conserva el título y suma «Ver seleccionados (N)».", render: () => <Mini><Clients tableId="docs-visual-clients-selected" selectable selected={SOME_SELECTED} /></Mini> },
      { id: "empty", label: "Vacía", note: "Sin filas dice que no hay nada; distinto de «nada coincide con la búsqueda».", render: () => <Mini><Clients tableId="docs-visual-clients-empty" rows={[]} /></Mini> },
    ],
  },
  inAction: { lead: "La clientela de la barbería: las vistas separan a quién toca llamar y la selección se queda al cambiar de página.", hint: "Cambia de vista, busca o marca clientes", render: () => <ClientsScene /> },
  keyboard: [
    { key: "Tab", does: "recorre buscador, vistas, «Columnas», las casillas y la paginación" },
    { key: "Espacio", does: "marca o desmarca la casilla con el foco" },
    { key: "Enter", does: "abre el menú o activa el botón con el foco" },
    { key: "Escape", does: "cierra el menú de columnas o de acciones" },
  ],
  rules: [
    {
      title: "Vistas en la cabecera",
      bad: { note: "Pestañas encima de la tabla: dos cabeceras y la lista baja.", render: () => <TabsOverList /> },
      good: { note: "Las vistas en la línea de la cabecera, a 32 px.", render: () => <Mini><Clients tableId="docs-rule-clients-views" views={VIEWS} view="all" searchBy={(row) => row.name} /></Mini> },
    },
    {
      title: "El total no va en el título",
      bad: { note: "«Clientes (12)» y al lado el 12 de showCount: dicho dos veces.", render: () => <Mini><Clients tableId="docs-rule-clients-count-bad" title="Clientes (12)" /></Mini> },
      good: { note: "El título solo; el total lo pone showCount.", render: () => <Mini><Clients tableId="docs-rule-clients-count-good" /></Mini> },
    },
    {
      title: "Lista para el celular",
      bad: { note: "Sin renderListItem, en angosto la tabla se aprieta y se corta.", render: () => <Miniature {...NARROW}><div className="bg-background p-2"><Clients tableId="docs-rule-clients-narrow-bad" /></div></Miniature> },
      good: { note: "Con renderListItem y fit, se lee como lista.", render: () => <Miniature {...NARROW}><div className="bg-background p-2"><Clients tableId="docs-rule-clients-narrow-good" renderListItem={renderListItem} fit /></div></Miniature> },
    },
  ],
  checks: [
    { id: "table-id", title: "Un tableId estable y único", detail: "Es la llave de las preferencias: si cambia, se pierden.", code: 'tableId="clientes"' },
    { id: "labels", title: "Cada casilla con nombre", detail: "`getRowLabel` nombra la fila que marca la casilla.", code: "getRowLabel={(row) => row.name}" },
    { id: "views", title: "Vistas en la cabecera", detail: "Nada de pestañas encima de la tabla: van en `views`.", code: "views={VIEWS}" },
    { id: "list", title: "Lista para móvil", detail: "Da `renderListItem` si la lista se va a leer a 375 px.", code: "renderListItem={renderListItem}" },
    { id: "actions", title: "Acciones una sola vez", detail: "Las mismas `recordActions` para la lista y la barra; escucha `onActionsPlacementChange`.", code: "recordActions={actions}" },
    { id: "count", title: "El total no va en el título", detail: "Lo pone `showCount`; no lo escribas a mano.", code: "showCount" },
  ],
  history: [{ date: "30 dic 2026", title: "Todo al lado del título", body: "En el teléfono, buscar, filtros, «⋮» y la acción principal van en iconos junto al título. El campo de buscar sale al tocar su icono. Las acciones de la pantalla llegan con `hostsScreenActions`." }, { date: "29 dic 2026", title: "Tarjetas en el teléfono", body: "Por debajo de 1024 px cada registro es una tarjeta, no una fila de un bloque. El estado va al pie." }, { date: "29 dic 2026", title: "Sin resultados, otra salida", body: "`noMatch.action` recibe lo buscado: Clientes ofrece crear a la persona con ese celular." }, { date: "22 dic 2026", title: "Una lista, una forma", body: "Por debajo de 1024 px las filas van en un bloque con líneas y la cabecera cabe en una: buscador y «Filtros» con su cifra. Vistas, orden y «Seleccionar» pasan a la hoja. `filterCount` cuenta los filtros que no usan `FilterPanel`." }, { date: "21 dic 2026", title: "Buscador con «Cancelar»", body: "Por debajo de 1024 px el buscador es más alto, trae «Buscar» en el teclado y «Cancelar» mientras tiene el foco." }, { date: "21 dic 2026", title: "«Seleccionar» en pantalla chica", body: "Por debajo de 1024 px las casillas no están siempre a la vista: «Seleccionar» las muestra y «Listo» suelta lo marcado, como en la app." }, { date: "21 dic 2026", title: "Sin páginas en pantalla chica", body: "Por debajo de 1024 px se carga al llegar al final, sin paginación: como en la app." }, { date: "21 dic 2026", title: "Lista en pantalla chica", body: "Por debajo de 1024 px, toda lista con `renderListItem` se lee como lista, sin `fit`: la misma decisión que la app de iOS y Android." }, { date: "18 dic 2026", title: "Sin resultados con salida", body: "`noMatch` dice que los filtros no dejan nada y los quita de un toque." }, MOLD_HISTORY, { date: "16 dic 2026", title: "Skeleton al cargar", body: "`loading` muestra la silueta de las filas." }, { date: "15 dic 2026", title: "Vistas en desplegable", body: "`viewsVariant=\"select\"` para cuando las vistas no caben en una línea." }, { date: "22 sep 2026", title: "Nace DataListBlock", body: "Una lista con buscador, columnas, tabla o lista, selección y estado vacío." }],
};

function ClientsScene() {
  const [view, setView] = React.useState("all");
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  const rows = view === "all" ? ROWS : ROWS.filter((row) => row.rhythm === view);
  return (
    <div className="w-full">
      <Clients
        tableId="docs-visual-clients-live"
        description={selected.size ? `${selected.size} marcados para llamar` : "Quién está al día y a quién toca llamar"}
        rows={rows}
        views={VIEWS}
        view={view}
        onViewChange={setView}
        searchBy={(row) => row.name}
        renderListItem={renderListItem}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
      />
    </div>
  );
}
