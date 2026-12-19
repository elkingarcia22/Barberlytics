import { ActionFooter } from "@/components/blocks";
import { defineEntry, definePlayground } from "../types";
import { actionFooterVisual, ACTIONS, CaseScene } from "./visuals/actionFooterVisuals";

export const actionFooterEntry = defineEntry({
  id: "action-footer",
  name: "ActionFooter",
  group: "blocks",
  description: "El pie de un caso con varias salidas: la recomendada es el botón principal, caben una o dos más y lo demás va en «⋮», con lo que no se deshace al final y en rojo. ActionMenu es solo el «⋮».",
  importPath: 'import { ActionFooter, ActionMenu } from "@/components/blocks"',
  sourcePath: "src/components/blocks/ActionFooter.tsx",
  status: "beta",
  tags: ["bloque", "acciones", "pie", "menú"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      count: { type: "number", label: "Cuántas acciones", default: 5, min: 1, max: 5, step: 1 },
      maxVisible: { type: "number", label: "Cuántas a la vista", default: 3, min: 1, max: 4, step: 1 },
      layout: { type: "select", label: "Reparto", options: ["end", "stretch"], default: "end" },
      busy: { type: "boolean", label: "En curso", default: false },
    },
    render: ({ count, maxVisible, layout, busy }) => <ActionFooter actions={ACTIONS.slice(0, count)} maxVisible={maxVisible} layout={layout as "end"} busy={busy} />,
    code: ({ count, maxVisible, layout, busy }) => `<ActionFooter${maxVisible === 3 ? "" : `\n  maxVisible={${maxVisible}}`}${layout === "end" ? "" : `\n  layout="${layout}"`}${busy ? "\n  busy" : ""}
  actions={[
${ACTIONS.slice(0, count).map((action) => `    { id: "${action.id}", label: "${action.label}"${action.options ? ", options: plazos" : ", onSelect"}${action.menuOnly ? ", menuOnly: true" : ""}${action.tone ? `, tone: "${action.tone}"` : ""} },`).join("\n")}
  ]}
/>`,
  }),
  examples: [
    {
      id: "case",
      title: "Un caso de seguimiento",
      description: "Agendar es lo recomendado. «Dejar para luego» pregunta hasta cuándo.",
      layout: "start",
      code: `<ActionFooter
  busy={accion.isPending}
  actions={[
    { id: "agendar", label: "Agendar", icon: <CalendarPlus />, onSelect: agendar },
    { id: "escribir", label: "Escribir", icon: <Send />, onSelect: escribir },
    { id: "luego", label: "Dejar para luego", icon: <Clock />, options: plazos },
    { id: "hecho", label: "Marcar como hecho", menuOnly: true, onSelect: cerrar },
    { id: "no", label: "No insistir más", tone: "danger", onSelect: confirmar },
  ]}
/>`,
      render: () => <CaseScene />,
    },
  ],
  props: [
    { name: "actions", type: "{ id, label, icon?, onSelect?, options?, tone?, menuOnly?, disabled?, testId? }[]", description: "En orden de importancia. Con `options` abre un menú; `menuOnly` y `tone: \"danger\"` van en «⋮»." },
    { name: "maxVisible", type: "number", default: "3", description: "Cuántas se ven como botón, contando la principal." },
    { name: "layout", type: '"end" | "stretch"', default: '"end"', description: "A la derecha (un cajón) o con la principal a todo el ancho (un panel)." },
    { name: "busy", type: "boolean", default: "false", description: "Una acción está en curso: ninguna responde." },
    { name: "moreLabel", type: "string", default: '"Más acciones"', description: "El nombre de «⋮» para el lector de pantalla. En ActionMenu se llama `label`." },
    { name: "testId", type: "string", description: "`data-testid` del pie. El de «⋮» es el mismo con `-more`." },
    { name: "className", type: "string", description: "Clases del pie o del botón del menú." },
    { name: "label", type: "string", default: '"Más acciones"', description: "De ActionMenu: el nombre de «⋮»." },
    { name: "single", type: '"button" | "menu"', default: '"button"', description: "De ActionMenu: con una sola acción, sale como botón. `menu` la deja detrás de «⋮»." },
    { name: "variant", type: '"outline" | "ghost"', default: '"outline"', description: "De ActionMenu: `ghost` al lado de un botón grande." },
    { name: "align", type: '"start" | "end"', default: '"end"', description: "De ActionMenu: de qué lado se alinea el menú." },
  ],
  choose: {
    when: ["Un caso o un registro abierto con tres o más cosas que hacer."],
    instead: [
      { need: "Cancelar y enviar", use: "form-drawer" },
      { need: "Las acciones de una fila de la tabla", use: "row-actions-menu" },
      { need: "Un solo botón que cierra una tarea", use: "task-panel" },
      { need: "Un menú cualquiera", use: "dropdown-menu" },
    ],
    pitfalls: ["En `end` los botones se pintan al revés de como se pasan: la primera queda a la derecha.", "No pide confirmar: lo irreversible lo confirma quien lo usa."],
  },
  guidelines: {
    do: ["Cambia la primera según en qué va el caso."],
    dont: ["No subas `maxVisible` para que quepan todas: si todo se ve, nada manda."],
  },
  visual: actionFooterVisual,
  related: ["detail-drawer", "row-actions-menu", "dropdown-menu", "confirm-action-popover"],
});
