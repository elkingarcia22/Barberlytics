# HeatmapChart

Preset de mapa de calor sobre ChartCard para cruzar dos dimensiones. Por ejemplo, día por franja horaria o barbero por día. La escala de cinco niveles va de --color-positive a --color-negative. Se resuelve de los tokens al construir la option, así que en esta doc se remonta al cambiar de tema.

Familia: Gráficos · Doc: `/docs#/components/heatmap-chart` · Fuente: `src/components/charts/HeatmapChart.tsx`

```ts
import { HeatmapChart } from "@/components/charts"
```

## Props

### Datos

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `xLabels` | `string[]` |  | Categorías del eje X, en orden. Cada `data[].x` debe existir aquí. |
| `yLabels` | `string[]` |  | Categorías del eje Y, en orden. Cada `data[].y` debe existir aquí. |
| `data` | `HeatmapDatum[]` |  | Arreglo de `{ x, y, value }`. Las celdas sin dato quedan vacías. |
| `seriesName` | `string` | `"Value"` | Nombre de la serie; aparece en el tooltip y la leyenda. |
| `min` | `number` |  | Límite inferior de la escala de color. Si falta, se toma el mínimo de los datos. |
| `max` | `number` |  | Límite superior de la escala de color. Si falta, se toma el máximo de los datos. |

### Encabezado y pie

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | Título de la tarjeta. Obligatorio: también es la etiqueta accesible del gráfico. |
| `description` | `string` |  | Subtítulo bajo el título. |
| `actions` | `React.ReactNode` |  | Acciones alineadas a la derecha del encabezado. |
| `filters` | `React.ReactNode` |  | Controles debajo del encabezado (selects de periodo, segmentos). |
| `footer` | `React.ReactNode` |  | Notas al pie: fuente, aclaraciones, fecha de corte. |
| `summary` | `React.ReactNode` |  | Resumen solo para lectores de pantalla (p. ej. una lista con los valores). |

### Estados

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `loading` | `boolean` | `false` | Muestra un Skeleton sobre el lienzo mientras llegan los datos. |
| `empty` | `boolean` | `false` | Muestra el estado vacío en lugar del gráfico. |
| `error` | `string \| null` | `null` | Mensaje de error; si existe, reemplaza el gráfico por el estado de error. |

### Lienzo

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `height` | `number \| string` | `300` | Alto del área del gráfico en px o como valor CSS. |
| `ariaLabel` | `string` | `title` | Etiqueta del region role="img". Por defecto usa el título. |
| `className` | `string` |  | Clases extra para la Card. |
| `onChartReady` | `(instance: EChartsInstance) => void` |  | Recibe la instancia de ECharts una vez inicializada y con datos. |

## Cuándo usarlo

- Se cruzan dos cosas, como día y hora, para ver dónde se concentra.

Es otra pieza si:

- Las filas se despliegan o llevan total → `heatmap-matrix`
- Es la ocupación de un mes → `month-occupancy-grid`

## Guías

- Sí: Fija `min` y `max` cuando el mapa se compara con otro o se actualiza en el tiempo.
- Sí: Dale al menos 280 px de alto: el grid reserva 100 px a cada lado para etiquetas y leyenda.
- Sí: Explica en el footer qué significa cada extremo del color; verde–rojo no siempre es «bueno–malo».
- No: No superes unas 12 × 12 celdas; por debajo de 24 px por celda las etiquetas se pisan.
- No: No lo uses con una sola dimensión: para eso está BarChart.

Relacionados: bar-chart, chart-card, echart, card

## Ejemplos

### Citas por día y franja

Siete columnas por cinco filas. Sin `min` ni `max` la escala se ajusta al rango de los datos.

```tsx
const dias = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const franjas = ["8–10", "10–12", "12–2", "2–4", "4–6"];
// El domingo no se abre: sus casillas quedan vacías.
const citas = franjas.flatMap((franja, fila) =>
  dias.slice(0, 6).map((dia, columna) => ({ x: dia, y: franja, value: citasPorFranja[fila][columna] }))
);

<HeatmapChart
  title="Citas por día y franja"
  description="Promedio de las últimas 4 semanas"
  xLabels={dias}
  yLabels={franjas}
  data={citas}
  seriesName="Citas"
  height={320}
/>
```

### Escala fija por barbero

Con `min={0}` y `max={100}` dos mapas de distintos periodos se comparan con la misma leyenda de color.

```tsx
const dias = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const barberos = ["Andrés", "Mateo", "Julián", "Daniela"];

<HeatmapChart
  title="Ocupación por barbero"
  description="Semana del 14 de diciembre, de 0 a 100 %"
  xLabels={dias}
  yLabels={barberos}
  data={ocupacionPorBarbero}
  seriesName="Ocupación"
  min={0}
  max={100}
  height={320}
/>
```

### Con resumen y footer

Un mapa de calor es difícil de verbalizar: el summary debe nombrar los extremos, no todas las celdas.

```tsx
<HeatmapChart
  title="Citas por día y franja"
  xLabels={dias}
  yLabels={franjas}
  data={citas}
  seriesName="Citas"
  height={300}
  summary="El viernes de 4 a 6 es lo más lleno; el martes de 8 a 10, lo más vacío."
  footer="Más intenso, más citas. Promedio de las últimas 4 semanas."
/>
```
