import * as React from "react";
import { MenuStill, type StillMenuItem } from "./stillMenus";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Spinner } from "@/components/feedback/Spinner";
import {
  StatusBadge,
  type StatusType,
} from "@/components/data-display/StatusBadge";
import { TableShell } from "@/components/data-display/TableShell";
import {
  FilterSortHeader,
  SelectionHeaderMenu,
  SortOnlyHeader,
} from "@/components/data-display/TableHeaderControls";
import {
  RowActionsMenu,
  type RowAction,
} from "@/components/data-display/RowActionsMenu";
import { RowContextMenu } from "@/components/data-display/RowContextMenu";
import {
  ConfigurableHeaderCells,
  ConfigurableRowCells,
  LazyRowsSentinel,
  LazyRowsSummary,
  TableConfigButton,
  useColumnDrag,
  useLazyRows,
  useTableConfig,
  type TableColumnCells,
  type TableColumnSpec,
  type TableRowsMode,
} from "@/components/data-display/table-config";
import type { DocVisual } from "../../types";

/**
 * Los bloques visuales de las piezas de tabla del grupo Datos (TableShell, los controles de
 * encabezado, la tabla configurable y los menús de fila), con la agenda y la clientela de la
 * barbería y el mismo molde que la ficha de Botón.
 */

const BASE_HISTORY = {
  date: "17 dic 2026",
  title: "Ficha con el molde de Botón",
  body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad.",
};
const noop = () => undefined;

interface Visit {
  id: string;
  client: string;
  barber: string;
  service: string;
  time: string;
  total: number;
  status: StatusType;
  label: string;
}

const VISITS: Visit[] = [
  {
    id: "v1",
    client: "Santiago Pérez",
    barber: "Mateo",
    service: "Corte y barba",
    time: "10:00",
    total: 45000,
    status: "completed",
    label: "Cobrada",
  },
  {
    id: "v2",
    client: "Mateo Rojas",
    barber: "Camilo",
    service: "Fade",
    time: "10:45",
    total: 35000,
    status: "active",
    label: "En la silla",
  },
  {
    id: "v3",
    client: "Andrés Gómez",
    barber: "Daniela",
    service: "Corte clásico",
    time: "11:30",
    total: 30000,
    status: "pending",
    label: "Sin confirmar",
  },
  {
    id: "v4",
    client: "Julián Torres",
    barber: "Mateo",
    service: "Barba",
    time: "12:15",
    total: 25000,
    status: "error",
    label: "No vino",
  },
  {
    id: "v5",
    client: "Felipe Castro",
    barber: "Camilo",
    service: "Corte niño",
    time: "2:00",
    total: 22000,
    status: "pending",
    label: "Sin confirmar",
  },
];

const money = (value: number) => `$${value.toLocaleString("es-CO")}`;

function VisitsTable({
  rows = VISITS,
  head = true,
}: {
  rows?: readonly Visit[];
  head?: boolean;
}) {
  return (
    <Table>
      {head && (
        <TableHeader>
          <TableRow>
            <TableHead className="pl-6">Cliente</TableHead>
            <TableHead>Hora</TableHead>
            <TableHead className="pr-6 text-right">Estado</TableHead>
          </TableRow>
        </TableHeader>
      )}
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell className="pl-6 font-medium">{row.client}</TableCell>
            <TableCell className="tabular-nums text-text-secondary">
              {row.time}
            </TableCell>
            <TableCell className="pr-6 text-right">
              <StatusBadge status={row.status} label={row.label} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const SHELL_ACTIONS = (
  <Button size="sm" variant="outline">
    <ThemaIcon name="download" />
    Exportar
  </Button>
);
const SHELL_TITLE = (
  <span className="flex items-center gap-2">
    Citas de hoy <Badge variant="neutral">{VISITS.length}</Badge>
  </span>
);

/* ── TableShell ────────────────────────────────────────────────────────────────────────── */

function ShellScene() {
  const [loading, setLoading] = React.useState(false);
  const [onlyPending, setOnlyPending] = React.useState(false);
  React.useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setLoading(false), 1200);
    return () => window.clearTimeout(timer);
  }, [loading]);
  const rows = onlyPending
    ? VISITS.filter(
        (row) =>
          row.status === "pending" &&
          row.barber === "Daniela" &&
          row.time === "9:00",
      )
    : VISITS;
  return (
    <TableShell
      className="w-full max-w-2xl"
      title={SHELL_TITLE}
      description="Sede Centro · martes 17"
      actions={
        <>
          <Button
            size="sm"
            variant={onlyPending ? "secondary" : "outline"}
            onClick={() => setOnlyPending((value) => !value)}
          >
            {onlyPending ? "Ver todas" : "Solo Daniela a las 9"}
          </Button>
          <Button size="sm" variant="outline" onClick={() => setLoading(true)}>
            <ThemaIcon name="refresh" />
            Recargar
          </Button>
        </>
      }
      loading={loading}
      loadingRows={4}
      empty={rows.length === 0}
      emptyState={
        <EmptyState
          className="border-0 bg-transparent"
          icon="calendar"
          title="Daniela no tiene citas a las 9"
          description="Quita el filtro para ver el día completo."
          action={
            <Button
              size="sm"
              variant="outline"
              onClick={() => setOnlyPending(false)}
            >
              Ver todas
            </Button>
          }
        />
      }
      footer={
        <p className="text-xs text-text-muted">
          {rows.length} citas ·{" "}
          {money(rows.reduce((sum, row) => sum + row.total, 0))} previstos
        </p>
      }
    >
      <VisitsTable rows={rows} />
    </TableShell>
  );
}

export const tableShellVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El marco de una lista: título, acciones, la tabla a sangre y su pie, en una sola superficie.",
    items: [
      {
        id: "card",
        label: "Tarjeta",
        note: 'surface="card": fondo y borde alrededor de todo.',
        code: '<TableShell title="Citas de hoy" actions={…}><Table>…</Table></TableShell>',
        render: () => (
          <TableShell
            className="w-full"
            title={SHELL_TITLE}
            actions={SHELL_ACTIONS}
          >
            <VisitsTable head={false} rows={VISITS.slice(0, 1)} />
          </TableShell>
        ),
      },
      {
        id: "header",
        label: "Solo cabecera",
        note: 'surface="header": para filas que ya traen su borde (una lista de tarjetas).',
        code: '<TableShell surface="header" title="Clientes">…</TableShell>',
        render: () => (
          <TableShell className="w-full" surface="header" title="Clientes">
            <div className="flex flex-col gap-1.5 pt-2">
              {VISITS.slice(0, 2).map((row) => (
                <div
                  key={row.id}
                  className="rounded-xl border border-border/60 bg-surface px-4 py-1.5 text-sm font-medium text-text-primary"
                >
                  {row.client}
                </div>
              ))}
            </div>
          </TableShell>
        ),
      },
      {
        id: "footer",
        label: "Con pie",
        note: "footer: paginación o el resumen, dentro del marco y con su línea.",
        code: "<TableShell footer={<p>5 citas · $157.000</p>}>…</TableShell>",
        render: () => (
          <TableShell
            className="w-full"
            title="Citas de hoy"
            footer={
              <p className="text-xs text-text-muted">1 de 5 citas · $45.000</p>
            }
          >
            <VisitsTable head={false} rows={VISITS.slice(0, 1)} />
          </TableShell>
        ),
      },
    ],
  },
  anatomy: {
    lead: "La tabla va a sangre: las líneas cruzan la tarjeta y el texto de la primera columna se alinea con el título.",
    render: () => (
      <TableShell
        className="w-full max-w-2xl"
        title={SHELL_TITLE}
        description="Sede Centro · martes 17"
        actions={SHELL_ACTIONS}
        footer={
          <p data-anatomy-part="4" className="text-xs text-text-muted">
            5 citas · $157.000 previstos
          </p>
        }
      >
        <VisitsTable rows={VISITS.slice(0, 3)} />
      </TableShell>
    ),
    marks: [
      "title (acepta un nodo con su Badge) y description.",
      "actions: buscador, filtros, configurar.",
      "La tabla, sin padding: la primera columna lleva pl-6.",
      "footer: el pie, separado por su línea.",
    ],
    parts: ["div:has(> h2)", "div:has(> h2) + div", '[data-slot="table-container"]', null],
  },
  states: {
    lead: "La cabecera se queda; cambia el cuerpo. Se recorren solos.",
    items: [
      {
        id: "data",
        label: "Con filas",
        note: "Lo normal.",
        render: () => (
          <TableShell
            className="w-full max-w-2xl"
            title="Citas de hoy"
            actions={SHELL_ACTIONS}
          >
            <VisitsTable rows={VISITS.slice(0, 3)} />
          </TableShell>
        ),
      },
      {
        id: "loading",
        label: "Cargando",
        note: "loading: filas de skeleton; gana sobre empty.",
        render: () => (
          <TableShell
            className="w-full max-w-2xl"
            title="Citas de hoy"
            actions={SHELL_ACTIONS}
            loading
            loadingRows={3}
          >
            <VisitsTable />
          </TableShell>
        ),
      },
      {
        id: "empty",
        label: "Vacía",
        note: "empty y su emptyState, dentro del marco.",
        render: () => (
          <TableShell
            className="w-full max-w-2xl"
            title="Citas de hoy"
            actions={SHELL_ACTIONS}
            empty
            emptyState={
              <EmptyState
                className="border-0 bg-transparent"
                icon="calendar"
                title="No hay citas hoy"
                description="Comparte el enlace de reserva para llenar la agenda."
              />
            }
          >
            <VisitsTable />
          </TableShell>
        ),
      },
    ],
  },
  inAction: {
    lead: "Las citas del día: filtra hasta vaciarla o recárgala para ver el skeleton.",
    hint: "Usa los botones de la cabecera",
    render: () => <ShellScene />,
  },
  checks: [
    {
      id: "no-box",
      title: "Nada de caja dentro de caja",
      detail:
        'La tabla no lleva borde propio: el marco ya lo es. Con filas-tarjeta, surface="header".',
      code: 'surface="header"',
    },
    {
      id: "align",
      title: "La primera columna se alinea",
      detail: "pl-6 en la primera celda y pr-6 en la última.",
      code: '<TableCell className="pl-6">',
    },
    {
      id: "loading",
      title: "Carga con skeleton",
      detail: "loading mantiene la cabecera; no pongas un Spinner en su lugar.",
      code: "loading={isLoading}",
    },
    {
      id: "empty",
      title: "El vacío dice por qué",
      detail: "emptyState distinto si nunca hubo o si el filtro no encuentra.",
      code: "emptyState={<EmptyState … />}",
    },
    {
      id: "footer",
      title: "La paginación va dentro",
      detail: "En footer, no flotando debajo de la tarjeta.",
      code: "footer={<PaginationShell … />}",
    },
  ],
  rules: [
    {
      title: "Nada de caja dentro de caja",
      bad: { note: "La tabla con su propio borde dentro del marco: dos bordes y un margen que sobra.", render: () => <TableShell className="w-[290px]" title="Citas de hoy"><div className="m-3 rounded-xl border border-border"><VisitsTable rows={VISITS.slice(0, 2)} /></div></TableShell> },
      good: { note: "La tabla a sangre: las líneas cruzan el marco y la primera columna se alinea con el título.", render: () => <TableShell className="w-[290px]" title="Citas de hoy"><VisitsTable rows={VISITS.slice(0, 2)} /></TableShell> },
    },
    {
      title: "El vacío dice por qué",
      bad: { note: "«Sin datos»: ¿no hay citas o el filtro no encuentra?", render: () => <TableShell className="w-[290px]" title="Citas de hoy" empty emptyState={<EmptyState className="border-0 bg-transparent" icon="calendar" title="Sin datos" />}><VisitsTable /></TableShell> },
      good: { note: "Dice qué filtro la vació y cómo volver.", render: () => <TableShell className="w-[290px]" title="Citas de hoy" empty emptyState={<EmptyState className="border-0 bg-transparent" icon="calendar" title="Daniela no tiene citas a las 9" action={<Button size="sm" variant="outline">Ver todas</Button>} />}><VisitsTable /></TableShell> },
    },
    {
      title: "Carga con skeleton",
      bad: { note: "Un spinner en el centro: la tabla salta cuando llegan las filas.", render: () => <TableShell className="w-[290px]" title="Citas de hoy"><div className="flex h-28 items-center justify-center"><Spinner label="Cargando citas" /></div></TableShell> },
      good: { note: "loading: filas de skeleton con la forma de lo que viene.", render: () => <TableShell className="w-[290px]" title="Citas de hoy" loading loadingRows={3}><VisitsTable /></TableShell> },
    },
  ],
  history: [{ date: "22 dic 2026", title: "Sin marco en pantalla chica", body: "Por debajo de 1024 px, `surface=\"header\"` deja título, controles y el bloque de filas, sin una tarjeta alrededor." },
    BASE_HISTORY,
    {
      date: "16 dic 2026",
      title: "Carga con skeleton",
      body: "loading pinta filas de skeleton con la cabecera quieta.",
    },
    {
      date: "20 sep 2026",
      title: "Nace TableShell",
      body: "El marco de una lista con título, acciones y la tabla a sangre.",
    },
  ],
};

/* ── TableHeaderControls ───────────────────────────────────────────────────────────────── */

const BARBERS = ["Mateo", "Camilo", "Daniela"] as const;

function useBarberFilter(initial: readonly string[] = []) {
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(
    new Set(initial),
  );
  const toggle = (value: string) =>
    setSelected((current) =>
      current.has(value)
        ? new Set([...current].filter((item) => item !== value))
        : new Set([...current, value]),
    );
  return { selected, toggle, clear: () => setSelected(new Set()) };
}

function FilterHeaderDemo({ initial }: { initial?: readonly string[] }) {
  const filter = useBarberFilter(initial);
  const [sortActive, setSortActive] = React.useState(false);
  return (
    <div className="w-48">
      <FilterSortHeader
        label="Barbero"
        options={BARBERS}
        selected={filter.selected}
        onToggleFilter={filter.toggle}
        onClearFilter={filter.clear}
        sortActive={sortActive}
        onSort={() => setSortActive((value) => !value)}
      />
    </div>
  );
}

function SortHeaderDemo({ active = false }: { active?: boolean }) {
  const [direction, setDirection] = React.useState<"asc" | "desc">("asc");
  const [sortActive, setSortActive] = React.useState(active);
  const sort = () => {
    if (sortActive) setDirection((value) => (value === "asc" ? "desc" : "asc"));
    setSortActive(true);
  };
  return (
    <div className="w-32">
      <SortOnlyHeader
        label="Hora"
        sortActive={sortActive}
        sortDirection={direction}
        onSort={sort}
      />
    </div>
  );
}

function SelectionHeaderDemo({ initial = 0 }: { initial?: number }) {
  const [count, setCount] = React.useState(initial);
  const total = 5;
  const state: boolean | "indeterminate" =
    count === 0 ? false : count === total ? true : "indeterminate";
  return (
    <div className="w-12">
      <SelectionHeaderMenu
        state={state}
        paged
        pageCount={total}
        matchCount={42}
        showSelectPage={count < total}
        showSelectAll
        showDeselectPage={count > 0}
        showDeselectAll={count > 0}
        onSelectPage={() => setCount(total)}
        onSelectAll={() => setCount(total)}
        onDeselectPage={() => setCount(0)}
        onDeselectAll={() => setCount(0)}
        formatCount={(n) => n.toLocaleString("es-CO")}
      />
    </div>
  );
}

function HeaderScene() {
  const filter = useBarberFilter();
  const [direction, setDirection] = React.useState<"asc" | "desc">("asc");
  const [sortBy, setSortBy] = React.useState<"time" | "barber">("time");
  const toMinutes = (time: string) => {
    const [h, m] = time.split(":").map(Number);
    return (h < 8 ? h + 12 : h) * 60 + m;
  };
  const rows = VISITS.filter(
    (row) => filter.selected.size === 0 || filter.selected.has(row.barber),
  )
    .slice()
    .sort((a, b) => {
      const diff =
        sortBy === "time"
          ? toMinutes(a.time) - toMinutes(b.time)
          : a.barber.localeCompare(b.barber);
      return direction === "asc" ? diff : -diff;
    });
  const sortOn = (column: "time" | "barber") => {
    if (sortBy === column)
      setDirection((value) => (value === "asc" ? "desc" : "asc"));
    else {
      setSortBy(column);
      setDirection("asc");
    }
  };
  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border/60 bg-surface">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-6">
              <SortOnlyHeader
                label="Hora"
                sortActive={sortBy === "time"}
                sortDirection={direction}
                onSort={() => sortOn("time")}
              />
            </TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead className="pr-6">
              <FilterSortHeader
                label="Barbero"
                options={BARBERS}
                selected={filter.selected}
                onToggleFilter={filter.toggle}
                onClearFilter={filter.clear}
                sortActive={sortBy === "barber"}
                sortDirection={direction}
                onSort={() => sortOn("barber")}
              />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell className="pl-6 tabular-nums">{row.time}</TableCell>
              <TableCell className="font-medium">{row.client}</TableCell>
              <TableCell className="pr-6 text-text-secondary">
                {row.barber}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export const tableHeaderControlsVisual: DocVisual = {
  variants: {
    lead: "Lo que vive en el encabezado de una columna: ordenar, filtrar y marcar.",
    items: [
      {
        id: "sort",
        label: "Solo ordenar",
        note: "SortOnlyHeader: el título es el botón y la flecha dice hacia dónde.",
        code: '<SortOnlyHeader label="Hora" sortActive sortDirection="asc" onSort={sort} />',
        render: () => <SortHeaderDemo active />,
      },
      {
        id: "filter",
        label: "Filtrar y ordenar",
        note: "FilterSortHeader: el embudo abre las opciones de la columna.",
        code: '<FilterSortHeader label="Barbero" options={barbers} selected={selected} onToggleFilter={toggle} onClearFilter={clear} onSort={sort} />',
        render: () => <FilterHeaderDemo />,
      },
      {
        id: "selection",
        label: "Marcar",
        note: "SelectionHeaderMenu: la casilla de todas y, paginada, su menú.",
        code: "<SelectionHeaderMenu state={state} paged pageCount={5} matchCount={42} … />",
        render: () => <SelectionHeaderDemo initial={2} />,
      },
    ],
  },
  anatomy: {
    lead: "Tres controles, un mismo estilo de encabezado en mayúsculas pequeñas.",
    render: () => (
      <div className="flex items-center gap-6">
        <SelectionHeaderDemo initial={2} />
        <SortHeaderDemo active />
        <FilterHeaderDemo initial={["Mateo"]} />
      </div>
    ),
    marks: [
      "La casilla de marcar todas, indeterminada si hay algunas.",
      "El título que ordena, con la flecha de dirección.",
      "El embudo que filtra; encendido cuando hay un filtro puesto.",
    ],
    parts: ['button[aria-label="Opciones de selección"]', "button:not([aria-label])", 'button[aria-label^="Filtrar por"]'],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      {
        id: "unsorted",
        label: "Sin ordenar",
        note: "La flecha apagada.",
        render: () => <SortHeaderDemo />,
      },
      {
        id: "sorted",
        label: "Ordenada",
        note: "La flecha encendida en su dirección.",
        render: () => <SortHeaderDemo active />,
      },
      {
        id: "filtered",
        label: "Filtrada",
        note: "El embudo encendido: hay valores elegidos.",
        render: () => <FilterHeaderDemo initial={["Mateo", "Camilo"]} />,
      },
      {
        id: "partial",
        label: "Algunas marcadas",
        note: "La casilla indeterminada; el clic marca el resto.",
        render: () => <SelectionHeaderDemo initial={2} />,
      },
      {
        id: "all",
        label: "Todas marcadas",
        note: "El menú ofrece desmarcar.",
        render: () => <SelectionHeaderDemo initial={5} />,
      },
    ],
  },
  inAction: {
    lead: "La agenda del día: ordena por hora o filtra por barbero.",
    hint: "Toca «Hora» o el embudo de «Barbero»",
    render: () => <HeaderScene />,
  },
  keyboard: [
    {
      key: "Tab",
      does: "pasa por el título que ordena, el embudo y la casilla",
    },
    { key: "Enter / Espacio", does: "ordena, abre el menú de filtro o marca" },
    { key: "↑ / ↓", does: "dentro del menú, recorre las opciones" },
    { key: "Escape", does: "cierra el menú y devuelve el foco al encabezado" },
  ],
  checks: [
    {
      id: "filter-label",
      title: "El embudo se nombra bien",
      detail:
        "filterLabel cuando la columna filtra por otra cosa que su título.",
      code: 'filterLabel="Sede"',
    },
    {
      id: "direction",
      title: "La dirección se ve",
      detail: "Pasa sortDirection: la flecha lo dice.",
      code: 'sortDirection="desc"',
    },
    {
      id: "paged",
      title: "El menú de marcar solo si hay páginas",
      detail: "En scroll infinito la casilla va sola (paged={false}).",
      code: 'paged={config.mode === "paged"}',
    },
    {
      id: "align",
      title: "Alineados con las filas",
      detail:
        'align="right" en columnas de cifras; la casilla sobre el eje de las de abajo.',
      code: 'align="right"',
    },
    {
      id: "keys",
      title: "Opciones legibles",
      detail: "Si options son claves, optionLabel las traduce.",
      code: "optionLabel={(key) => labels[key]}",
    },
  ],
  rules: [
    {
      title: "Horas y cifras: solo ordenar",
      bad: { note: "Un embudo para filtrar por cada hora: diez opciones que nadie usa.", render: () => <TimeFilterHeader /> },
      good: { note: "SortOnlyHeader: la hora se ordena, no se filtra.", render: () => <SortHeaderDemo active /> },
    },
    {
      title: "Alineado con sus cifras",
      bad: { note: "El título a la izquierda y los números a la derecha: se leen como dos columnas.", render: () => <VisitsCountTable align="left" /> },
      good: { note: 'align="right": título y cifras sobre el mismo borde.', render: () => <VisitsCountTable align="right" /> },
    },
  ],
  history: [
    BASE_HISTORY,
    {
      date: "20 sep 2026",
      title: "Nacen los controles de encabezado",
      body: "Ordenar, filtrar y marcar desde el encabezado de cada columna.",
    },
  ],
};

/* ── Tabla configurable ────────────────────────────────────────────────────────────────── */

interface Client {
  id: number;
  name: string;
  barber: string;
  visits: number;
  last: string;
  status: StatusType;
  label: string;
}

const FIRST = [
  "Santiago",
  "Mateo",
  "Andrés",
  "Julián",
  "Felipe",
  "Nicolás",
  "Sebastián",
  "Carlos",
  "Diego",
  "Juan",
];
const LAST = [
  "Pérez",
  "Rojas",
  "Gómez",
  "Torres",
  "Castro",
  "Herrera",
  "Mora",
  "Salazar",
];
const STATES: { status: StatusType; label: string }[] = [
  { status: "active", label: "Al día" },
  { status: "warning", label: "Se aleja" },
  { status: "error", label: "Perdido" },
];

/** 36 clientes deterministas, sin depender de mocks. */
const CLIENTS: Client[] = Array.from({ length: 36 }, (_, index) => ({
  id: index + 1,
  name: `${FIRST[index % FIRST.length]} ${LAST[(index * 3) % LAST.length]}`,
  barber: BARBERS[(index * 7) % BARBERS.length],
  visits: 2 + ((index * 5) % 19),
  last: `hace ${4 + ((index * 11) % 50)} días`,
  ...STATES[(index * 5) % STATES.length],
}));

const COLUMNS: TableColumnSpec[] = [
  { id: "select", label: "Selección", fixed: true },
  { id: "name", label: "Cliente" },
  { id: "barber", label: "Barbero" },
  { id: "visits", label: "Visitas" },
  { id: "last", label: "Última visita" },
  { id: "status", label: "Ritmo", hiddenByDefault: true },
];

const CELLS: TableColumnCells<Client> = {
  name: {
    head: "Cliente",
    cell: (row) => row.name,
    cellClassName: "font-medium",
  },
  barber: {
    head: "Barbero",
    cell: (row) => row.barber,
    cellClassName: "text-text-secondary",
  },
  visits: {
    head: "Visitas",
    headClassName: "text-right",
    cell: (row) => row.visits,
    cellClassName: "text-right tabular-nums",
  },
  last: {
    head: "Última visita",
    cell: (row) => row.last,
    cellClassName: "text-text-secondary",
  },
  status: {
    head: "Ritmo",
    cell: (row) => <StatusBadge status={row.status} label={row.label} />,
  },
};

const PAGE_SIZE = 8;

/** `toolbarOnly`: solo la barra (resumen, paginador y «Configurar»), para las tarjetas pequeñas de Tipos. */
function ClientsTable({
  tableId,
  defaultMode = "lazy",
  rowsLimit = CLIENTS.length,
  toolbarOnly = false,
  columns = COLUMNS,
  summary = true,
}: {
  tableId: string;
  defaultMode?: TableRowsMode;
  rowsLimit?: number;
  toolbarOnly?: boolean;
  columns?: TableColumnSpec[];
  summary?: boolean;
}) {
  const data = CLIENTS.slice(0, rowsLimit);
  const config = useTableConfig(tableId, columns, { defaultMode });
  const drag = useColumnDrag({ axis: "x", onReorder: config.moveColumn });
  const lazy = useLazyRows({
    total: data.length,
    enabled: config.isLazy,
    step: PAGE_SIZE,
  });
  const [page, setPage] = React.useState(0);
  const pageCount = Math.max(1, Math.ceil(data.length / PAGE_SIZE));
  const rows = config.isLazy
    ? data.slice(0, lazy.count)
    : data.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const colSpan = config.fixedColumns.length + config.columns.length;
  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between gap-3">
        {!summary ? (
          <span />
        ) : config.isLazy ? (
          <LazyRowsSummary lazy={lazy} total={data.length} noun="clientes" />
        ) : (
          <p className="text-[12px] text-muted-foreground">
            Página {page + 1} de {pageCount} · {data.length} clientes
          </p>
        )}
        <TableConfigButton config={config} noun="clientes" />
      </div>
      {!toolbarOnly && (
        <div className="max-h-[260px] overflow-y-auto rounded-lg border border-border/60">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10 text-center">
                  <span className="sr-only">Seleccionar</span>
                </TableHead>
                <ConfigurableHeaderCells
                  config={config}
                  drag={drag}
                  cells={CELLS}
                />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((client) => (
                <TableRow key={client.id}>
                  <TableCell className="text-center">
                    <Checkbox aria-label={`Seleccionar a ${client.name}`} />
                  </TableCell>
                  <ConfigurableRowCells
                    config={config}
                    cells={CELLS}
                    row={client}
                  />
                </TableRow>
              ))}
              {config.isLazy && (
                <LazyRowsSentinel
                  lazy={lazy}
                  colSpan={colSpan}
                  noun="clientes"
                />
              )}
            </TableBody>
          </Table>
        </div>
      )}
      {!config.isLazy && (
        <div className="flex justify-end gap-2">
          <Button
            size="xs"
            variant="outline"
            disabled={page === 0}
            onClick={() => setPage((value) => value - 1)}
          >
            Anterior
          </Button>
          <Button
            size="xs"
            variant="outline"
            disabled={page >= pageCount - 1}
            onClick={() => setPage((value) => value + 1)}
          >
            Siguiente
          </Button>
        </div>
      )}
    </div>
  );
}

export const tableConfigVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La misma lista, como cada quien la quiere leer. Abre «Configurar» en cualquiera.",
    items: [
      {
        id: "lazy",
        label: "De corrido",
        note: "Por defecto en toda la app: las filas llegan al bajar.",
        code: 'const config = useTableConfig("clientes", COLUMNS);',
        render: () => (
          <ClientsTable tableId="docs-config-tipos-lazy" toolbarOnly />
        ),
      },
      {
        id: "paged",
        label: "Por páginas",
        note: 'defaultMode="paged" para quien necesita saber en qué página va.',
        code: 'useTableConfig("clientes", COLUMNS, { defaultMode: "paged" })',
        render: () => (
          <ClientsTable
            tableId="docs-config-tipos-paged"
            defaultMode="paged"
            toolbarOnly
          />
        ),
      },
      {
        id: "hidden",
        label: "Columna oculta",
        note: "hiddenByDefault: «Ritmo» arranca oculta; el botón cuenta las ocultas y el panel la devuelve.",
        code: '{ id: "status", label: "Ritmo", hiddenByDefault: true }',
        render: () => (
          <ClientsTable
            tableId="docs-config-tipos-hidden"
            rowsLimit={6}
            toolbarOnly
          />
        ),
      },
    ],
  },
  anatomy: {
    lead: "Las columnas se declaran una vez y de ahí salen encabezado, celdas y panel.",
    render: () => (
      <div className="w-full max-w-2xl">
        <ClientsTable tableId="docs-config-anatomia" rowsLimit={10} />
      </div>
    ),
    marks: [
      "El resumen de lo que se ve (LazyRowsSummary o la página).",
      "TableConfigButton: el panel de columnas, orden, fijar y modo de filas.",
      "ConfigurableHeaderCells: los encabezados, que se arrastran por su tirador.",
      "ConfigurableRowCells: las celdas en el mismo orden.",
      "LazyRowsSentinel: la fila que carga más al llegar al final.",
    ],
    parts: [
      "div.justify-between > p",
      'button[aria-label="Configurar la tabla"]',
      '[data-slot="table-header"]',
      '[data-slot="table-body"] > tr:first-child',
      // El centinela queda bajo el scroll de la tabla (max-h-[260px]): fuera de la vista, no se señala.
      null,
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      {
        id: "lazy",
        label: "Cargando al bajar",
        note: "Quedan más filas por traer.",
        render: () => (
          <div className="w-full max-w-2xl">
            <ClientsTable tableId="docs-config-estado-lazy" />
          </div>
        ),
      },
      {
        id: "paged",
        label: "Paginada",
        note: "Con su paginador.",
        render: () => (
          <div className="w-full max-w-2xl">
            <ClientsTable
              tableId="docs-config-estado-paged"
              defaultMode="paged"
            />
          </div>
        ),
      },
      {
        id: "short",
        label: "Lista corta",
        note: "Cabe entera: no hay más que cargar.",
        render: () => (
          <div className="w-full max-w-2xl">
            <ClientsTable tableId="docs-config-estado-corta" rowsLimit={4} />
          </div>
        ),
      },
    ],
  },
  inAction: {
    lead: "La clientela de la sucursal: oculta «Visitas», muestra «Ritmo» y arrastra «Barbero» al principio. Se recuerda al volver.",
    hint: "Abre «Configurar»",
    render: () => (
      <div className="w-full max-w-3xl">
        <ClientsTable tableId="docs-config-en-accion" />
      </div>
    ),
  },
  keyboard: [
    {
      key: "Tab",
      does: "llega a «Configurar» y, dentro del panel, a cada columna",
    },
    {
      key: "Enter / Espacio",
      does: "abre el panel; muestra, oculta o fija la columna enfocada",
    },
    { key: "Escape", does: "cierra el panel y devuelve el foco al botón" },
  ],
  checks: [
    {
      id: "once",
      title: "Las columnas, una sola vez",
      detail: "El mismo TableColumnSpec[] para encabezado, celdas y panel.",
      code: "const COLUMNS: TableColumnSpec[] = […]",
    },
    {
      id: "stable-id",
      title: "Ids estables",
      detail:
        "El id se guarda en localStorage: no lo cambies o se pierde la preferencia.",
      code: '{ id: "barber", label: "Barbero" }',
    },
    {
      id: "table-id",
      title: "Una llave por tabla",
      detail: "useTableConfig(tableId) distinto en cada lista.",
      code: 'useTableConfig("clientes-sede", COLUMNS)',
    },
    {
      id: "fixed",
      title: "Solo la selección es fija",
      detail: "fixed para la casilla; lo demás se puede mover.",
      code: '{ id: "select", label: "Selección", fixed: true }',
    },
    {
      id: "names",
      title: "Casillas con nombre",
      detail: "Cada casilla de fila dice a quién marca.",
      code: 'aria-label="Seleccionar a Santiago Pérez"',
    },
  ],
  rules: [
    {
      title: "Pocas columnas de entrada",
      bad: { note: "Todas a la vista en 300 px: los nombres se parten y no se lee nada.", render: () => <div className="w-[300px]"><ClientsTable tableId="docs-config-regla-todas" columns={ALL_VISIBLE} rowsLimit={3} /></div> },
      good: { note: "Lo que identifica y el estado; el resto, oculto y a un clic en Configurar.", render: () => <div className="w-[300px]"><ClientsTable tableId="docs-config-regla-pocas" columns={FEW_VISIBLE} rowsLimit={3} /></div> },
    },
    {
      title: "Dice cuánto se ve",
      bad: { note: "Sin resumen no se sabe si son 3 clientes o faltan 33 por cargar.", render: () => <div className="w-[300px]"><ClientsTable tableId="docs-config-regla-sin-resumen" columns={FEW_VISIBLE} rowsLimit={3} summary={false} /></div> },
      good: { note: "El resumen cuenta lo que hay; Configurar queda al lado.", render: () => <div className="w-[300px]"><ClientsTable tableId="docs-config-regla-resumen" columns={FEW_VISIBLE} rowsLimit={3} /></div> },
    },
  ],
  history: [
      { date: "24 dic 2026", title: "Se traduce con la app", body: "Los textos que trae de fábrica salen de `useT`: en inglés ya no aparecen en español. Si pasas los tuyos, ganan igual que antes." },
    BASE_HISTORY,
    {
      date: "20 sep 2026",
      title: "Nace la tabla configurable",
      body: "Columnas, orden, fijar y modo de filas recordados por tabla.",
    },
  ],
};

/* ── RowActionsMenu ────────────────────────────────────────────────────────────────────── */

const ACTIONS: RowAction[] = [
  {
    id: "charge",
    label: "Cobrar",
    icon: <ThemaIcon name="cashRegister" />,
    onSelect: noop,
  },
  {
    id: "move",
    label: "Reagendar",
    icon: <ThemaIcon name="calendar" />,
    onSelect: noop,
  },
  {
    id: "remind",
    label: "Enviar recordatorio",
    icon: <ThemaIcon name="send" />,
    onSelect: noop,
  },
  {
    id: "cancel",
    label: "Cancelar cita",
    icon: <ThemaIcon name="close" />,
    tone: "danger",
    onSelect: noop,
  },
];

const STILL_ROW_ACTIONS: readonly StillMenuItem[] = [
  { id: "charge", label: "Cobrar", icon: "cashRegister", blocked: true, part: "3" },
  { id: "move", label: "Reagendar", icon: "calendar", part: "2" },
  { id: "remind", label: "Enviar recordatorio", icon: "send", part: "2" },
  { id: "cancel", label: "Cancelar cita", icon: "close", danger: true, part: "4" },
];

const STILL_CONTEXT_ACTIONS: readonly StillMenuItem[] = [
  { id: "charge", label: "Cobrar", icon: "cashRegister", part: "3" },
  { id: "move", label: "Reagendar", icon: "calendar", part: "3" },
  { id: "remind", label: "Enviar recordatorio", icon: "send", part: "3" },
  { id: "cancel", label: "Cancelar cita", icon: "close", danger: true },
];

const BLOCKED: RowAction[] = ACTIONS.map((action) =>
  action.id === "charge"
    ? { ...action, blockedReason: "Aún no termina el servicio" }
    : action,
);

function RowsScene() {
  const [done, setDone] = React.useState<Record<string, string>>({});
  const actionsFor = (row: Visit): RowAction[] =>
    ACTIONS.map((action) => ({
      ...action,
      blockedReason:
        action.id === "charge" && row.status !== "active"
          ? row.status === "completed"
            ? "Ya está cobrada"
            : "Aún no llega"
          : null,
      onSelect: () =>
        setDone((current) => ({ ...current, [row.id]: action.label })),
    }));
  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border/60 bg-surface">
      <Table>
        <TableBody>
          {VISITS.slice(0, 4).map((row) => (
            <TableRow key={row.id}>
              <TableCell className="pl-6 tabular-nums text-text-secondary">
                {row.time}
              </TableCell>
              <TableCell className="font-medium">{row.client}</TableCell>
              <TableCell>
                {done[row.id] ? (
                  <span className="dos-rise text-xs text-text-muted">
                    {done[row.id]} ✓
                  </span>
                ) : (
                  <StatusBadge status={row.status} label={row.label} />
                )}
              </TableCell>
              <TableCell className="w-12 pr-4 text-right">
                <RowActionsMenu
                  rowLabel={row.client}
                  actions={actionsFor(row)}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export const rowActionsMenuVisual: DocVisual = {
  variants: {
    lead: "Lo que se puede hacer con un registro, sin marcarlo. Toca el «⋮».",
    items: [
      {
        id: "menu",
        label: "Varias acciones",
        note: "Un «⋮» con el menú; lo destructivo en rojo.",
        code: '<RowActionsMenu rowLabel="Santiago Pérez" actions={actions} />',
        render: () => (
          <RowActionsMenu rowLabel="Santiago Pérez" actions={ACTIONS} />
        ),
      },
      {
        id: "single",
        label: "Una sola",
        note: "Sin nada que elegir: se pinta la acción, sin menú.",
        code: '<RowActionsMenu actions={[{ id: "charge", label: "Cobrar", icon: … }]} />',
        render: () => (
          <RowActionsMenu
            rowLabel="Mateo Rojas"
            actions={ACTIONS.slice(0, 1)}
          />
        ),
      },
      {
        id: "single-danger",
        label: "Una, destructiva",
        note: 'tone="danger" la pinta en rojo.',
        code: '<RowActionsMenu actions={[{ id: "cancel", label: "Cancelar cita", tone: "danger" }]} />',
        render: () => (
          <RowActionsMenu rowLabel="Julián Torres" actions={ACTIONS.slice(3)} />
        ),
      },
    ],
  },
  anatomy: {
    lead: "Un botón con nombre y un menú con las acciones en el orden de uso.",
    render: () => (
      <div className="flex flex-col items-end gap-2">
        <div className="flex items-center gap-3 text-sm">
          <span className="font-medium text-text-primary">
            Santiago Pérez · 10:00
          </span>
          <RowActionsMenu rowLabel="Santiago Pérez" actions={BLOCKED} />
        </div>
        {/* El menú abierto y quieto: el de verdad vive en un portal y no se puede señalar. */}
        <MenuStill items={STILL_ROW_ACTIONS} />
      </div>
    ),
    marks: [
      "El «⋮», con aria-label «Acciones de Santiago Pérez».",
      "Cada acción con su icono y su verbo (mismo contrato que la barra).",
      "Lo bloqueado sale apagado con su motivo en el title.",
      "Lo destructivo, en rojo.",
    ],
    parts: ['button[aria-label^="Acciones de"]', null, null, null],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      {
        id: "rest",
        label: "Todas disponibles",
        note: "El menú completo.",
        render: () => (
          <RowActionsMenu rowLabel="Mateo Rojas" actions={ACTIONS} />
        ),
      },
      {
        id: "blocked",
        label: "Una bloqueada",
        note: "«Cobrar» apagada: aún no termina el servicio.",
        render: () => (
          <RowActionsMenu rowLabel="Andrés Gómez" actions={BLOCKED} />
        ),
      },
      {
        id: "single-blocked",
        label: "Única y bloqueada",
        note: "El botón deshabilitado con el motivo.",
        render: () => (
          <RowActionsMenu
            rowLabel="Andrés Gómez"
            actions={BLOCKED.slice(0, 1)}
          />
        ),
      },
    ],
  },
  inAction: {
    lead: "Las citas de la mañana: cada fila con lo que se puede hacer con ella ahora.",
    hint: "Abre el «⋮» de una cita",
    render: () => <RowsScene />,
  },
  keyboard: [
    { key: "Tab", does: "llega al «⋮» de la fila" },
    { key: "Enter / Espacio / ↓", does: "abre el menú" },
    { key: "↑ / ↓", does: "recorre las acciones (salta las bloqueadas)" },
    { key: "Enter", does: "ejecuta la acción" },
    { key: "Escape", does: "cierra y devuelve el foco al «⋮»" },
  ],
  checks: [
    {
      id: "row-label",
      title: "El «⋮» dice de qué fila es",
      detail: "rowLabel: «Acciones de Santiago Pérez», no un «⋮» anónimo.",
      code: 'rowLabel="Santiago Pérez"',
    },
    {
      id: "blocked",
      title: "Lo que no se puede, a la vista",
      detail: "blockedReason en vez de esconderla.",
      code: 'blockedReason: "Aún no termina el servicio"',
    },
    {
      id: "danger",
      title: "Lo destructivo, al final",
      detail: 'tone="danger" y en el último lugar.',
      code: 'tone: "danger"',
    },
    {
      id: "same",
      title: "Las mismas que la barra",
      detail: "El mismo RowAction que usa la barra flotante y el clic derecho.",
      code: "actions={rowActions}",
    },
    {
      id: "stop",
      title: "No abre la fila",
      detail: "Ya detiene el clic: no envuelvas en otro onClick.",
      code: "<RowActionsMenu … />",
    },
  ],
  rules: [
    {
      title: "Bloqueada, no escondida",
      bad: { note: "La cita de Andrés sin «Cobrar»: parece un fallo de la pantalla.", render: () => <ChargeRows hideBlocked /> },
      good: { note: "blockedReason: el botón apagado dice que aún no llega.", render: () => <ChargeRows /> },
    },
    {
      title: "Lo de toda la pantalla, fuera de la fila",
      bad: { note: "«Exportar» repetido en cada fila: es de la lista, no de una cita.", render: () => <ExportRows inRow /> },
      good: { note: "Exportar en la cabecera; en la fila, lo de esa cita.", render: () => <ExportRows /> },
    },
  ],
  history: [
    { date: "23 dic 2026", title: "Se toca en 44 px", body: "Con el dedo, el «⋮» responde en 44 px. El dibujo sigue en 28 y la fila conserva su toque." },
    {
      date: "21 dic 2026",
      title: "Hoja de abajo en pantalla chica",
      body: "Por debajo de 1024 px, el «⋮» abre una hoja de acciones con filas de 48 px, como en la app. Lo bloqueado dice por qué debajo.",
    },
    BASE_HISTORY,
    {
      date: "22 sep 2026",
      title: "Nace RowActionsMenu",
      body: "El botón de acciones de una fila, con acciones bloqueadas explicadas.",
    },
  ],
};

/* ── RowContextMenu ────────────────────────────────────────────────────────────────────── */

function AppointmentCard({ row, picked, marked = false }: { row: Visit; picked?: string; marked?: boolean }) {
  return (
    <div
      tabIndex={0}
      data-marked={marked || undefined}
      className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-surface px-4 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 data-[state=open]:border-primary/50 data-[state=open]:bg-primary/5 data-[marked]:border-primary/50 data-[marked]:bg-primary/5"
    >
      <span>
        <span data-anatomy-part="2" className="mr-2 tabular-nums text-text-muted">{row.time}</span>
        <span data-anatomy-part="2" className="font-medium text-text-primary">{row.client}</span>
        <span className="ml-2 text-text-muted">
          {row.service} · {row.barber}
        </span>
      </span>
      {picked ? (
        <span className="dos-rise text-xs text-text-muted">{picked} ✓</span>
      ) : (
        <StatusBadge status={row.status} label={row.label} />
      )}
    </div>
  );
}

function ContextScene() {
  const [picked, setPicked] = React.useState<Record<string, string>>({});
  return (
    <div className="w-full max-w-xl space-y-2">
      <p className="text-xs text-text-muted">
        Clic derecho (o Shift + F10) sobre una cita
      </p>
      {VISITS.slice(0, 4).map((row) => (
        <RowContextMenu
          key={row.id}
          rowLabel={`${row.client} · ${row.time}`}
          actions={ACTIONS.map((action) => ({
            ...action,
            onSelect: () =>
              setPicked((current) => ({ ...current, [row.id]: action.label })),
          }))}
        >
          <AppointmentCard row={row} picked={picked[row.id]} />
        </RowContextMenu>
      ))}
    </div>
  );
}

export const rowContextMenuVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El mismo menú del «⋮», con clic derecho sobre el registro. Haz clic derecho en uno.",
    items: [
      {
        id: "card",
        label: "Sobre una tarjeta",
        note: "Una cita de la agenda.",
        code: '<RowContextMenu rowLabel="Santiago Pérez · 10:00" actions={actions}><AppointmentCard … /></RowContextMenu>',
        render: () => (
          <RowContextMenu rowLabel="Santiago Pérez · 10:00" actions={ACTIONS}>
            <div className="w-full max-w-md">
              <AppointmentCard row={VISITS[0]} />
            </div>
          </RowContextMenu>
        ),
      },
      {
        id: "blocked",
        label: "Con una bloqueada",
        note: "Sale apagada con su motivo, igual que en el «⋮».",
        code: 'actions={[{ …, blockedReason: "Aún no termina el servicio" }]}',
        render: () => (
          <RowContextMenu rowLabel="Andrés Gómez · 11:30" actions={BLOCKED}>
            <div className="w-full max-w-md">
              <AppointmentCard row={VISITS[2]} />
            </div>
          </RowContextMenu>
        ),
      },
      {
        id: "none",
        label: "Sin acciones",
        note: "No envuelve nada: el clic derecho vuelve a ser el del navegador.",
        code: "<RowContextMenu actions={[]}>…</RowContextMenu>",
        render: () => (
          <RowContextMenu actions={[]}>
            <div className="w-full max-w-md">
              <AppointmentCard row={VISITS[3]} />
            </div>
          </RowContextMenu>
        ),
      },
    ],
  },
  anatomy: {
    lead: "Encabezado con lo que se operó, las acciones y, separado al final, lo destructivo.",
    render: () => (
      <div className="flex w-full max-w-md flex-col gap-2">
        <RowContextMenu rowLabel="Santiago Pérez · 10:00" actions={ACTIONS}>
          <div className="w-full">
            <AppointmentCard row={VISITS[0]} />
          </div>
        </RowContextMenu>
        {/* Lo que sale con el clic derecho, abierto y quieto. */}
        <MenuStill className="ml-16" label="Santiago Pérez · 10:00" labelPart="2" dangerPart="4" items={STILL_CONTEXT_ACTIONS} />
      </div>
    ),
    marks: [
      "El registro: cualquier elemento que acepte ref (fila, tarjeta).",
      "rowLabel encabeza el menú: sobre qué se hizo clic.",
      "Las acciones regulares, en orden.",
      "El separador y lo destructivo, al final.",
    ],
    parts: ['[tabindex="0"]', null, null, null],
  },
  inAction: {
    lead: "La agenda con atajo: clic derecho en una cita para operarla ahí mismo.",
    hint: "Clic derecho sobre una cita",
    render: () => <ContextScene />,
  },
  keyboard: [
    {
      key: "Shift + F10 / Menú",
      does: "abre el menú sobre el registro enfocado",
    },
    { key: "↑ / ↓", does: "recorre las acciones" },
    { key: "Enter", does: "ejecuta la acción" },
    { key: "Escape", does: "cierra el menú" },
  ],
  checks: [
    {
      id: "visible",
      title: "También a la vista",
      detail:
        "Todo lo del clic derecho existe en un «⋮» o en la barra: en táctil no se descubre.",
      code: "<RowActionsMenu actions={actions} />",
    },
    {
      id: "focusable",
      title: "El registro se enfoca",
      detail: "tabIndex={0} en la tarjeta para abrirlo con Shift + F10.",
      code: "tabIndex={0}",
    },
    {
      id: "label",
      title: "Dice sobre qué se abrió",
      detail: "rowLabel con el nombre y la hora.",
      code: 'rowLabel="Santiago Pérez · 10:00"',
    },
    {
      id: "ref",
      title: "El hijo acepta ref",
      detail: "Un elemento DOM o un componente con forwardRef.",
      code: "<RowContextMenu><TableRow>…</TableRow></RowContextMenu>",
    },
  ],
  rules: [
    {
      title: "También a la vista",
      bad: { note: "Solo con clic derecho: en el celular y con teclado no se descubre.", render: () => <RowContextMenu rowLabel="Santiago Pérez · 10:00" actions={ACTIONS}><div className="w-[290px]"><AppointmentCard row={VISITS[0]} /></div></RowContextMenu> },
      good: { note: "Las mismas acciones en un «⋮»; el clic derecho es el atajo.", render: () => <RowContextMenu rowLabel="Santiago Pérez · 10:00" actions={ACTIONS}><div className="flex w-[290px] items-center gap-1 rounded-xl border border-border/60 bg-surface pr-1"><div className="min-w-0 flex-1 [&>div]:border-0"><AppointmentCard row={VISITS[0]} /></div><RowActionsMenu rowLabel="Santiago Pérez" actions={ACTIONS} /></div></RowContextMenu> },
    },
    {
      title: "Marca lo que se opera",
      bad: { note: "Con el menú abierto, ninguna cita se distingue: ¿a cuál le cancelo?", render: () => <MarkedCards /> },
      good: { note: "La cita del menú se resalta mientras está abierto.", render: () => <MarkedCards marked="v2" /> },
    },
  ],
  history: [
    { date: "29 dic 2026", title: "Con el dedo", body: "En pantalla chica, mantener el dedo abre las acciones en la hoja de abajo, la misma del «⋮». `holdToOpen` lo apaga si la pieza ya tiene su gesto de mantener." },
    { date: "28 dic 2026", title: "Se puede apagar", body: "`disabled` calla el menú sin desmontar la fila: la agenda lo usa mientras se arrastra una cita." },
    BASE_HISTORY,
    {
      date: "5 oct 2026",
      title: "Nace RowContextMenu",
      body: "El clic derecho sobre filas y tarjetas, con el mismo contrato que el «⋮».",
    },
  ],
};

/* ── Haz y evita ───────────────────────────────────────────────────────────────────────── */

const TIMES = ["9:00", "9:45", "10:30", "11:15", "12:00", "2:00", "2:45", "3:30"] as const;

/** El error: un filtro por cada hora, con el menú de opciones a la vista. */
function TimeFilterHeader() {
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set(["9:00", "10:30"]));
  const toggle = (value: string) =>
    setSelected((current) => (current.has(value) ? new Set([...current].filter((item) => item !== value)) : new Set([...current, value])));
  return (
    <div className="flex w-56 flex-col gap-2">
      <FilterSortHeader label="Hora" options={TIMES} selected={selected} onToggleFilter={toggle} onClearFilter={() => setSelected(new Set())} sortActive={false} onSort={noop} />
      <div className="flex flex-wrap gap-1">
        {TIMES.map((time) => (
          <Badge key={time} variant={selected.has(time) ? "default" : "neutral"}>{time}</Badge>
        ))}
      </div>
    </div>
  );
}

const VISIT_COUNTS = [
  { id: "n1", name: "Santiago Pérez", visits: 24 },
  { id: "n2", name: "Andrés Gómez", visits: 7 },
  { id: "n3", name: "Julián Torres", visits: 112 },
];

function VisitsCountTable({ align }: { align: "left" | "right" }) {
  return (
    <div className="w-[260px] overflow-hidden rounded-xl border border-border/60 bg-surface">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Cliente</TableHead>
            <TableHead className={align === "right" ? "pr-4 text-right" : "pr-4"}>
              <SortOnlyHeader label="Visitas" align={align} sortActive sortDirection="desc" onSort={noop} />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {VISIT_COUNTS.map((row) => (
            <TableRow key={row.id}>
              <TableCell className="pl-4 font-medium">{row.name}</TableCell>
              <TableCell className="pr-4 text-right tabular-nums">{row.visits}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

const ALL_VISIBLE: TableColumnSpec[] = COLUMNS.map((column) => ({ ...column, hiddenByDefault: false }));
const FEW_VISIBLE: TableColumnSpec[] = COLUMNS.map((column) => ({ ...column, hiddenByDefault: column.id === "barber" || column.id === "visits" || column.id === "last" }));

/** Tres citas con «Cobrar» como única acción: escondida o bloqueada cuando no aplica. */
function ChargeRows({ hideBlocked = false }: { hideBlocked?: boolean }) {
  const rows = [VISITS[1], VISITS[2]];
  return (
    <div className="w-[270px] overflow-hidden rounded-xl border border-border/60 bg-surface">
      <Table>
        <TableBody>
          {rows.map((row) => {
            const blocked = row.status !== "active";
            return (
              <TableRow key={row.id}>
                <TableCell className="pl-4 font-medium">{row.client}</TableCell>
                <TableCell className="w-28 pr-3 text-right">
                  {hideBlocked && blocked ? null : (
                    <RowActionsMenu rowLabel={row.client} actions={[{ ...ACTIONS[0], blockedReason: blocked ? "Aún no llega" : null }]} />
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

const EXPORT_ACTION: RowAction = { id: "export", label: "Exportar", icon: <ThemaIcon name="download" />, onSelect: noop };

function ExportRows({ inRow = false }: { inRow?: boolean }) {
  return (
    <TableShell className="w-[290px]" title="Citas de hoy" actions={inRow ? undefined : SHELL_ACTIONS}>
      <Table>
        <TableBody>
          {VISITS.slice(0, 2).map((row) => (
            <TableRow key={row.id}>
              <TableCell className="pl-6 font-medium">{row.client}</TableCell>
              <TableCell className="w-12 pr-4 text-right">
                <RowActionsMenu rowLabel={row.client} actions={inRow ? [EXPORT_ACTION] : ACTIONS} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableShell>
  );
}

function MarkedCards({ marked }: { marked?: string }) {
  return (
    <div className="flex w-[290px] flex-col gap-1.5">
      {VISITS.slice(0, 3).map((row) => (
        <RowContextMenu key={row.id} rowLabel={`${row.client} · ${row.time}`} actions={ACTIONS}>
          <AppointmentCard row={row} marked={marked === row.id} />
        </RowContextMenu>
      ))}
    </div>
  );
}
