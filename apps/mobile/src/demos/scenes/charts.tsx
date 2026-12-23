import * as React from "react";
import { View } from "react-native";

import type { ChartSpec } from "@/lib/charts/spec";
import { AreaChart, BarChart, BarList, CartesianChart, ChartCard, ChartLegend, ChartShell, CompositionDonut, DeltaPill, DistributionBar, formatNumber, HeatmapChart, MetricCard, SegmentDonut, SparklineChart, useChartColors, WaffleChart, type SparklineChartProps, type SparklineDatum } from "~/vaho/charts";
import { Card, ProgressRing } from "~/vaho/data-display";
import { Progress, toast } from "~/vaho/feedback";
import { ListItem } from "~/vaho/lists";
import { Menu } from "~/vaho/overlays";
import { Heading, Text } from "~/vaho/typography";

import { Live } from "../Live";
import { say } from "../samples";
import { defineScenes } from "./types";

const miles = (value: number) => `$${formatNumber(value)} mil`;
const millones = (value: number) => `$${formatNumber(value)} M`;
const percent = (value: number) => `${value} %`;

const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const SEMANA = [...DAYS, "Dom"];
const CITAS_POR_DIA = [
  { label: "Lun", value: 18 },
  { label: "Mar", value: 22 },
  { label: "Mié", value: 24 },
  { label: "Jue", value: 27 },
  { label: "Vie", value: 34 },
  { label: "Sáb", value: 41 },
];
const CITAS_POR_BARBERO = [
  { id: "mateo", label: "Mateo", value: 42 },
  { id: "daniela", label: "Daniela", value: 38 },
  { id: "camilo", label: "Camilo", value: 31 },
  { id: "julian", label: "Julián", value: 27 },
  { id: "andres", label: "Andrés", value: 19 },
];
const BARBEROS_CON_AVISO = [
  { id: "mateo", label: "Mateo", value: 42 },
  { id: "daniela", label: "Daniela", value: 38 },
  { id: "camilo", label: "Camilo", value: 31 },
  { id: "julian", label: "Julián", value: 27 },
  { id: "andres", label: "Andrés", value: 19, tone: "warning" },
] as const;
const SERVICIOS = [
  { id: "corte", label: "Corte clásico", value: 64 },
  { id: "corte-barba", label: "Corte + barba", value: 48 },
  { id: "fade", label: "Fade", value: 37 },
  { id: "barba", label: "Barba", value: 29 },
  { id: "cejas", label: "Cejas", value: 12 },
];
/** En miles de pesos. */
const INGRESOS_POR_DIA = [
  { label: "Lun", value: 820 },
  { label: "Mar", value: 940 },
  { label: "Mié", value: 1010 },
  { label: "Jue", value: 1180 },
  { label: "Vie", value: 1560 },
  { label: "Sáb", value: 1890 },
];
const INGRESOS_ACUMULADOS = [
  { label: "Lun", value: 820 },
  { label: "Mar", value: 1760 },
  { label: "Mié", value: 2770 },
  { label: "Jue", value: 3950 },
  { label: "Vie", value: 5510 },
  { label: "Sáb", value: 7400 },
];
/** En millones de pesos. */
const INGRESOS_POR_MES = [
  { label: "Jul", value: 18.4 },
  { label: "Ago", value: 19.1 },
  { label: "Sep", value: 20.6 },
  { label: "Oct", value: 21.3 },
  { label: "Nov", value: 22.8 },
  { label: "Dic", value: 24.5 },
];
const CITAS_DEL_ANIO = [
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

const CITAS: ChartSpec = {
  categories: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
  series: [{ id: "citas", label: "Citas", kind: "bar", values: [18, 22, 24, 27, 34, 41] }],
  summary: "El sábado fue el día más lleno: 41 citas",
};
const ANIO_AREA: ChartSpec = {
  categories: CITAS_DEL_ANIO.map((item) => item.label),
  series: [{ id: "citas", label: "Citas", kind: "area", values: CITAS_DEL_ANIO.map((item) => item.value) }],
  summary: "Van 3.820 citas en el año",
};
const ANIO_LINEA: ChartSpec = {
  categories: CITAS_DEL_ANIO.map((item) => item.label),
  series: [{ id: "citas", label: "Citas", kind: "line", values: CITAS_DEL_ANIO.map((item) => item.value) }],
  summary: "El ritmo no bajó en ningún mes",
};

/** Dos semanas con los domingos cerrados. */
const CITAS_14_DIAS = [22, 24, 27, 31, 38, 0, 19, 23, 26, 29, 35, 42, 0, 21].map((value, index) => ({ label: String(index + 1), value }));
const EQUIPO = [
  { name: "Andrés", occupancy: "86 %", tone: "positive", trend: [62, 66, 70, 71, 78, 80, 84, 86] },
  { name: "Mateo", occupancy: "74 %", tone: "neutral", trend: [73, 75, 72, 74, 76, 73, 75, 74] },
  { name: "Daniela", occupancy: "51 %", tone: "negative", trend: [70, 68, 66, 61, 60, 56, 53, 51] },
] as const;

const HORAS = ["9 a. m.", "11 a. m.", "1 p. m.", "3 p. m.", "5 p. m.", "7 p. m."];
/** Una fila por hora, de lunes a sábado. */
const SILLAS_OCUPADAS = [
  [40, 35, 45, 50, 60, 85],
  [55, 50, 60, 65, 75, 95],
  [60, 45, 55, 60, 70, 90],
  [70, 65, 75, 80, 90, 100],
  [85, 80, 90, 95, 100, 100],
  [95, 90, 98, 100, 100, 92],
].flatMap((row, index) => row.map((value, day) => ({ x: DAYS[day], y: HORAS[index], value })));

const FRANJAS_DE_CITAS = ["8–10", "10–12", "12–2", "2–4", "4–6"];
const CITAS_POR_FRANJA = [
  [3, 2, 4, 5, 7, 11],
  [5, 4, 6, 7, 9, 14],
  [3, 4, 3, 4, 6, 12],
  [4, 3, 5, 6, 10, 13],
  [6, 5, 8, 9, 15, 10],
].flatMap((row, index) => row.map((value, day) => ({ x: DAYS[day], y: FRANJAS_DE_CITAS[index], value })));
const BARBEROS = ["Andrés", "Mateo", "Julián", "Daniela"];
const OCUPACION = [
  [58, 52, 66, 74, 91, 98],
  [49, 55, 61, 70, 84, 95],
  [38, 41, 52, 57, 73, 88],
  [22, 30, 35, 44, 60, 79],
].flatMap((row, index) => row.map((value, day) => ({ x: DAYS[day], y: BARBEROS[index], value })));

const CITAS_DE_DICIEMBRE = [
  { id: "done", label: "Atendidas", value: 412 },
  { id: "cancelled", label: "Canceladas", value: 38 },
  { id: "missed", label: "No-show", value: 17, tone: "negative" },
] as const;
/** Cuentas cobradas con cada una. */
const PAGOS = [
  { id: "card", label: "Tarjeta", value: 46 },
  { id: "cash", label: "Efectivo", value: 31 },
  { id: "transfer", label: "Transferencia", value: 18 },
  { id: "balance", label: "Saldo a favor", value: 5 },
];
const RECOMIENDAN = [
  { id: "yes", label: "Nos recomiendan", value: 58 },
  { id: "maybe", label: "Les da igual", value: 24 },
  { id: "no", label: "No lo harían", value: 18, tone: "negative" },
] as const;
const SERVICIOS_CON_IMPORTE = [
  { id: "corte", label: "Corte clásico", value: 64, meta: "$2,2 M" },
  { id: "corte-barba", label: "Corte + barba", value: 48, meta: "$2,6 M" },
  { id: "fade", label: "Fade", value: 37, meta: "$1,4 M" },
  { id: "barba", label: "Barba", value: 29, meta: "$0,7 M" },
  { id: "cejas", label: "Cejas", value: 12, meta: "$0,1 M" },
];
/** En millones de pesos. */
const INGRESO = [
  { id: "services", label: "Servicios", value: 20.1 },
  { id: "products", label: "Productos", value: 2.2 },
  { id: "tips", label: "Propinas", value: 2.2 },
];
const BARBEROS_DE_HOY = [
  { id: "andres", label: "Andrés", value: 9 },
  { id: "mateo", label: "Mateo", value: 8 },
  { id: "daniela", label: "Daniela", value: 5 },
];
const CANALES = [
  { id: "online", label: "Reserva en línea", value: 58 },
  { id: "phone", label: "Por teléfono", value: 27 },
  { id: "walkin", label: "Sin cita", value: 15 },
];
const HORARIOS = [
  { id: "morning", label: "Mañana", hint: "9–12", value: 31 },
  { id: "afternoon", label: "Tarde", hint: "12–5", value: 46 },
  { id: "night", label: "Noche", hint: "5–8", value: 23 },
];

/** La clientela, con los colores del tema: los mismos para la gráfica y su leyenda. */
function useClientela() {
  const { gold, tones } = useChartColors();
  return [
    { id: "ok", label: "Al día", value: 142, color: gold[1] },
    { id: "due", label: "Le toca", value: 48, color: gold[0] },
    { id: "late", label: "Tarde", value: 31, color: gold[2] },
    { id: "lost", label: "Perdido", value: 22, color: tones.negative },
  ];
}

/** Las reseñas del mes, de cien. */
function useResenas() {
  const { gold, tones } = useChartColors();
  return [
    { id: "positive", label: "Positivas", value: 72, color: gold[0] },
    { id: "mixed", label: "De los dos", value: 12, color: gold[2] },
    { id: "negative", label: "Negativas", value: 16, color: tones.negative },
  ];
}

/** En qué etapa va cada cliente. */
function useEtapas() {
  const { gold, tones } = useChartColors();
  return [
    { id: "ok", label: "Al día", value: 68, color: gold[1] },
    { id: "late", label: "Va tarde", value: 31, color: gold[0] },
    { id: "lost", label: "Se perdió", value: 12, color: tones.negative },
  ];
}

/** Cómo suenan los comentarios. */
function useComentarios() {
  const { gold, tones } = useChartColors();
  return [
    { id: "positive", label: "Positivos", value: 72, color: gold[0] },
    { id: "mixed", label: "De los dos", value: 12, color: gold[1] },
    { id: "negative", label: "Negativos", value: 16, color: tones.negative },
  ];
}

// MetricCard

function HalfRingMetric() {
  const { gold, grid } = useChartColors();
  const parts = [{ id: "score", value: 88, color: gold[0] }, { id: "rest", value: 12, color: grid }];
  return <MetricCard label="Satisfacción" value={88} delta={2} deltaLabel="+2" icon="star" chart={<SegmentDonut half size={96} thickness={10} segments={parts} />} />;
}

// SparklineChart

/** La línea con su dato escrito encima: al tocarla o arrastrar, dice el de ese punto. */
function TouchSparkline({ rest, formatValue = formatNumber, ...chart }: Omit<SparklineChartProps, "onPointChange" | "label"> & { rest: string }) {
  const [point, setPoint] = React.useState<SparklineDatum | null>(null);
  return (
    <View className="gap-2">
      <Text size="sm" tone={point ? "default" : "secondary"} tabular>{point ? `${point.label} · ${formatValue(point.value)}` : rest}</Text>
      <SparklineChart {...chart} formatValue={formatValue} label={rest} onPointChange={setPoint} />
    </View>
  );
}

// SegmentDonut

interface DonutPart {
  id: string;
  label: string;
  value: number;
  color: string;
}

/** El anillo con su cifra en el centro: al tocar una porción, dice la suya. */
function TouchDonut({ parts, center, caption, start = null, size, thickness, half }: { parts: readonly DonutPart[]; center?: string; caption?: string; start?: string | null; size?: number; thickness?: number; half?: boolean }) {
  const [focus, setFocus] = React.useState<string | null>(start);
  const shown = parts.find((part) => part.id === focus);
  const value = shown ? String(shown.value) : center;
  const label = shown?.label ?? caption;
  return (
    <SegmentDonut segments={parts} size={size} thickness={thickness} half={half} focusId={focus} onFocusChange={setFocus}>
      {value ? <Text size={half || size ? "lg" : "xl"} weight="bold" tabular>{value}</Text> : null}
      {label && !size ? <Text variant="caption" numberOfLines={1}>{label}</Text> : null}
    </SegmentDonut>
  );
}

function FullDonut() {
  return <TouchDonut parts={useClientela()} center="243" />;
}

function HalfDonut() {
  const { gold, grid } = useChartColors();
  return <TouchDonut half center="34/41" parts={[{ id: "done", label: "Resueltos", value: 34, color: gold[0] }, { id: "left", label: "Por resolver", value: 7, color: grid }]} />;
}

function FocusedDonut() {
  return <TouchDonut parts={useClientela()} start="lost" center="243" />;
}

function ThinDonut() {
  return <TouchDonut parts={useResenas()} size={96} thickness={8} />;
}

function RestDonut() {
  return <TouchDonut parts={useClientela()} center="243" caption="clientes" />;
}

function DueDonut() {
  return <TouchDonut parts={useClientela()} start="due" center="243" caption="clientes" />;
}

function DonutWithLegend() {
  const clientela = useClientela();
  const [focus, setFocus] = React.useState<string | null>(null);
  const shown = clientela.find((part) => part.id === focus);
  return (
    <View className="gap-4">
      <View className="items-center">
        <SegmentDonut segments={clientela} focusId={focus} onFocusChange={setFocus}>
          <Text size="xl" weight="bold" tabular>{shown?.value ?? 243}</Text>
          <Text variant="caption">{shown?.label ?? "clientes"}</Text>
        </SegmentDonut>
      </View>
      <ChartLegend items={clientela.map((part) => ({ ...part, value: String(part.value) }))} focusId={focus} onFocusChange={setFocus} />
    </View>
  );
}

function SinglePartDonut() {
  const { gold } = useChartColors();
  return <TouchDonut center="41" caption="al día" parts={[{ id: "ok", label: "Al día", value: 41, color: gold[0] }]} />;
}

function EmptyDonut() {
  const { gold } = useChartColors();
  return (
    <SegmentDonut segments={[{ id: "ok", value: 0, color: gold[0] }]}>
      <Text size="xl" weight="bold" tabular>0</Text>
      <Text variant="caption">clientes</Text>
    </SegmentDonut>
  );
}

// WaffleChart

/** La cuadrícula con su dato escrito debajo: al tocar una parte, dice cuál es y cuánto pesa. */
function TouchWaffle({ start = null, side, size }: { start?: string | null; side?: number; size?: number }) {
  const resenas = useResenas();
  const [focus, setFocus] = React.useState<string | null>(start);
  const shown = resenas.find((part) => part.id === focus);
  return (
    <View className="items-center gap-2">
      <WaffleChart segments={resenas} side={side} size={size} focusId={focus} onFocusChange={setFocus} />
      <Text variant="caption" tabular>{shown ? `${shown.label} · ${shown.value} %` : "Reseñas del mes"}</Text>
    </View>
  );
}

function HundredWaffle() {
  return <TouchWaffle />;
}

function CoarseWaffle() {
  return <TouchWaffle side={5} size={88} />;
}

function FocusedWaffle() {
  return <TouchWaffle start="negative" />;
}

function WaffleWithLegend() {
  const resenas = useResenas();
  const [focus, setFocus] = React.useState<string | null>(null);
  return (
    <View className="gap-4">
      <View className="items-center">
        <WaffleChart segments={resenas} focusId={focus} onFocusChange={setFocus} />
      </View>
      <ChartLegend items={resenas.map((part) => ({ ...part, value: `${part.value} %` }))} focusId={focus} onFocusChange={setFocus} />
    </View>
  );
}

// ChartLegend

function StackedLegend() {
  const etapas = useEtapas();
  return <ChartLegend items={etapas.map((part) => ({ ...part, value: String(part.value) }))} onSelect={() => toast("Abre su detalle")} />;
}

function FilterLegend() {
  const etapas = useEtapas();
  const [active, setActive] = React.useState<string | null>("late");
  return (
    <ChartLegend
      accessibilityLabel="Clientes por etapa"
      items={etapas.map((part) => ({ ...part, value: String(part.value) }))}
      selectedId={active}
      onSelect={(id) => setActive(id === active ? null : id)}
    />
  );
}

function ReadOnlyLegend() {
  const etapas = useEtapas();
  return <ChartLegend items={etapas.map((part) => ({ ...part, value: String(part.value) }))} />;
}

function LegendUnderDonut() {
  const etapas = useEtapas();
  const [focus, setFocus] = React.useState<string | null>("late");
  return (
    <View className="gap-4">
      <View className="items-center">
        <SegmentDonut segments={etapas} focusId={focus} onFocusChange={setFocus}>
          <Text size="xl" weight="bold" tabular>111</Text>
        </SegmentDonut>
      </View>
      <ChartLegend items={etapas.map((part) => ({ ...part, value: String(part.value) }))} focusId={focus} onFocusChange={setFocus} onSelect={() => toast("Abre su detalle")} />
    </View>
  );
}

function LegendWithZero() {
  const { gold, tones } = useChartColors();
  return (
    <ChartLegend
      items={[
        { id: "ok", label: "Al día", value: "68", color: gold[1] },
        { id: "late", label: "Va tarde", value: "31", color: gold[0] },
        { id: "lost", label: "Se perdió", value: "0", color: tones.negative, disabled: true },
      ]}
      onSelect={() => toast("Abre su detalle")}
    />
  );
}

function LegendWithPercent() {
  const comentarios = useComentarios();
  return <ChartLegend items={comentarios.map((part) => ({ ...part, value: `${part.value} %`, hint: `· ${part.value * 2}` }))} />;
}

function FocusedLegend() {
  const etapas = useEtapas();
  const [focus, setFocus] = React.useState<string | null>("late");
  return <ChartLegend items={etapas.map((part) => ({ ...part, value: String(part.value) }))} focusId={focus} onFocusChange={setFocus} onSelect={() => toast("Abre su detalle")} />;
}

function FilteringLegend() {
  const etapas = useEtapas();
  return <Live start="lost">{(value, setValue) => <ChartLegend items={etapas.map((part) => ({ ...part, value: String(part.value) }))} selectedId={value} onSelect={setValue} />}</Live>;
}

function DisabledLegend() {
  const { tones } = useChartColors();
  return <ChartLegend items={[{ id: "lost", label: "Se perdió", value: "0", color: tones.negative, disabled: true }]} onSelect={say("Abre su detalle")} />;
}

export const CHARTS_SCENES = defineScenes({
  "chart-shell": {
    tipos: {
      option: { label: "Con su gráfica", note: "La gráfica va dentro: CartesianChart con sus datos.", render: () => <ChartShell><CartesianChart spec={CITAS} /></ChartShell> },
      footer: { note: "footer debajo de la gráfica: la fuente o la fecha de corte.", render: () => <ChartShell footer="Corte: hoy 6:00 p. m."><CartesianChart spec={CITAS} /></ChartShell> },
      children: {
        note: "Cualquier otra pieza, con los mismos estados.",
        render: () => (
          <ChartShell>
            <View className="flex-row items-center justify-between gap-3">
              <Text>Meta de la semana</Text>
              <Text weight="semibold" tabular>74 %</Text>
            </View>
            <Progress value={74} label="Meta de la semana" />
          </ChartShell>
        ),
      },
    },
    casos: {
      "with-summary": {
        label: "Con titular",
        note: "El summary va escrito encima y es lo primero que dice el lector de pantalla.",
        render: () => (
          <ChartShell>
            <CartesianChart
              spec={{
                categories: ["Mateo", "Daniela", "Camilo", "Julián", "Andrés"],
                series: [{ id: "citas", label: "Citas", kind: "bar", values: [42, 38, 31, 27, 19] }],
                summary: "Mateo atendió más que nadie: 42 citas",
              }}
            />
          </ChartShell>
        ),
      },
      error: {
        note: "Si hay error, gana sobre loading y empty. Con onRetry sale el botón para volver a pedir los datos.",
        render: () => <ChartShell error="No hay conexión con los informes." onRetry={() => toast("Vuelve a pedir los datos")} />,
      },
      "custom-children": {
        note: "ChartShell aporta los estados y el pie. Dentro va lo que haga falta.",
        render: () => (
          <ChartShell footer="Ocupación de la semana, por barbero">
            <View className="gap-1"><Text size="sm">Andrés · 86 %</Text><Progress value={86} label="Andrés" /></View>
            <View className="gap-1"><Text size="sm">Mateo · 74 %</Text><Progress value={74} label="Mateo" /></View>
            <View className="gap-1"><Text size="sm">Daniela · 51 %</Text><Progress value={51} label="Daniela" /></View>
          </ChartShell>
        ),
      },
    },
    estados: {
      data: { render: () => <ChartShell><CartesianChart spec={CITAS} /></ChartShell> },
      loading: { render: () => <ChartShell loading /> },
      empty: { render: () => <ChartShell empty emptyLabel="Este mes la sucursal estuvo cerrada" /> },
      error: { note: "error dice qué falló, en palabras.", render: () => <ChartShell error="No se pudo traer el reporte de la sucursal. Inténtalo de nuevo en un momento." onRetry={say("Vuelve a pedir los datos")} /> },
    },
  },
  "chart-card": {
    tipos: {
      title: { note: "title es obligatorio: también nombra la tarjeta para el lector.", render: () => <ChartCard title="Citas por día" spec={CITAS} /> },
      meta: { render: () => <ChartCard meta="Sucursal Centro" title="Citas por día" spec={CITAS} /> },
      actions: {
        note: "actions a la derecha: un menú con lo secundario.",
        render: () => (
          <ChartCard
            title="Citas por día"
            spec={CITAS}
            actions={<Menu items={[{ id: "download", label: "Descargar" }]} onSelect={() => toast("Descarga las cifras")} />}
          />
        ),
      },
      children: {
        note: "children para otra pieza con la misma cabecera.",
        render: () => (
          <ChartCard title="Meta de la semana">
            <View className="flex-row items-center justify-between gap-3">
              <Text>Meta de la semana</Text>
              <Text weight="semibold" tabular>74 %</Text>
            </View>
            <Progress value={74} label="Meta de la semana" />
          </ChartCard>
        ),
      },
    },
    casos: {
      "full-header": {
        note: "Antetítulo, título, descripción, menú y pie. El periodo se cambia en la pantalla, no en la tarjeta.",
        render: () => (
          <ChartCard
            meta="Sucursal Centro"
            title="Citas por día"
            description="Semana del 14 al 19 de dic"
            spec={CITAS}
            actions={<Menu items={[{ id: "download", label: "Descargar" }, { id: "share", label: "Compartir" }]} onSelect={() => toast("Prepara el archivo")} />}
            footer="Solo citas atendidas."
          />
        ),
      },
      "custom-children": {
        note: "Los hijos reemplazan a la gráfica: sirve la misma cabecera para una lista.",
        render: () => (
          <ChartCard title="Los que más atienden" description="Citas de hoy">
            <BarList items={BARBEROS_DE_HOY} unit="citas" />
          </ChartCard>
        ),
      },
    },
    estados: {
      data: { render: () => <ChartCard title="Citas por día" spec={CITAS} /> },
      loading: { render: () => <ChartCard title="Citas por día" loading loadingShape="bar" /> },
      empty: { render: () => <ChartCard title="Citas por día" empty emptyLabel="Sin citas esta semana" /> },
      error: { render: () => <ChartCard title="Citas por día" error="No se pudo traer el reporte de la sucursal. Inténtalo de nuevo en un momento." onRetry={say("Vuelve a pedir los datos")} /> },
    },
  },
  "bar-chart": {
    tipos: {
      vertical: { render: () => <BarChart title="Citas por día" seriesName="Citas" data={CITAS_POR_DIA} /> },
      horizontal: { note: "Para un ranking. Con nombres largos se acuesta sola.", render: () => <BarChart horizontal title="Citas por barbero" seriesName="Citas" data={CITAS_POR_BARBERO} /> },
      actions: {
        note: "actions a la derecha del título: un menú con lo secundario.",
        render: () => (
          <BarChart
            title="Servicios del mes"
            seriesName="Pedidos"
            data={SERVICIOS}
            actions={<Menu items={[{ id: "download", label: "Descargar" }]} onSelect={() => toast("Descarga las cifras")} />}
          />
        ),
      },
    },
    casos: {
      vertical: {
        note: "Toca o arrastra sobre las barras: el valor se lee arriba, donde no lo tapa el dedo.",
        render: () => <BarChart title="Citas de la semana" description="Del 14 al 19 de diciembre" seriesName="Citas" data={CITAS_POR_DIA} />,
      },
      horizontal: {
        note: "Los nombres largos van encima de su barra. Ordena los datos antes de pasarlos: la pieza no los reordena.",
        render: () => <BarChart title="Servicios de diciembre" description="De más a menos pedido" seriesName="Citas" data={SERVICIOS} />,
      },
      "with-actions": {
        label: "Con acciones, pie y titular",
        note: "El summary va escrito encima de las barras y también lo dice el lector de pantalla.",
        render: () => (
          <BarChart
            title="Citas de la semana"
            seriesName="Citas"
            data={CITAS_POR_DIA}
            summary="El sábado llegó casi el doble que el martes"
            actions={<Menu items={[{ id: "download", label: "Descargar" }]} onSelect={() => toast("Descarga las cifras")} />}
            footer="Fuente: citas cobradas hasta el 19 de diciembre"
          />
        ),
      },
    },
    estados: {
      data: { note: "Las barras con su titular encima.", render: () => <BarChart title="Citas por día" seriesName="Citas" data={CITAS_POR_DIA} /> },
      loading: { render: () => <BarChart title="Citas por día" seriesName="Citas" data={[]} loading /> },
      empty: { render: () => <BarChart title="Citas por día" seriesName="Citas" data={[]} emptyLabel="Sin citas esta semana" /> },
      error: { render: () => <BarChart title="Citas por día" seriesName="Citas" data={[]} error="No se pudo traer el reporte de la sucursal. Inténtalo de nuevo en un momento." onRetry={say("Vuelve a pedir los datos")} /> },
    },
  },
  "area-chart": {
    tipos: {
      cumulative: { render: () => <AreaChart title="Ingresos acumulados" seriesName="Miles de pesos" data={INGRESOS_ACUMULADOS} /> },
      daily: { render: () => <AreaChart title="Ingresos por día" seriesName="Miles de pesos" data={INGRESOS_POR_DIA} /> },
      straight: { skip: "En la app la línea siempre va suavizada, sin pasarse de ningún dato." },
    },
    casos: {
      cumulative: { render: () => <AreaChart title="Citas acumuladas" description="Suma de enero a diciembre" seriesName="Citas" data={CITAS_DEL_ANIO} /> },
      weekly: {
        label: "Volumen semanal",
        note: "El domingo la sucursal no abre: un día sin dato corta el área, no baja a cero.",
        render: () => <AreaChart title="Ingresos de la semana" description="Del 14 al 20 de diciembre" seriesName="Ingresos" data={[...INGRESOS_POR_DIA, { label: "Dom", value: null }]} summary="El sábado entró más que ningún día" formatValue={miles} />,
      },
      "vs-line": {
        note: "Los mismos datos. El área subraya cuánto se acumuló; la línea, la forma del cambio.",
        render: () => (
          <View className="gap-4">
            <ChartCard title="Como área" spec={ANIO_AREA} height={160} />
            <ChartCard title="Como línea" spec={ANIO_LINEA} height={160} />
          </View>
        ),
      },
    },
    estados: {
      data: { note: "El área con su titular encima.", render: () => <AreaChart title="Ingresos por mes" seriesName="Ingresos (M)" data={INGRESOS_POR_MES} /> },
      loading: { render: () => <AreaChart title="Ingresos por mes" seriesName="Ingresos (M)" data={[]} loading /> },
      empty: { note: "Sin ingresos en el periodo, un aviso en lugar de ejes vacíos.", render: () => <AreaChart title="Ingresos por mes" seriesName="Ingresos (M)" data={[]} /> },
      error: { render: () => <AreaChart title="Ingresos por mes" seriesName="Ingresos (M)" data={[]} error="No se pudo traer el reporte de la sucursal. Inténtalo de nuevo en un momento." onRetry={say("Vuelve a pedir los datos")} /> },
    },
  },
  "sparkline-chart": {
    tipos: {
      trend: { note: "La línea con su relleno que se desvanece. tone le da el color. Tócala: onPointChange dice qué punto es.", render: () => <TouchSparkline rest="Ingresos por mes" data={INGRESOS_POR_MES} tone="positive" formatValue={millones} /> },
      neutral: { note: "tone=\"neutral\": contexto, sin juicio.", render: () => <TouchSparkline rest="Citas por día" data={CITAS_POR_DIA} tone="neutral" /> },
      rolling: { render: () => <TouchSparkline rest="Citas de dos semanas" data={CITAS_14_DIAS} rolling={3} /> },
      raw: { render: () => <TouchSparkline rest="Citas de dos semanas" data={CITAS_14_DIAS} /> },
    },
    casos: {
      inline: {
        note: "Lo más común: la cifra en grande y la línea al lado. Al tocar la línea, la tarjeta escribe el dato de ese día.",
        render: () => <MetricCard label="Citas de la semana" value={166} delta={12} deltaLabel="+12" chart={<SparklineChart data={CITAS_POR_DIA} width={112} tone="positive" />} />,
      },
      table: {
        label: "En filas de una lista",
        note: "Una tendencia por barbero. Con width fijo, todas las líneas miden lo mismo.",
        render: () => (
          <View>
            {EQUIPO.map(({ name, occupancy, tone, trend }) => (
              <ListItem
                key={name}
                title={name}
                description={`Ocupación: ${occupancy}`}
                actions={<SparklineChart width={96} height={24} tone={tone} data={trend.map((value, week) => ({ label: `Sem ${week + 1}`, value }))} />}
              />
            ))}
          </View>
        ),
      },
      tooltip: { skip: "En la app no hay globo: al tocar la línea, el dato se escribe en la tarjeta o donde diga onPointChange." },
    },
    estados: {
      data: { render: () => <TouchSparkline rest="Ingresos por mes" data={INGRESOS_POR_MES} formatValue={millones} /> },
      tooltip: { skip: "Con el dedo no hay «encima»: se toca, y el dato se escribe al lado." },
      loading: { render: () => <SparklineChart data={[]} loading /> },
      empty: {
        note: "Con menos de dos puntos no se pinta: lo dice la tarjeta.",
        render: () => <MetricCard label="Citas de la semana" value={null} caption="Todavía no hay citas" chart={<SparklineChart data={[]} width={96} />} />,
      },
    },
  },
  "metric-card": {
    tipos: {
      plain: { render: () => <MetricCard label="Ticket promedio" value="$41.200" delta={-3.1} deltaLabel="-3,1 %" caption="Frente a noviembre" icon="cashRegister" /> },
      ring: {
        note: "ProgressRing junto al número: una parte de un total.",
        render: () => <MetricCard label="Ocupación" value="82 %" delta={4} deltaLabel="+4 pp" tone="positive" icon="barberChair" chart={<ProgressRing value={82} size="lg" label="Ocupación" />} />,
      },
      bottom: {
        render: () => <MetricCard label="Ingresos del mes" value="$24,5 M" delta={7.5} deltaLabel="+7,5 %" icon="wallet" chartPlacement="bottom" chart={<SparklineChart data={INGRESOS_POR_MES} height={44} formatValue={millones} />} />,
      },
      dial: { label: "Medio anillo", note: "SegmentDonut con half para una nota de 0 a 100.", render: () => <HalfRingMetric /> },
    },
    casos: {
      pulso: {
        note: "Cada cifra pide su gráfica: una parte del total, en anillo; lo que cambia con el tiempo, en línea a sangre.",
        render: () => (
          <View className="gap-3">
            <MetricCard label="Ocupación" value="82 %" delta={4} deltaLabel="+4 pp" caption="esta semana" chart={<ProgressRing value={82} size="lg" label="Ocupación" />} />
            <MetricCard label="Ingresos" value="$7,4 M" delta={12} deltaLabel="+12 %" caption="frente a la semana pasada" chartPlacement="bottom" chart={<SparklineChart data={INGRESOS_POR_DIA} height={44} formatValue={miles} />} />
            <MetricCard label="Clientes que vuelven" value="63 %" delta={-4.1} deltaLabel="-4,1 %" caption="153 de 243 clientes" tone="warning" chart={<ProgressRing value={63} size="lg" color="warning" label="Clientes que vuelven" />} />
          </View>
        ),
      },
      tonos: {
        note: "El tono tiñe el acento y el icono. El número se queda neutro siempre: así se comparan de un vistazo.",
        render: () => (
          <View className="gap-3">
            <View className="flex-row gap-3">
              <MetricCard className="flex-1" label="Ingresos" value="$7,4 M" delta={12} deltaLabel="+12 %" tone="brand" icon="wallet" />
              <MetricCard className="flex-1" label="Citas" value={166} delta={12} deltaLabel="+12" tone="positive" icon="calendar" />
            </View>
            <View className="flex-row gap-3">
              <MetricCard className="flex-1" label="Por cobrar" value={23} delta={6} deltaLabel="+6" deltaTone="negative" tone="warning" icon="clock" />
              <MetricCard className="flex-1" label="No vino" value={9} delta={3} deltaLabel="+3" deltaTone="negative" tone="negative" icon="warning" />
            </View>
          </View>
        ),
      },
      "metrica-invertida": {
        note: "Si suben las cancelaciones, deltaTone dice que es malo. Con value={null} se lee «Sin datos», nunca un cero.",
        render: () => (
          <View className="gap-3">
            <MetricCard label="Cancelaciones" value={19} delta={6} deltaLabel="+6" deltaTone="negative" caption="frente a noviembre" tone="negative" />
            <MetricCard label="Calificación" value={null} caption="Nadie ha calificado esta semana" tone="neutral" />
          </View>
        ),
      },
      "delta-pill": {
        note: "Vale en una fila o en una cabecera. Resuelve sola la flecha y el tono; un cambio menor a medio punto sale en gris.",
        render: () => (
          <View className="flex-row flex-wrap gap-3">
            <DeltaPill value={3.2} label="+3,2 %" />
            <DeltaPill value={-2.4} label="-2,4 %" />
            <DeltaPill value={0.2} label="Sin cambio" />
            <DeltaPill value={6} tone="negative" label="+6 cancelaciones" />
          </View>
        ),
      },
    },
    estados: {
      data: { render: () => <MetricCard label="Citas de la semana" value={166} delta={12} deltaLabel="+12" caption="Frente a la semana pasada" icon="appointment" /> },
      loading: { render: () => <MetricCard label="Citas de la semana" value={null} icon="appointment" loading /> },
      "good-down": { render: () => <MetricCard label="Inasistencias" value={4} delta={-2} deltaLabel="-2" deltaTone="positive" caption="Citas perdidas este mes" tone="negative" icon="appointment" /> },
      flat: { render: () => <MetricCard label="Ticket promedio" value="$41.200" delta={0.2} deltaLabel="+0,2 %" caption="Frente a noviembre" icon="cashRegister" /> },
    },
  },
  "heatmap-chart": {
    tipos: {
      auto: { render: () => <HeatmapChart title="Ocupación de sillas" xLabels={DAYS} yLabels={HORAS} data={SILLAS_OCUPADAS} seriesName="Ocupación" formatValue={percent} /> },
      fixed: { render: () => <HeatmapChart title="Ocupación de sillas" min={0} max={100} xLabels={DAYS} yLabels={HORAS} data={SILLAS_OCUPADAS} seriesName="Ocupación" formatValue={percent} /> },
    },
    casos: {
      activity: {
        note: "Siete días por cinco franjas. Toca una casilla para leer su cifra. El domingo, sin datos, va con borde discontinuo.",
        render: () => <HeatmapChart title="Citas por día y franja" description="Promedio de las últimas 4 semanas" xLabels={SEMANA} yLabels={FRANJAS_DE_CITAS} data={CITAS_POR_FRANJA} seriesName="Citas" />,
      },
      "fixed-scale": {
        label: "Escala fija por barbero",
        note: "Con min={0} y max={100}, dos semanas se comparan con el mismo color.",
        render: () => (
          <HeatmapChart title="Ocupación por barbero" description="Semana del 14 de diciembre, de 0 a 100 %" xLabels={SEMANA} yLabels={BARBEROS} data={OCUPACION} seriesName="Ocupación" min={0} max={100} formatValue={percent} />
        ),
      },
      "with-summary": {
        label: "Con titular y pie",
        note: "El titular va escrito encima: nombra lo más lleno y lo más vacío, no todas las casillas.",
        render: () => (
          <HeatmapChart
            title="Citas por día y franja"
            xLabels={SEMANA}
            yLabels={FRANJAS_DE_CITAS}
            data={CITAS_POR_FRANJA}
            seriesName="Citas"
            summary="El viernes de 4 a 6 es lo más lleno; el martes de 8 a 10, lo más vacío"
            footer="Promedio de las últimas 4 semanas"
          />
        ),
      },
    },
    estados: {
      data: { note: "La cuadrícula con su titular y su escala.", render: () => <HeatmapChart title="Ocupación de sillas" description="Semana del 14 al 19 de dic · % de sillas ocupadas" min={0} max={100} xLabels={DAYS} yLabels={HORAS} data={SILLAS_OCUPADAS} seriesName="Ocupación" formatValue={percent} /> },
      loading: { render: () => <HeatmapChart title="Ocupación de sillas" xLabels={DAYS} yLabels={HORAS} data={[]} loading /> },
      empty: { note: "Sin citas en el periodo, un aviso en lugar de una cuadrícula vacía.", render: () => <HeatmapChart title="Ocupación de sillas" xLabels={DAYS} yLabels={HORAS} data={[]} emptyLabel="Sin citas en diciembre" /> },
      error: { render: () => <HeatmapChart title="Ocupación de sillas" xLabels={DAYS} yLabels={HORAS} data={[]} error="No se pudo traer el reporte de la sucursal. Inténtalo de nuevo en un momento." onRetry={say("Vuelve a pedir los datos")} /> },
    },
  },
  "segment-donut": {
    tipos: {
      full: { hug: true, render: () => <FullDonut /> },
      half: { hug: true, render: () => <HalfDonut /> },
      focus: { hug: true, render: () => <FocusedDonut /> },
      thin: { hug: true, render: () => <ThinDonut /> },
    },
    casos: {
      legend: {
        label: "Con su leyenda debajo",
        note: "Toca una porción o su fila: se destacan juntas y el centro dice su cifra. El lector lee la leyenda, no el anillo.",
        render: () => <DonutWithLegend />,
      },
    },
    estados: {
      rest: { hug: true, render: () => <RestDonut /> },
      focus: { hug: true, note: "Al tocarla, o al tocar su fila en la leyenda: crece y el centro dice su cifra.", render: () => <DueDonut /> },
      single: { hug: true, render: () => <SinglePartDonut /> },
      empty: { hug: true, render: () => <EmptyDonut /> },
    },
  },
  "waffle-chart": {
    tipos: {
      hundred: { hug: true, render: () => <HundredWaffle /> },
      fifty: { hug: true, render: () => <CoarseWaffle /> },
      focus: { hug: true, render: () => <FocusedWaffle /> },
    },
    casos: {
      legend: { label: "Con su leyenda debajo", render: () => <WaffleWithLegend /> },
    },
    estados: {
      rest: { hug: true, render: () => <HundredWaffle /> },
      focus: { hug: true, note: "Al tocarla en la leyenda o en la cuadrícula.", render: () => <FocusedWaffle /> },
      empty: {
        note: "Sin datos no pinta celdas: ChartShell pone el aviso.",
        render: () => <ChartShell empty emptyLabel="Nadie ha comentado este mes" height={160}><WaffleChart segments={[]} /></ChartShell>,
      },
    },
  },
  "chart-legend": {
    tipos: {
      inline: { skip: "En la app va siempre en columna: una parte por fila, fácil de tocar." },
      stacked: { label: "En columna", note: "Debajo de la gráfica: una parte por fila, con la cifra a la derecha.", render: () => <StackedLegend /> },
      filter: { render: () => <FilterLegend /> },
      read: { note: "Sin onSelect ni onFocusChange no hay botones.", render: () => <ReadOnlyLegend /> },
    },
    casos: {
      donut: { note: "El primer toque destaca la porción y su nombre; el segundo abre su detalle.", render: () => <LegendUnderDonut /> },
      zero: { render: () => <LegendWithZero /> },
      percent: { render: () => <LegendWithPercent /> },
    },
    estados: {
      rest: { render: () => <StackedLegend /> },
      focus: { note: "Al tocarla una vez, en la leyenda o en la gráfica.", render: () => <FocusedLegend /> },
      active: { render: () => <FilteringLegend /> },
      off: { render: () => <DisabledLegend /> },
    },
  },
  "composition-donut": {
    tipos: {
      card: { note: "variant=\"card\" por defecto: su tarjeta con cabecera.", render: () => <CompositionDonut title="Citas de diciembre" slices={CITAS_DE_DICIEMBRE} /> },
      inset: { render: () => <Card><CompositionDonut variant="inset" title="Citas de diciembre" slices={CITAS_DE_DICIEMBRE} /></Card> },
      share: { render: () => <CompositionDonut showShare title="Citas de diciembre" slices={CITAS_DE_DICIEMBRE} /> },
    },
    casos: {
      "tres-repartos": {
        label: "Varios repartos seguidos",
        note: "Uno debajo de otro, con la misma forma. Tono solo en la parte que está mal; el resto, dorado.",
        render: () => (
          <View className="gap-4">
            <CompositionDonut title="En qué acabaron las citas" center={{ value: "467", label: "citas" }} slices={CITAS_DE_DICIEMBRE} showShare />
            <CompositionDonut title="Formas de pago" center={{ value: "100", label: "cuentas" }} slices={PAGOS} showShare />
          </View>
        ),
      },
      "datos-abajo": {
        label: "Anillo más grande",
        note: "En la app los datos van siempre debajo. size agranda el anillo cuando es lo principal de la pantalla.",
        render: () => <CompositionDonut title="Nos recomendarían" size={176} center={{ value: "+40", label: "NPS" }} slices={RECOMIENDAN} showShare />,
      },
      vacio: { note: "Con todo en cero, una línea lo dice. Nunca un anillo pintado sobre nada.", render: () => <CompositionDonut title="Cómo se agendaron" slices={[]} emptyLabel="Sin citas en este periodo" /> },
    },
    estados: {
      data: { render: () => <CompositionDonut title="Formas de pago" center={{ value: "100", label: "cuentas" }} slices={PAGOS} /> },
      stacked: { note: "Siempre en columna: una fila por parte, con su cifra.", render: () => <CompositionDonut title="Citas de diciembre" slices={CITAS_DE_DICIEMBRE} showShare /> },
      empty: { note: "Todo en cero: un aviso en lugar del anillo. emptyLabel lo cambia.", render: () => <CompositionDonut title="Formas de pago" slices={[]} /> },
    },
  },
  "bar-list": {
    tipos: {
      card: { note: "Con title lleva su tarjeta, con cabecera y cuenta.", render: () => <BarList title="Servicios" count={190} items={SERVICIOS} /> },
      bare: { render: () => <BarList items={CITAS_POR_BARBERO} /> },
      meta: { render: () => <BarList items={SERVICIOS_CON_IMPORTE} /> },
      tone: {
        render: () => (
          <BarList
            items={[
              { id: "daniela", label: "Daniela", value: 38 },
              { id: "camilo", label: "Camilo", value: 31 },
              { id: "julian", label: "Julián", value: 27 },
              { id: "andres", label: "Andrés", value: 19, tone: "warning" },
            ]}
          />
        ),
      },
    },
    casos: {
      ranking: {
        note: "meta pone un segundo dato apagado junto al valor: mandan las citas y el importe acompaña.",
        render: () => <BarList title="Servicios más vendidos" count={190} items={SERVICIOS_CON_IMPORTE} unit="citas" />,
      },
      desglose: {
        note: "Con sorted={false} las filas se quedan como llegan: servicios, productos y propinas, no de mayor a menor.",
        render: () => <BarList title="De dónde salió el ingreso" count="$24,5 M" items={INGRESO} formatValue={millones} sorted={false} />,
      },
      "sin-tarjeta": {
        note: "Sin title es solo la lista: entra en una Card con su propia cabecera sin duplicar el marco.",
        render: () => (
          <Card>
            <Heading level={6}>Lo más pedido del mes</Heading>
            <BarList items={SERVICIOS} limit={3} unit="citas" />
          </Card>
        ),
      },
    },
    estados: {
      data: { render: () => <BarList title="Citas por barbero" items={BARBEROS_CON_AVISO} /> },
      limit: { note: "limit={3}: los tres primeros y un «Ver todos» que muestra el resto.", render: () => <BarList title="Citas por barbero" items={BARBEROS_CON_AVISO} limit={3} /> },
      clickable: { note: "onItemClick: cada fila es un botón que abre su detalle.", render: () => <BarList title="Citas por barbero" items={BARBEROS_CON_AVISO} onItemClick={() => toast("Abre su detalle")} /> },
      empty: { render: () => <BarList title="Citas por barbero" items={[]} emptyLabel="Ningún barbero atendió en este periodo" /> },
    },
  },
  "distribution-bar": {
    tipos: {
      column: { note: "La leyenda va debajo, una parte por fila.", render: () => <DistributionBar unit="%" segments={CANALES} /> },
      row: { skip: "En la app la leyenda va siempre en columna: en fila no cabe el dedo." },
      hint: { render: () => <DistributionBar unit="%" segments={HORARIOS} /> },
      tone: {
        render: () => (
          <DistributionBar
            unit="%"
            segments={[
              { id: "done", label: "Atendidas", value: 88 },
              { id: "cancelled", label: "Canceladas", value: 8 },
              { id: "missed", label: "No-show", value: 4, tone: "negative" },
            ]}
          />
        ),
      },
    },
    casos: {
      franjas: {
        note: "Los tramos van en su orden: mañana, tarde y noche. Toca uno para destacarlo en la barra.",
        render: () => <DistributionBar title="Cuándo se reservan" description="Diciembre" unit="%" segments={HORARIOS} />,
      },
      "sin-tono": {
        note: "Sin tone reparte la escala dorada. Sin title es solo la barra con su leyenda, para otro panel.",
        render: () => <DistributionBar unit="%" segments={CANALES} />,
      },
    },
    estados: {
      data: { render: () => <DistributionBar title="Cómo llegan las citas" unit="%" segments={CANALES} /> },
      zero: {
        render: () => (
          <DistributionBar
            title="Cómo llegan las citas"
            unit="%"
            segments={[
              { id: "online", label: "Reserva en línea", value: 58 },
              { id: "phone", label: "Por teléfono", value: 0 },
              { id: "walkin", label: "Sin cita", value: 15 },
            ]}
          />
        ),
      },
      empty: { render: () => <DistributionBar title="Cómo llegan las citas" segments={[]} emptyLabel="Sin citas en diciembre" /> },
    },
  },
});
