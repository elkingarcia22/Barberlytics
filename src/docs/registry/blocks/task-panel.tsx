import { TaskCard } from "@/components/blocks";
import { PanelField, PanelQuestion } from "@/components/panel";
import { defineEntry, definePlayground } from "../types";
import { noop } from "./visuals/faces";
import { TaskScene, taskPanelVisual } from "./visuals/taskPanelVisuals";

export const taskPanelEntry = defineEntry({
  id: "task-panel",
  name: "TaskPanel",
  group: "blocks",
  description: "Hacer una cosa al lado de la página. La cabecera va diciendo en grande cómo queda, debajo unas preguntas y un solo botón fijo al pie. Ese botón dice lo que va a pasar. TaskCard es lo mismo sin el panel.",
  importPath: 'import { TaskCard, TaskPanel } from "@/components/blocks"',
  sourcePath: "src/components/blocks/TaskPanel.tsx",
  status: "beta",
  tags: ["bloque", "panel", "tarea", "calendario"],
  playground: definePlayground({
    layout: "start",
    controls: {
      title: { type: "text", label: "Cómo queda", default: "Hoy · 3:00 p. m." },
      action: { type: "text", label: "Botón", default: "Registrar y cobrar" },
      tone: { type: "select", label: "Color", options: ["primary", "info", "success", "warning", "danger"], default: "primary" },
      withTotal: { type: "boolean", label: "Con total", default: true },
    },
    render: ({ title, action, tone, withTotal }) => (
      <div className="w-full max-w-sm">
        <TaskCard head={{ title, lead: "Con Mateo · 75 min" }} tone={tone as "primary"} summary={withTotal ? { label: "2 servicios", value: "$ 68.000" } : null} action={{ label: action, onClick: noop }}>
          <PanelQuestion title="¿Qué se hizo?">
            <PanelField eyebrow="Servicios" value="Corte + Barba" detail="75 min" icon="scissors" onOpen={noop} />
          </PanelQuestion>
        </TaskCard>
      </div>
    ),
    code: ({ title, action, tone, withTotal }) => `<TaskPanel
  open={open}
  onOpenChange={setOpen}
  title="Venta sin cita"
  head={{ title: "${title}", lead: "Con Mateo · 75 min" }}${tone === "primary" ? "" : `\n  tone="${tone}"`}${withTotal ? '\n  summary={{ label: "2 servicios", value: "$ 68.000" }}' : ""}
  action={{ label: "${action}", onClick: registrar, pending: crear.isPending }}
>
  <PanelQuestion title="¿Qué se hizo?">
    <PickerField … />
  </PanelQuestion>
</TaskPanel>`,
  }),
  examples: [
    {
      id: "sale",
      title: "Una venta sin cita",
      description: "Ábrelo y marca un servicio: cambian la cabecera y el botón.",
      code: `<TaskPanel
  open={open}
  onOpenChange={setOpen}
  title="Venta sin cita"
  head={{ title: cuando, lead: falta ? "Elige qué se hizo" : \`Con \${barbero}\` }}
  summary={total > 0 ? { label: "2 servicios", value: formatMoney(total) } : null}
  action={{ label: falta ? "Elige un servicio" : "Registrar y cobrar", disabled: falta, onClick: registrar }}
>
  <PanelQuestion title="¿Qué se hizo?">
    <PickerField … />
  </PanelQuestion>
</TaskPanel>`,
      render: () => <TaskScene />,
    },
  ],
  props: [
    { name: "open", type: "boolean", description: "Si el panel está abierto." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Al cerrarlo." },
    { name: "title", type: "string", description: "El nombre del panel, en su cabecera." },
    { name: "head", type: "{ title, lead? }", description: "Cómo va quedando y qué falta, en la cabecera: `title` en grande y `lead` debajo. El nombre del panel queda de rótulo. En TaskCard sube a la cabecera del panel que la lleva." },
    { name: "tone", type: '"primary" | "info" | "success" | "warning" | "danger"', default: '"primary"', description: "El color de la tarjeta, según el momento." },
    { name: "summary", type: "{ label, value, quiet?, testId? } | null", description: "El total, encima del botón. `quiet` lo deja pequeño: un impuesto." },
    { name: "action", type: "{ label, icon?, onClick, disabled?, pending?, variant?, testId? } | null", description: "El único botón principal. Sin él, el panel solo se lee." },
    { name: "secondary", type: "{ label, icon?, onClick, disabled?, pending?, testId? } | null", description: "Otra forma de terminar lo mismo, debajo del principal y en contorno: «Agendar y cobrar»." },
    { name: "subpage", type: "ReactNode", description: "Una página que ocupa el panel en lugar de la tarea. Con PanelSubpage." },
    { name: "loading", type: "boolean", default: "false", description: "La cabecera se queda y el cuerpo es la silueta." },
    { name: "size", type: 'SidePanelShellProps["size"]', default: '"lg"', description: "El ancho del panel." },
    { name: "compactAs", type: '"fit" | "full" | "page"', default: '"fit"', description: "Su forma por debajo de 1024 px: `full` si se llena (una venta), `page` si se mira (los huecos del día)." },
    { name: "compactCancelLabel", type: "string", description: "En pantalla chica, el texto que cierra en vez de la X. Va con `full`." },
    { name: "closeDisabled", type: "boolean", description: "«Cancelar» no responde: se está guardando." },
    { name: "confirmDiscard", type: "boolean", description: "Hay algo elegido sin guardar: en pantalla chica pregunta antes de cerrar." },
    { name: "testId", type: "string", description: "`data-testid` del cuerpo. En TaskCard, el de la tarjeta." },
    { name: "cardTestId", type: "string", description: "El de la tarjeta, dentro de TaskPanel." },
    { name: "children", type: "ReactNode", description: "Las preguntas, con PanelQuestion." },
  ],
  choose: {
    when: ["Armar algo mirando la página: una cita, una venta, un bloqueo.", "Repasar algo corto y hacer lo que sigue: la fila, los cobros del día."],
    instead: [
      { need: "Unos campos que no dependen de la página", use: "form-drawer" },
      { need: "Explicar una cifra", use: "detail-drawer" },
      { need: "Solo el panel, con un contenido propio", use: "side-panel-shell" },
      { need: "Varias salidas para un mismo caso", use: "action-footer" },
    ],
    pitfalls: ["Dentro de un panel el pie se va al borde de abajo; suelto, TaskCard lo pinta al final de la tarjeta.", "`summary` sin `action` también pinta el pie."],
  },
  guidelines: {
    do: ["Cambia `head` con cada elección: es la confirmación de lo que se va armando.", "Deja `lead` en pocas palabras: va en una sola línea bajo `title`."],
    dont: ["No repitas en `head` el nombre del panel: ya está en su título.", "No pongas un botón principal dentro del cuerpo."],
  },
  visual: taskPanelVisual,
  related: ["side-panel-shell", "panel-card", "panel-question", "picker-field"],
});
