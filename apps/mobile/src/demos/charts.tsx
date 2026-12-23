import * as React from "react";
import { View } from "react-native";

import type { ChartSpec } from "@/lib/charts/spec";
import { DashboardSection, MetricRow, useDetailDrawer } from "~/vaho/blocks";
import { AreaChart, BarChart, BarList, CartesianChart, ChartCard, ChartLegend, ChartShell, CompositionDonut, DeltaPill, DistributionBar, formatNumber, HeatmapChart, MetricCard, SegmentDonut, SparklineChart, useChartColors, WaffleChart } from "~/vaho/charts";
import { Card, JourneyLoop } from "~/vaho/data-display";
import { toast } from "~/vaho/feedback";
import { ListItem } from "~/vaho/lists";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

const money = (value: number) => `$ ${formatNumber(value)}`;
const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const SALES = [620_000, 540_000, 780_000, 810_000, 1_240_000, 1_480_000, null];
const TREND = [12, 14, 13, 17, 16, 21, 24].map((value, index) => ({ label: DAYS[index], value }));
const SERVICES = [
  { id: "corte", label: "Corte clásico", value: 148, meta: "41 %" },
  { id: "barba", label: "Corte y barba", value: 96, meta: "27 %" },
  { id: "perfilado", label: "Perfilado de barba", value: 54, meta: "15 %" },
  { id: "nino", label: "Corte de niño", value: 38, meta: "11 %" },
  { id: "color", label: "Color", value: 21, meta: "6 %" },
];

const WEEK: ChartSpec = {
  categories: DAYS,
  series: [
    { id: "booked", label: "Con cita", kind: "bar", values: [14, 12, 18, 19, 27, 31, null] },
    { id: "walkin", label: "Sin cita", kind: "bar", values: [4, 6, 5, 8, 9, 14, null] },
  ],
  stacked: true,
  summary: "El sábado fue el día más lleno: 45 citas",
};
const BALANCE: ChartSpec = {
  categories: ["Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
  series: [{ id: "net", label: "Ganancia", kind: "bar", values: [2_400_000, 1_100_000, -600_000, 900_000, 2_800_000, 3_300_000] }],
  summary: "Septiembre fue el único mes con pérdida",
  formatValue: money,
};

function useParts() {
  const colors = useChartColors();
  return [
    { id: "done", label: "Completadas", value: 72, color: colors.gold[0] },
    { id: "cancelled", label: "Canceladas", value: 19, color: colors.gold[1] },
    { id: "missed", label: "No vino", value: 9, color: colors.tones.negative },
  ];
}

function MetricCardDemo() {
  return (
    <View className="gap-3">
      <MetricCard label="Ventas de hoy" value="$ 1.480.000" delta={12} deltaLabel="+12 %" caption="frente al sábado pasado" onOpen={() => toast("Abre el detalle de las ventas")} chart={<SparklineChart data={TREND} height={44} />} chartPlacement="bottom" />
      <MetricCard label="Citas" value={45} delta={-4} deltaLabel="-4 %" caption="este sábado" chart={<SparklineChart data={TREND} width={96} />} hint="Las citas completadas y las que siguen en la agenda de hoy." />
      <MetricCard label="Calificación" value={null} caption="Nadie ha calificado esta semana" />
      <MetricCard label="Ocupación" value="82 %" loading />
    </View>
  );
}

function MetricRowDemo() {
  return (
    <View className="gap-6">
      <MetricRow
        label="Cifras del mes"
        items={[
          { label: "Ventas del mes", value: "$ 24.860.000", delta: 8, deltaLabel: "+8 %", caption: "frente a noviembre" },
          { label: "Citas", value: 357, delta: 0.2, deltaLabel: "0 %" },
          { label: "Cancelaciones", value: 19, delta: 6, deltaLabel: "+6", deltaTone: "negative", tone: "negative" },
        ]}
      />
      <MetricRow label="Cifras de hoy, cargando" loading items={[{ label: "Ventas" }, { label: "Citas" }]} />
    </View>
  );
}

function SparklineDemo() {
  const [point, setPoint] = React.useState<(typeof TREND)[number] | null>(null);
  return (
    <Card>
      <View className="gap-4">
        <Text tone="secondary">{point ? `${point.label}: ${point.value} reservas` : "Reservas de los últimos siete días"}</Text>
        <SparklineChart data={TREND} label="Reservas de los últimos siete días" onPointChange={setPoint} />
        <Text tone="secondary">La misma línea, suavizada con tres puntos</Text>
        <SparklineChart data={TREND} rolling={3} tone="neutral" />
      </View>
    </Card>
  );
}

function ChartShellDemo() {
  const [failed, setFailed] = React.useState(true);
  return (
    <View className="gap-6">
      <ChartShell error={failed ? "Revisa tu conexión e inténtalo otra vez." : null} onRetry={() => setFailed(false)} staleLabel="Cifras de hace 2 h" footer="Fuente: citas cobradas">
        <CartesianChart spec={WEEK} />
      </ChartShell>
      <ChartShell loading />
      <ChartShell empty emptyLabel="Este mes la sucursal estuvo cerrada" height={120} />
    </View>
  );
}

function ChartCardDemo() {
  return <ChartCard title="Citas de la semana" meta="Sucursal Centro" spec={WEEK} onOpen={() => toast("Abre el detalle")} footer="El domingo la sucursal no abre" />;
}

function DashboardSectionDemo() {
  return (
    <DashboardSection title="Cómo va la semana" description="Del lunes al domingo" staleLabel="Cifras de hace 2 h">
      <AreaChart title="Ventas" seriesName="Ventas" data={DAYS.map((label, index) => ({ label, value: SALES[index] }))} formatValue={money} />
      <BarList title="Lo más pedido" items={SERVICES} limit={3} unit="citas" />
    </DashboardSection>
  );
}

function DetailDrawerDemo() {
  const [client, setClient] = React.useState<string | null>(null);
  const people = ["Carlos Pérez", "Mateo Vargas", "Andrés Gómez"];
  const list = (names: readonly string[]) => (
    <View>
      {names.map((name) => (
        <ListItem key={name} title={name} description="Última visita hace 6 semanas" onPress={() => setClient(name)} />
      ))}
    </View>
  );
  const open = useDetailDrawer({
    title: "Se están alejando",
    description: "Diciembre · Sucursal Centro",
    hero: {
      eyebrow: "Clientes",
      value: "18",
      lead: "No vuelven desde hace más de lo que acostumbran",
      trend: <DeltaPill value={4} label="+4" tone="negative" />,
      stats: [
        { label: "Dejaron de gastar", value: "$ 720.000", tone: "negative" },
        { label: "Con cita próxima", value: "3" },
      ],
    },
    tabs: [
      { id: "month", label: "Este mes", count: 3, body: list(people) },
      { id: "before", label: "Antes", count: 1, body: list(["Julián Rojas"]) },
      { id: "back", label: "Volvieron", count: 0, body: null },
    ],
    destination: { id: "followup", label: "Ver en Seguimiento", onSelect: () => toast("Abre Seguimiento") },
    moreDestinations: [{ id: "clients", label: "Ver en Clientes", onSelect: () => toast("Abre Clientes") }],
    subpage: client ? { title: client, onBack: () => setClient(null), content: <Text>{`Lo que se sabe de ${client}.`}</Text> } : null,
  });
  return <Button onPress={open}>Ver quiénes se alejan</Button>;
}

function SegmentDonutDemo() {
  const parts = useParts();
  const [half, setHalf] = React.useState<string | null>(null);
  const [focus, setFocus] = React.useState<string | null>(null);
  const shown = parts.find((part) => part.id === focus);
  return (
    <View className="gap-6">
      <View className="items-center">
        <SegmentDonut segments={parts} focusId={focus} onFocusChange={setFocus}>
          <Text size="xl" weight="bold" tabular>
            {shown ? shown.value : 100}
          </Text>
          <Text variant="caption">{shown ? shown.label : "citas"}</Text>
        </SegmentDonut>
      </View>
      <ChartLegend items={parts.map((part) => ({ ...part, value: String(part.value) }))} focusId={focus} onFocusChange={setFocus} />
      <View className="items-center">
        <SegmentDonut half segments={parts.slice(0, 2)} focusId={half} onFocusChange={setHalf}>
          <Text weight="bold">{`${parts.find((part) => part.id === half)?.value ?? 72} %`}</Text>
        </SegmentDonut>
      </View>
    </View>
  );
}

function CompositionDonutDemo() {
  return (
    <CompositionDonut
      title="Cómo pagan"
      description="Diciembre"
      showShare
      center={{ value: "357", label: "ventas" }}
      slices={[
        { id: "card", label: "Tarjeta", value: 171 },
        { id: "cash", label: "Efectivo", value: 118 },
        { id: "transfer", label: "Transferencia", value: 68 },
        { id: "gift", label: "Bono de regalo", value: 0 },
      ]}
      onSliceClick={(id) => toast(`Abre ${id === "card" ? "Tarjeta" : "el detalle"}`)}
    />
  );
}

function ChartLegendDemo() {
  const parts = useParts();
  const [picked, setPicked] = React.useState<string | null>("done");
  return <ChartLegend items={parts.map((part) => ({ ...part, value: String(part.value), hint: `${part.value} %` }))} selectedId={picked} onSelect={(id) => setPicked(id === picked ? null : id)} />;
}

function DistributionBarDemo() {
  return (
    <DistributionBar
      title="Cuándo se reservan las citas"
      unit="citas"
      segments={[
        { id: "morning", label: "Mañana", hint: "8 a 12", value: 47 },
        { id: "afternoon", label: "Tarde", hint: "12 a 6", value: 145 },
        { id: "night", label: "Noche", hint: "6 a 9", value: 60 },
      ]}
    />
  );
}

function WaffleChartDemo() {
  const parts = useParts();
  const [focus, setFocus] = React.useState<string | null>(null);
  return (
    <View className="gap-4">
      <View className="items-center">
        <WaffleChart segments={parts} focusId={focus} onFocusChange={setFocus} />
      </View>
      <ChartLegend items={parts.map((part) => ({ ...part, value: `${part.value} %` }))} focusId={focus} onFocusChange={setFocus} />
    </View>
  );
}

function BarListDemo() {
  return (
    <View className="gap-4">
      <BarList title="Lo más pedido" count={5} items={SERVICES} limit={3} unit="citas" onItemClick={() => toast("Abre el servicio")} />
      <Card>
        <BarList
          items={[
            { id: "a", label: "Andrés", value: 42 },
            { id: "m", label: "Mateo", value: 38 },
            { id: "d", label: "Daniela", value: 24 },
          ]}
          unit="citas"
        />
      </Card>
    </View>
  );
}

function AreaChartDemo() {
  const month = Array.from({ length: 30 }, (_, index) => ({ label: `${index + 1} dic`, value: Math.round(14 + 6 * Math.sin(index / 3) + index / 4) }));
  return (
    <View className="gap-4">
      <AreaChart title="Ventas de la semana" seriesName="Ventas" summary="El sábado se vendió más que ningún día" data={DAYS.map((label, index) => ({ label, value: SALES[index] }))} formatValue={money} onOpen={() => toast("Abre el detalle")} />
      <AreaChart title="Citas del mes" seriesName="Citas" data={month} />
    </View>
  );
}

function BarChartDemo() {
  return (
    <View className="gap-4">
      <ChartCard title="Citas de la semana" spec={WEEK} />
      <ChartCard title="Ganancia por mes" spec={BALANCE} />
      <BarChart title="Citas por barbero" seriesName="Citas" data={[{ label: "Andrés Gómez", value: 42 }, { label: "Mateo Vargas", value: 38 }, { label: "Daniela Osorio", value: 24 }]} />
    </View>
  );
}

function HeatmapChartDemo() {
  const rows = ["8–10", "10–12", "12–2", "2–4", "4–6", "6–8"];
  const data = rows.flatMap((y, row) => DAYS.slice(0, 6).map((x, column) => ({ x, y, value: Math.round((column + 1) * (row < 3 ? row + 1 : 6 - row) * 0.9) })));
  return <HeatmapChart title="Cuándo se llena la agenda" xLabels={DAYS} yLabels={rows} data={data} seriesName="Citas" footer="El domingo la sucursal no abre" />;
}

function JourneyLoopDemo() {
  return (
    <JourneyLoop
      accessibilityLabel="El camino de los clientes"
      path={[
        { id: "new", label: "Nuevos", value: "64", caption: "llegaron", onSelect: () => toast("Abre los nuevos") },
        { id: "second", label: "Segunda visita", value: "31", highlight: true, caption: "Aquí se pierden más" },
        { id: "regular", label: "Frecuentes", value: "24" },
      ]}
      transitions={["48 % vuelve", "77 % se queda"]}
      weakTransition={0}
      loop={[
        { id: "away", label: "Se están alejando", value: "18", tone: "warning" },
        { id: "lost", label: "Perdidos", value: "11", tone: "negative" },
        { id: "back", label: "Volvieron", value: "5", tone: "brand" },
      ]}
      outLabel="Algunos dejan de venir"
      backLabel="Los que vuelven son otra vez frecuentes"
    />
  );
}

export const CHART_DEMOS = {
  "metric-card": { title: "MetricCard", Demo: MetricCardDemo },
  "metric-row": { title: "MetricRow", Demo: MetricRowDemo },
  "sparkline-chart": { title: "SparklineChart", Demo: SparklineDemo },
  "chart-shell": { title: "ChartShell", Demo: ChartShellDemo },
  "chart-card": { title: "ChartCard", Demo: ChartCardDemo },
  "dashboard-section": { title: "DashboardSection", Demo: DashboardSectionDemo },
  "detail-drawer": { title: "DetailDrawer", Demo: DetailDrawerDemo },
  "segment-donut": { title: "SegmentDonut", Demo: SegmentDonutDemo },
  "composition-donut": { title: "CompositionDonut", Demo: CompositionDonutDemo },
  "chart-legend": { title: "ChartLegend", Demo: ChartLegendDemo },
  "distribution-bar": { title: "DistributionBar", Demo: DistributionBarDemo },
  "waffle-chart": { title: "WaffleChart", Demo: WaffleChartDemo },
  "bar-list": { title: "BarList", Demo: BarListDemo },
  "area-chart": { title: "AreaChart", Demo: AreaChartDemo },
  "bar-chart": { title: "BarChart", Demo: BarChartDemo },
  "heatmap-chart": { title: "HeatmapChart", Demo: HeatmapChartDemo },
  "journey-loop": { title: "JourneyLoop", Demo: JourneyLoopDemo },
};
