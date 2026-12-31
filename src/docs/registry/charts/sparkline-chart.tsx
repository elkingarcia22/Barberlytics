import { SparklineChart } from "@/components/charts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { defineEntry, definePlayground } from "../types";
import { dataSnippet, toSeries } from "./_shared";
import { ThemedChart } from "./themed";
import { sparklineChartVisual } from "./visuals/metricVisuals";

const TRENDS = ["neutral", "positive", "negative"] as const;

const DIAS_30 = Array.from({ length: 30 }, (_, index) => `Día ${index + 1}`);
const CITAS_30 = [
  18, 19, 22, 24, 27, 31, 17, 20, 21, 25, 28, 33, 19, 22, 23, 27, 30, 35, 21, 23, 26, 29, 33, 38, 24, 26, 29, 32, 37, 41,
];
const CITAS_DIARIAS = toSeries(DIAS_30, CITAS_30);
const CITAS_POR_DIA = toSeries(["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"], [18, 22, 24, 27, 34, 41]);

const OCUPACION = [
  { barbero: "Andrés", ocupacion: 86, trend: "positive" as const, serie: [62, 66, 70, 71, 78, 80, 84, 86] },
  { barbero: "Camilo", ocupacion: 69, trend: "positive" as const, serie: [42, 48, 51, 57, 60, 63, 66, 69] },
  { barbero: "Daniela", ocupacion: 51, trend: "negative" as const, serie: [70, 68, 66, 61, 60, 56, 53, 51] },
  { barbero: "Mateo", ocupacion: 74, trend: "neutral" as const, serie: [73, 75, 72, 74, 76, 73, 75, 74] },
  { barbero: "Emilio", ocupacion: 64, trend: "positive" as const, serie: [30, 38, 41, 47, 50, 58, 60, 64] },
];

const SEMANAS = ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6", "Sem 7", "Sem 8"];

const CITAS_SNIPPET = `const citasDiarias = ultimos30Dias.map((dia, i) => ({ label: dia, value: citasPorDia[i] }));`;

const TREND_CLASS: Record<(typeof TRENDS)[number], string> = {
  positive: "text-status-positive",
  negative: "text-status-negative",
  neutral: "text-muted-foreground",
};

export const sparklineChartEntry = defineEntry({
  id: "sparkline-chart",
  name: "SparklineChart",
  group: "charts",
  description:
    "Línea ultracompacta sin ejes, leyenda ni cuadrícula, pensada para acompañar un número. Va dentro de un KpiCard, en una celda de tabla o al lado de un texto. Nunca es la única fuente de información y, en esta docs, se remonta al cambiar de tema para tomar el color de --color-brand.",
  importPath: 'import { SparklineChart } from "@/components/charts"',
  sourcePath: "src/components/charts/SparklineChart.tsx",
  status: "stable",
  tags: ["echarts", "inline"],
  playground: definePlayground({
    controls: {
      height: { type: "number", label: "height (px)", default: 40, min: 16, max: 96, step: 4 },
      trend: { type: "select", options: TRENDS, default: "neutral" },
      showTooltip: { type: "boolean", default: false },
      loading: { type: "boolean", default: false },
    },
    layout: "stretch",
    render: ({ height, trend, showTooltip, loading }) => (
      <ThemedChart>
        <div className="mx-auto w-full max-w-sm rounded-xl border border-border/60 bg-surface p-4">
          <p className="text-xs text-muted-foreground">Citas por día · últimos 30 días</p>
          <p className="mb-2 text-2xl font-bold tabular-nums text-text-primary">41</p>
          <SparklineChart data={CITAS_DIARIAS} height={height} trend={trend as (typeof TRENDS)[number]} showTooltip={showTooltip} loading={loading} ariaLabel="Citas por día, últimos 30 días" />
        </div>
      </ThemedChart>
    ),
    code: ({ height, trend, showTooltip, loading }) => `${CITAS_SNIPPET}

<SparklineChart
  data={citasDiarias}
  height={${height}}
  trend="${trend}"${showTooltip ? "\n  showTooltip" : ""}${loading ? "\n  loading" : ""}
  ariaLabel="Citas por día, últimos 30 días"
/>`,
  }),
  examples: [
    {
      id: "inline",
      title: "Junto a un valor",
      description: "El patrón base: número grande, etiqueta y la línea como contexto. El área bajo la curva sube al 15 % de opacidad cuando hay `trend`.",
      layout: "stretch",
      frameClassName: "min-h-[140px]",
      code: `<div className="flex items-center gap-6">
  <div>
    <p className="text-xs text-muted-foreground">Citas de la semana</p>
    <p className="text-2xl font-bold tabular-nums">166 <span className="text-sm font-medium text-status-positive">+12</span></p>
  </div>
  <div className="w-40">
    <SparklineChart data={citasPorDia} height={32} trend="positive" ariaLabel="Citas por día" />
  </div>
</div>`,
      render: () => (
        <ThemedChart>
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <p className="text-xs text-muted-foreground">Citas de la semana</p>
              <p className="text-2xl font-bold tabular-nums text-text-primary">
                166 <span className="text-sm font-medium text-status-positive">+12</span>
              </p>
            </div>
            <div className="w-40">
              <SparklineChart data={CITAS_POR_DIA} height={32} trend="positive" ariaLabel="Citas por día" />
            </div>
          </div>
        </ThemedChart>
      ),
    },
    {
      id: "table",
      title: "En filas de tabla",
      description: "Una columna de tendencia por barbero. Fija el ancho de la celda: el sparkline ocupa el 100 % del contenedor.",
      layout: "stretch",
      frameClassName: "min-h-[240px]",
      code: `<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Barbero</TableHead>
      <TableHead className="text-right">Ocupación</TableHead>
      <TableHead className="w-36">Últimas 8 semanas</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {ocupacion.map((row) => (
      <TableRow key={row.barbero}>
        <TableCell>{row.barbero}</TableCell>
        <TableCell className="text-right tabular-nums">{row.ocupacion} %</TableCell>
        <TableCell>
          <SparklineChart data={row.serie} height={24} trend={row.trend} ariaLabel={\`Tendencia de \${row.barbero}\`} />
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>`,
      render: () => (
        <ThemedChart>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Barbero</TableHead>
                <TableHead className="text-right">Ocupación</TableHead>
                <TableHead className="w-36">Últimas 8 semanas</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {OCUPACION.map((row) => (
                <TableRow key={row.barbero}>
                  <TableCell>{row.barbero}</TableCell>
                  <TableCell className={cn("text-right font-medium tabular-nums", TREND_CLASS[row.trend])}>{row.ocupacion} %</TableCell>
                  <TableCell>
                    <SparklineChart data={toSeries(SEMANAS, row.serie)} height={24} trend={row.trend} ariaLabel={`Tendencia de ${row.barbero}`} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ThemedChart>
      ),
    },
    {
      id: "tooltip",
      title: "Con tooltip",
      description: "`showTooltip` activa el tooltip de eje: útil cuando el sparkline es más alto y hay espacio para leer valores.",
      layout: "stretch",
      frameClassName: "min-h-[140px]",
      code: `${dataSnippet("serie", toSeries(SEMANAS, OCUPACION[0].serie))}

<SparklineChart data={serie} height={64} trend="positive" showTooltip ariaLabel="Ocupación semanal de Andrés" />`,
      render: () => (
        <ThemedChart>
          <SparklineChart data={toSeries(SEMANAS, OCUPACION[0].serie)} height={64} trend="positive" showTooltip ariaLabel="Ocupación semanal de Andrés" />
        </ThemedChart>
      ),
    },
  ],
  props: [
    { name: "data", type: "SparklineDatum[]", description: "Arreglo de `{ label, value }`. Las etiquetas solo se ven en el tooltip." },
    { name: "height", type: "number | string", default: "32", description: "Alto del lienzo. El ancho siempre es el 100 % del contenedor." },
    { name: "trend", type: '"positive" | "negative" | "neutral"', description: "Intención semántica. Sube la opacidad del área a 0.15; el color de la línea sigue saliendo del tema." },
    { name: "showTooltip", type: "boolean", default: "false", description: "Activa el tooltip de eje al pasar el cursor." },
    { name: "loading", type: "boolean", default: "false", description: "Overlay con Skeleton." },
    { name: "empty", type: "boolean", default: "false", description: "Overlay con estado vacío. A alturas pequeñas queda recortado: prefiere ocultar el sparkline." },
    { name: "ariaLabel", type: "string", default: '"Sparkline chart"', description: "Etiqueta del region role=\"img\". Escríbela en español y con contexto." },
    { name: "summary", type: "React.ReactNode", description: "Resumen sr-only con los valores." },
    { name: "rolling", type: "number", default: "0", description: "Media móvil centrada de N puntos. Úsala en series diarias con días en cero (cerrado): sin ella la línea se parte en dientes." },
    { name: "className", type: "string", description: "Clases para el contenedor flex externo." },
  ],
  choose: {
    when: ["Un número necesita su tendencia al lado, en pequeño."],
    instead: [
      { need: "Hay que leer valores o fechas", use: "line-chart" },
      { need: "Falta la tarjeta con el número", use: "kpi-card" },
    ],
  },
  guidelines: {
    do: [
      "Acompáñalo siempre de un número o etiqueta visible: la línea sola no informa.",
      "Dale un contenedor con ancho definido (una celda, un `w-40`); si no, no hay nada que medir.",
      "Usa entre 8 y 60 puntos; con menos parece un garabato y con más el detalle se pierde.",
    ],
    dont: [
      "No pongas `empty` a 24 px de alto: el EmptyState no cabe. Oculta el componente en su lugar.",
      "No lo uses como gráfico principal de una tarjeta; para eso está LineChart.",
    ],
  },
  related: ["kpi-card", "line-chart", "area-chart", "echart"],
  visual: sparklineChartVisual,
});
