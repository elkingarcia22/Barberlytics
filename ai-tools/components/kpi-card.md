# KpiCard

Tarjeta de indicador para dashboards: título, valor grande siempre en texto, delta coloreado por tendencia y un sparkline opcional como contexto visual. El valor nunca depende del canvas, así que la tarjeta es legible aunque el gráfico no cargue; el sparkline se remonta al cambiar de tema en esta docs.

Familia: Gráficos · Doc: `/docs#/components/kpi-card` · Fuente: `src/components/charts/KpiCard.tsx`

```ts
import { KpiCard } from "@/components/charts"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | Título en texto secundario. Obligatorio; es también el ariaLabel por defecto del valor. |
| `value` | `string \| number` |  | El valor principal, ya formateado (separadores, unidad, símbolo). Siempre visible como texto. |
| `delta` | `string` |  | Variación frente al periodo anterior, p. ej. «+8,5 %». Se colorea según `trend`. |
| `trend` | `"positive" \| "negative" \| "neutral"` | `"neutral"` | Color del delta (status-positive, status-negative o muted) y opacidad del sparkline. |
| `description` | `string` |  | Aclaración corta bajo el valor: contra qué se compara o qué periodo cubre. |
| `sparklineData` | `SparklineDatum[]` |  | Serie para el sparkline de 40 px con tooltip. Si falta o está vacía no se renderiza. |
| `actions` | `React.ReactNode` |  | Acciones a la derecha del título (menú, enlace). |
| `footer` | `React.ReactNode` |  | Contenido bajo una línea divisoria: fecha de corte, enlace al detalle. |
| `ariaLabel` | `string` | `title` | Etiqueta accesible del valor principal. |
| `className` | `string` |  | Clases para la Card. |

## Cuándo usarlo

- Un indicador suelto lleva su valor, su cambio y, si ayuda, una línea pequeña.

Es otra pieza si:

- Es una fila de indicadores del tablero → `metric-card`
- Son cifras sin tarjeta → `metric-row`

## Guías

- Sí: Formatea el valor antes de pasarlo: «$5.470.000», «165», «63 %». La tarjeta no formatea.
- Sí: Elige `trend` por lo que significa el cambio, no por su signo: más clientes que no vinieron es negativo.
- Sí: Mantén la misma altura en una fila pasando o no `sparklineData` a todas las tarjetas.
- No: No pongas el dato clave solo en el sparkline; el valor en texto es la información, la línea es contexto.
- No: No uses más de cuatro o cinco KpiCard seguidas; a partir de ahí el ojo deja de priorizar.

Relacionados: sparkline-chart, chart-card, card

## Ejemplos

### Fila de indicadores

Tres o cuatro KpiCard en una cuadrícula abren casi todo dashboard. La tendencia colorea solo el delta.

```tsx
<div className="grid gap-4 md:grid-cols-3">
  <KpiCard title="Ventas" value="$5.470.000" delta="+12 %" trend="positive" description="frente a la semana pasada" sparklineData={ventasPorSemana} />
  <KpiCard title="Citas" value={165} delta="+8 %" trend="positive" sparklineData={citasPorSemana} />
  <KpiCard title="No vino" value={9} delta="+3" trend="negative" sparklineData={noVinoPorSemana} />
</div>
```

### Sin sparkline

Cuando no hay serie histórica la tarjeta sigue funcionando: valor, delta y descripción bastan.

```tsx
<div className="grid gap-4 md:grid-cols-2">
  <KpiCard title="Metas activas" value={14} description="En 5 barberos" />
  <KpiCard title="Cumplimiento" value="72 %" delta="Sin cambio" trend="neutral" description="frente a noviembre" />
</div>
```

### Con acciones y footer

Las acciones van a la derecha del título; el footer, separado por una línea, sirve para la fecha de corte o un enlace al detalle.

```tsx
<KpiCard
  className="max-w-xs"
  title="Clientes que vuelven"
  value="63 %"
  delta="+2 puntos"
  trend="positive"
  description="Este mes"
  sparklineData={vuelvenPorCorte}
  actions={<Button variant="ghost" size="icon-xs" aria-label="Más opciones"><EllipsisVertical /></Button>}
  footer="Corte al 9 de diciembre"
/>
```
