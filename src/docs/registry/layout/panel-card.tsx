import { PanelCard, PanelCardHead, PanelField, PanelQuestion } from "@/components/panel";
import { Badge } from "@/components/ui/badge";
import { defineEntry } from "../types";
import { panelCardVisual } from "./visuals/panelVisuals";

function Demo() {
  return (
    <div className="w-full max-w-md">
      <PanelCard>
        <PanelCardHead eyebrow="Nueva cita" title="Mié 25 nov · 1:00 p. m." lead="Con Valeria Marín · 45 min" aside={<Badge variant="positive">Su hora de siempre</Badge>} />
        <PanelQuestion title="¿Quién viene?">
          <PanelField eyebrow="Cliente" value="Javier Ramírez" detail="Frecuente · +57 300 •••" icon="users" round />
        </PanelQuestion>
        <PanelQuestion title="¿Qué se va a hacer?">
          <PanelField eyebrow="Servicios" value="Corte clásico" detail="45 min · US$ 68" icon="scissors" />
        </PanelQuestion>
      </PanelCard>
    </div>
  );
}

export const panelCardEntry = defineEntry({
  id: "panel-card",
  name: "PanelCard",
  group: "layout",
  description: "La tarjeta teñida del panel —la de «Crear cita», las ventas y la ficha del cliente—: arriba PanelCardHead (rótulo, lo importante en grande, una línea de contexto y algo a la derecha) y debajo sus preguntas (PanelQuestion) con sus campos (PanelField).",
  importPath: 'import { PanelCard, PanelCardHead } from "@/components/panel"',
  sourcePath: "src/components/panel/PanelCard.tsx",
  status: "beta",
  tags: ["panel", "card"],
  examples: [
    {
      id: "basic",
      title: "Cabecera, preguntas y campos",
      layout: "start",
      code: `<PanelCard>
  <PanelCardHead eyebrow="Nueva cita" title="Mié 25 nov · 1:00 p. m." lead="Con Valeria Marín · 45 min" />
  <PanelQuestion title="¿Quién viene?"><PanelField … /></PanelQuestion>
</PanelCard>`,
      render: () => <Demo />,
    },
  ],
  props: [
    { name: "PanelCard.tone", type: '"primary" | "info" | "success" | "warning" | "danger"', default: '"primary"', description: "El color del tinte según el momento de lo que cuenta: una cita tarde en `danger`, por cobrar en `warning`, pagada en `success`." },
    { name: "PanelCard.testId / className", type: "string", description: "Identificador y clases extra." },
    { name: "PanelCardHead.eyebrow", type: "string", description: "Qué es, en mayúsculas pequeñas." },
    { name: "PanelCardHead.title", type: "ReactNode", description: "Lo importante, en grande." },
    { name: "PanelCardHead.lead", type: "ReactNode", description: "Una línea de contexto." },
    { name: "PanelCardHead.aside", type: "ReactNode", description: "Una insignia o acción a la derecha." },
  ],
  guidelines: { do: ["Una por pantalla o panel: es lo principal.", "Cambia el tinte con `tone`, no con clases de degradado a mano."], dont: ["No la metas dentro de otra tarjeta."] },
  visual: panelCardVisual,
  related: ["panel-box", "panel-question", "panel-field"],
});
