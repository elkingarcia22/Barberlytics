import * as React from "react";
import { Download } from "@/icons/glyphs/Download";
import { Plus } from "@/icons/glyphs/Plus";
import { TableShell } from "@/components/data-display/TableShell";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { defineEntry, definePlayground } from "../types";
import { tableShellVisual } from "./visuals/tableVisuals";

interface Person {
  name: string;
  detail: string;
  value: string;
  status: "active" | "pending" | "completed";
  label: string;
}

const PEOPLE: Person[] = [
  { name: "Santiago Pérez", detail: "10:00 · Corte y barba · Mateo", value: "$45.000", status: "completed", label: "Cobrada" },
  { name: "Mateo Rojas", detail: "10:45 · Fade · Camilo", value: "$35.000", status: "active", label: "En la silla" },
  { name: "Andrés Gómez", detail: "11:30 · Corte clásico · Daniela", value: "$30.000", status: "pending", label: "Sin confirmar" },
  { name: "Julián Torres", detail: "12:15 · Arreglo de barba · Mateo", value: "$30.000", status: "pending", label: "Sin confirmar" },
  { name: "Felipe Castro", detail: "1:00 · Corte niño · Emilio", value: "$25.000", status: "pending", label: "Sin confirmar" },
];

const TEAM_HEAD = { who: "Barbero", detail: "Sucursal", value: "Citas hoy" };
const TEAM: Person[] = [
  { name: "Daniela Osorio", detail: "Sucursal Centro", value: "8", status: "active", label: "En turno" },
  { name: "Julián Restrepo", detail: "Sucursal Centro", value: "6", status: "active", label: "En turno" },
  { name: "Camilo Henao", detail: "Sucursal Norte", value: "7", status: "pending", label: "Entra a las 2" },
  { name: "Santiago Ríos", detail: "Sucursal Norte", value: "5", status: "completed", label: "Terminó" },
];

const MANY_PEOPLE: Person[] = Array.from({ length: 24 }, (_, index) => ({
  ...PEOPLE[index % PEOPLE.length],
  name: `${PEOPLE[index % PEOPLE.length].name} ${index + 1}`,
}));

function PeopleRows({ rows }: { rows: Person[] }) {
  return (
    <>
      {rows.map((person) => (
        <TableRow key={person.name}>
          <TableCell className="font-medium">{person.name}</TableCell>
          <TableCell>{person.detail}</TableCell>
          <TableCell className="text-right tabular-nums">{person.value}</TableCell>
          <TableCell>
            <StatusBadge status={person.status} label={person.label} />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

function PeopleHead({ who = "Cliente", detail = "Cita", value = "Valor" }: { who?: string; detail?: string; value?: string }) {
  return (
    <TableRow>
      <TableHead>{who}</TableHead>
      <TableHead>{detail}</TableHead>
      <TableHead className="text-right">{value}</TableHead>
      <TableHead>Estado</TableHead>
    </TableRow>
  );
}

function PeopleTable({ rows = PEOPLE, head }: { rows?: Person[]; head?: React.ComponentProps<typeof PeopleHead> }) {
  return (
    <Table>
      <TableHeader>
        <PeopleHead {...head} />
      </TableHeader>
      <TableBody>
        <PeopleRows rows={rows} />
      </TableBody>
    </Table>
  );
}

function FilterableShellDemo() {
  const [query, setQuery] = React.useState("");
  const rows = TEAM.filter((person) => person.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <TableShell
      title="Equipo"
      description={`${rows.length} de ${TEAM.length}`}
      empty={rows.length === 0}
      emptyState={
        <EmptyState icon="search" title="Nadie coincide" description={`Ningún barbero se llama «${query}».`} className="border-none bg-transparent shadow-none" action={<Button variant="outline" size="sm" onClick={() => setQuery("")}>Limpiar</Button>} />
      }
      actions={<Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar en el equipo" className="h-8 w-44" />}
    >
      <PeopleTable rows={rows} head={TEAM_HEAD} />
    </TableShell>
  );
}

export const tableShellEntry = defineEntry({
  id: "table-shell",
  name: "TableShell",
  group: "data-display",
  description:
    "La tarjeta que envuelve una tabla: título, descripción y acciones en la cabecera, y el estado vacío resuelto por defecto. La tabla en sí va como `children`; el shell solo pone el marco, el scroll horizontal y, si se pide, el encabezado pegajoso.",
  importPath: 'import { TableShell } from "@/components/data-display/TableShell"',
  sourcePath: "src/components/data-display/TableShell.tsx",
  status: "stable",
  tags: ["card", "empty-state"],
  playground: definePlayground({
    controls: {
      title: { type: "text", default: "Citas de hoy" },
      description: { type: "text", default: "Sucursal Centro · 5 citas" },
      withActions: { type: "boolean", label: "Con acciones", default: true },
      empty: { type: "boolean", label: "Vacía", default: false },
    },
    layout: "stretch",
    render: ({ title, description, withActions, empty }) => (
      <TableShell
        title={title || undefined}
        description={description || undefined}
        empty={empty}
        actions={
          withActions ? (
            <>
              <Button variant="outline" size="sm">
                <Download /> Exportar
              </Button>
              <Button size="sm">
                <Plus /> Añadir
              </Button>
            </>
          ) : undefined
        }
      >
        <PeopleTable />
      </TableShell>
    ),
    code: ({ title, description, withActions, empty }) => {
      const attrs = [title ? `title="${title}"` : "", description ? `description="${description}"` : "", empty ? "empty" : ""].filter(Boolean);
      if (withActions) attrs.push('actions={<><Button variant="outline" size="sm"><Download /> Exportar</Button><Button size="sm"><Plus /> Añadir</Button></>}');
      return `<TableShell\n  ${attrs.join("\n  ")}\n>\n  <Table>…</Table>\n</TableShell>`;
    },
  }),
  examples: [
    {
      id: "filterable",
      title: "Con búsqueda y vacío propio",
      description: "`empty` se calcula desde los datos filtrados; `emptyState` reemplaza el mensaje por defecto con uno que deshace el filtro.",
      layout: "stretch",
      code: `const rows = TEAM.filter((person) => person.name.toLowerCase().includes(query.toLowerCase()));

<TableShell
  title="Equipo"
  description={\`\${rows.length} de \${TEAM.length}\`}
  empty={rows.length === 0}
  emptyState={<EmptyState icon="search" title="Nadie coincide" className="border-none bg-transparent shadow-none" action={<Button variant="outline" size="sm" onClick={() => setQuery("")}>Limpiar</Button>} />}
  actions={<Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar en el equipo" className="h-8 w-44" />}
>
  <Table>…</Table>
</TableShell>`,
      render: () => <FilterableShellDemo />,
    },
    {
      id: "empty-default",
      title: "Vacío por defecto",
      description: "Sin `emptyState`, el shell pinta un `EmptyState` genérico con el icono de base de datos.",
      layout: "stretch",
      code: `<TableShell title="Citas de mañana" empty>
  <Table>…</Table>
</TableShell>`,
      render: () => (
        <TableShell title="Citas de mañana" empty>
          <PeopleTable />
        </TableShell>
      ),
    },
    {
      id: "sticky",
      title: "Encabezado pegajoso",
      description: "Con `stickyHeader` el `<thead>` se queda arriba mientras la caja hace scroll. Usa un `<table>` plano: el wrapper de `Table` crearía su propio contexto de scroll.",
      layout: "stretch",
      code: `<TableShell stickyHeader className="[&_.overflow-x-auto]:max-h-64">
  <table className="w-full text-sm">
    <TableHeader>…</TableHeader>
    <TableBody>…</TableBody>
  </table>
</TableShell>`,
      render: () => (
        <TableShell stickyHeader className="[&_.overflow-x-auto]:max-h-64">
          <table className="w-full text-sm">
            <TableHeader>
              <PeopleHead />
            </TableHeader>
            <TableBody>
              <PeopleRows rows={MANY_PEOPLE} />
            </TableBody>
          </table>
        </TableShell>
      ),
    },
  ],
  props: [
    { name: "title", type: "React.ReactNode", description: "Título de la cabecera. Acepta un nodo para lo que va pegado al nombre: el total en un `Badge`, una insignia de estado." },
    { name: "description", type: "string", description: "Línea secundaria bajo el título." },
    { name: "actions", type: "React.ReactNode", description: "Botones o controles alineados a la derecha de la cabecera." },
    { name: "children", type: "React.ReactNode", description: "La tabla; se envuelve en una caja con scroll horizontal." },
    { name: "empty", type: "boolean", default: "false", description: "Si es cierto, se pinta el estado vacío en lugar de la tabla." },
    { name: "emptyState", type: "React.ReactNode", description: "Estado vacío propio; por defecto un `EmptyState` genérico." },
    { name: "stickyHeader", type: "boolean", default: "false", description: "Fija el `<thead>` arriba mientras la caja interior hace scroll." },
    { name: "surface", type: '"card" | "header"', default: '"card"', description: "Dónde pinta superficie el marco. `header` la deja solo en la barra de título y descarga el cuerpo. Sirve cuando las filas ya se sostienen solas —una lista a sangre— y una segunda superficie sería una caja dentro de otra." },
    { name: "footer", type: "React.ReactNode", description: "El pie del marco, separado por su línea: la paginación, el resumen de «x de y». Dentro de la tarjeta, no flotando debajo." },
    { name: "className", type: "string", description: "Clases extra sobre la `Card`." },
    { name: "loading", type: "boolean", default: "false", description: "Mientras llegan las filas: la cabecera se queda y el cuerpo muestra skeleton. Gana sobre `empty`." },
    { name: "loadingRows", type: "number", default: "6", description: "Cuántas filas de skeleton." },
    { name: "loadingAvatar", type: "boolean", default: "true", description: "Si la primera columna del skeleton lleva avatar." },
  ],
  choose: {
    when: ["Una tabla corta y fija, o dentro de un panel, que necesita título, marco y estado vacío."],
    instead: [
      { need: "Hace falta buscar, elegir columnas o seleccionar", use: "data-list-block" },
      { need: "Son filas de dos líneas sin columnas", use: "list-item" },
      { need: "Va en una tarjeta que ya tiene marco", use: "table" },
    ],
    pitfalls: ["`stickyHeader` no hace nada si la caja de la tabla no tiene una altura acotada."],
  },
  guidelines: {
    do: [
      "Calcula `empty` desde los datos ya filtrados, no desde la carga inicial.",
      "Pon en `actions` solo lo que actúa sobre toda la tabla: exportar, crear, buscar.",
      "Manda la paginación a `footer`: pertenece a la lista, así que va dentro de su marco.",
      "Deja que la tabla vaya a sangre. El marco ya pone el borde y el texto de la primera columna se alinea solo con el título.",
      "Escribe la `description` corta: va siempre en una línea y lo que no cabe se corta con «…» (entera en el `title`).",
    ],
    dont: [
      "No anides otra `Card` ni una caja con borde dentro: el shell ya es la tarjeta.",
    ],
  },
  related: ["table", "empty-state", "table-config", "table-header-controls", "card"],
  visual: tableShellVisual,
});
