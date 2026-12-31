# HeatmapMatrix

Matriz de calor en tabla: filas jerárquicas y desplegables contra columnas, con la primera columna fija al hacer scroll horizontal. Puede llevar columna de total, pistas por celda (`row.hints`) y atenuar bandas o filas; con marco, controles y pantalla completa es HeatmapExplorer. Cada celda se pinta con la banda de la escala de favorabilidad (tokens --fav-*, definidos para claro y oscuro), y las celdas sin dato quedan fuera de escala en gris. Es una tabla semántica, no una imagen: un lector de pantalla la recorre por filas y columnas.

Familia: Gráficos · Doc: `/docs#/components/heatmap-matrix` · Fuente: `src/components/charts/HeatmapMatrix.tsx`

```ts
import { HeatmapMatrix } from "@/components/charts"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `columns` | `HeatmapColumn[]` |  | Columnas de la matriz: `{ id, label }`. El `id` es la clave que se busca en `row.values`. |
| `rows` | `HeatmapRow[]` |  | Filas: `{ id, label, caption?, children?, values }`. Anidar por `children` crea la jerarquía desplegable. |
| `bands` | `HeatBand[]` | `FAVORABILITY_BANDS` | Bandas de color, ascendentes por `min`. Se cambia para escalas que no van de 0 a 100. |
| `defaultExpanded` | `string[]` | `todas` | Ids de las filas abiertas al montar. `[]` arranca todo cerrado. |
| `rowHeaderLabel` | `string` |  | Cabecera de la primera columna. Nombra qué es cada fila. |
| `formatValue` | `(value: number) => string` | `v => `${Math.round(v)} %`` | Cómo se escribe el valor dentro de la celda y en el tooltip. |
| `legend` | `boolean` | `true` | Muestra las bandas con su rango bajo la tabla. |
| `onCellClick` | `(row, column, value) => void` |  | Hace la celda accionable: pasa a ser un `<button>` enfocable. Las celdas sin dato nunca lo son. |
| `caption` | `string` |  | Resumen de la tabla para lectores de pantalla. Se renderiza como `<caption>` oculto. |
| `totalColumn` | `{ label, formatValue?, tone?: 'band' \| 'plain' }` |  | Una columna fija junto a la de filas con `row.total`. `band` colorea el número con su banda (un promedio); `plain` lo deja neutro (un conteo). |
| `highlightBands` | `ReadonlySet<string>` |  | Las bandas que se ven con color; las demás se atenúan sin cambiar el número. |
| `highlightRows` | `ReadonlySet<string>` |  | Filas resaltadas: con alguna, las demás se atenúan. |
| `onToggleRowHighlight` | `(row) => void` |  | Pinta en cada fila el botón para resaltarla sola (aparece al pasar el ratón o con el foco). |
| `bordered` | `boolean` | `true` | Borde y esquinas propias. `false` dentro de un marco que ya los pone, como `HeatmapExplorer`. |

## Cuándo usarlo

- Se comparan filas con jerarquía, como sucursal y barbero, contra varias columnas.

Es otra pieza si:

- Son dos dimensiones sencillas → `heatmap-chart`
- Hacen falta controles alrededor → `heatmap-explorer`
- Los datos se leen y no se comparan por color → `table-shell`

## Guías

- Sí: Nombra la primera columna con `rowHeaderLabel`: sin ella nadie sabe qué es cada fila.
- Sí: Usa `null` para lo que no aplica y reserva el 0 para lo que de verdad vale cero.
- Sí: Deja la leyenda visible mientras la escala no sea obvia para quien lee.
- Sí: Cierra con `defaultExpanded={[]}` cuando la matriz pase de unas 20 filas visibles.
- No: No lo uses para cruzar dos dimensiones anónimas sin jerarquía: para eso está HeatmapChart, que escala mejor.
- No: No cambies `bands` por colores de marca; la escala es semántica y se comparte con el resto del sistema.
- No: No metas más de unas 12 columnas: a partir de ahí la primera columna fija deja de bastar para orientarse.

Relacionados: heatmap-explorer, heatmap-chart, metric-card, table-shell, status-badge

## Ejemplos

### Metas por barbero

Las filas con `children` traen un botón de desplegar. Al montar se abren todas; con `defaultExpanded` se elige cuáles.

```tsx
const barberos = [
  { id: "mateo", label: "Mateo" },
  { id: "daniela", label: "Daniela" },
  // …
];

const metas = [
  {
    id: "agenda",
    label: "Llenar la agenda",
    caption: "Meta del mes",
    values: { mateo: 82, daniela: 71, camilo: 64 },
    children: [
      { id: "agenda-tardes", label: "Llenar las tardes entre semana",
        values: { mateo: 96, daniela: 88, camilo: null } },
    ],
  },
];

<HeatmapMatrix columns={barberos} rows={metas} rowHeaderLabel="Meta" />
```

### Solo el primer nivel

Con `defaultExpanded={[]}` la matriz arranca cerrada: se lee el resumen por meta del mes y se abre lo que interese.

```tsx
<HeatmapMatrix
  columns={barberos}
  rows={metas}
  rowHeaderLabel="Meta"
  defaultExpanded={[]}
/>
```

### Celdas sin dato

Un `null` en `values` no es un cero: la celda sale gris y fuera de escala, con un guion. Distinguirlas evita leer «no aplica» como «va mal».

```tsx
const metas = [{
  id: "agenda-tardes",
  label: "Llenar las tardes entre semana",
  values: { mateo: 96, daniela: 88, camilo: null, emilio: null },
}];
```
