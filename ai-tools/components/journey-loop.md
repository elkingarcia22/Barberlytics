# JourneyLoop (beta)

Un recorrido con vuelta en un solo dibujo. Arriba va el camino de etapas (con qué parte pasa a la siguiente). Abajo, el ciclo de quien se sale y regresa —se aleja, se pierde, vuelve—. Para el camino del cliente en Retención, la ficha o la vista del barbero. En pantallas angostas cuenta lo mismo en dos listas.

Familia: Datos · Doc: `/docs#/components/journey-loop` · Fuente: `src/components/data-display/JourneyLoop.tsx`

```ts
import { JourneyLoop } from "@/components/data-display/JourneyLoop"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `path` | `JourneyLoopStep[]` |  | El camino bueno, de izquierda a derecha (2 a 4 paradas). Cada una: `id`, `label`, `value` (ya formateado), `caption?`, `tone?`, `highlight?`, `onSelect?` y `exit?` (los que se salen ahí: `amount`, `value`, `label`, `ariaLabel?`, `onSelect?`). |
| `transitions` | `(string \| null)[]` |  | Lo que se lee sobre cada flecha del camino («pasa el 53 %»). |
| `weakTransition` | `number \| null` | `null` | La flecha que se marca en tono de aviso: donde más se pierde. |
| `loop` | `JourneyLoopStep[]` |  | El ciclo de vuelta en orden: la salida, el fondo y la vuelta (1 a 3 paradas). |
| `outLabel` | `string` |  | El texto de la curva que sale del camino al ciclo. |
| `backLabel` | `string` |  | El texto de la curva que vuelve del ciclo al camino. |
| `ariaLabel` | `string` |  | Qué cuenta el dibujo, para lectores de pantalla. |
| `className` | `string` |  | Clases del contenedor. |

## Cuándo usarlo

- Hay un camino de etapas con una forma de salirse y volver: la retención de clientes.

Es otra pieza si:

- El camino no tiene vuelta → `bar-chart`
- Son hechos con fecha → `timeline`
- Son pasos que la persona completa → `stepper`

## Guías

- Sí: Úsalo cuando haya un camino de etapas y una forma de salirse y volver: que se lea como un solo ciclo.
- Sí: Da `onSelect` a cada parada que tenga personas detrás, para abrirlas.
- Sí: Marca con `highlight` y `weakTransition` solo la etapa donde más se pierde.
- No: No pongas más de 4 paradas arriba ni 3 abajo: deja de leerse.
- No: No escribas porcentajes sin decir de qué («pasa el 53 %», no «53 %»).

Relacionados: progress-ring, timeline

## Ejemplos

### Cuántos se salen en cada etapa

Con `exit`, de cada parada bajan los que se salieron ahí. La bajada es más gruesa donde se van más y todas se juntan camino al ciclo.

```tsx
<JourneyLoop
  path={path.map((step) => ({
    ...step,
    exit: { amount: step.left, value: String(step.left), label: "se salieron", onSelect: () => openPeople(step) },
  }))}
  …
/>
```

### Un camino corto

Dos paradas arriba y dos abajo: el dibujo reparte el espacio según cuántas haya.

```tsx
<JourneyLoop
  path={[{ id: "first", label: "Primera visita", value: "80" }, { id: "second", label: "Segunda", value: "52" }]}
  transitions={["pasa el 65 %"]}
  loop={[{ id: "late", label: "Tarde", value: "12", tone: "warning" }, { id: "back", label: "Volvieron", value: "7", tone: "brand" }]}
  outLabel="Pasan su ventana"
  backLabel="Vuelven"
  ariaLabel="De la primera a la segunda visita"
/>
```
