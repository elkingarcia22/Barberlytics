import { PanelField, PanelQuestion } from "@/components/panel";
import { Button } from "@/components/ui/button";
import { defineEntry } from "../types";
import { panelQuestionVisual } from "./visuals/panelVisuals";

function Demo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <PanelQuestion title="¿Con quién se corta?" aside={<Button variant="link" size="sm" className="h-auto p-0">Ver todos</Button>}>
        <PanelField eyebrow="Su barbero" value="Martín Quiroga" detail="15 visitas · lo pidió 10 veces" icon="users" round />
      </PanelQuestion>
    </div>
  );
}

export const panelQuestionEntry = defineEntry({
  id: "panel-question",
  name: "PanelQuestion",
  group: "layout",
  description: "Una pregunta con lo suyo debajo, con el mismo título para todas («¿Quién viene?», «¿Qué se va a hacer?»): el título de sección de los paneles, con un hueco a la derecha para una acción discreta.",
  importPath: 'import { PanelQuestion } from "@/components/panel"',
  sourcePath: "src/components/panel/PanelQuestion.tsx",
  status: "beta",
  tags: ["panel", "section"],
  examples: [{ id: "basic", title: "Con una acción al lado", layout: "start", code: `<PanelQuestion title="¿Con quién se corta?" aside={<Button variant="link">Ver todos</Button>}>…</PanelQuestion>`, render: () => <Demo /> }],
  props: [
    { name: "title", type: "string", description: "La pregunta o el nombre de la sección." },
    { name: "aside", type: "ReactNode", description: "Una acción o dato a la derecha del título." },
    { name: "className", type: "string", description: "Para el layout de afuera." },
  ],
  guidelines: { do: ["Escribe el título como pregunta cuando lo de abajo se elige."], dont: ["No le pongas tarjeta: la tarjeta es de los campos."] },
  visual: panelQuestionVisual,
  related: ["panel-card", "panel-field"],
});
