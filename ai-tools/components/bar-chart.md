# BarChart

Preset de barras sobre ChartCard para comparar magnitudes entre categorías: días, barberos, servicios. Acepta orientación vertical u horizontal y hereda encabezado, estados y accesibilidad de la tarjeta; en esta docs se remonta al cambiar de tema para reflejar la paleta activa.

Familia: Gráficos · Doc: `/docs#/components/bar-chart` · Fuente: `src/components/charts/BarChart.tsx`

```ts
import { BarChart } from "@/components/charts"
```

## Props

### Datos

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `data` | `BarChartData[]` |  | Arreglo de `{ label, value }`. Con un arreglo vacío el gráfico no se pinta; combínalo con `empty`. |
| `seriesName` | `string` | `"Value"` | Nombre de la serie; aparece en el tooltip y la leyenda. |
| `horizontal` | `boolean` | `false` | Intercambia los ejes: categorías en Y y valores en X. Útil para etiquetas largas o rankings. |
| `stacked` | `boolean` | `false` | Marca la serie con `stack: "total"`. Solo tiene efecto visible al combinar varias series vía onChartReady. |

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

- Se comparan cantidades entre días, barberos o servicios.

Es otra pieza si:

- Es un ranking con nombres largos → `bar-list`
- Es una tendencia en el tiempo → `line-chart`
- Son partes de un total → `composition-donut`

## Guías

- Sí: Usa barras para comparar categorías discretas; para evolución en el tiempo prefiere LineChart.
- Sí: Pasa `horizontal` cuando las etiquetas superan dos palabras o hay más de seis categorías.
- Sí: Ordena los datos por valor cuando el objetivo es un ranking.
- No: No mezcles unidades distintas en una misma serie; el eje de valores es único.
- No: No dependas del color para distinguir categorías: la etiqueta del eje es el identificador.

Relacionados: line-chart, donut-chart, chart-card, echart, card

## Ejemplos

### Barras verticales

La orientación por defecto. Las categorías van en el eje X y el tema pinta la serie con --color-brand.

```tsx
const citasPorDia = [
  { label: "Lun", value: 18 },
  { label: "Mar", value: 22 },
  { label: "Mié", value: 24 },
  { label: "Jue", value: 27 },
  { label: "Vie", value: 34 },
  { label: "Sáb", value: 41 },
];

<BarChart
  title="Citas de la semana"
  description="Del 14 al 19 de diciembre"
  data={citasPorDia}
  seriesName="Citas"
  height={260}
/>
```

### Ranking horizontal

Con `horizontal` los ejes se intercambian. Ordena los datos antes de pasarlos: el preset no los reordena.

```tsx
const citasPorServicio = [
  { label: "Corte clásico", value: 64 },
  { label: "Corte + barba", value: 48 },
  { label: "Fade", value: 37 },
  { label: "Barba", value: 29 },
  { label: "Cejas", value: 12 },
];

<BarChart
  title="Servicios de diciembre"
  description="De más a menos pedido"
  data={citasPorServicio}
  seriesName="Citas"
  height={260}
  horizontal
/>
```

### Con acciones, footer y resumen

Los slots del ChartCard viajan tal cual. El summary es sr-only y da los valores a lectores de pantalla.

```tsx
<BarChart
  title="Citas de la semana"
  data={citasPorDia}
  seriesName="Citas"
  height={240}
  actions={<Button variant="ghost" size="icon-sm" aria-label="Descargar"><Download /></Button>}
  footer="Fuente: citas cobradas hasta el 19 de diciembre"
  summary={
    <ul>
      {citasPorDia.map((item) => (
        <li key={item.label}>{item.label}: {item.value} citas</li>
      ))}
    </ul>
  }
/>
```

### Cargando y vacío

El encabezado se mantiene en ambos estados para no perder el contexto de qué se está esperando.

```tsx
<BarChart title="Citas por día" data={citasPorDia} height={160} loading />
<BarChart title="Citas por día" data={[]} height={160} empty />
```
