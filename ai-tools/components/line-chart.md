# LineChart

Preset de línea sobre ChartCard para series temporales y tendencias: clientes activos por mes, citas por semana, ocupación de la sucursal. Suaviza la curva por defecto y marca cada punto con un círculo pequeño; los ejemplos se remontan al cambiar de tema en esta docs.

Familia: Gráficos · Doc: `/docs#/components/line-chart` · Fuente: `src/components/charts/LineChart.tsx`

```ts
import { LineChart } from "@/components/charts"
```

## Props

### Datos

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `data` | `LineChartData[]` |  | Arreglo de `{ label, value }`, normalmente con etiquetas temporales ordenadas. |
| `seriesName` | `string` | `"Value"` | Nombre de la serie; aparece en el tooltip y la leyenda. |
| `smooth` | `boolean` | `true` | Suaviza la curva entre puntos. Desactívalo para mediciones discretas. |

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

- Se muestra cómo cambia algo en el tiempo o se comparan varias series.

Es otra pieza si:

- Importa el volumen acumulado → `area-chart`
- Son categorías sin orden → `bar-chart`
- Va pequeña junto a un número → `sparkline-chart`

## Guías

- Sí: Usa líneas para mostrar cómo cambia un valor a lo largo del tiempo.
- Sí: Mantén las etiquetas del eje X en orden cronológico y con un formato corto (Ene, Sem 1).
- Sí: Describe la tendencia en el summary: es lo que un lector de pantalla necesita saber.
- No: No uses una línea para categorías sin orden natural; ahí va BarChart.
- No: No suavices datos de conteo exacto si la curva puede sugerir valores intermedios que no existen.

Relacionados: area-chart, bar-chart, sparkline-chart, chart-card, card

## Ejemplos

### Tendencia mensual

Doce puntos, curva suavizada. El tooltip y los ejes salen del tema sin configuración.

```tsx
const clientesActivos = [
  { label: "Ene", value: 410 },
  { label: "Feb", value: 438 },
  { label: "Mar", value: 452 },
  { label: "Abr", value: 447 },
  { label: "May", value: 481 },
  { label: "Jun", value: 512 },
  { label: "Jul", value: 498 },
  { label: "Ago", value: 540 },
  { label: "Sep", value: 579 },
  { label: "Oct", value: 601 },
  { label: "Nov", value: 634 },
  { label: "Dic", value: 668 },
];

<LineChart
  title="Clientes activos por mes"
  description="Clientes con al menos una visita en el mes"
  data={clientesActivos}
  seriesName="Clientes activos"
  height={260}
/>
```

### Sin suavizado

Con `smooth={false}` los segmentos son rectos: mejor cuando cada punto es una medición discreta y no una curva continua.

```tsx
const citasSemanales = [
  { label: "Sem 1", value: 142 },
  { label: "Sem 2", value: 150 },
  { label: "Sem 3", value: 138 },
  { label: "Sem 4", value: 156 },
  { label: "Sem 5", value: 168 },
  { label: "Sem 6", value: 161 },
  { label: "Sem 7", value: 172 },
  { label: "Sem 8", value: 184 },
];

<LineChart
  title="Citas por semana"
  description="Citas atendidas en las últimas 8 semanas"
  data={citasSemanales}
  seriesName="Citas"
  height={240}
  smooth={false}
/>
```

### Con resumen accesible y footer

El summary describe la tendencia en una frase; el footer indica la fuente y la fecha de corte.

```tsx
<LineChart
  title="Clientes activos por mes"
  data={clientesActivos}
  seriesName="Clientes activos"
  height={240}
  summary="Los clientes activos crecieron de 410 en enero a 668 en diciembre, un 63 % más."
  footer="Fuente: citas cobradas · actualizado cada 24 horas"
/>
```

### Estado de error

Si `error` tiene valor gana sobre `loading` y `empty`.

```tsx
<LineChart
  title="Clientes activos por mes"
  data={clientesActivos}
  height={180}
  error="El informe de clientes no respondió a tiempo."
/>
```
