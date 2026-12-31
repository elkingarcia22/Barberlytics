# DonutChart

Preset de dona o pastel sobre ChartCard para composiciones parte-todo: formas de pago, canal de la reserva, ventas por sucursal. Funciona mejor con dos a ocho categorías y usa la paleta semántica del tema; se remonta al cambiar de tema en esta docs.

Familia: Gráficos · Doc: `/docs#/components/donut-chart` · Fuente: `src/components/charts/DonutChart.tsx`

```ts
import { DonutChart } from "@/components/charts"
```

## Props

### Datos

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `data` | `DonutChartData[]` |  | Arreglo de `{ label, value }`. Cada entrada es un sector; ECharts calcula el porcentaje. |
| `seriesName` | `string` | `"Value"` | Nombre de la serie; aparece en el tooltip y la leyenda. |
| `variant` | `"donut" \| "pie"` | `"donut"` | Dona con radio 40–70 % o pastel completo. |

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

- Se analiza un reparto de dos a ocho partes, con detalle al pasar por encima.

Es otra pieza si:

- Es un resumen de tablero → `composition-donut`
- Son muchas categorías → `bar-list`
- Cambia en el tiempo → `line-chart`

## Guías

- Sí: Limita la composición a ocho categorías; agrupa el resto en «Otros».
- Sí: Ordena los sectores de mayor a menor para que la lectura sea inmediata.
- Sí: Incluye los porcentajes en el summary o el footer: la dona no los muestra por defecto.
- No: No compares dos donas entre sí para ver cambios en el tiempo; usa barras o líneas.
- No: No lo uses cuando los valores son muy parecidos: los sectores se vuelven indistinguibles.

Relacionados: bar-chart, chart-card, echart, card

## Ejemplos

### Dona

La variante por defecto. Cuatro categorías toman los cuatro primeros colores del tema: brand, positive, warning y negative.

```tsx
const formasDePago = [
  { label: "Tarjeta", value: 46 },
  { label: "Efectivo", value: 31 },
  { label: "Transferencia", value: 18 },
  { label: "Saldo a favor", value: 5 },
];

<DonutChart
  title="Formas de pago"
  description="Cuentas de diciembre"
  data={formasDePago}
  seriesName="Pagos"
  height={280}
/>
```

### Pastel

Con `variant="pie"` el radio interior es cero. Reserva esta forma para muy pocas categorías.

```tsx
const canales = [
  { label: "Reserva en línea", value: 58 },
  { label: "Por teléfono", value: 27 },
  { label: "Sin cita", value: 15 },
];

<DonutChart
  title="Cómo se agendaron"
  data={canales}
  seriesName="Citas"
  height={260}
  variant="pie"
/>
```

### Con acciones y resumen

El summary enumera los porcentajes para que la composición sea legible sin ver el lienzo.

```tsx
<DonutChart
  title="Formas de pago"
  data={formasDePago}
  seriesName="Pagos"
  height={260}
  actions={<Button variant="ghost" size="icon-sm" aria-label="Descargar"><Download /></Button>}
  summary="Tarjeta 46 %, efectivo 31 %, transferencia 18 %, saldo a favor 5 %."
  footer="Porcentaje sobre 412 cuentas cobradas"
/>
```
