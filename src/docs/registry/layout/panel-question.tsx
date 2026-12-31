import { PanelField, PanelQuestion } from "@/components/panel";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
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
  description: "Una pregunta con lo suyo debajo, con el mismo título para todas («¿Quién viene?», «¿Qué se va a hacer?»). Es el título de sección de los paneles, con un hueco a la derecha para una acción discreta.",
  importPath: 'import { PanelQuestion } from "@/components/panel"',
  sourcePath: "src/components/panel/PanelQuestion.tsx",
  status: "beta",
  tags: ["panel", "section"],
  playground: definePlayground({
    layout: "start",
    controls: {
      title: { type: "text", label: "Pregunta", default: "¿Con quién se corta?" },
      aside: { type: "boolean", label: "Con acción al lado", default: true },
      field: { type: "select", label: "Lo de abajo", options: ["barbero", "servicio", "sin elegir"], default: "barbero" },
    },
    render: ({ title, aside, field }) => (
      <div className="flex w-full max-w-sm flex-col gap-4">
        <PanelQuestion title={title} aside={aside ? <Button variant="link" size="sm" className="h-auto p-0">Ver todos</Button> : undefined}>
          {field === "barbero" ? <PanelField eyebrow="Su barbero" value="Martín Quiroga" detail="15 visitas · lo pidió 10 veces" icon="users" round /> : null}
          {field === "servicio" ? <PanelField eyebrow="Servicio" value="Corte y barba" detail="60 min · $ 55.000" icon="scissors" /> : null}
          {field === "sin elegir" ? <PanelField eyebrow="Barbero" value="" placeholder="Elige quién lo atiende" icon="users" round /> : null}
        </PanelQuestion>
      </div>
    ),
    code: ({ title, aside, field }) => {
      const inner =
        field === "barbero"
          ? '<PanelField eyebrow="Su barbero" value="Martín Quiroga" detail="15 visitas · lo pidió 10 veces" icon="users" round />'
          : field === "servicio"
            ? '<PanelField eyebrow="Servicio" value="Corte y barba" detail="60 min · $ 55.000" icon="scissors" />'
            : '<PanelField eyebrow="Barbero" value="" placeholder="Elige quién lo atiende" icon="users" round />';
      return `<PanelQuestion title="${title}"${aside ? ' aside={<Button variant="link" size="sm">Ver todos</Button>}' : ""}>
  ${inner}
</PanelQuestion>`;
    },
  }),
  examples: [{ id: "basic", title: "Con una acción al lado", layout: "start", code: `<PanelQuestion title="¿Con quién se corta?" aside={<Button variant="link">Ver todos</Button>}>…</PanelQuestion>`, render: () => <Demo /> }],
  props: [
    { name: "title", type: "string", description: "La pregunta o el nombre de la sección." },
    { name: "aside", type: "ReactNode", description: "Una acción o dato a la derecha del título." },
    { name: "className", type: "string", description: "Para el layout de afuera." },
  ],
  choose: {
    when: ["Un panel hace una pregunta y debajo va la forma de contestarla."],
    instead: [
      { need: "Es un solo dato dentro de la tarjeta", use: "panel-field" },
      { need: "Es una sección de un formulario largo", use: "form-section" },
    ],
  },
  guidelines: { do: ["Escribe el título como pregunta cuando lo de abajo se elige."], dont: ["No le pongas tarjeta: la tarjeta es de los campos."] },
  visual: panelQuestionVisual,
  related: ["panel-card", "panel-field"],
});
