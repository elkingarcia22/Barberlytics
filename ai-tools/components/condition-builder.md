# ConditionBuilder (beta)

Armar un filtro con condiciones: «es», «no es», «contiene», «es al menos», todas o alguna, y grupos para mezclar «y» con «o». Entrega un JSON que se guarda, viaja en la dirección y se evalúa igual en la lista y en el servidor.

Familia: Formularios · Doc: `/docs#/components/condition-builder` · Fuente: `src/components/filters/ConditionBuilder.tsx`

```ts
import { ConditionBuilder, describeConditions, newRule } from "@/components/filters"
import { compactConditions, matchesConditions, readConditions } from "@/lib/conditions"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `fields` | `readonly ConditionField[]` |  | Los datos por los que se filtra: `id`, `label`, `type` (`select`, `number` o `text`) y, según la clase, `options`, `suffix`, `min`, `max`, `step` y `operators`. La primera es la que sale al agregar. |
| `value` | `ConditionGroup` |  | `{ match: "all" \| "any", items }`. Puede tener filas a medio llenar. |
| `onChange` | `(value: ConditionGroup) => void` |  | El filtro entero, con cada cambio. |
| `allowGroups` | `boolean` | `true` | Deja agregar grupos. Hay un solo nivel: un grupo no lleva otro dentro. |
| `maxRules` | `number` | `20` | Cuántas condiciones caben, contando las de los grupos. `readConditions` no acepta más de 20. |
| `disabled` | `boolean` | `false` | Se lee, pero no se cambia. |
| `className` | `string` |  | Clases del contenedor. |
| `data-testid` | `string` |  | Identificador de prueba. |

## Cuándo usarlo

- Armar un segmento que se guarda o recibe algo: un grupo de clientes, la audiencia de una campaña.
- Comparar («al menos 5 visitas»), excluir («no es») o mezclar «y» con «o».

Es otra pieza si:

- Elegir un valor de cada criterio → `filter-panel`
- El alcance de un tablero → `filter-bar`
- Encontrar a alguien por su nombre → `search-field`

Trampas:

- No filtra: te da el JSON y tú llamas a `matchesConditions`.
- Quien no tiene el dato nunca cumple «es al menos» ni «es como mucho», pero sí «no es» y «no contiene».
- Una condición sin valor no cuenta. Si todas están así, cumplen todos.

## Guías

- Sí: Ponlo en un cajón, con cuántos cumplen a la vista y un botón para aplicar.
- Sí: Limita `operators` a lo que tiene sentido: «Etapa está vacío» no dice nada.
- Sí: Muestra lo puesto con `describeConditions` fuera del constructor.
- No: No lo metas en el panel «Filtros»: no cabe y sus listas se abren encima.
- No: No escribas la regla otra vez en el servidor.

Relacionados: filter-panel, multi-select, number-field, drawer-shell

## Ejemplos

### Un segmento y a quiénes deja

`matchesConditions` recibe cómo leer cada dato; la frase sale de `describeConditions`.

```tsx
const FIELDS: ConditionField[] = [
  { id: "visits", label: "Visitas", type: "number", operators: ["gte", "lte", "eq"] },
  { id: "stage", label: "Etapa", type: "select", options: STAGES },
]
const [value, setValue] = React.useState<ConditionGroup>(EMPTY_CONDITIONS)

<ConditionBuilder fields={FIELDS} value={value} onChange={setValue} />

const shown = clients.filter((client) => matchesConditions(value, (field) => client[field]))
```

### En el servidor

Lo que llega de fuera se lee con `readConditions`. Si algo no se entiende devuelve `null`: responde 422, no filtres sin ello.

```tsx
const TYPES = { visits: "number", stage: "select" } as const

const conditions = readConditions(body.conditions, TYPES)
if (body.conditions && !conditions) return error(422)
```
