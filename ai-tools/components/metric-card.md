# MetricCard

La tarjeta con la que se arma una fila de indicadores. Lleva acento vertical del tono junto al título, icono en chip, número grande y neutro y píldora de variación al lado. Abajo van un pie de contexto y un gráfico pequeño, junto al número o a sangre por el borde inferior. El color se gasta solo donde significa algo, así que cuatro tarjetas seguidas se leen tranquilas. Exporta también DeltaPill, que calcula sola su flecha y su tono con un umbral de medio punto.

Familia: Gráficos · Doc: `/docs#/components/metric-card` · Fuente: `src/components/charts/MetricCard.tsx`

```ts
import { MetricCard, DeltaPill } from "@/components/charts"
```

## Props

### La cifra

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `label` | `string` |  | Qué se mide. Corto: es el título y va truncado a una línea. |
| `value` | `React.ReactNode` |  | El valor principal. Un número se formatea en es-ES; cualquier otro nodo se pinta tal cual, así que el símbolo y la unidad los pone quien llama. Siempre visible como texto. |
| `caption` | `string` |  | Una línea apagada bajo el número: sobre qué se calcula o con qué compara. |
| `hint` | `string` |  | Qué mide exactamente. Monta un icono de información con tooltip junto al título. |
| `tone` | `"brand" \| "positive" \| "warning" \| "negative" \| "neutral"` | `"brand"` | Tiñe el acento vertical, el chip del icono y el gráfico. Sale de `lib/tone`, así que sigue al tema. |
| `icon` | `IconName` |  | Icono del registro semántico, en un chip al final de la fila del título. |

### Comparación

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `delta` | `number` |  | La variación con signo frente al periodo anterior, en su propia unidad. Si falta, no hay píldora. |
| `deltaLabel` | `string` |  | El texto de la píldora con su unidad, p. ej. «+3,2 pp». Sin él se formatea `delta` en es-ES. |
| `deltaTone` | `"positive" \| "negative" \| "neutral"` |  | Fuerza el tono de la píldora cuando el signo miente: unas cancelaciones que suben son una mala noticia. |

### Gráfica

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `chart` | `React.ReactNode` |  | Gráfico pequeño. Va envuelto en el color del tono, así que un SVG que dibuje con `currentColor` queda teñido solo; a `EChart` hay que pasarle el color en las opciones. |
| `chartPlacement` | `"side" \| "bottom"` | `"side"` | `side` lo mete junto al número; `bottom` lo corre a sangre por el borde inferior de la tarjeta. |

### Abrir el detalle

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `onOpen` | `() => void` |  | Toda la tarjeta abre su detalle (un cajón): clic, Enter y espacio. Un clic en un botón de dentro (el icono de información) no la abre. Sustituye a envolverla en `OpenTile`. |
| `openLabel` | `string` | `"Ver detalle: {label}"` | El nombre accesible de la tarjeta que se abre. |

### Estados y otras

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `loading` | `boolean` | `false` | Mientras llega la cifra: conserva el título y el icono y pone skeleton en el número y el pie. |
| `half` | `boolean` | `false` | Va en media pantalla: bajo 1024 px pierde el icono y la gráfica del lado, y la variación baja. La pone `MetricRow`. |
| `className` | `string` |  | Clases para la Card. |
| `data-testid` | `string` |  | Identificador para pruebas, sobre la tarjeta. |

## Cuándo usarlo

- Se arma la fila de indicadores de un tablero.

Es otra pieza si:

- Es un indicador suelto y sencillo → `kpi-card`
- Son varias cifras en una sola tarjeta → `metric-summary`

## Guías

- Sí: Formatea el valor antes de pasarlo: «82 %», «5,1 h», «1.284». La tarjeta solo formatea si le llega un número pelado.
- Sí: Elige el tono por lo que significa el dato hoy, no por lo que mide: la misma métrica pasa de positive a warning cuando baja.
- Sí: Da a cada escala su gráfico. Anillo para un reparto sobre el total, línea a sangre para una serie en el tiempo y medidor para un 0–100 por zonas.
- Sí: Usa `deltaTone` en las métricas invertidas (inasistencias, cancelaciones, gastos) para que el verde no premie una mala noticia.
- Sí: Mantén el mismo `chartPlacement` en toda una fila; mezclar `side` y `bottom` descuadra las alturas.
- No: No dejes el dato clave solo en el gráfico: el número en texto es la información y el gráfico es el contexto.
- No: No pongas un 0 donde todavía no hay medición; baja a `tone="neutral"` con una raya y quita la píldora.
- No: No pases más de cuatro o cinco tarjetas seguidas: a partir de ahí el ojo deja de priorizar.
- No: No tiñas el número con el tono. El color va en el acento, el chip, el gráfico y la píldora; el número se queda neutro.

Relacionados: kpi-card, sparkline-chart, donut-chart, chart-card, card

## Ejemplos

### Pulso de tres lecturas

Cada escala pide su gráfico. Un reparto sobre el total va en anillo y un 0–100 por zonas, en medidor. Lo que se sigue de un día al siguiente va en línea a sangre por el borde inferior. La misma tarjeta las tres veces, así que la fila se lee como un solo objeto.

```tsx
const ingresosPorDia = [
  { label: "Lun", value: 820 },
  { label: "Mar", value: 940 },
  { label: "Mié", value: 1010 },
  { label: "Jue", value: 1180 },
  { label: "Vie", value: 1560 },
  { label: "Sáb", value: 1890 },
];

// El anillo y el medidor son opciones de EChart (`type: "pie"` y
// `type: "gauge"`), no presets: la tarjeta solo pide un nodo.
<div className="grid gap-4 sm:grid-cols-3">
  <MetricCard
    label="Ocupación"
    value="82 %"
    delta={4}
    deltaLabel="+4 pp"
    caption="esta semana"
    hint="Horas de silla con cita sobre las horas abiertas."
    tone="positive"
    icon="barberChair"
    chart={<MetricRing value={82} label="82%" />}
  />
  <MetricCard
    label="Ingresos"
    value="$7,4 M"
    delta={12}
    deltaLabel="+12 %"
    caption="frente a la semana pasada"
    tone="brand"
    icon="wallet"
    chartPlacement="bottom"
    chart={<SparklineChart data={ingresosPorDia} height={44} />}
  />
  <MetricCard
    label="Clientes que vuelven"
    value="63 %"
    delta={-4.1}
    deltaLabel="-4,1 %"
    caption="153 de 243 clientes"
    hint="El dial va de 0 a 100 %: bajo 50 está en riesgo, de 50 a 79 va bien y desde 80 en meta."
    tone="warning"
    icon="users"
    chart={<MetricDial value={63} />}
  />
</div>
```

### El tono dice qué pasa, no qué mide

Sin gráfico la tarjeta sigue en pie: acento, número, píldora y pie bastan. El tono tiñe el acento y el chip; el número se queda neutro siempre, que es lo que deja comparar cuatro tarjetas de un vistazo.

```tsx
<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
  <MetricCard label="Ingresos" value="$7,4 M" delta={12} deltaLabel="+12 %" tone="brand" icon="wallet" />
  <MetricCard label="Citas" value={166} delta={12} deltaLabel="+12" tone="positive" icon="calendar" />
  <MetricCard label="Por cobrar" value={23} delta={6} deltaLabel="+6" deltaTone="negative" tone="warning" icon="clock" />
  <MetricCard label="No vino" value={9} delta={3} deltaLabel="+3" deltaTone="negative" tone="negative" icon="warning" />
</div>
```

### Métricas invertidas y sin dato

En unas cancelaciones que suben, el signo miente: `deltaTone` separa «hacia dónde se movió» de «si eso es bueno». Cuando todavía no hay nada que medir, la tarjeta baja a neutro con una raya en lugar del número. No lleva píldora ni gráfico: nunca un cero que se lee como un dato real.

```tsx
<div className="grid gap-4 sm:grid-cols-2">
  <MetricCard label="Cancelaciones" value={19} delta={6} deltaLabel="+6" deltaTone="negative" caption="frente a noviembre" tone="negative" icon="users" />
  <MetricCard label="Calificación" value={<span className="text-text-muted">—</span>} caption="Nadie ha calificado esta semana" tone="neutral" icon="star" />
</div>
```

### DeltaPill por su cuenta

La píldora vale en una tabla o en una cabecera, no solo dentro de la tarjeta. Resuelve sola la flecha y el tono. Una variación de menos de medio punto sale plana y en gris: un +0,2 % de ruido no merece pintarse de verde.

```tsx
<div className="flex flex-wrap items-center gap-3">
  <DeltaPill value={3.2} label="+3,2 %" />
  <DeltaPill value={-2.4} label="-2,4 %" />
  <DeltaPill value={0.2} label="Sin cambio" />
  <DeltaPill value={6} tone="negative" label="+6 cancelaciones" />
  <DeltaPill value={8.5} size="md" label="+8,5 %" />
  <DeltaPill value={8.5} size="xs" showIcon={false} label="+8,5 %" />
</div>
```
