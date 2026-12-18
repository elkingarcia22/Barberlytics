import { NavRow, NavRowLink } from "@/components/panel";
import { defineEntry } from "../types";
import { navRowVisual } from "./visuals/panelVisuals";

function Demo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <NavRow icon="calendar" title="Sus citas" description="2 próximas · la siguiente el mié 25" onClick={() => undefined} />
      <NavRowLink label="Ver su historial" onClick={() => undefined} />
    </div>
  );
}

export const navRowEntry = defineEntry({
  id: "nav-row",
  name: "NavRow",
  group: "layout",
  description: "Una fila que lleva a otra parte —otra página del panel o una pestaña—: icono, qué es, un resumen y la flecha. NavRowLink es su versión de enlace discreto.",
  importPath: 'import { NavRow, NavRowLink } from "@/components/panel"',
  sourcePath: "src/components/panel/NavRow.tsx",
  status: "beta",
  tags: ["panel", "navigation"],
  examples: [{ id: "basic", title: "Fila y enlace", layout: "start", code: `<NavRow icon="calendar" title="Sus citas" description="2 próximas" onClick={open} />`, render: () => <Demo /> }],
  props: [
    { name: "icon / leading", type: "IconName / ReactNode", description: "El icono, o lo que vaya a la izquierda." },
    { name: "title", type: "string", description: "A dónde lleva." },
    { name: "description", type: "ReactNode", description: "Un resumen de lo que hay allá." },
    { name: "onClick", type: "() => void", description: "Lo que abre." },
    { name: "testId", type: "string", description: "Identificador para pruebas (`data-testid`) de la fila." },
  ],
  guidelines: { do: ["Úsala cuando tocar lleva a otra vista, no cuando elige."], dont: ["No la uses para elegir: eso es SelectableRow."] },
  visual: navRowVisual,
  related: ["panel-subpage", "selectable-row"],
});
