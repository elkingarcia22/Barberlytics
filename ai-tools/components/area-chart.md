# AreaChart

Preset de área sobre ChartCard para tendencias donde importa el volumen acumulado: citas atendidas en el año, ingresos de la semana. Es un LineChart con relleno al 15 % de opacidad, sin degradados; se remonta al cambiar de tema en esta docs.

Familia: Gráficos · Doc: `/docs#/components/area-chart` · Fuente: `src/components/charts/AreaChart.tsx`

```ts
import { AreaChart } from "@/components/charts"
```

## Props

### Datos

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `data` | `AreaChartData[]` |  | Arreglo de `{ label, value }` en orden cronológico. |
| `seriesName` | `string` | `"Value"` | Nombre de la serie; aparece en el tooltip y la leyenda. |
| `smooth` | `boolean` | `true` | Suaviza la curva. El relleno bajo la línea se mantiene en ambos casos. |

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

- Se muestra una tendencia en la que importa la cantidad acumulada.

Es otra pieza si:

- Es un porcentaje o se comparan varias líneas → `line-chart`
- Se comparan categorías → `bar-chart`
- Va pequeña junto a un número → `sparkline-chart`

## Guías

- Sí: Úsalo para series acumulativas o de volumen (totales, citas, ingresos).
- Sí: Empieza el eje de valores en cero: el área pierde sentido si se recorta.
- Sí: Mantén una sola serie; con varias, las áreas se tapan entre sí.
- No: No lo uses para porcentajes o tasas que no se acumulan; ahí una línea es más honesta.
- No: No cambies la opacidad del relleno por option: el 15 % es el estándar del sistema.

Relacionados: line-chart, sparkline-chart, chart-card, card

## Ejemplos

### Acumulado anual

El caso típico: una serie que solo crece. El área refuerza la idea de volumen alcanzado.

```tsx
const citasDelAnio = [
  { label: "Ene", value: 280 },
  { label: "Feb", value: 540 },
  { label: "Mar", value: 850 },
  { label: "Abr", value: 1140 },
  { label: "May", value: 1470 },
  { label: "Jun", value: 1790 },
  { label: "Jul", value: 2120 },
  { label: "Ago", value: 2450 },
  { label: "Sep", value: 2760 },
  { label: "Oct", value: 3110 },
  { label: "Nov", value: 3460 },
  { label: "Dic", value: 3820 },
];

<AreaChart
  title="Citas acumuladas"
  description="Suma de enero a diciembre"
  data={citasDelAnio}
  seriesName="Citas"
  height={260}
/>
```

### Volumen semanal sin suavizar

Siete mediciones discretas con `smooth={false}`: el área sigue mostrando el volumen, pero los picos quedan donde ocurrieron.

```tsx
const ingresosPorDia = [
  { label: "Lun", value: 820 },
  { label: "Mar", value: 940 },
  { label: "Mié", value: 1010 },
  { label: "Jue", value: 1180 },
  { label: "Vie", value: 1560 },
  { label: "Sáb", value: 1890 },
  { label: "Dom", value: 0 },
];

<AreaChart
  title="Ingresos de la semana"
  description="Del 14 al 20 de diciembre"
  data={ingresosPorDia}
  seriesName="Ingresos"
  height={240}
  smooth={false}
/>
```

### Área frente a línea

Mismos datos en ambos presets. Elige área cuando quieras subrayar cuánto se acumuló; línea cuando importa la forma del cambio.

```tsx
<div className="grid gap-4 md:grid-cols-2">
  <AreaChart title="Como área" data={citasDelAnio} seriesName="Citas" height={200} />
  <LineChart title="Como línea" data={citasDelAnio} seriesName="Citas" height={200} />
</div>
```
