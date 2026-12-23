# DashboardParts (beta)

Un tablero largo, por temas. En computador salen todos, uno debajo de otro; en el teléfono se ve uno a la vez, con sus pestañas encima.

Familia: Bloques · Doc: `/docs#/components/dashboard-parts` · Fuente: `src/components/blocks/DashboardParts.tsx`

```ts
import { DashboardParts } from "@/components/blocks"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `parts` | `(DashboardPart \| false \| null \| undefined)[]` |  | En orden, cada una con `id`, `label` (una o dos palabras) y `content`. La que no toca por permiso va en `false`. |
| `defaultPart` | `string` |  | Con cuál abre en el teléfono. Sin ella, la primera. |
| `part` | `string` |  | La abierta, si la decide la pantalla: un enlace que lleva a una de ellas. |
| `onPartChange` | `(id: string) => void` |  | Avisa al cambiar de pestaña. Va con `part`. |
| `className` | `string` |  | Clases del conjunto en el teléfono. En computador no envuelve nada. |
| `testId` | `string` |  | Identificador para pruebas (`data-testid`). |

## Cuándo usarlo

- Un tablero con dos o más temas que en el teléfono pasa de tres pantallas de alto.

Es otra pieza si:

- Un solo grupo de gráficas → `dashboard-section`
- Las pestañas de un módulo → `module-shell`
- Pocas cifras encima de una lista → `metric-summary`

Trampas:

- En el teléfono solo está montada la parte abierta: un ancla (`#ritmo`) dentro de otra no se encuentra. Usa `part`.
- Dentro de una parte, DashboardSection no repite su título: ya lo dice la pestaña.

## Guías

- Sí: Deja fuera, arriba, las cifras que responden de un vistazo.
- Sí: Pon primero el tema que se mira todos los días.
- No: No metas en una parte algo que haya que atender hoy: puede que nadie la abra.

Relacionados: dashboard-section, metric-row, metric-summary, thema-tabs

## Ejemplos

### Debajo de las cifras

Las cifras responden primero; cada tema, en su pestaña.

```tsx
<MetricRow label="Cómo va" items={cifras} />
<DashboardParts
  parts={[
    { id: "opiniones", label: "Opiniones", content: <Opiniones /> },
    { id: "volvieron", label: "Volvieron", content: <Volvieron /> },
    puedeVerCampanas && { id: "campanas", label: "Campañas", content: <Campanas /> },
  ]}
/>
```

### Se adapta sola

Entero en computador y por pestañas por debajo de 1024 px.

```tsx
<DashboardParts parts={partes} />
```
