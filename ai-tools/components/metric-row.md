# MetricRow (beta)

La fila de cifras de una pantalla. Decide las columnas según cuántas hay, se salta las que no tocan y sirve igual cargando que con datos.

Familia: Bloques · Doc: `/docs#/components/metric-row` · Fuente: `src/components/blocks/MetricRow.tsx`

```ts
import { MetricRow } from "@/components/blocks"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `label` | `string` |  | Qué cuentan juntas estas cifras, para el lector de pantalla. |
| `items` | `(MetricRowItem \| false \| null \| undefined)[]` |  | En orden. Cada una acepta todo lo de MetricCard (`label`, `value`, `caption`, `icon`, `tone`, `delta`, `chart`, `onOpen`…). Las vacías se saltan. |
| `loading` | `boolean` | `false` | Mismas tarjetas y mismos títulos, con la cifra en silueta. |
| `stacked` | `boolean` | `false` | En pantalla grande, una debajo de otra: para ir al lado de una gráfica. |
| `className` | `string` |  | Clases de la fila, como `lg:col-span-4` dentro de un tablero. |
| `testId` | `string` |  | Identificador para pruebas (`data-testid`). |

## Cuándo usarlo

- Dos o más cifras juntas que se leen de un vistazo, arriba de un tablero o de una lista.

Es otra pieza si:

- Una sola cifra, dentro de otra cosa → `metric-card`
- Comparar muchas categorías → `bar-list`
- Las cifras que explican otra, en un cajón → `detail-drawer`

Trampas:

- Las columnas dependen del ancho de la ventana, no del hueco: dentro de media página usa `stacked`.
- Si todas las entradas están vacías no pinta nada, ni el hueco.

## Guías

- Sí: Deja la primera para la cifra que decide el día.
- Sí: Si una lleva tendencia, que la lleven todas.
- No: No repitas en la fila el dato que ya cuenta la gráfica de abajo.

Relacionados: metric-card, dashboard-section, detail-drawer, module-shell

## Ejemplos

### Cifras que se abren

Toca una: su detalle sale en un cajón.

```tsx
<MetricRow
  label="Cómo va la clientela"
  items={cifras.map((cifra) => ({ ...cifra, onOpen: () => abrir(cifra), openLabel: `Ver: ${cifra.label}` }))}
/>
```

### Con una consulta

Los títulos y los iconos no esperan a los datos.

```tsx
<MetricRow
  label="Resultados"
  loading={query.isPending}
  items={[
    { label: "Volvieron", icon: "refresh", value: data?.volvieron },
    { label: "Nuevos", icon: "users", value: data?.nuevos },
    puedeVerDinero && { label: "Cobrado", icon: "chart", value: data && formatMoney(data.cobrado) },
  ]}
/>
```
