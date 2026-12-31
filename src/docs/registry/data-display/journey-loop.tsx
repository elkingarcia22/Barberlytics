import { JourneyLoop, type JourneyLoopStep } from "@/components/data-display/JourneyLoop";
import { defineEntry, definePlayground } from "../types";
import { journeyLoopVisual } from "./visuals/badgeVisuals";

const PATH: JourneyLoopStep[] = [
  { id: "new", label: "Nuevo", value: "120", caption: "llegaron" },
  { id: "retained", label: "Retenido", value: "64", caption: "Aquí se pierden más", highlight: true },
  { id: "repeat", label: "Recurrente", value: "41", caption: "llegaron" },
  { id: "vip", label: "VIP", value: "18", caption: "llegaron" },
];
const LOOP: JourneyLoopStep[] = [
  { id: "atRisk", label: "Se alejan", value: "14", tone: "warning" },
  { id: "lost", label: "Perdidos", value: "9", tone: "negative" },
  { id: "wonBack", label: "Recuperados", value: "5", tone: "brand" },
];
const EXITS = [6, 9, 5, 3];
const TRANSITIONS = ["pasa el 53 %", "pasa el 64 %", "pasa el 44 %"];

export const journeyLoopEntry = defineEntry({
  id: "journey-loop",
  name: "JourneyLoop",
  group: "data-display",
  description:
    "Un recorrido con vuelta en un solo dibujo. Arriba va el camino de etapas (con qué parte pasa a la siguiente). Abajo, el ciclo de quien se sale y regresa —se aleja, se pierde, vuelve—. Para el camino del cliente en Retención, la ficha o la vista del barbero. En pantallas angostas cuenta lo mismo en dos listas.",
  importPath: 'import { JourneyLoop } from "@/components/data-display/JourneyLoop"',
  sourcePath: "src/components/data-display/JourneyLoop.tsx",
  status: "beta",
  tags: ["svg", "embudo", "ciclo", "retención"],
  playground: definePlayground({
    controls: {
      leak: { type: "boolean", default: true },
    },
    render: ({ leak }) => (
      <JourneyLoop
        path={PATH.map((step) => ({ ...step, highlight: leak && step.highlight, caption: leak || !step.highlight ? step.caption : "llegaron" }))}
        transitions={TRANSITIONS}
        weakTransition={leak ? 1 : null}
        loop={LOOP}
        outLabel="Se alejan desde cualquier etapa"
        backLabel="Vuelven al camino"
        ariaLabel="El camino del cliente"
      />
    ),
    code: ({ leak }) => `<JourneyLoop
  path={[
    { id: "new", label: "Nuevo", value: "120", caption: "llegaron" },
    { id: "retained", label: "Retenido", value: "64"${leak ? ', caption: "Aquí se pierden más", highlight: true' : ""} },
    { id: "repeat", label: "Recurrente", value: "41" },
    { id: "vip", label: "VIP", value: "18" },
  ]}
  transitions={["pasa el 53 %", "pasa el 64 %", "pasa el 44 %"]}${leak ? "\n  weakTransition={1}" : ""}
  loop={[
    { id: "atRisk", label: "Se alejan", value: "14", tone: "warning" },
    { id: "lost", label: "Perdidos", value: "9", tone: "negative" },
    { id: "wonBack", label: "Recuperados", value: "5", tone: "brand" },
  ]}
  outLabel="Se alejan desde cualquier etapa"
  backLabel="Vuelven al camino"
  ariaLabel="El camino del cliente"
/>`,
  }),
  examples: [
    {
      id: "exits",
      title: "Cuántos se salen en cada etapa",
      description: "Con `exit`, de cada parada bajan los que se salieron ahí. La bajada es más gruesa donde se van más y todas se juntan camino al ciclo.",
      code: `<JourneyLoop
  path={path.map((step) => ({
    ...step,
    exit: { amount: step.left, value: String(step.left), label: "se salieron", onSelect: () => openPeople(step) },
  }))}
  …
/>`,
      render: () => (
        <JourneyLoop
          path={PATH.map((step, index) => ({ ...step, exit: { amount: EXITS[index], value: String(EXITS[index]), label: "se salieron" } }))}
          transitions={TRANSITIONS}
          weakTransition={1}
          loop={LOOP}
          outLabel="Se alejan desde cualquier etapa"
          backLabel="Vuelven al camino"
          ariaLabel="El camino del cliente"
        />
      ),
    },
    {
      id: "two-steps",
      title: "Un camino corto",
      description: "Dos paradas arriba y dos abajo: el dibujo reparte el espacio según cuántas haya.",
      code: `<JourneyLoop
  path={[{ id: "first", label: "Primera visita", value: "80" }, { id: "second", label: "Segunda", value: "52" }]}
  transitions={["pasa el 65 %"]}
  loop={[{ id: "late", label: "Tarde", value: "12", tone: "warning" }, { id: "back", label: "Volvieron", value: "7", tone: "brand" }]}
  outLabel="Pasan su ventana"
  backLabel="Vuelven"
  ariaLabel="De la primera a la segunda visita"
/>`,
      render: () => (
        <JourneyLoop
          path={[
            { id: "first", label: "Primera visita", value: "80" },
            { id: "second", label: "Segunda", value: "52" },
          ]}
          transitions={["pasa el 65 %"]}
          loop={[
            { id: "late", label: "Tarde", value: "12", tone: "warning" },
            { id: "back", label: "Volvieron", value: "7", tone: "brand" },
          ]}
          outLabel="Pasan su ventana"
          backLabel="Vuelven"
          ariaLabel="De la primera a la segunda visita"
        />
      ),
    },
  ],
  props: [
    { name: "path", type: "JourneyLoopStep[]", description: "El camino bueno, de izquierda a derecha (2 a 4 paradas). Cada una: `id`, `label`, `value` (ya formateado), `caption?`, `tone?`, `highlight?`, `onSelect?` y `exit?` (los que se salen ahí: `amount`, `value`, `label`, `ariaLabel?`, `onSelect?`)." },
    { name: "transitions", type: "(string | null)[]", description: "Lo que se lee sobre cada flecha del camino («pasa el 53 %»)." },
    { name: "weakTransition", type: "number | null", default: "null", description: "La flecha que se marca en tono de aviso: donde más se pierde." },
    { name: "loop", type: "JourneyLoopStep[]", description: "El ciclo de vuelta en orden: la salida, el fondo y la vuelta (1 a 3 paradas)." },
    { name: "outLabel", type: "string", description: "El texto de la curva que sale del camino al ciclo." },
    { name: "backLabel", type: "string", description: "El texto de la curva que vuelve del ciclo al camino." },
    { name: "ariaLabel", type: "string", description: "Qué cuenta el dibujo, para lectores de pantalla." },
    { name: "className", type: "string", description: "Clases del contenedor." },
  ],
  choose: {
    when: ["Hay un camino de etapas con una forma de salirse y volver: la retención de clientes."],
    instead: [
      { need: "El camino no tiene vuelta", use: "bar-chart" },
      { need: "Son hechos con fecha", use: "timeline" },
      { need: "Son pasos que la persona completa", use: "stepper" },
    ],
  },
  guidelines: {
    do: ["Úsalo cuando haya un camino de etapas y una forma de salirse y volver: que se lea como un solo ciclo.", "Da `onSelect` a cada parada que tenga personas detrás, para abrirlas.", "Marca con `highlight` y `weakTransition` solo la etapa donde más se pierde."],
    dont: ["No pongas más de 4 paradas arriba ni 3 abajo: deja de leerse.", "No escribas porcentajes sin decir de qué («pasa el 53 %», no «53 %»)."],
  },
  related: ["progress-ring", "timeline"],
  visual: journeyLoopVisual,
});
