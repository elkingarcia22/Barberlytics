# PanelCard (beta)

La tarjeta teñida del panel: la de «Crear cita», las ventas y la ficha del cliente. Lleva sus preguntas (PanelQuestion) con sus campos (PanelField). Si cuenta algo que la cabecera del panel no dice, abre con PanelCardHead.

Familia: Layout y shell · Doc: `/docs#/components/panel-card` · Fuente: `src/components/panel/PanelCard.tsx`

```ts
import { PanelCard, PanelCardHead } from "@/components/panel"
```

## Props

### `PanelCard`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `tone` | `"primary" \| "info" \| "success" \| "warning" \| "danger"` | `"primary"` | El color del tinte según el momento de lo que cuenta: una cita tarde en `danger`, por cobrar en `warning`, pagada en `success`. |
| `testId / className` | `string` |  | Identificador y clases extra. |

### `PanelCardHead`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `eyebrow` | `string` |  | Qué es, en mayúsculas pequeñas. Solo si no repite el título del panel. |
| `title` | `ReactNode` |  | Lo importante, en grande. |
| `lead` | `ReactNode` |  | Una línea de contexto. |
| `aside` | `ReactNode` |  | Una insignia o acción a la derecha. |

## Cuándo usarlo

- Un panel lateral agrupa un tema, como el cliente o la venta, con sus preguntas dentro.

Es otra pieza si:

- Es una caja sencilla dentro del panel → `panel-box`
- Es una tarjeta en una página → `card`

Trampas:

- En un panel lateral o en un cajón no se ve caja ni tinte propio: el color de `tone` lo toma el contenedor entero.

## Guías

- Sí: Una por pantalla o panel: es lo principal.
- Sí: Cambia el tinte con `tone`, no con clases de degradado a mano.
- No: No la metas dentro de otra tarjeta.

Relacionados: panel-box, panel-question, panel-field

## Ejemplos

### Cabecera, preguntas y campos

```tsx
<PanelCard>
  <PanelCardHead eyebrow="Nueva cita" title="Mié 25 nov · 1:00 p. m." lead="Con Mateo Ruiz · 45 min" />
  <PanelQuestion title="¿Quién viene?"><PanelField … /></PanelQuestion>
</PanelCard>
```
