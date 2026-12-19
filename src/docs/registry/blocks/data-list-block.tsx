import { DataListBlock } from "@/components/blocks";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { ListItem } from "@/components/data-display/ListItem";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { defineEntry, definePlayground } from "../types";
import { dataListBlockVisual } from "./visuals";

interface DemoRow {
  id: string;
  name: string;
  area: string;
  owner: string;
  progress: number;
  status: "active" | "pending" | "completed";
}

const STATUS_LABELS = { active: "En curso", pending: "Sin iniciar", completed: "Cerrado" } as const;
const AREAS = ["Ventas", "Marketing", "Producto", "Operaciones", "Soporte"];
const OWNERS = ["Renata Méndez", "Carlos Rojas", "Ana Torres", "Diego Salazar"];
const STATUSES = ["active", "pending", "completed"] as const;

/** 24 filas deterministas: la demo no puede cambiar entre recargas. */
const DEMO_ROWS: readonly DemoRow[] = Array.from({ length: 24 }, (_, index) => ({
  id: `p-${index + 1}`,
  name: `${["Plan trimestral", "Seguimiento mensual", "Revisión semestral", "Programa anual"][index % 4]} ${2026 + (index % 2)}`,
  area: AREAS[index % AREAS.length]!,
  owner: OWNERS[index % OWNERS.length]!,
  progress: (index * 17) % 101,
  status: STATUSES[index % 3]!,
}));

const DEMO_COLUMNS: readonly TableColumnSpec[] = [
  { id: "name", label: "Nombre" },
  { id: "area", label: "Área" },
  { id: "owner", label: "Responsable" },
  { id: "status", label: "Estado" },
  { id: "progress", label: "Avance" },
];

const DEMO_CELLS: TableColumnCells<DemoRow> = {
  name: { head: "Nombre", cell: (row) => row.name, cellClassName: "font-medium text-text-primary" },
  area: { head: "Área", cell: (row) => row.area, cellClassName: "text-text-secondary" },
  owner: { head: "Responsable", cell: (row) => row.owner, cellClassName: "text-text-secondary" },
  status: {
    head: "Estado",
    cell: (row) => <StatusBadge status={row.status} label={STATUS_LABELS[row.status]} />,
  },
  progress: {
    head: "Avance",
    headClassName: "text-right",
    cell: (row) => `${row.progress}%`,
    cellClassName: "text-right tabular-nums",
  },
};

const renderListItem = (row: DemoRow, state: { selected: boolean; toggle: () => void }) => (
  <ListItem
    leading={<Checkbox checked={state.selected} onCheckedChange={state.toggle} aria-label={`Seleccionar ${row.name}`} />}
    title={row.name}
    description={`${row.area} · ${row.owner}`}
    meta={
      <span className="flex items-center gap-inline">
        <Progress value={row.progress} className="h-1.5 w-20" />
        <span className="w-10 text-right tabular-nums">{row.progress}%</span>
      </span>
    }
    actions={<StatusBadge status={row.status} label={STATUS_LABELS[row.status]} />}
    selected={state.selected}
  />
);

const DATA_SNIPPET = `const columns = [
  { id: "name", label: "Nombre" },
  { id: "area", label: "Área" },
  // …
];

const cells = {
  name: { head: "Nombre", cell: (row) => row.name },
  status: { head: "Estado", cell: (row) => <StatusBadge status={row.status} /> },
  // …
};`;

export const dataListBlockEntry = defineEntry({
  id: "data-list-block",
  name: "DataListBlock",
  group: "blocks",
  description:
    "Una lista de datos con todo lo que se le pide a una: buscador, configuración de columnas (orden, visibilidad y fijado), vista de tabla o de lista, filas por página o carga al bajar, selección múltiple y estado vacío. Quien lo usa declara qué se lista —filas, columnas y celdas— y no cómo se opera. Las preferencias se recuerdan por `tableId` entre sesiones.",
  importPath: 'import { DataListBlock } from "@/components/blocks"',
  sourcePath: "src/components/blocks/DataListBlock.tsx",
  status: "stable",
  tags: ["bloque", "tabla", "lista", "selección"],
  playground: definePlayground({
    controls: {
      selectable: { type: "boolean", label: "Selección múltiple", default: true },
      searchable: { type: "boolean", label: "Buscador", default: true },
      showCount: { type: "boolean", label: "Contador en el título", default: true },
      pageSize: { type: "number", label: "Filas por página", default: 8, min: 4, max: 20, step: 2 },
    },
    layout: "stretch",
    render: ({ selectable, searchable, showCount, pageSize }) => (
      <DataListBlock
        tableId="docs-data-list-playground"
        title="Lista de procesos"
        noun="procesos"
        rows={DEMO_ROWS}
        columns={DEMO_COLUMNS}
        cells={DEMO_CELLS}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        searchBy={searchable ? (row) => row.name : undefined}
        renderListItem={renderListItem}
        selectable={selectable}
        showCount={showCount}
        pageSize={pageSize}
      />
    ),
    code: ({ selectable, searchable, showCount, pageSize }) => `${DATA_SNIPPET}

<DataListBlock
  tableId="procesos"
  title="Lista de procesos"
  noun="procesos"
  rows={procesos}
  columns={columns}
  cells={cells}
  getRowId={(row) => row.id}
  getRowLabel={(row) => row.name}${searchable ? "\n  searchBy={(row) => row.name}" : ""}
  renderListItem={renderListItem}${selectable ? "\n  selectable" : ""}${showCount ? "" : "\n  showCount={false}"}
  pageSize={${pageSize}}
/>`,
  }),
  examples: [
    {
      id: "full",
      title: "Con todo puesto",
      description:
        "El caso habitual. El botón de configuración cambia entre tabla y lista, ordena y oculta columnas, y alterna entre paginación y carga al bajar; todo se recuerda por `tableId`.",
      layout: "stretch",
      code: `<DataListBlock
  tableId="procesos"
  title="Lista de procesos"
  noun="procesos"
  rows={procesos}
  columns={columns}
  cells={cells}
  getRowId={(row) => row.id}
  searchBy={(row) => row.name}
  renderListItem={renderListItem}
  selectable
/>`,
      render: () => (
        <DataListBlock
          tableId="docs-data-list-full"
          title="Lista de procesos"
          noun="procesos"
          rows={DEMO_ROWS}
          columns={DEMO_COLUMNS}
          cells={DEMO_CELLS}
          getRowId={(row) => row.id}
          getRowLabel={(row) => row.name}
          searchBy={(row) => row.name}
          renderListItem={renderListItem}
          selectable
        />
      ),
    },
    {
      id: "read-only",
      title: "Solo lectura",
      description:
        "Sin `selectable`, sin `searchBy` y sin `renderListItem`: queda la tabla configurable y su paginación. Es lo mínimo que hay que declarar.",
      layout: "stretch",
      code: `<DataListBlock
  tableId="procesos-lectura"
  title="Procesos del periodo"
  noun="procesos"
  rows={procesos}
  columns={columns}
  cells={cells}
  getRowId={(row) => row.id}
/>`,
      render: () => (
        <DataListBlock
          tableId="docs-data-list-readonly"
          title="Procesos del periodo"
          noun="procesos"
          rows={DEMO_ROWS.slice(0, 6)}
          columns={DEMO_COLUMNS}
          cells={DEMO_CELLS}
          getRowId={(row) => row.id}
        />
      ),
    },
    {
      id: "empty",
      title: "Sin filas",
      description:
        "El bloque distingue «no hay nada» de «nada coincide con la búsqueda». Con `emptyState` se cambia el texto de ambos casos.",
      layout: "stretch",
      code: `<DataListBlock
  tableId="procesos-vacio"
  title="Lista de procesos"
  noun="procesos"
  rows={[]}
  columns={columns}
  cells={cells}
  getRowId={(row) => row.id}
/>`,
      render: () => (
        <DataListBlock
          tableId="docs-data-list-empty"
          title="Lista de procesos"
          noun="procesos"
          rows={[]}
          columns={DEMO_COLUMNS}
          cells={DEMO_CELLS}
          getRowId={(row) => row.id}
        />
      ),
    },
  ],
  props: [
    { name: "tableId", type: "string", description: "Identidad de la lista: con ella se recuerdan columnas, vista y modo de filas. Si cambia, quien la usaba pierde sus ajustes." },
    { name: "title", type: "ReactNode", description: "El título de la lista, en la cabecera del marco." },
    { name: "views", type: "DataListView[]", description: "Las vistas de la lista (`{ id, label, count?, icon? }`): pestañas en la cabecera, entre el buscador y los filtros, de 32 px como el resto. Con una sola, no se pintan. Nunca encima de la tabla." },
    { name: "view", type: "string", description: "La vista activa." },
    { name: "onViewChange", type: "(id: string) => void", description: "Al cambiar de vista; el bloque vuelve a la primera página." },
    { name: "viewsVariant", type: '"tabs" | "select"', default: '"tabs"', description: "Cómo se eligen las vistas: pestañas a la vista o un desplegable que dice la elegida y su cuenta. El desplegable, cuando hay muchas vistas o la cabecera no cabe en una línea (Satisfacción)." },
    { name: "viewsLabel", type: "string", default: '"Vista"', description: "Qué eligen las vistas, para lectores de pantalla." },
    { name: "showCount", type: "boolean", default: "true", description: "El total tras filtrar, en una insignia junto al título." },
    { name: "noun", type: "string", description: "El sustantivo en plural —«procesos»— para los textos de estado, resumen y etiquetas." },
    { name: "rows", type: "readonly T[]", description: "Las filas ya filtradas por lo que decida la pantalla. El buscador del bloque filtra encima." },
    { name: "columns", type: "TableColumnSpec[]", description: "Las columnas declaradas una sola vez: id, etiqueta y si es fija u oculta por defecto." },
    { name: "cells", type: "TableColumnCells<T>", description: "Encabezado y celda de cada columna, juntos, para que mover una no desalinee la otra." },
    { name: "getRowId", type: "(row: T) => string", description: "La clave estable de cada fila. Es lo que guarda la selección." },
    { name: "getRowLabel", type: "(row: T) => string", description: "Cómo se nombra una fila en la casilla que la selecciona. Sin ella se usa el id." },
    { name: "searchBy", type: "(row: T) => string", description: "Sobre qué texto busca el buscador. Sin ella no hay buscador." },
    { name: "renderListItem", type: "(row, state) => ReactNode", description: "El dibujo de una fila en la vista lista. Sin ella el bloque se queda siempre en tabla. El `state` trae ya construidos `checkbox` y `menu` —uno u otro, según la preferencia—: colócalos, no los construyas." },
    { name: "DataListRowState", type: "{ selected; toggle; checkbox; menu }", description: "Lo que el bloque pasa a `renderListItem`. `checkbox` va en `leading` y `menu` al final; el que no aplique llega como `null`." },
    { name: "selectable", type: "boolean", default: "false", description: "Añade la casilla por fila y la de «seleccionar la página»." },
    { name: "selected", type: "ReadonlySet<string>", description: "Con ella la selección la manda quien llama; sin ella, el bloque. Pásala cuando la pantalla necesite leerla —por ejemplo para abrir el action rail." },
    { name: "onSelectedChange", type: "(next: ReadonlySet<string>) => void", description: "Se avisa en cada cambio de selección, mande quien mande." },
    { name: "recordActions", type: "RailActionSpec[]", description: "Lo que se puede hacer con los registros, con el mismo modelo declarativo que la barra flotante: cada acción dice su `scope` (`single`, `bulk`) y se pintan las que apliquen. Dónde se pintan lo decide quien mira desde el panel." },
    { name: "onActionsPlacementChange", type: "(placement: \"rail\" | \"inline\") => void", description: "Avisa de dónde quiere las acciones quien mira. La pantalla lo usa para decidir también las suyas: con `rail` monta la barra flotante y deja su cabecera sin botones; con `inline` los devuelve arriba y no monta la barra." },
    { name: "gender", type: '"f" | "m"', default: '"m"', description: "Concordancia del recuento: «3 seleccionadas» frente a «3 seleccionados»." },
    { name: "pageSize", type: "number", default: "10", description: "Filas por página, y también el tamaño del salto al cargar bajando." },
    { name: "emptyState", type: "ReactNode", description: "Reemplaza el texto de lista vacía." },
    { name: "noMatch", type: "{ title, description?, onClear?, clearLabel?, testId? }", description: "Hay datos, pero el buscador o los filtros no dejan ninguno: qué decir y «Quitar filtros». Gana a `emptyState`; pásalo solo si hay datos detrás." },
    { name: "actions", type: "ReactNode", description: "Acciones propias de la lista (agrupar, exportar, información): después de los filtros y antes de «Columnas». `size=\"sm\"`." },
    { name: "filters", type: "ReactNode", description: "Los filtros: el botón «Filtros» con su panel y, si hace falta, uno a la vista (un rango de fechas con `size=\"sm\"`, una categoría con `h-8`). Van después del buscador y de las vistas." },
    { name: "fit", type: "boolean", default: "false", description: "La tabla cabe en su marco y nunca pide scroll horizontal: las columnas con ancho en `headClassName` lo guardan, la que no lo declara se queda con el resto, y el texto que no cabe se corta con elipsis (el tooltip global lo enseña entero). Si el marco es más angosto que `fitMinWidth` y hay `renderListItem`, se lee como lista." },
    { name: "fitMinWidth", type: "number", default: "720", description: "Con `fit`: el ancho del marco, en px, por debajo del cual la tabla pasa a lista. Súmale a los anchos fijos lo mínimo que necesita la columna flexible." },
    { name: "description", type: "string", description: "Línea secundaria bajo el título." },
    { name: "searchPlaceholder", type: "string", default: '"Buscar por nombre"', description: "Texto del buscador; también es su nombre accesible." },
    { name: "loading", type: "boolean", default: "false", description: "Mientras llegan las filas: la cabecera se queda y el cuerpo muestra filas de skeleton. Pásale `query.isPending`." },
  ],
  choose: {
    when: ["Cualquier lista de registros de una pantalla: clientes, servicios, gastos."],
    instead: [
      { need: "Es una tabla corta y fija, o va en un panel", use: "table-shell" },
      { need: "Son pocas filas sin columnas", use: "list-item" },
      { need: "Se cambian de etapa arrastrando", use: "kanban" },
      { need: "Se cruzan dos ejes", use: "heatmap-explorer" },
    ],
    pitfalls: ["Busca, ordena y pagina en el navegador con las filas que recibe: no pide páginas al servidor.", "Cambiar `tableId` borra las preferencias de quien ya usaba la lista.", "Sin `renderListItem` no hay vista de lista, y con `fit` tampoco se adapta a un ancho angosto."],
  },
  guidelines: {
    do: [
      "La cabecera es igual en todas las listas: a la izquierda el título y, si hace falta, una descripción debajo (el total, un resumen); a la derecha, en la misma línea y en este orden, el buscador, las vistas (`views`), los filtros, las acciones y «Columnas». Todo de 32 px de alto.",
      "Las pestañas que cambian lo que lista la tabla («Todos · Fijos · Variables», «Por hacer · Resultados») van en `views`, nunca encima de la tabla. Si cambian entre dos tablas distintas, las dos las llevan en su cabecera.",
      "Con filas marcadas la cabecera no se sustituye: conserva título y descripción, suma las acciones de lo marcado como iconos (el nombre, al pasar por encima; lo que no cabe tras «⋮») y «Ver seleccionados (N)», que ya dice cuántos hay, filtra la lista a lo marcado y se lee «Ver todos» puesto. Se apartan las vistas y las acciones propias de la lista.",
      "Con varios marcados solo salen las acciones que comparten todos (`sharedBy`): una que vale para unos y no para otros no se ofrece. Si no queda ninguna, la cabecera dice «Sin acciones en común».",
      "Toda tabla con acciones de registro lleva su columna «Acciones», fija a la derecha: el «⋮» si son varias, la acción misma si es una sola.",
      "Dale un `tableId` estable y único por pantalla: es la llave de las preferencias de quien la usa.",
      "Declara `recordActions` una sola vez y pásaselas también a la barra: son la misma lista, y así los dos sitios se comportan igual.",
      "Escucha `onActionsPlacementChange`: si la pantalla monta la barra sin hacerlo, las acciones se ven dos veces.",
      "Con `fit`, da ancho en `rem` a las columnas cortas (mide lo que pide su título con orden y filtro), deja sin ancho la principal y pon `truncate` en sus textos: así se reduce la más grande y nada empuja la tabla.",
      "En la barra flotante, que la selección *sustituya* las acciones de la pantalla en vez de sumarse, y que las que solo valen para un registro se caigan en cuanto haya más de uno marcado.",
      "Filtra fuera lo que sea una decisión de la pantalla —una alerta, un periodo— y deja que el bloque se ocupe de la búsqueda.",
      "Pasa `selected` y `onSelectedChange` cuando la pantalla tenga que reaccionar a la selección; si no, deja que el bloque la lleve.",
      "Da `renderListItem` siempre que la lista se vaya a leer en móvil: la vista de lista es la que aguanta el ancho estrecho.",
    ],
    dont: [
      "No repitas el buscador por fuera: si necesitas buscar sobre otro campo, cambia `searchBy`.",
      "No metas el contador a mano en el `title`; para eso está `showCount`.",
    ],
  },
  visual: dataListBlockVisual,
  related: ["table-shell", "list-item", "status-badge", "heatmap-matrix"],
});
