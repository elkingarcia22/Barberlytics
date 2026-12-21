import { Copy } from "@/icons/glyphs/Copy";
import { Download } from "@/icons/glyphs/Download";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { RowActionsMenu, RowContextMenu, type RowAction } from "@/components/data-display";
import { defineEntry, definePlayground } from "../types";
import { rowContextMenuVisual } from "./visuals/tableVisuals";

const ACTIONS: readonly RowAction[] = [
  { id: "edit", label: "Editar", icon: <Pencil className="size-4" /> },
  { id: "duplicate", label: "Duplicar", icon: <Copy className="size-4" /> },
  { id: "export", label: "Exportar", icon: <Download className="size-4" /> },
  { id: "delete", label: "Eliminar", icon: <Trash2 className="size-4" />, tone: "danger" },
];

const ROWS = ["Plan trimestral 2026", "Seguimiento mensual 2026", "Revisión semestral 2026"];

/** Tres filas con clic derecho y, a la vista, el mismo menú en el botón «⋮». */
function RowsDemo({ actionsFor = () => ACTIONS }: { actionsFor?: (name: string) => readonly RowAction[] }) {
  return (
    <ul className="w-full max-w-md divide-y divide-border/60 overflow-hidden rounded-xl border border-border">
      {ROWS.map((name) => (
        <RowContextMenu key={name} rowLabel={name} actions={actionsFor(name)}>
          <li className="flex items-center justify-between gap-3 bg-surface px-4 py-3 hover:bg-surface-subtle">
            <span className="truncate text-sm text-text-primary">{name}</span>
            <RowActionsMenu rowLabel={name} actions={actionsFor(name)} />
          </li>
        </RowContextMenu>
      ))}
    </ul>
  );
}

/** La primera fila ya se cerró: no se edita y lo explica. */
const closedRowActions = (name: string): readonly RowAction[] =>
  ACTIONS.map((action) => (action.id === "edit" && name === ROWS[0] ? { ...action, blockedReason: "Ya se cerró: duplícalo para cambiarlo." } : action));

/** Las acciones del playground según los controles: con o sin la destructiva y con «Editar» bloqueada o no. */
function playgroundActions(withDelete: boolean, blocked: boolean): readonly RowAction[] {
  return ACTIONS.filter((action) => withDelete || action.id !== "delete").map((action) =>
    action.id === "edit" && blocked ? { ...action, blockedReason: "Ya se cobró: no se edita." } : action
  );
}

export const rowContextMenuEntry = defineEntry({
  id: "row-context-menu",
  name: "RowContextMenu",
  group: "data-display",
  description:
    "El clic derecho sobre un registro, sea una fila de tabla o una tarjeta de la agenda. Abre el mismo menú de acciones que el botón «⋮», sin tener que apuntarle. Lo destructivo va al final y separado, y lo bloqueado sale apagado con su motivo. Es un atajo: lo que ofrece tiene que existir también a la vista.",
  importPath: 'import { RowContextMenu } from "@/components/data-display"',
  sourcePath: "src/components/data-display/RowContextMenu.tsx",
  status: "stable",
  tags: ["menú", "clic derecho", "contextual", "fila", "acciones"],
  playground: definePlayground({
    controls: {
      rowLabel: { type: "text", label: "rowLabel", default: "Corte + barba · Andrés Rojas" },
      withDelete: { type: "boolean", label: "Con acción destructiva", default: true },
      blocked: { type: "boolean", label: "«Editar» bloqueada", default: false },
    },
    layout: "stretch",
    render: ({ rowLabel, withDelete, blocked }) => {
      const actions = playgroundActions(withDelete, blocked);
      return (
        <div className="mx-auto w-full max-w-md self-center">
          <RowContextMenu rowLabel={rowLabel || undefined} actions={actions}>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 hover:bg-surface-subtle">
              <span className="truncate text-sm text-text-primary">{rowLabel || "Fila sin nombre"}</span>
              <RowActionsMenu rowLabel={rowLabel || undefined} actions={actions} />
            </div>
          </RowContextMenu>
          <p className="mt-2 text-center text-xs text-text-muted">Haz clic derecho en la fila.</p>
        </div>
      );
    },
    code: ({ rowLabel, withDelete, blocked }) => {
      const lines = [
        `  { id: "edit", label: "Editar", icon: <Pencil />${blocked ? ', blockedReason: "Ya se cobró: no se edita."' : ""} },`,
        `  { id: "duplicate", label: "Duplicar", icon: <Copy /> },`,
        `  { id: "export", label: "Exportar", icon: <Download /> },`,
        ...(withDelete ? [`  { id: "delete", label: "Eliminar", icon: <Trash2 />, tone: "danger" },`] : []),
      ];
      return `const actions: RowAction[] = [
${lines.join("\n")}
];

<RowContextMenu rowLabel="${rowLabel}" actions={actions}>
  <div className="flex items-center justify-between">
    ${rowLabel}
    <RowActionsMenu rowLabel="${rowLabel}" actions={actions} />
  </div>
</RowContextMenu>`;
    },
  }),
  examples: [
    {
      id: "basic",
      title: "Clic derecho en una fila",
      description: "Haz clic derecho en cualquier fila: sale el nombre de la fila arriba y sus acciones, con «Borrar» separado al final. El botón «⋮» sigue ahí para táctil y teclado.",
      layout: "stretch",
      code: `<RowContextMenu rowLabel={row.name} actions={acciones}>
  <TableRow>…</TableRow>
</RowContextMenu>`,
      render: () => <RowsDemo />,
    },
    {
      id: "by-row",
      title: "Acciones según la fila",
      description: "La primera ya se cerró: «Editar» sigue a la vista, apagada y con su motivo. Los dos menús reciben la misma lista.",
      layout: "stretch",
      code: `const actionsFor = (row) =>
  actions.map((action) =>
    action.id === "edit" && row.closed ? { ...action, blockedReason: "Ya se cerró: duplícalo para cambiarlo." } : action
  );

<RowContextMenu rowLabel={row.name} actions={actionsFor(row)}>
  <li>
    {row.name}
    <RowActionsMenu rowLabel={row.name} actions={actionsFor(row)} />
  </li>
</RowContextMenu>`,
      render: () => <RowsDemo actionsFor={closedRowActions} />,
    },
  ],
  props: [
    { name: "actions", type: "RowAction[]", description: "Las mismas acciones que `RowActionsMenu`. Con la lista vacía no envuelve nada y el clic derecho vuelve a ser el del navegador." },
    { name: "rowLabel", type: "string", description: "Qué se opera; encabeza el menú para saber sobre qué se hizo clic." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Al abrir, quien lo usa suele marcar la fila: las acciones de una lista operan sobre lo marcado (así lo hace DataListBlock)." },
    { name: "children", type: "ReactElement", description: "La fila o tarjeta. Tiene que aceptar ref y props; si no, envuélvela en un `<div className=\"contents\">`." },
  ],
  choose: {
    when: ["Un atajo de clic derecho para acciones que ya están a la vista."],
    instead: [
      { need: "Es el único acceso a esas acciones", use: "row-actions-menu" },
    ],
    pitfalls: ["En táctil y con teclado no se descubre: lo que ofrece tiene que existir también a la vista."],
  },
  guidelines: {
    do: [
      "Ofrece las mismas acciones que el botón «⋮» o el panel del registro: el clic derecho es un atajo, no un sitio nuevo.",
      "Marca la fila al abrir el menú cuando las acciones operan sobre la selección.",
      "Deja lo irreversible con `tone: \"danger\"`: el menú lo separa y lo pone al final.",
    ],
    dont: [
      "No lo pongas en propuestas o vistas previas que se aceptan tocándolas: ahí no hay nada que operar.",
    ],
  },
  related: ["row-actions-menu", "data-list-block", "resource-day-grid", "context-menu"],
  visual: rowContextMenuVisual,
});
