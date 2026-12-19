import { defineEntry, definePlayground } from "../types";
import { Builder, NESTED, SegmentScene, TWO, conditionBuilderVisual } from "./visuals/conditionBuilderVisuals";

export const conditionBuilderEntry = defineEntry({
  id: "condition-builder",
  name: "ConditionBuilder",
  group: "forms",
  description:
    "Armar un filtro con condiciones: «es», «no es», «contiene», «es al menos», todas o alguna, y grupos para mezclar «y» con «o». Entrega un JSON que se guarda, viaja en la dirección y se evalúa igual en la lista y en el servidor.",
  importPath: 'import { ConditionBuilder, describeConditions, newRule } from "@/components/filters"\nimport { compactConditions, matchesConditions, readConditions } from "@/lib/conditions"',
  sourcePath: "src/components/filters/ConditionBuilder.tsx",
  status: "beta",
  tags: ["segmentos", "controlado", "json"],
  playground: definePlayground({
    layout: "start",
    controls: {
      allowGroups: { type: "boolean", label: "Con grupos", default: true },
      maxRules: { type: "number", label: "Cuántas caben", default: 5, min: 1, max: 20 },
      disabled: { type: "boolean", label: "Deshabilitado", default: false },
    },
    render: ({ allowGroups, maxRules, disabled }) => <Builder initial={TWO} allowGroups={allowGroups} maxRules={maxRules} disabled={disabled} />,
    code: ({ allowGroups, maxRules, disabled }) => `<ConditionBuilder
  fields={FIELDS}
  value={value}
  onChange={setValue}
  maxRules={${maxRules}}${allowGroups ? "" : "\n  allowGroups={false}"}${disabled ? "\n  disabled" : ""}
/>`,
  }),
  examples: [
    {
      id: "segment",
      title: "Un segmento y a quiénes deja",
      description: "`matchesConditions` recibe cómo leer cada dato; la frase sale de `describeConditions`.",
      layout: "start",
      code: `const FIELDS: ConditionField[] = [
  { id: "visits", label: "Visitas", type: "number", operators: ["gte", "lte", "eq"] },
  { id: "stage", label: "Etapa", type: "select", options: STAGES },
]
const [value, setValue] = React.useState<ConditionGroup>(EMPTY_CONDITIONS)

<ConditionBuilder fields={FIELDS} value={value} onChange={setValue} />

const shown = clients.filter((client) => matchesConditions(value, (field) => client[field]))`,
      render: () => <SegmentScene />,
    },
    {
      id: "server",
      title: "En el servidor",
      description: "Lo que llega de fuera se lee con `readConditions`. Si algo no se entiende devuelve `null`: responde 422, no filtres sin ello.",
      layout: "start",
      code: `const TYPES = { visits: "number", stage: "select" } as const

const conditions = readConditions(body.conditions, TYPES)
if (body.conditions && !conditions) return error(422)`,
      render: () => <pre className="w-full max-w-lg overflow-x-auto rounded-lg bg-surface-muted p-4 text-left text-xs text-text-secondary">{JSON.stringify(NESTED, null, 2)}</pre>,
    },
  ],
  props: [
    { name: "fields", type: "readonly ConditionField[]", description: "Los datos por los que se filtra: `id`, `label`, `type` (`select`, `number` o `text`) y, según la clase, `options`, `suffix`, `min`, `max`, `step` y `operators`. La primera es la que sale al agregar." },
    { name: "value", type: "ConditionGroup", description: "`{ match: \"all\" | \"any\", items }`. Puede tener filas a medio llenar." },
    { name: "onChange", type: "(value: ConditionGroup) => void", description: "El filtro entero, con cada cambio." },
    { name: "allowGroups", type: "boolean", default: "true", description: "Deja agregar grupos. Hay un solo nivel: un grupo no lleva otro dentro." },
    { name: "maxRules", type: "number", default: "20", description: "Cuántas condiciones caben, contando las de los grupos. `readConditions` no acepta más de 20." },
    { name: "disabled", type: "boolean", default: "false", description: "Se lee, pero no se cambia." },
    { name: "className", type: "string", description: "Clases del contenedor." },
    { name: "data-testid", type: "string", description: "Identificador de prueba." },
  ],
  choose: {
    when: ["Armar un segmento que se guarda o recibe algo: un grupo de clientes, la audiencia de una campaña.", "Comparar («al menos 5 visitas»), excluir («no es») o mezclar «y» con «o»."],
    instead: [
      { need: "Elegir un valor de cada criterio", use: "filter-panel" },
      { need: "El alcance de un tablero", use: "filter-bar" },
      { need: "Encontrar a alguien por su nombre", use: "search-field" },
    ],
    pitfalls: [
      "No filtra: te da el JSON y tú llamas a `matchesConditions`.",
      "Quien no tiene el dato nunca cumple «es al menos» ni «es como mucho», pero sí «no es» y «no contiene».",
      "Una condición sin valor no cuenta. Si todas están así, cumplen todos.",
    ],
  },
  guidelines: {
    do: ["Ponlo en un cajón, con cuántos cumplen a la vista y un botón para aplicar.", "Limita `operators` a lo que tiene sentido: «Etapa está vacío» no dice nada.", "Muestra lo puesto con `describeConditions` fuera del constructor."],
    dont: ["No lo metas en el panel «Filtros»: no cabe y sus listas se abren encima.", "No escribas la regla otra vez en el servidor."],
  },
  visual: conditionBuilderVisual,
  related: ["filter-panel", "multi-select", "number-field", "drawer-shell"],
});
