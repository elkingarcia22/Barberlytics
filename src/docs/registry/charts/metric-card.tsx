import { DeltaPill, MetricCard, MetricDial, MetricRing, SparklineChart, getChartTheme } from "@/components/charts";
import { defineEntry, definePlayground } from "../types";
import { dataSnippet, toSeries } from "./_shared";
import { ThemedChart } from "./themed";
import { metricCardVisual } from "./visuals/metricVisuals";

const TONES = ["brand", "positive", "warning", "negative", "neutral"] as const;
const ICONS = ["", "trendUp", "analytics", "users", "wallet", "barberChair"] as const;
const PLACEMENTS = ["side", "bottom"] as const;

/** En miles de pesos. */
const INGRESOS = toSeries(["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"], [820, 940, 1010, 1180, 1560, 1890]);
const INGRESOS_SNIPPET = dataSnippet("ingresosPorDia", INGRESOS);

/** Los colores de serie del tema, para teñir los anillos de los ejemplos. */
function usePalette() {
  const { brand, positive, warning, negative, neutral } = getChartTheme().tones;
  return { brand, positive, warning, negative, neutral };
}

export const metricCardEntry = defineEntry({
  id: "metric-card",
  name: "MetricCard",
  group: "charts",
  description:
    "La tarjeta con la que se arma una fila de indicadores. Lleva acento vertical del tono junto al título, icono en chip, número grande y neutro y píldora de variación al lado. Abajo van un pie de contexto y un gráfico pequeño, junto al número o a sangre por el borde inferior. El color se gasta solo donde significa algo, así que cuatro tarjetas seguidas se leen tranquilas. Exporta también DeltaPill, que calcula sola su flecha y su tono con un umbral de medio punto.",
  importPath: 'import { MetricCard, DeltaPill } from "@/components/charts"',
  sourcePath: "src/components/charts/MetricCard.tsx",
  status: "stable",
  tags: ["echarts", "card", "kpi"],
  playground: definePlayground({
    controls: {
      label: { type: "text", default: "Ocupación" },
      value: { type: "text", default: "82 %" },
      delta: { type: "number", label: "Delta", default: 4, min: -50, max: 50, step: 0.1 },
      deltaLabel: { type: "text", label: "Texto del delta", default: "+4 pp" },
      caption: { type: "text", label: "Pie", default: "Esta semana" },
      hint: { type: "text", label: "Tooltip", default: "Horas de silla con cita sobre las horas abiertas." },
      tone: { type: "select", options: TONES, default: "positive" },
      icon: { type: "select", options: ICONS, default: "barberChair" },
      withChart: { type: "boolean", label: "Con gráfico", default: true },
      chartPlacement: { type: "select", label: "Posición del gráfico", options: PLACEMENTS, default: "side" },
    },
    layout: "center",
    render: ({ label, value, delta, deltaLabel, caption, hint, tone, icon, withChart, chartPlacement }) => (
      <ThemedChart>
        <PlaygroundCard
          label={label}
          value={value}
          delta={delta}
          deltaLabel={deltaLabel}
          caption={caption}
          hint={hint}
          tone={tone as (typeof TONES)[number]}
          icon={icon as (typeof ICONS)[number]}
          withChart={withChart}
          chartPlacement={chartPlacement as (typeof PLACEMENTS)[number]}
        />
      </ThemedChart>
    ),
    code: ({ label, value, delta, deltaLabel, caption, hint, tone, icon, withChart, chartPlacement }) =>
      `<MetricCard
  label="${label}"
  value="${value}"
  delta={${delta}}${deltaLabel ? `\n  deltaLabel="${deltaLabel}"` : ""}${caption ? `\n  caption="${caption}"` : ""}${hint ? `\n  hint="${hint}"` : ""}
  tone="${tone}"${icon ? `\n  icon="${icon}"` : ""}${
    withChart
      ? chartPlacement === "bottom"
        ? '\n  chartPlacement="bottom"\n  chart={<SparklineChart data={ingresosPorDia} height={44} />}'
        : '\n  chart={<MetricRing value={82} label="82%" />}'
      : ""
  }
/>`,
  }),
  examples: [
    {
      id: "pulso",
      title: "Pulso de tres lecturas",
      description:
        "Cada escala pide su gráfico. Un reparto sobre el total va en anillo y un 0–100 por zonas, en medidor. Lo que se sigue de un día al siguiente va en línea a sangre por el borde inferior. La misma tarjeta las tres veces, así que la fila se lee como un solo objeto.",
      layout: "stretch",
      frameClassName: "min-h-[260px]",
      code: `${INGRESOS_SNIPPET}

// El anillo y el medidor son opciones de EChart (\`type: "pie"\` y
// \`type: "gauge"\`), no presets: la tarjeta solo pide un nodo.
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
</div>`,
      render: () => (
        <ThemedChart>
          <PulsoRow />
        </ThemedChart>
      ),
    },
    {
      id: "tonos",
      title: "El tono dice qué pasa, no qué mide",
      description:
        "Sin gráfico la tarjeta sigue en pie: acento, número, píldora y pie bastan. El tono tiñe el acento y el chip; el número se queda neutro siempre, que es lo que deja comparar cuatro tarjetas de un vistazo.",
      layout: "stretch",
      frameClassName: "min-h-[200px]",
      code: `<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
  <MetricCard label="Ingresos" value="$7,4 M" delta={12} deltaLabel="+12 %" tone="brand" icon="wallet" />
  <MetricCard label="Citas" value={166} delta={12} deltaLabel="+12" tone="positive" icon="calendar" />
  <MetricCard label="Por cobrar" value={23} delta={6} deltaLabel="+6" deltaTone="negative" tone="warning" icon="clock" />
  <MetricCard label="No vino" value={9} delta={3} deltaLabel="+3" deltaTone="negative" tone="negative" icon="warning" />
</div>`,
      render: () => (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Ingresos" value="$7,4 M" delta={12} deltaLabel="+12 %" tone="brand" icon="wallet" />
          <MetricCard label="Citas" value={166} delta={12} deltaLabel="+12" tone="positive" icon="calendar" />
          <MetricCard label="Por cobrar" value={23} delta={6} deltaLabel="+6" deltaTone="negative" tone="warning" icon="clock" />
          <MetricCard label="No vino" value={9} delta={3} deltaLabel="+3" deltaTone="negative" tone="negative" icon="warning" />
        </div>
      ),
    },
    {
      id: "metrica-invertida",
      title: "Métricas invertidas y sin dato",
      description:
        "En unas cancelaciones que suben, el signo miente: `deltaTone` separa «hacia dónde se movió» de «si eso es bueno». Cuando todavía no hay nada que medir, la tarjeta baja a neutro con una raya en lugar del número. No lleva píldora ni gráfico: nunca un cero que se lee como un dato real.",
      layout: "stretch",
      frameClassName: "min-h-[180px]",
      code: `<div className="grid gap-4 sm:grid-cols-2">
  <MetricCard label="Cancelaciones" value={19} delta={6} deltaLabel="+6" deltaTone="negative" caption="frente a noviembre" tone="negative" icon="users" />
  <MetricCard label="Calificación" value={<span className="text-text-muted">—</span>} caption="Nadie ha calificado esta semana" tone="neutral" icon="star" />
</div>`,
      render: () => (
        <div className="grid gap-4 sm:grid-cols-2">
          <MetricCard label="Cancelaciones" value={19} delta={6} deltaLabel="+6" deltaTone="negative" caption="frente a noviembre" tone="negative" icon="users" />
          <MetricCard label="Calificación" value={<span className="text-text-muted">—</span>} caption="Nadie ha calificado esta semana" tone="neutral" icon="star" />
        </div>
      ),
    },
    {
      id: "delta-pill",
      title: "DeltaPill por su cuenta",
      description:
        "La píldora vale en una tabla o en una cabecera, no solo dentro de la tarjeta. Resuelve sola la flecha y el tono. Una variación de menos de medio punto sale plana y en gris: un +0,2 % de ruido no merece pintarse de verde.",
      layout: "center",
      frameClassName: "min-h-[140px]",
      code: `<div className="flex flex-wrap items-center gap-3">
  <DeltaPill value={3.2} label="+3,2 %" />
  <DeltaPill value={-2.4} label="-2,4 %" />
  <DeltaPill value={0.2} label="Sin cambio" />
  <DeltaPill value={6} tone="negative" label="+6 cancelaciones" />
  <DeltaPill value={8.5} size="md" label="+8,5 %" />
  <DeltaPill value={8.5} size="xs" showIcon={false} label="+8,5 %" />
</div>`,
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <DeltaPill value={3.2} label="+3,2 %" />
          <DeltaPill value={-2.4} label="-2,4 %" />
          <DeltaPill value={0.2} label="Sin cambio" />
          <DeltaPill value={6} tone="negative" label="+6 cancelaciones" />
          <DeltaPill value={8.5} size="md" label="+8,5 %" />
          <DeltaPill value={8.5} size="xs" showIcon={false} label="+8,5 %" />
        </div>
      ),
    },
  ],
  props: [
    { name: "label", type: "string", description: "Qué se mide. Corto: es el título y va truncado a una línea." },
    { name: "value", type: "React.ReactNode", description: "El valor principal. Un número se formatea en es-ES; cualquier otro nodo se pinta tal cual, así que el símbolo y la unidad los pone quien llama. Siempre visible como texto." },
    { name: "delta", type: "number", description: "La variación con signo frente al periodo anterior, en su propia unidad. Si falta, no hay píldora." },
    { name: "deltaLabel", type: "string", description: "El texto de la píldora con su unidad, p. ej. «+3,2 pp». Sin él se formatea `delta` en es-ES." },
    { name: "deltaTone", type: '"positive" | "negative" | "neutral"', description: "Fuerza el tono de la píldora cuando el signo miente: unas cancelaciones que suben son una mala noticia." },
    { name: "caption", type: "string", description: "Una línea apagada bajo el número: sobre qué se calcula o con qué compara." },
    { name: "hint", type: "string", description: "Qué mide exactamente. Monta un icono de información con tooltip junto al título." },
    { name: "tone", type: '"brand" | "positive" | "warning" | "negative" | "neutral"', default: '"brand"', description: "Tiñe el acento vertical, el chip del icono y el gráfico. Sale de `lib/tone`, así que sigue al tema." },
    { name: "icon", type: "IconName", description: "Icono del registro semántico, en un chip al final de la fila del título." },
    { name: "chart", type: "React.ReactNode", description: "Gráfico pequeño. Va envuelto en el color del tono, así que un SVG que dibuje con `currentColor` queda teñido solo; a `EChart` hay que pasarle el color en las opciones." },
    { name: "chartPlacement", type: '"side" | "bottom"', default: '"side"', description: "`side` lo mete junto al número; `bottom` lo corre a sangre por el borde inferior de la tarjeta." },
    { name: "onOpen", type: "() => void", description: "Toda la tarjeta abre su detalle (un cajón): clic, Enter y espacio. Un clic en un botón de dentro (el icono de información) no la abre. Sustituye a envolverla en `OpenTile`." },
    { name: "openLabel", type: "string", default: '"Ver detalle: {label}"', description: "El nombre accesible de la tarjeta que se abre." },
    { name: "half", type: "boolean", default: "false", description: "Va en media pantalla: bajo 1024 px pierde el icono y la gráfica del lado, y la variación baja. La pone `MetricRow`." },
    { name: "data-testid", type: "string", description: "Identificador para pruebas, sobre la tarjeta." },
    { name: "className", type: "string", description: "Clases para la Card." },
    { name: "loading", type: "boolean", default: "false", description: "Mientras llega la cifra: conserva el título y el icono y pone skeleton en el número y el pie." },
  ],
  choose: {
    when: ["Se arma la fila de indicadores de un tablero."],
    instead: [
      { need: "Es un indicador suelto y sencillo", use: "kpi-card" },
      { need: "Son varias cifras en una sola tarjeta", use: "metric-summary" },
    ],
  },
  guidelines: {
    do: [
      "Formatea el valor antes de pasarlo: «82 %», «5,1 h», «1.284». La tarjeta solo formatea si le llega un número pelado.",
      "Elige el tono por lo que significa el dato hoy, no por lo que mide: la misma métrica pasa de positive a warning cuando baja.",
      "Da a cada escala su gráfico. Anillo para un reparto sobre el total, línea a sangre para una serie en el tiempo y medidor para un 0–100 por zonas.",
      "Usa `deltaTone` en las métricas invertidas (inasistencias, cancelaciones, gastos) para que el verde no premie una mala noticia.",
      "Mantén el mismo `chartPlacement` en toda una fila; mezclar `side` y `bottom` descuadra las alturas.",
    ],
    dont: [
      "No dejes el dato clave solo en el gráfico: el número en texto es la información y el gráfico es el contexto.",
      "No pongas un 0 donde todavía no hay medición; baja a `tone=\"neutral\"` con una raya y quita la píldora.",
      "No pases más de cuatro o cinco tarjetas seguidas: a partir de ahí el ojo deja de priorizar.",
      "No tiñas el número con el tono. El color va en el acento, el chip, el gráfico y la píldora; el número se queda neutro.",
    ],
  },
  related: ["kpi-card", "sparkline-chart", "donut-chart", "chart-card", "card"],
  visual: metricCardVisual,
});

// --- Piezas de los ejemplos --------------------------------------------------

/** El pulso completo, para no repetir los tres gráficos en cada render. */
function PulsoRow() {
  const palette = usePalette();
  return (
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
        chart={<MetricRing value={82} color={palette.positive} label="82%" ariaLabel="82 % de ocupación" />}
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
        chart={
          <SparklineChart
            data={INGRESOS}
            height={44}
            trend="positive"
            ariaLabel="Ingresos de lunes a sábado"
          />
        }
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
        chart={<MetricDial value={63} ariaLabel="63 % de los clientes vuelven" />}
      />
    </div>
  );
}

/** La tarjeta del playground, con el gráfico que toque según los controles. */
function PlaygroundCard({
  label,
  value,
  delta,
  deltaLabel,
  caption,
  hint,
  tone,
  icon,
  withChart,
  chartPlacement,
}: {
  label: string;
  value: string;
  delta: number;
  deltaLabel: string;
  caption: string;
  hint: string;
  tone: (typeof TONES)[number];
  icon: (typeof ICONS)[number];
  withChart: boolean;
  chartPlacement: (typeof PLACEMENTS)[number];
}) {
  const palette = usePalette();

  return (
    <MetricCard
      className="w-full max-w-xs"
      label={label}
      value={value}
      delta={delta}
      deltaLabel={deltaLabel || undefined}
      caption={caption || undefined}
      hint={hint || undefined}
      tone={tone}
      icon={icon || undefined}
      chartPlacement={chartPlacement}
      chart={
        withChart ? (
          chartPlacement === "bottom" ? (
            <SparklineChart data={INGRESOS} height={44} trend="positive" ariaLabel={`Tendencia de ${label}`} />
          ) : (
            <MetricRing value={82} color={palette[tone]} label="82%" ariaLabel={`${value} de ${label}`} />
          )
        ) : undefined
      }
    />
  );
}
