import { PanelCard, PanelCardHead, PanelField, PanelQuestion } from "@/components/panel";
import { Badge } from "@/components/ui/badge";
import { defineEntry, definePlayground } from "../types";
import { panelCardVisual } from "./visuals/panelVisuals";

function Demo() {
  return (
    <div className="w-full max-w-md">
      <PanelCard>
        <PanelCardHead eyebrow="Nueva cita" title="Mié 25 nov · 1:00 p. m." lead="Con Mateo Ruiz · 45 min" aside={<Badge variant="positive">Su hora de siempre</Badge>} />
        <PanelQuestion title="¿Quién viene?">
          <PanelField eyebrow="Cliente" value="Javier Ramírez" detail="Frecuente · +57 300 •••" icon="users" round />
        </PanelQuestion>
        <PanelQuestion title="¿Qué se va a hacer?">
          <PanelField eyebrow="Servicios" value="Corte clásico" detail="45 min · $ 45.000" icon="scissors" />
        </PanelQuestion>
      </PanelCard>
    </div>
  );
}

export const panelCardEntry = defineEntry({
  id: "panel-card",
  name: "PanelCard",
  group: "layout",
  description: "La tarjeta teñida del panel: la de «Crear cita», las ventas y la ficha del cliente. Lleva sus preguntas (PanelQuestion) con sus campos (PanelField). Si cuenta algo que la cabecera del panel no dice, abre con PanelCardHead.",
  importPath: 'import { PanelCard, PanelCardHead } from "@/components/panel"',
  sourcePath: "src/components/panel/PanelCard.tsx",
  status: "beta",
  tags: ["panel", "card"],
  playground: definePlayground({
    layout: "start",
    controls: {
      tone: { type: "select", label: "Tono", options: ["primary", "info", "success", "warning", "danger"], default: "primary" },
      eyebrow: { type: "text", label: "Rótulo", default: "Nueva cita" },
      title: { type: "text", label: "Título", default: "Mié 25 nov · 1:00 p. m." },
      lead: { type: "text", label: "Contexto", default: "Con Mateo Ruiz · 45 min" },
      aside: { type: "boolean", label: "Con insignia", default: true },
      withQuestion: { type: "boolean", label: "Con una pregunta", default: true },
    },
    render: ({ tone, eyebrow, title, lead, aside, withQuestion }) => (
      <div className="w-full max-w-md">
        <PanelCard tone={tone as "primary"}>
          <PanelCardHead eyebrow={eyebrow} title={title} lead={lead || undefined} aside={aside ? <Badge variant="positive">Su hora de siempre</Badge> : undefined} />
          {withQuestion ? (
            <PanelQuestion title="¿Quién viene?">
              <PanelField eyebrow="Cliente" value="Javier Ramírez" detail="Frecuente · +57 300 •••" icon="users" round />
            </PanelQuestion>
          ) : null}
        </PanelCard>
      </div>
    ),
    code: ({ tone, eyebrow, title, lead, aside, withQuestion }) => `<PanelCard${tone === "primary" ? "" : ` tone="${tone}"`}>
  <PanelCardHead eyebrow="${eyebrow}" title="${title}"${lead ? ` lead="${lead}"` : ""}${aside ? ' aside={<Badge variant="positive">Su hora de siempre</Badge>}' : ""} />${withQuestion ? `
  <PanelQuestion title="¿Quién viene?">
    <PanelField eyebrow="Cliente" value="Javier Ramírez" detail="Frecuente · +57 300 •••" icon="users" round />
  </PanelQuestion>` : ""}
</PanelCard>`,
  }),
  examples: [
    {
      id: "basic",
      title: "Cabecera, preguntas y campos",
      layout: "start",
      code: `<PanelCard>
  <PanelCardHead eyebrow="Nueva cita" title="Mié 25 nov · 1:00 p. m." lead="Con Mateo Ruiz · 45 min" />
  <PanelQuestion title="¿Quién viene?"><PanelField … /></PanelQuestion>
</PanelCard>`,
      render: () => <Demo />,
    },
  ],
  props: [
    { name: "PanelCard.tone", type: '"primary" | "info" | "success" | "warning" | "danger"', default: '"primary"', description: "El color del tinte según el momento de lo que cuenta: una cita tarde en `danger`, por cobrar en `warning`, pagada en `success`." },
    { name: "PanelCard.testId / className", type: "string", description: "Identificador y clases extra." },
    { name: "PanelCardHead.eyebrow", type: "string", description: "Qué es, en mayúsculas pequeñas. Solo si no repite el título del panel." },
    { name: "PanelCardHead.title", type: "ReactNode", description: "Lo importante, en grande." },
    { name: "PanelCardHead.lead", type: "ReactNode", description: "Una línea de contexto." },
    { name: "PanelCardHead.aside", type: "ReactNode", description: "Una insignia o acción a la derecha." },
  ],
  choose: {
    when: ["Un panel lateral agrupa un tema, como el cliente o la venta, con sus preguntas dentro."],
    instead: [
      { need: "Es una caja sencilla dentro del panel", use: "panel-box" },
      { need: "Es una tarjeta en una página", use: "card" },
    ],
    pitfalls: ["En un panel lateral o en un cajón no se ve caja ni tinte propio: el color de `tone` lo toma el contenedor entero."],
  },
  guidelines: { do: ["Una por pantalla o panel: es lo principal.", "Cambia el tinte con `tone`, no con clases de degradado a mano."], dont: ["No la metas dentro de otra tarjeta."] },
  visual: panelCardVisual,
  related: ["panel-box", "panel-question", "panel-field"],
});
