import { CircleCheck } from "@/icons/glyphs/CircleCheck";
import { Repeat } from "@/icons/glyphs/Repeat";
import { StatusBadge, type StatusType, type StatusVocabulary } from "@/components/data-display/StatusBadge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { defineEntry, definePlayground } from "../types";
import { statusBadgeVisual } from "./visuals/badgeVisuals";

const CAMPAIGN_STATUS = {
  draft: { variant: "outline", label: "Borrador" },
  live: { variant: "info", label: "En marcha", icon: Repeat, hint: "Sigue enviando mensajes hasta el 30 de diciembre." },
  done: { variant: "positive", label: "Terminada", icon: CircleCheck },
} as const satisfies StatusVocabulary<"draft" | "live" | "done">;

const STATUSES = ["active", "inactive", "pending", "completed", "warning", "error", "info", "neutral"] as const;

const APPOINTMENTS: { name: string; status: StatusType; label?: string }[] = [
  { name: "Carlos Pérez · 9:00 a. m.", status: "completed", label: "Cobrada" },
  { name: "Andrés Gómez · 10:30 a. m.", status: "info", label: "Confirmada" },
  { name: "Felipe Cano · 11:15 a. m.", status: "pending", label: "Sin confirmar" },
  { name: "Julián Ríos · 12:00 p. m.", status: "error", label: "No vino" },
];

export const statusBadgeEntry = defineEntry({
  id: "status-badge",
  name: "StatusBadge",
  group: "data-display",
  description:
    "Un `Badge` con vocabulario de estado: cada valor trae su variante de color y su etiqueta en español por defecto. Sirve para que una tabla o una tarjeta digan «Activo» o «Pendiente» sin repetir el mapa de colores en cada pantalla.",
  importPath: 'import { StatusBadge } from "@/components/data-display/StatusBadge"',
  sourcePath: "src/components/data-display/StatusBadge.tsx",
  status: "stable",
  tags: ["badge"],
  playground: definePlayground({
    controls: {
      status: { type: "select", options: STATUSES, default: "active" },
      label: { type: "text", default: "", placeholder: "Etiqueta por defecto" },
    },
    render: ({ status, label }) => <StatusBadge status={status as StatusType} label={label || undefined} />,
    code: ({ status, label }) => `<StatusBadge status="${status}"${label ? ` label="${label}"` : ""} />`,
  }),
  examples: [
    {
      id: "all",
      title: "Todos los estados",
      description: "Ocho valores, cuatro tonos: positivo, neutro, aviso, negativo e informativo.",
      code: `<StatusBadge status="active" />
<StatusBadge status="completed" />
<StatusBadge status="pending" />
<StatusBadge status="warning" />
<StatusBadge status="error" />
<StatusBadge status="info" />
<StatusBadge status="inactive" />
<StatusBadge status="neutral" />`,
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          {STATUSES.map((status) => (
            <StatusBadge key={status} status={status} />
          ))}
        </div>
      ),
    },
    {
      id: "custom-label",
      title: "Etiqueta propia",
      description: "El estado fija el color; `label` pone el texto que el dominio necesita.",
      code: `<StatusBadge status="active" label="En silla" />
<StatusBadge status="pending" label="Sin confirmar" />
<StatusBadge status="error" label="No vino" />
<StatusBadge status="completed" label="Cobrada" />`,
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status="active" label="En silla" />
          <StatusBadge status="pending" label="Sin confirmar" />
          <StatusBadge status="error" label="No vino" />
          <StatusBadge status="completed" label="Cobrada" />
        </div>
      ),
    },
    {
      id: "vocabulary",
      title: "Los estados de un módulo",
      description: "Cada módulo declara los suyos una vez: valor, color y, si hace falta, icono, nombre y explicación. Si solo importa el color, basta con la variante.",
      code: `const CAMPAIGN_STATUS = {
  draft: { variant: "outline", label: "Borrador" },
  live: { variant: "info", label: "En marcha", icon: Repeat, hint: "Sigue enviando mensajes hasta el 30 de diciembre." },
  done: { variant: "positive", label: "Terminada", icon: CircleCheck },
} as const satisfies StatusVocabulary<"draft" | "live" | "done">;

<StatusBadge vocabulary={CAMPAIGN_STATUS} status={campaign.status} />`,
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge vocabulary={CAMPAIGN_STATUS} status="draft" />
          <StatusBadge vocabulary={CAMPAIGN_STATUS} status="live" />
          <StatusBadge vocabulary={CAMPAIGN_STATUS} status="done" />
        </div>
      ),
    },
    {
      id: "in-table",
      title: "En una tabla",
      description: "El uso habitual: una columna de estado con la misma altura que el texto de la fila.",
      layout: "stretch",
      code: `<TableRow>
  <TableCell>{appointment.name}</TableCell>
  <TableCell><StatusBadge status={appointment.status} label={appointment.label} /></TableCell>
</TableRow>`,
      render: () => (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cita</TableHead>
              <TableHead>Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {APPOINTMENTS.map((appointment) => (
              <TableRow key={appointment.name}>
                <TableCell className="font-medium">{appointment.name}</TableCell>
                <TableCell>
                  <StatusBadge status={appointment.status} label={appointment.label} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ),
    },
  ],
  props: [
    { name: "status", type: '"active" | "inactive" | "pending" | "completed" | "warning" | "error" | "info" | "neutral"', description: "El estado; decide la variante de color y la etiqueta por defecto." },
    { name: "label", type: "string", description: "Texto alternativo; si se omite se usa la etiqueta en español del estado." },
    { name: "vocabulary", type: "StatusVocabulary<V>", description: "Los estados del módulo: valor → `{ variant, icon?, label?, hint? }`, o solo la variante. Sin él, los ocho del sistema." },
    { name: "hint", type: "string", description: "Por qué está así, en un tooltip que también sale con el teclado." },
    { name: "truncate", type: "boolean", default: "false", description: "Corta el nombre con elipsis si su columna se estrecha." },
    { name: "className", type: "string", description: "Clases extra sobre el `Badge`." },
    { name: "...props", type: "React.HTMLAttributes<HTMLDivElement>", description: "Cualquier atributo nativo del contenedor." },
  ],
  choose: {
    when: ["Una tabla, una tarjeta o una ficha dice el estado de un registro."],
    instead: [
      { need: "El estado cambia mientras se mira", use: "status-badge-animated" },
      { need: "Es una etiqueta o un conteo, no un estado", use: "badge" },
      { need: "Se toca para filtrar", use: "toggle-group" },
    ],
    pitfalls: ["Hay dos piezas con este nombre: esta sale de `data-display`; la de `@/components/status-badge` es la animada."],
  },
  guidelines: {
    do: ["Usa el mismo `status` para el mismo significado en toda la app; cambia solo `label`.", "Prefiere `inactive` o `neutral` para lo archivado, no `error`."],
    dont: ["No inventes colores con `className`; si falta un estado, declara el `vocabulary` del módulo."],
  },
  related: ["badge", "status-badge-animated", "table-shell"],
  visual: statusBadgeVisual,
});
