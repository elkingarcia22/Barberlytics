import * as React from "react";
import { FilterSortHeader, SelectionHeaderMenu, SortOnlyHeader } from "@/components/data-display/TableHeaderControls";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { defineEntry, definePlayground } from "../types";
import { tableHeaderControlsVisual } from "./visuals/tableVisuals";

interface Person {
  id: number;
  name: string;
  barber: string;
  visits: number;
}

const BARBERS = ["Mateo", "Daniela", "Camilo", "Emilio"] as const;
const NAMES = ["Andrés Gómez", "Carlos Pérez", "Santiago Pérez", "Julián Ríos", "Felipe Cano", "Samuel Ruiz", "Hernán Moreno", "Nicolás Duarte"];
const PEOPLE: Person[] = NAMES.map((name, index) => ({ id: index + 1, name, barber: BARBERS[index % BARBERS.length], visits: 2 + ((index * 7) % 19) }));
const PAGE_SIZE = 4;
const formatCount = (value: number) => value.toLocaleString("es-CO");

function headerState(selected: ReadonlySet<number>, ids: readonly number[]): boolean | "indeterminate" {
  const count = ids.filter((id) => selected.has(id)).length;
  if (count === 0) return false;
  return count === ids.length ? true : "indeterminate";
}

function SelectionDemo() {
  const [paged, setPaged] = React.useState(true);
  const [selected, setSelected] = React.useState<ReadonlySet<number>>(new Set());
  const allIds = PEOPLE.map((person) => person.id);
  const pageIds = paged ? allIds.slice(0, PAGE_SIZE) : allIds;
  const rows = paged ? PEOPLE.slice(0, PAGE_SIZE) : PEOPLE;
  const select = (ids: readonly number[]) => setSelected((current) => new Set([...current, ...ids]));
  const deselect = (ids: readonly number[]) => setSelected((current) => new Set([...current].filter((id) => !ids.includes(id))));
  const toggle = (id: number) => (selected.has(id) ? deselect([id]) : select([id]));
  const pageSelectedCount = pageIds.filter((id) => selected.has(id)).length;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-[12px] text-text-muted">
        <Button size="xs" variant="outline" onClick={() => setPaged((value) => !value)}>
          Modo: {paged ? "paginado" : "scroll infinito"}
        </Button>
        <span>{formatCount(selected.size)} seleccionados</span>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <SelectionHeaderMenu
                state={headerState(selected, allIds)}
                paged={paged}
                pageCount={pageIds.length}
                matchCount={allIds.length}
                showSelectPage={pageSelectedCount < pageIds.length}
                showSelectAll={selected.size < allIds.length}
                showDeselectPage={pageSelectedCount > 0}
                showDeselectAll={selected.size > 0}
                onSelectPage={() => select(pageIds)}
                onSelectAll={() => select(allIds)}
                onDeselectPage={() => deselect(pageIds)}
                onDeselectAll={() => setSelected(new Set())}
                formatCount={formatCount}
              />
            </TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead>Barbero</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((person) => (
            <TableRow key={person.id} data-state={selected.has(person.id) ? "selected" : undefined}>
              <TableCell className="text-center">
                <Checkbox checked={selected.has(person.id)} onCheckedChange={() => toggle(person.id)} aria-label={`Seleccionar a ${person.name}`} />
              </TableCell>
              <TableCell className="font-medium">{person.name}</TableCell>
              <TableCell>{person.barber}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function FilterSortDemo() {
  const [barbers, setBarbers] = React.useState<ReadonlySet<string>>(new Set());
  const [sort, setSort] = React.useState<{ key: "barber" | "visits"; dir: 1 | -1 } | null>(null);
  const toggleBarber = (barber: string) => setBarbers((current) => (current.has(barber) ? new Set([...current].filter((value) => value !== barber)) : new Set([...current, barber])));
  const sortBy = (key: "barber" | "visits") => setSort((current) => (current?.key === key ? { key, dir: current.dir === 1 ? -1 : 1 } : { key, dir: 1 }));

  const rows = PEOPLE.filter((person) => barbers.size === 0 || barbers.has(person.barber)).sort((a, b) => {
    if (!sort) return 0;
    const diff = sort.key === "visits" ? a.visits - b.visits : a.barber.localeCompare(b.barber);
    return diff * sort.dir;
  });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Cliente</TableHead>
          <TableHead>
            <FilterSortHeader label="Barbero" options={BARBERS} selected={barbers} onToggleFilter={toggleBarber} onClearFilter={() => setBarbers(new Set())} sortActive={sort?.key === "barber"} onSort={() => sortBy("barber")} />
          </TableHead>
          <TableHead>
            <SortOnlyHeader label="Visitas" align="right" sortActive={sort?.key === "visits"} onSort={() => sortBy("visits")} />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((person) => (
          <TableRow key={person.id}>
            <TableCell className="font-medium">{person.name}</TableCell>
            <TableCell>{person.barber}</TableCell>
            <TableCell className="text-right tabular-nums">{person.visits}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const CONDITION_LABELS: Record<string, string> = { onRhythm: "Al día", late: "Tarde", lost: "Perdido" };

function FilterOnlyDemo() {
  const [condition, setCondition] = React.useState<string | null>(null);
  return (
    <div className="flex items-center gap-6 text-sm">
      <FilterSortHeader
        single
        label="Condición"
        options={Object.keys(CONDITION_LABELS)}
        selected={new Set(condition ? [condition] : [])}
        optionLabel={(value) => CONDITION_LABELS[value]}
        onToggleFilter={(value) => setCondition(condition === value ? null : value)}
        onClearFilter={() => setCondition(null)}
      />
      <span className="text-text-muted">{condition ? `Filtrando: ${CONDITION_LABELS[condition]}` : "Sin filtro"}</span>
    </div>
  );
}

const SERVICES = ["Corte", "Barba", "Corte + barba", "Afeitado clásico"] as const;

/** Un encabezado suelto con lo que piden los controles: filtro, orden, un solo valor y estilo del título. */
function HeaderPlayground({ filter, sort, single, align, labelStyle }: { filter: boolean; sort: boolean; single: boolean; align: "left" | "right"; labelStyle: "caps" | "inherit" }) {
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  const [direction, setDirection] = React.useState<"asc" | "desc" | null>(null);
  const onSort = () => setDirection((current) => (current === "asc" ? "desc" : "asc"));
  const toggle = (value: string) =>
    setSelected((current) => {
      if (single) return current.has(value) ? new Set() : new Set([value]);
      return current.has(value) ? new Set([...current].filter((item) => item !== value)) : new Set([...current, value]);
    });
  const header = filter ? (
    <FilterSortHeader
      label="Servicio"
      options={SERVICES}
      selected={selected}
      single={single}
      onToggleFilter={toggle}
      onClearFilter={() => setSelected(new Set())}
      sortActive={sort ? direction !== null : undefined}
      sortDirection={direction ?? undefined}
      onSort={sort ? onSort : undefined}
      align={align}
      labelStyle={labelStyle}
    />
  ) : (
    <SortOnlyHeader label="Servicio" align={align} sortActive={direction !== null} sortDirection={direction ?? undefined} onSort={onSort} labelStyle={labelStyle} />
  );
  return (
    <div className="w-full max-w-xs">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className={align === "right" ? "text-right" : undefined}>{header}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {SERVICES.filter((service) => selected.size === 0 || selected.has(service))
            .sort((a, b) => (direction ? a.localeCompare(b) * (direction === "asc" ? 1 : -1) : 0))
            .map((service) => (
              <TableRow key={service}>
                <TableCell className={align === "right" ? "text-right" : undefined}>{service}</TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  );
}

export const tableHeaderControlsEntry = defineEntry({
  id: "table-header-controls",
  name: "TableHeaderControls",
  group: "data-display",
  description:
    "Los controles que viven en los encabezados de toda tabla seleccionable. Son el menú de selección masiva, el encabezado que ordena y filtra por valores, y el que solo ordena. Una sola copia para que la lista de citas y la de clientes se comporten igual.",
  importPath: 'import { SelectionHeaderMenu, FilterSortHeader, SortOnlyHeader } from "@/components/data-display/TableHeaderControls"',
  sourcePath: "src/components/data-display/TableHeaderControls.tsx",
  status: "stable",
  tags: ["dropdown-menu", "checkbox"],
  playground: definePlayground({
    controls: {
      filter: { type: "boolean", label: "Filtra por valores", default: true },
      sort: { type: "boolean", label: "Ordena", default: true },
      single: { type: "boolean", label: "Un valor a la vez (single)", default: false },
      align: { type: "select", options: ["left", "right"], default: "left" },
      labelStyle: { type: "select", options: ["caps", "inherit"], default: "caps" },
    },
    render: ({ filter, sort, single, align, labelStyle }) => (
      <HeaderPlayground
        key={`${filter}-${sort}-${single}`}
        filter={filter}
        sort={sort}
        single={single}
        align={align as "left" | "right"}
        labelStyle={labelStyle as "caps" | "inherit"}
      />
    ),
    code: ({ filter, sort, single, align, labelStyle }) => {
      const extra = `${align !== "left" ? ` align="${align}"` : ""}${labelStyle !== "caps" ? ` labelStyle="${labelStyle}"` : ""}`;
      if (!filter) return `<SortOnlyHeader label="Servicio"${extra} sortActive={sortActive} sortDirection={direction} onSort={onSort} />`;
      return `<FilterSortHeader${single ? "\n  single" : ""}
  label="Servicio"
  options={["Corte", "Barba", "Corte + barba", "Afeitado clásico"]}
  selected={selected}
  onToggleFilter={toggle}
  onClearFilter={() => setSelected(new Set())}${sort ? "\n  sortActive={sortActive}\n  sortDirection={direction}\n  onSort={onSort}" : ""}${align !== "left" ? `\n  align="${align}"` : ""}${labelStyle !== "caps" ? `\n  labelStyle="${labelStyle}"` : ""}
/>`;
    },
  }),
  examples: [
    {
      id: "selection",
      title: "Selección masiva",
      description: "Con `paged` el encabezado es un menú (esta página / todos); en scroll infinito vuelve a ser una casilla que marca todo lo que hay.",
      layout: "stretch",
      code: `<SelectionHeaderMenu
  state={headerState}            // false | true | "indeterminate"
  paged={paged}
  pageCount={pageIds.length}
  matchCount={allIds.length}
  showSelectPage={pageSelectedCount < pageIds.length}
  showSelectAll={selected.size < allIds.length}
  showDeselectPage={pageSelectedCount > 0}
  showDeselectAll={selected.size > 0}
  onSelectPage={() => select(pageIds)}
  onSelectAll={() => select(allIds)}
  onDeselectPage={() => deselect(pageIds)}
  onDeselectAll={() => setSelected(new Set())}
  formatCount={(n) => n.toLocaleString("es-CO")}
/>`,
      render: () => <SelectionDemo />,
    },
    {
      id: "filter-sort",
      title: "Ordenar y filtrar",
      description: "`FilterSortHeader` para columnas con un conjunto de valores; `SortOnlyHeader` para cifras y fechas, donde filtrar por valor exacto no tiene sentido.",
      layout: "stretch",
      code: `<FilterSortHeader
  label="Barbero"
  options={BARBERS}
  selected={barbers}
  onToggleFilter={toggleBarber}
  onClearFilter={() => setBarbers(new Set())}
  sortActive={sort?.key === "barber"}
  onSort={() => sortBy("barber")}
/>
<SortOnlyHeader label="Visitas" align="right" sortActive={sort?.key === "visits"} onSort={() => sortBy("visits")} />`,
      render: () => <FilterSortDemo />,
    },
    {
      id: "filter-only",
      title: "Solo filtrar, un valor a la vez",
      description: "Sin `onSort` el encabezado queda como texto normal y solo lleva el embudo. Con `single` el menú marca un valor con un visto y se cierra al elegir; `optionLabel` nombra las claves y puede llevar el recuento. Es el filtro de columna de «Clientes 2».",
      layout: "stretch",
      code: `<FilterSortHeader
  single
  label="Condición"
  options={["onRhythm", "late", "lost"]}
  selected={new Set(condition ? [condition] : [])}
  optionLabel={(value) => LABELS[value]}
  onToggleFilter={(value) => setCondition(condition === value ? null : value)}
  onClearFilter={() => setCondition(null)}
/>`,
      render: () => <FilterOnlyDemo />,
    },
  ],
  props: [
    { name: "SelectionHeaderMenu.state", type: 'boolean | "indeterminate"', description: "Cuántas filas están marcadas: ninguna, algunas o todas." },
    { name: "SelectionHeaderMenu.paged", type: "boolean", description: "Si la tabla se lee por páginas. Solo entonces hay menú; en scroll infinito es una casilla." },
    { name: "SelectionHeaderMenu.pageCount / matchCount", type: "number", description: "Filas en la página actual y filas que coinciden con búsqueda y filtros." },
    { name: "SelectionHeaderMenu.show*", type: "boolean", description: "Qué opciones del menú se ofrecen (seleccionar/deseleccionar página o todos)." },
    { name: "SelectionHeaderMenu.on*", type: "() => void", description: "Las cuatro acciones del menú." },
    { name: "SelectionHeaderMenu.align", type: '"center" | "start"', default: '"center"', description: "Dónde cae la marca; debe coincidir con la casilla de las filas." },
    { name: "HeaderSelectAllCheckbox", type: "component", description: "La casilla sola, para tablas sin páginas; `SelectionHeaderMenu` la usa cuando `paged` es falso." },
    { name: "FilterSortHeader.options / selected", type: "readonly string[] / ReadonlySet<string>", description: "Los valores filtrables y los marcados." },
    { name: "FilterSortHeader.defaultAllSelected", type: "boolean", default: "false", description: "Cierto cuando un conjunto vacío significa «nada excluido» en vez de «nada elegido»." },
    { name: "FilterSortHeader.filterLabel", type: "string", description: "Nombre del embudo para el lector de pantalla si difiere del título." },
    { name: "FilterSortHeader.single", type: "boolean", default: "false", description: "Un solo valor a la vez: visto en vez de casillas y el menú se cierra al elegir." },
    { name: "FilterSortHeader.optionLabel", type: "(value: string) => ReactNode", description: "Cómo se nombra cada valor cuando `options` son claves; admite el recuento al lado." },
    { name: "FilterSortHeader.sortActive / onSort", type: "boolean / () => void", description: "Opcionales: sin `onSort` la columna solo filtra y el título queda con el estilo de los demás encabezados." },
    { name: "SortOnlyHeader.label", type: "ReactNode", description: "Título de la columna; admite nodos para alternar nombre largo y abreviatura." },
    { name: "sortActive / onSort", type: "boolean / () => void", description: "Si esta columna manda el orden y qué hacer al pulsar." },
    { name: "align", type: '"left" | "right"', default: '"left"', description: "Alineación del encabezado; a la derecha en columnas numéricas." },
    { name: "sortDirection", type: '"asc" | "desc"', description: "Hacia dónde ordena la columna activa: la flecha apunta arriba o abajo en vez de la doble." },
    { name: "labelStyle", type: '"caps" | "inherit"', default: '"caps"', description: "`caps` en versalitas; `inherit` toma el estilo de los demás encabezados de la tabla (`DataListBlock`)." },
    { name: "SelectionHeaderMenu.formatCount", type: "(n: number) => string", description: "Cómo se escriben los conteos del menú." },
  ],
  choose: {
    when: ["Armas una tabla seleccionable a mano y necesitas sus encabezados: seleccionar, ordenar, filtrar."],
    instead: [
      { need: "Es una lista normal de registros: ya los trae", use: "data-list-block" },
      { need: "El filtro no corresponde a una columna", use: "filter-panel" },
    ],
    pitfalls: ["El menú de selección ya es un botón: una casilla real dentro sería un botón dentro de otro."],
  },
  guidelines: {
    do: ["Filtra dentro de la columna lo que es un valor de esa columna (condición, sucursal); deja en la barra de filtros lo que no tiene columna (origen, restricción).", "Alinea `align` del menú con la casilla de las filas; si no, la columna se lee como dos.", "Usa `SortOnlyHeader` en cifras, porcentajes y fechas.", "Recalcula los `show*` desde el estado real: el menú solo ofrece lo que tiene sentido."],
    dont: ["No ofrezcas «esta página» en scroll infinito; pasa `paged={false}`."],
  },
  related: ["table", "table-config", "checkbox", "dropdown-menu"],
  visual: tableHeaderControlsVisual,
});
