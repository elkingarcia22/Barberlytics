import { Copy } from "@/icons/glyphs/Copy";
import { Download } from "@/icons/glyphs/Download";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { RowActionsMenu, type RowAction } from "@/components/data-display/RowActionsMenu";
import { defineEntry, definePlayground } from "../types";
import { rowActionsMenuVisual } from "./visuals/tableVisuals";

const ACTIONS: readonly RowAction[] = [
  { id: "edit", label: "Editar", icon: <Pencil className="size-4" /> },
  { id: "duplicate", label: "Duplicar", icon: <Copy className="size-4" /> },
  { id: "export", label: "Exportar", icon: <Download className="size-4" /> },
  { id: "delete", label: "Eliminar", icon: <Trash2 className="size-4" />, tone: "danger" },
];

const ROWS = ["Plan trimestral 2026", "Seguimiento mensual 2026", "Revisión semestral 2026"];

/** Tres filas con su menú, para ver el botón donde de verdad vive. */
function RowsDemo({ actions = ACTIONS }: { actions?: readonly RowAction[] }) {
  return (
    <ul className="w-full max-w-md divide-y divide-border/60 overflow-hidden rounded-xl border border-border">
      {ROWS.map((name) => (
        <li key={name} className="flex items-center justify-between gap-3 bg-surface px-4 py-3">
          <span className="truncate text-sm text-text-primary">{name}</span>
          <RowActionsMenu rowLabel={name} actions={actions} />
        </li>
      ))}
    </ul>
  );
}

export const rowActionsMenuEntry = defineEntry({
  id: "row-actions-menu",
  name: "RowActionsMenu",
  group: "data-display",
  description:
    "El botón de acciones de una fila: lo que se puede hacer con ese registro sin pasar por marcarlo. Va en la columna «Acciones» de toda tabla de DataListBlock con acciones de registro, con casillas o sin ellas: el «⋮» si hay varias acciones, la acción misma si es una sola.",
  importPath: 'import { RowActionsMenu } from "@/components/data-display"',
  sourcePath: "src/components/data-display/RowActionsMenu.tsx",
  status: "stable",
  tags: ["menú", "fila", "acciones"],
  playground: definePlayground({
    controls: {
      bloqueada: { type: "boolean", label: "Una acción bloqueada", default: false },
    },
    layout: "stretch",
    render: ({ bloqueada }) => (
      <RowsDemo
        actions={
          bloqueada
            ? ACTIONS.map((action) =>
                action.id === "delete"
                  ? { ...action, blockedReason: "Un proceso en curso no se puede eliminar." }
                  : action
              )
            : ACTIONS
        }
      />
    ),
    code: ({ bloqueada }) => `<RowActionsMenu
  rowLabel={row.name}
  actions={[
    { id: "edit", label: "Editar", icon: <Pencil /> },
    { id: "duplicate", label: "Duplicar", icon: <Copy /> },${
      bloqueada
        ? '\n    { id: "delete", label: "Eliminar", icon: <Trash2 />, tone: "danger",\n      blockedReason: "Un proceso en curso no se puede eliminar." },'
        : '\n    { id: "delete", label: "Eliminar", icon: <Trash2 />, tone: "danger" },'
    }
  ]}
/>`,
  }),
  examples: [
    {
      id: "basic",
      title: "Una fila, sus acciones",
      description:
        "El botón nombra la fila que opera —«Acciones de Plan trimestral 2026»— en vez de ser un «⋮» anónimo repetido en cada línea, que con un lector de pantalla no dice nada.",
      layout: "stretch",
      code: `<RowActionsMenu rowLabel={row.name} actions={acciones} />`,
      render: () => <RowsDemo />,
    },
    {
      id: "blocked",
      title: "Lo que no se puede ahora",
      description:
        "Con `blockedReason` la acción se queda a la vista y apagada, con el motivo en el título. Esconderla deja preguntándose si existe; explicarla contesta.",
      layout: "stretch",
      code: `{ id: "delete", label: "Eliminar", tone: "danger",
  blockedReason: "Un proceso en curso no se puede eliminar." }`,
      render: () => (
        <RowsDemo
          actions={ACTIONS.map((action) =>
            action.id === "delete"
              ? { ...action, blockedReason: "Un proceso en curso no se puede eliminar." }
              : action
          )}
        />
      ),
    },
    {
      id: "single",
      title: "Una sola acción",
      description: "Con una, el menú sobra: la fila enseña el botón directo y se ahorra un clic. No hay que pedirlo.",
      layout: "stretch",
      code: `<RowActionsMenu rowLabel={row.name} actions={[{ id: "export", label: "Exportar", icon: <Download className="size-4" /> }]} />`,
      render: () => <RowsDemo actions={ACTIONS.filter(({ id }) => id === "export")} />,
    },
  ],
  props: [
    { name: "actions", type: "RowAction[]", description: "Lo que se puede hacer con la fila. Con la lista vacía el botón no se pinta: un menú sin nada dentro es peor que no tenerlo." },
    { name: "RowAction", type: "{ id; label; icon?; tone?; blockedReason?; onSelect? }", description: "Mismo contrato que las acciones de la barra flotante, para declarar una vez y pintar en los dos sitios." },
    { name: "rowLabel", type: "string", description: "Qué fila se opera. Entra en el `aria-label` del botón para que no sea un «⋮» sin dueño." },
    { name: "className", type: "string", description: "Clases del botón disparador." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Avisa al abrirse y al cerrarse; sirve para marcar la fila sobre la que caerá la acción." },
  ],
  choose: {
    when: ["Cada fila de una lista tiene sus propias acciones."],
    instead: [
      { need: "La acción afecta a toda la pantalla", use: "data-list-action-rail" },
      { need: "Se abre desde un botón que no es de una fila", use: "dropdown-menu" },
      { need: "Quieres además el atajo del clic derecho", use: "row-context-menu" },
    ],
  },
  guidelines: {
    do: [
      "Pasa `rowLabel` siempre: es lo único que distingue un botón de otro para quien navega con lector de pantalla.",
      "Pon `tone: \"danger\"` en lo destructivo y déjalo al final de la lista.",
      "Usa `blockedReason` en vez de quitar la acción cuando no aplica en ese estado.",
      "Con varias acciones pinta el «⋮»; con una sola pinta esa acción como botón, sin menú de por medio. DataListBlock lo pone en la columna «Acciones» de toda tabla con acciones de registro, junto a las casillas.",
    ],
  },
  related: ["data-list-block", "data-list-action-rail", "table-config", "list-item"],
  visual: rowActionsMenuVisual,
});
