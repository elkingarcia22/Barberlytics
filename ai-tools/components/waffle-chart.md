# WaffleChart (beta)

Un reparto como cuadrícula de cien celdas, cada una el 1 %: se cuenta con los ojos («casi una de cada cuatro»). Las celdas siempre suman cien. Es la parte visual; la leyenda la pone la pantalla y comparten la parte destacada (`focusId`).

Familia: Gráficos · Doc: `/docs#/components/waffle-chart` · Fuente: `src/components/charts/WaffleChart.tsx`

```ts
import { WaffleChart } from "@/components/charts"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `segments` | `{ id, value, color }[]` |  | Las partes, en el orden en que se pintan. |
| `side` | `number` | `10` | Celdas por lado; 10 da cien celdas. |
| `size` | `number` | `200` | Ancho y alto en píxeles. |
| `focusId` | `string \| null` |  | La parte destacada; las demás se atenúan. |
| `onFocusChange` | `(id \| null) => void` |  | Al pasar el ratón por una parte, o al salir. |
| `onSelect` | `(id) => void` |  | Al tocar una parte. |

## Cuándo usarlo

- Se quiere que un porcentaje se entienda contando cuadritos.

Es otra pieza si:

- El espacio es poco → `distribution-bar`
- Hay que leer cada cifra → `composition-donut`

## Guías

- Sí: Úsalo para dos a cuatro partes de un total, con su leyenda al lado.
- Sí: Alterna con el anillo en un tablero que ya tiene varios.
- No: No lo uses sin leyenda: va `aria-hidden` y no dice cifras.
- No: No lo uses para comparar periodos: para eso, una línea o barras apiladas.

Relacionados: segment-donut, distribution-bar, composition-donut

## Ejemplos

### Con su leyenda al lado

La leyenda dice la cifra exacta; la cuadrícula, la proporción.

```tsx
<WaffleChart
  segments={[
    { id: "positive", value: 72, color: goldCss(0) },
    { id: "mixed", value: 12, color: goldCss(1) },
    { id: "negative", value: 25, color: "var(--color-negative)" },
  ]}
  focusId={focus}
  onFocusChange={setFocus}
  onSelect={(id) => filtrar(id)}
/>
```
