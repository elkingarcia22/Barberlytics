# PanelCard (beta)

La tarjeta teñida del panel: la de «Crear cita», las ventas y la ficha del cliente. Arriba va PanelCardHead: rótulo, lo importante en grande, una línea de contexto y algo a la derecha. Debajo, sus preguntas (PanelQuestion) con sus campos (PanelField).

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
| `eyebrow` | `string` |  | Qué es, en mayúsculas pequeñas. |
| `title` | `ReactNode` |  | Lo importante, en grande. |
| `lead` | `ReactNode` |  | Una línea de contexto. |
| `aside` | `ReactNode` |  | Una insignia o acción a la derecha. |

## Guías

- Sí: Una por pantalla o panel: es lo principal.
- Sí: Cambia el tinte con `tone`, no con clases de degradado a mano.
- No: No la metas dentro de otra tarjeta.

Relacionados: panel-box, panel-question, panel-field

## Ejemplos

### Cabecera, preguntas y campos

```tsx
<PanelCard>
  <PanelCardHead eyebrow="Nueva cita" title="Mié 25 nov · 1:00 p. m." lead="Con Valeria Marín · 45 min" />
  <PanelQuestion title="¿Quién viene?"><PanelField … /></PanelQuestion>
</PanelCard>
```
