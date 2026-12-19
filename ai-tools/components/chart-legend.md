# ChartLegend (beta)

La leyenda que también es el control de la gráfica: color, nombre y cifra de cada parte. Pasar por una la destaca; tocarla abre su detalle o filtra la pantalla. Es lo que se lee y se recorre con el teclado, porque la gráfica va `aria-hidden`.

Familia: Gráficos · Doc: `/docs#/components/chart-legend` · Fuente: `src/components/charts/ChartLegend.tsx`

```ts
import { ChartLegend } from "@/components/charts"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `items` | `{ id, label, color, value?, hint?, disabled? }[]` |  | Las partes, en el orden de la gráfica y con su mismo color. value y hint ya van escritos. |
| `layout` | `"inline" \| "stacked"` | `"inline"` | En una línea debajo de la gráfica, o en columna a su lado. |
| `align` | `"start" \| "center" \| "end"` | `"start"` | Hacia dónde se junta cuando va en una línea. |
| `focusId / onFocusChange` | `string \| null / (id \| null) => void` |  | La parte destacada, compartida con la gráfica. Responde al ratón y al teclado. |
| `onSelect` | `(id) => void` |  | Al tocar una parte. Sin esto solo se lee. |
| `selectedId` | `string \| null` |  | La parte por la que se filtra. Pasarlo convierte cada parte en un botón de encendido. |
| `aria-label` | `string` |  | Qué partes son, para el lector de pantalla. |
| `testId` | `string` |  | Cada parte lleva {testId}-{id}. |

## Cuándo usarlo

- Una gráfica de reparto (anillo, cuadrícula, línea por serie) necesita que se lean sus partes y que se puedan tocar.

Es otra pieza si:

- El reparto va en una sola barra, con su leyenda puesta → `distribution-bar`
- El anillo ya trae su leyenda → `composition-donut`
- Se filtra por un criterio sin gráfica → `filter-panel`

Trampas:

- Sin `onSelect` deja de ser botones: las partes ya no se destacan con el teclado.
- `selectedId={null}` no es lo mismo que no pasarlo: con `null` cada parte se enciende y se apaga.

## Guías

- Sí: Usa el mismo color en la leyenda y en la gráfica.
- Sí: Marca con disabled las partes en cero: se leen, pero no abren un detalle vacío.
- No: No mezcles los dos usos en un tablero: o abre el detalle o filtra.
- No: No la pongas en BarList, DistributionBar ni CompositionDonut: ya traen la suya.

Relacionados: segment-donut, waffle-chart, distribution-bar, detail-drawer

## Ejemplos

### Abre el detalle

En una línea, debajo de la gráfica. La porción y su nombre se destacan juntos.

```tsx
<SegmentDonut segments={partes} focusId={focus} onFocusChange={setFocus} />
<ChartLegend align="center" items={partes} focusId={focus} onFocusChange={setFocus} onSelect={abrirDetalle} />
```

### Filtra la pantalla

Con selectedId cada parte se enciende y se apaga. En columna, la cifra va debajo del nombre.

```tsx
<ChartLegend
  layout="stacked"
  items={partes}
  selectedId={active}
  onSelect={(id) => setActive(active === id ? null : id)}
/>
```

### Solo se lee

Sin onSelect no hay botones. Con disabled, una parte vacía tampoco se toca.

```tsx
<ChartLegend items={[{ id: "good", label: "Gusta", color: "var(--color-brand)" }, { id: "bad", label: "Molesta", color: "var(--color-negative)" }]} />
```
