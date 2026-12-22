import * as React from "react";
import { View } from "react-native";

import type { ChartSpec } from "@/lib/charts/spec";
import { AreaChart, BarChart, BarList, CartesianChart, ChartCard, ChartLegend, ChartShell, CompositionDonut, DeltaPill, DistributionBar, formatNumber, HeatmapChart, MetricCard, SegmentDonut, SparklineChart, useChartColors, WaffleChart } from "~/vaho/charts";
import { Card, ProgressRing } from "~/vaho/data-display";
import { Progress, toast } from "~/vaho/feedback";
import { ListItem } from "~/vaho/lists";
import { Menu } from "~/vaho/overlays";
import { Heading, Text } from "~/vaho/typography";

import { defineScenes } from "./types";

const money = (value: number) => `US$ ${formatNumber(value)}`;
const percent = (value: number) => `${value} %`;

const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const CITAS_POR_DIA = [
  { label: "Lun", value: 18 },
  { label: "Mar", value: 16 },
  { label: "Mié", value: 23 },
  { label: "Jue", value: 27 },
  { label: "Vie", value: 36 },
  { label: "Sáb", value: 45 },
];
const CITAS_POR_BARBERO = [
  { label: "Andrés", value: 42 },
  { label: "Mateo", value: 38 },
  { label: "Julián", value: 31 },
  { label: "Daniela", value: 24 },
];
const SERVICIOS_POR_MES = [
  { label: "Corte clásico", value: 148 },
  { label: "Corte y barba", value: 96 },
  { label: "Perfilado de barba", value: 54 },
  { label: "Corte de niño", value: 38 },
  { label: "Color", value: 21 },
];
const VENTAS_POR_DIA = [
  { label: "Lun", value: 620 },
  { label: "Mar", value: 540 },
  { label: "Mié", value: 780 },
  { label: "Jue", value: 810 },
  { label: "Vie", value: 1240 },
  { label: "Sáb", value: 1480 },
  { label: "Dom", value: null },
];
const VENTAS_ACUMULADAS = [
  { label: "Lun", value: 620 },
  { label: "Mar", value: 1160 },
  { label: "Mié", value: 1940 },
  { label: "Jue", value: 2750 },
  { label: "Vie", value: 3990 },
  { label: "Sáb", value: 5470 },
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
  series: [{ id: "citas", label: "Citas", kind: "bar", values: [18, 16, 23, 27, 36, 45] }],
  summary: "El sábado fue el día más lleno: 45 citas",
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

const TENDENCIA = [12, 14, 13, 17, 16, 21, 24].map((value, index) => ({ label: DAYS[index], value }));
/** Dos semanas con los domingos cerrados. */
const CATORCE_DIAS = [18, 16, 21, 24, 30, 38, 0, 19, 17, 23, 27, 33, 42, 0].map((value, index) => ({ label: `${index + 7} dic`, value }));
const EQUIPO = [
  { name: "Andrés", occupancy: "86 %", tone: "positive", trend: [62, 66, 70, 71, 78, 80, 84, 86] },
  { name: "Mateo", occupancy: "74 %", tone: "neutral", trend: [73, 75, 72, 74, 76, 73, 75, 74] },
  { name: "Daniela", occupancy: "51 %", tone: "negative", trend: [70, 68, 66, 61, 60, 56, 53, 51] },
] as const;

const FRANJAS = ["8–10", "10–12", "12–2", "2–4", "4–6"];
const CITAS_POR_FRANJA = [
  [3, 2, 4, 5, 7, 11],
  [5, 4, 6, 7, 9, 14],
  [3, 4, 3, 4, 6, 12],
  [4, 3, 5, 6, 10, 13],
  [6, 5, 8, 9, 15, 10],
].flatMap((row, index) => row.map((value, day) => ({ x: DAYS[day], y: FRANJAS[index], value })));
const BARBEROS = ["Andrés", "Mateo", "Julián", "Daniela"];
const OCUPACION = [
  [58, 52, 66, 74, 91, 98],
  [49, 55, 61, 70, 84, 95],
  [38, 41, 52, 57, 73, 88],
  [22, 30, 35, 44, 60, 79],
].flatMap((row, index) => row.map((value, day) => ({ x: DAYS[day], y: BARBEROS[index], value })));

const CITAS_DE_DICIEMBRE = [
  { id: "completed", label: "Completadas", value: 247 },
  { id: "pending", label: "Por cobrar", value: 23 },
  { id: "cancelled", label: "Canceladas", value: 86, tone: "negative" },
] as const;
const PAGOS = [
  { id: "card", label: "Tarjeta", value: 7840 },
  { id: "cash", label: "Efectivo", value: 4290 },
  { id: "transfer", label: "Transferencia", value: 2511 },
];
const RECOMIENDAN = [
  { id: "yes", label: "Nos recomiendan", value: 58 },
  { id: "maybe", label: "Les da igual", value: 24 },
  { id: "no", label: "No lo harían", value: 18, tone: "negative" },
] as const;
const SERVICIOS = [
  { id: "corte", label: "Corte clásico", value: 148 },
  { id: "barba", label: "Corte y barba", value: 96 },
  { id: "perfilado", label: "Perfilado de barba", value: 54 },
  { id: "nino", label: "Corte de niño", value: 38 },
  { id: "color", label: "Color", value: 21 },
];
const SERVICIOS_CON_IMPORTE = [
  { id: "corte", label: "Corte clásico", value: 148, meta: "US$ 2.960" },
  { id: "barba", label: "Corte y barba", value: 96, meta: "US$ 2.880" },
  { id: "nino", label: "Corte de niño", value: 38, meta: "US$ 608" },
];
const INGRESO = [
  { id: "services", label: "Servicios", value: 12840 },
  { id: "products", label: "Productos", value: 1390 },
  { id: "tips", label: "Propinas", value: 1412 },
];
const BARBEROS_DE_HOY = [
  { id: "andres", label: "Andrés", value: 9 },
  { id: "mateo", label: "Mateo", value: 8 },
  { id: "daniela", label: "Daniela", value: 5 },
];
const CANALES = [
  { id: "online", label: "Reserva en línea", value: 168 },
  { id: "phone", label: "Teléfono", value: 74 },
  { id: "walkin", label: "Sin cita", value: 41 },
];
const HORARIOS = [
  { id: "morning", label: "Mañana", hint: "8 a 12", value: 105 },
  { id: "afternoon", label: "Tarde", hint: "12 a 6", value: 138 },
  { id: "night", label: "Noche", hint: "6 a 9", value: 60 },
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
  return <MetricCard label="Satisfacción" value={88} caption="De 100, en diciembre" chart={<SegmentDonut half size={96} thickness={10} segments={parts} />} />;
}

// SegmentDonut

function FullDonut() {
  const clientela = useClientela();
  return (
    <SegmentDonut segments={clientela}>
      <Text size="xl" weight="bold" tabular>243</Text>
      <Text variant="caption">clientes</Text>
    </SegmentDonut>
  );
}

function HalfDonut() {
  const { gold, grid } = useChartColors();
  return (
    <SegmentDonut half segments={[{ id: "done", value: 72, color: gold[0] }, { id: "left", value: 28, color: grid }]}>
      <Text size="lg" weight="bold" tabular>72 %</Text>
    </SegmentDonut>
  );
}

function FocusedDonut() {
  const clientela = useClientela();
  return (
    <SegmentDonut segments={clientela} focusId="lost">
      <Text size="xl" weight="bold" tabular>22</Text>
      <Text variant="caption">Perdido</Text>
    </SegmentDonut>
  );
}

function ThinDonut() {
  const clientela = useClientela();
  return <SegmentDonut segments={clientela} size={96} thickness={8} />;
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
  return (
    <SegmentDonut segments={[{ id: "ok", value: 38, color: gold[0] }]}>
      <Text size="xl" weight="bold" tabular>38</Text>
      <Text variant="caption">al día</Text>
    </SegmentDonut>
  );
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

function HundredWaffle() {
  const comentarios = useComentarios();
  return <WaffleChart segments={comentarios} />;
}

function CoarseWaffle() {
  const comentarios = useComentarios();
  return <WaffleChart side={5} size={88} segments={comentarios} />;
}

function FocusedWaffle() {
  const comentarios = useComentarios();
  return <WaffleChart focusId="negative" segments={comentarios} />;
}

function WaffleWithLegend() {
  const comentarios = useComentarios();
  const [focus, setFocus] = React.useState<string | null>(null);
  return (
    <View className="gap-4">
      <View className="items-center">
        <WaffleChart segments={comentarios} focusId={focus} onFocusChange={setFocus} />
      </View>
      <ChartLegend items={comentarios.map((part) => ({ ...part, value: `${part.value} %` }))} focusId={focus} onFocusChange={setFocus} />
    </View>
  );
}

// ChartLegend

function StackedLegend() {
  const clientela = useClientela();
  return <ChartLegend items={clientela.map((part) => ({ ...part, value: String(part.value) }))} onSelect={() => toast("Abre su detalle")} />;
}

function FilterLegend() {
  const comentarios = useComentarios();
  const [active, setActive] = React.useState<string | null>("positive");
  return (
    <ChartLegend
      accessibilityLabel="Filtrar por cómo suenan"
      items={comentarios.map((part) => ({ ...part, value: `${part.value} %` }))}
      selectedId={active}
      onSelect={(id) => setActive(id === active ? null : id)}
    />
  );
}

function ReadOnlyLegend() {
  const clientela = useClientela();
  return <ChartLegend items={clientela.map((part) => ({ ...part, value: String(part.value) }))} />;
}

function LegendUnderDonut() {
  const clientela = useClientela();
  const [focus, setFocus] = React.useState<string | null>("late");
  return (
    <View className="gap-4">
      <View className="items-center">
        <SegmentDonut segments={clientela} focusId={focus} onFocusChange={setFocus} />
      </View>
      <ChartLegend items={clientela.map((part) => ({ ...part, value: String(part.value) }))} focusId={focus} onFocusChange={setFocus} onSelect={() => toast("Abre su detalle")} />
    </View>
  );
}

function LegendWithZero() {
  const { gold, tones } = useChartColors();
  return (
    <ChartLegend
      items={[
        { id: "ok", label: "Al día", value: "142", color: gold[1] },
        { id: "due", label: "Le toca", value: "48", color: gold[0] },
        { id: "lost", label: "Perdido", value: "0", color: tones.negative, disabled: true },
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
  const clientela = useClientela();
  return <ChartLegend items={clientela.map((part) => ({ ...part, value: String(part.value) }))} focusId="due" onFocusChange={() => undefined} onSelect={() => undefined} />;
}

function FilteringLegend() {
  const comentarios = useComentarios();
  return <ChartLegend items={comentarios.map((part) => ({ ...part, value: `${part.value} %` }))} selectedId="negative" onSelect={() => undefined} />;
}

function DisabledLegend() {
  const { tones } = useChartColors();
  return <ChartLegend items={[{ id: "lost", label: "Perdido", value: "0", color: tones.negative, disabled: true }]} onSelect={() => undefined} />;
}

export const CHARTS_SCENES = defineScenes({
  "chart-shell": {
    tipos: {
      option: { label: "Con su gráfica", note: "La gráfica va dentro: CartesianChart con sus datos.", render: () => <ChartShell><CartesianChart spec={CITAS} /></ChartShell> },
      footer: { note: "footer debajo de la gráfica: la fuente o la fecha de corte.", render: () => <ChartShell footer="Corte: hoy a las 6:00 p. m."><CartesianChart spec={CITAS} /></ChartShell> },
      children: {
        note: "Cualquier otra pieza, con los mismos estados.",
        render: () => (
          <ChartShell footer="Meta de la semana: 200 citas">
            <Text weight="semibold">165 citas</Text>
            <Progress value={82} label="Meta de la semana" />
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
                categories: ["Andrés", "Mateo", "Julián", "Daniela"],
                series: [{ id: "citas", label: "Citas", kind: "bar", values: [42, 38, 31, 24] }],
                summary: "Andrés atendió más que nadie: 42 citas",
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
      error: { note: "error dice qué falló, en palabras.", render: () => <ChartShell error="Revisa tu conexión." onRetry={() => undefined} /> },
    },
  },
  "chart-card": {
    tipos: {
      title: { note: "title es obligatorio: también nombra la tarjeta para el lector.", render: () => <ChartCard title="Citas por día" spec={CITAS} /> },
      meta: { render: () => <ChartCard meta="Sucursal Centro" title="Citas por día" spec={CITAS} /> },
      actions: {
        note: "actions a la derecha: un menú con lo secundario. El detalle se abre con onOpen, debajo.",
        render: () => (
          <ChartCard
            title="Citas por día"
            spec={CITAS}
            actions={<Menu items={[{ id: "download", label: "Descargar" }]} onSelect={() => toast("Descarga las cifras")} />}
            onOpen={() => toast("Abre el detalle")}
          />
        ),
      },
      children: {
        note: "children para otra pieza con la misma cabecera.",
        render: () => (
          <ChartCard title="Meta de la semana">
            <Text weight="semibold">165 de 200 citas</Text>
            <Progress value={82} label="Meta de la semana" />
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
            description="Del 14 al 19 de diciembre"
            spec={CITAS}
            actions={<Menu items={[{ id: "download", label: "Descargar" }, { id: "share", label: "Compartir" }]} onSelect={() => toast("Prepara el archivo")} />}
            footer="Fuente: citas cobradas"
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
      error: { render: () => <ChartCard title="Citas por día" error="Revisa tu conexión." onRetry={() => undefined} /> },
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
            title="Citas por día"
            seriesName="Citas"
            data={CITAS_POR_DIA}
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
        render: () => <BarChart title="Servicios de diciembre" description="De más a menos pedido" seriesName="Citas" data={SERVICIOS_POR_MES} />,
      },
      "with-actions": {
        label: "Con acciones, pie y titular",
        note: "El summary va escrito encima de las barras y también lo dice el lector de pantalla.",
        render: () => (
          <BarChart
            title="Citas de la semana"
            seriesName="Citas"
            data={CITAS_POR_DIA}
            summary="El sábado llegó casi el triple que el martes"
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
      error: { render: () => <BarChart title="Citas por día" seriesName="Citas" data={[]} error="Revisa tu conexión." onRetry={() => undefined} /> },
    },
  },
  "area-chart": {
    tipos: {
      cumulative: { render: () => <AreaChart title="Ventas acumuladas" seriesName="Ventas" data={VENTAS_ACUMULADAS} formatValue={money} /> },
      daily: { render: () => <AreaChart title="Ventas por día" seriesName="Ventas" data={VENTAS_POR_DIA} formatValue={money} /> },
      straight: { skip: "En la app la línea siempre va suavizada, sin pasarse de ningún dato." },
    },
    casos: {
      cumulative: { render: () => <AreaChart title="Citas acumuladas" description="Suma de enero a diciembre" seriesName="Citas" data={CITAS_DEL_ANIO} /> },
      weekly: {
        label: "Volumen semanal",
        note: "El domingo la sucursal no abre: un día sin dato corta el área, no baja a cero.",
        render: () => <AreaChart title="Ventas de la semana" description="Del 14 al 20 de diciembre" seriesName="Ventas" data={VENTAS_POR_DIA} summary="El sábado se vendió más que ningún día" formatValue={money} />,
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
      data: { note: "El área con su titular encima.", render: () => <AreaChart title="Ventas por día" seriesName="Ventas" data={VENTAS_POR_DIA} formatValue={money} /> },
      loading: { render: () => <AreaChart title="Ventas por día" seriesName="Ventas" data={[]} loading /> },
      empty: { note: "Sin ventas en el periodo, un aviso en lugar de ejes vacíos.", render: () => <AreaChart title="Ventas por día" seriesName="Ventas" data={[]} emptyLabel="Sin ventas esta semana" /> },
      error: { render: () => <AreaChart title="Ventas por día" seriesName="Ventas" data={[]} error="Revisa tu conexión." onRetry={() => undefined} /> },
    },
  },
  "sparkline-chart": {
    tipos: {
      trend: { note: "La línea con su relleno que se desvanece. tone le da el color.", render: () => <SparklineChart data={TENDENCIA} tone="positive" /> },
      neutral: { note: "tone=\"neutral\": contexto, sin juicio.", render: () => <SparklineChart data={TENDENCIA} tone="neutral" /> },
      rolling: { render: () => <SparklineChart data={CATORCE_DIAS} rolling={3} /> },
      raw: { render: () => <SparklineChart data={CATORCE_DIAS} /> },
    },
    casos: {
      inline: {
        note: "Lo más común: la cifra en grande y la línea al lado, como contexto.",
        render: () => <MetricCard label="Citas de la semana" value={165} delta={18} deltaLabel="+18 %" chart={<SparklineChart data={TENDENCIA} width={112} tone="positive" />} />,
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
      tooltip: { skip: "En la app no se toca: la cifra va escrita al lado. Para leer cada punto está AreaChart." },
    },
    estados: {
      data: { render: () => <SparklineChart data={TENDENCIA} /> },
      tooltip: { skip: "Con el dedo no hay «encima»: la cifra va escrita al lado." },
      loading: { render: () => <SparklineChart data={[]} loading /> },
      empty: {
        note: "Con menos de dos puntos no se pinta: lo dice la tarjeta.",
        render: () => <MetricCard label="Citas de la semana" value={null} caption="Todavía no hay citas" chart={<SparklineChart data={[]} width={96} />} />,
      },
    },
  },
  "metric-card": {
    tipos: {
      plain: { render: () => <MetricCard label="Ticket promedio" value="US$ 41" delta={-3.1} deltaLabel="-3,1 %" caption="frente a noviembre" /> },
      ring: {
        note: "ProgressRing junto al número: una parte de un total.",
        render: () => <MetricCard label="Ocupación" value="82 %" delta={4} deltaLabel="+4 %" caption="esta semana" chart={<ProgressRing value={82} size="lg" label="Ocupación" />} />,
      },
      bottom: {
        render: () => <MetricCard label="Ventas de hoy" value="US$ 1.480" delta={12} deltaLabel="+12 %" caption="frente al sábado pasado" chartPlacement="bottom" chart={<SparklineChart data={TENDENCIA} height={44} />} />,
      },
      dial: { label: "Medio anillo", note: "SegmentDonut con half para una nota de 0 a 100.", render: () => <HalfRingMetric /> },
    },
    casos: {
      pulso: {
        note: "Cada cifra pide su gráfica: una parte del total, en anillo; lo que cambia con el tiempo, en línea a sangre.",
        render: () => (
          <View className="gap-3">
            <MetricCard label="Ocupación" value="82 %" delta={4} deltaLabel="+4 %" caption="esta semana" chart={<ProgressRing value={82} size="lg" label="Ocupación" />} />
            <MetricCard label="Ventas" value="US$ 5.470" delta={12} deltaLabel="+12 %" caption="frente a la semana pasada" chartPlacement="bottom" chart={<SparklineChart data={TENDENCIA} height={44} />} />
            <MetricCard label="Clientes que vuelven" value="63 %" delta={-4.1} deltaLabel="-4,1 %" caption="153 de 243 clientes" tone="warning" chart={<ProgressRing value={63} size="lg" color="warning" label="Clientes que vuelven" />} />
          </View>
        ),
      },
      tonos: {
        note: "El tono tiñe el acento y el icono. El número se queda neutro siempre: así se comparan de un vistazo.",
        render: () => (
          <View className="gap-3">
            <View className="flex-row gap-3">
              <MetricCard className="flex-1" label="Ventas" value="US$ 5.470" delta={12} deltaLabel="+12 %" tone="brand" icon="wallet" />
              <MetricCard className="flex-1" label="Citas" value={165} delta={18} deltaLabel="+18 %" tone="positive" icon="calendar" />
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
      data: { render: () => <MetricCard label="Citas de hoy" value={45} delta={12} deltaLabel="+12 %" caption="frente al sábado pasado" icon="calendar" /> },
      loading: { render: () => <MetricCard label="Citas de hoy" value={null} icon="calendar" loading /> },
      "good-down": { render: () => <MetricCard label="No vino" value={4} delta={-3} deltaLabel="-3" deltaTone="positive" caption="frente a la semana pasada" /> },
      flat: { render: () => <MetricCard label="Ticket promedio" value="US$ 41" delta={0.2} deltaLabel="0 %" caption="frente a noviembre" /> },
    },
  },
  "heatmap-chart": {
    tipos: {
      auto: { render: () => <HeatmapChart title="Cuándo se llena la agenda" xLabels={DAYS} yLabels={FRANJAS} data={CITAS_POR_FRANJA} seriesName="Citas" /> },
      fixed: { render: () => <HeatmapChart title="Ocupación por barbero" min={0} max={100} xLabels={DAYS} yLabels={BARBEROS} data={OCUPACION} seriesName="Ocupación" formatValue={percent} /> },
    },
    casos: {
      activity: {
        note: "Siete días por cinco franjas. Toca una casilla para leer su cifra. El domingo, sin datos, va con borde discontinuo.",
        render: () => <HeatmapChart title="Citas por día y franja" description="Promedio de las últimas 4 semanas" xLabels={DAYS} yLabels={FRANJAS} data={CITAS_POR_FRANJA} seriesName="Citas" />,
      },
      "fixed-scale": {
        label: "Escala fija por barbero",
        note: "Con min={0} y max={100}, dos semanas se comparan con el mismo color.",
        render: () => (
          <HeatmapChart title="Ocupación por barbero" description="Semana del 14 de diciembre, de 0 a 100 %" xLabels={DAYS} yLabels={BARBEROS} data={OCUPACION} seriesName="Ocupación" min={0} max={100} formatValue={percent} />
        ),
      },
      "with-summary": {
        label: "Con titular y pie",
        note: "El titular va escrito encima: nombra lo más lleno y lo más vacío, no todas las casillas.",
        render: () => (
          <HeatmapChart
            title="Citas por día y franja"
            xLabels={DAYS}
            yLabels={FRANJAS}
            data={CITAS_POR_FRANJA}
            seriesName="Citas"
            summary="El viernes de 4 a 6 es lo más lleno; el martes de 8 a 10, lo más vacío"
            footer="Promedio de las últimas 4 semanas"
          />
        ),
      },
    },
    estados: {
      data: { note: "La cuadrícula con su titular y su escala.", render: () => <HeatmapChart title="Cuándo se llena la agenda" xLabels={DAYS} yLabels={FRANJAS} data={CITAS_POR_FRANJA} seriesName="Citas" /> },
      loading: { render: () => <HeatmapChart title="Cuándo se llena la agenda" xLabels={DAYS} yLabels={FRANJAS} data={[]} loading /> },
      empty: { note: "Sin citas en el periodo, un aviso en lugar de una cuadrícula vacía.", render: () => <HeatmapChart title="Cuándo se llena la agenda" xLabels={DAYS} yLabels={FRANJAS} data={[]} emptyLabel="Sin citas en diciembre" /> },
      error: { render: () => <HeatmapChart title="Cuándo se llena la agenda" xLabels={DAYS} yLabels={FRANJAS} data={[]} error="Revisa tu conexión." onRetry={() => undefined} /> },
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
      rest: { hug: true, render: () => <FullDonut /> },
      focus: { hug: true, note: "Al tocarla, o al tocar su fila en la leyenda: crece y el centro dice su cifra.", render: () => <FocusedDonut /> },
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
            <CompositionDonut title="En qué acabaron las citas" center={{ value: "356", label: "citas" }} slices={CITAS_DE_DICIEMBRE} showShare />
            <CompositionDonut title="Cómo se pagó" center={{ value: "14,6 mil", label: "cobrado" }} slices={PAGOS} formatValue={money} showShare />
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
      data: { render: () => <CompositionDonut title="Cómo se pagó" center={{ value: "14,6 mil", label: "cobrado" }} slices={PAGOS} formatValue={money} /> },
      stacked: { note: "Siempre en columna: una fila por parte, con su cifra.", render: () => <CompositionDonut title="Citas de diciembre" slices={CITAS_DE_DICIEMBRE} showShare /> },
      empty: { note: "Todo en cero: emptyLabel en lugar del anillo.", render: () => <CompositionDonut title="Citas de diciembre" slices={[]} emptyLabel="Sin citas en diciembre" /> },
    },
  },
  "bar-list": {
    tipos: {
      card: { note: "Con title lleva su tarjeta, con cabecera y cuenta.", render: () => <BarList title="Lo más pedido" count={357} items={SERVICIOS} unit="citas" /> },
      bare: { render: () => <BarList items={BARBEROS_DE_HOY} unit="citas" /> },
      meta: { render: () => <BarList title="Lo más pedido" items={SERVICIOS_CON_IMPORTE} unit="citas" /> },
      tone: {
        render: () => (
          <BarList
            title="Citas por barbero"
            unit="citas"
            items={[
              { id: "andres", label: "Andrés", value: 42 },
              { id: "mateo", label: "Mateo", value: 38 },
              { id: "daniela", label: "Daniela", value: 19, tone: "warning" },
            ]}
          />
        ),
      },
    },
    casos: {
      ranking: {
        note: "meta pone un segundo dato apagado junto al valor: mandan las citas y el importe acompaña.",
        render: () => <BarList title="Servicios más vendidos" count={282} items={SERVICIOS_CON_IMPORTE} unit="citas" />,
      },
      desglose: {
        note: "Con sorted={false} las filas se quedan como llegan: servicios, productos y propinas, no de mayor a menor.",
        render: () => <BarList title="De dónde salió el ingreso" count="US$ 15.642" items={INGRESO} formatValue={money} sorted={false} />,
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
      data: { render: () => <BarList title="Lo más pedido" items={SERVICIOS} unit="citas" /> },
      limit: { note: "limit={3}: los tres primeros y un «Ver todos» que muestra el resto.", render: () => <BarList title="Lo más pedido" items={SERVICIOS} limit={3} unit="citas" /> },
      clickable: { note: "onItemClick: cada fila es un botón que abre su detalle.", render: () => <BarList title="Lo más pedido" items={SERVICIOS} unit="citas" onItemClick={() => undefined} /> },
      empty: { render: () => <BarList title="Lo más pedido" items={[]} emptyLabel="Sin citas esta semana" /> },
    },
  },
  "distribution-bar": {
    tipos: {
      column: { note: "La leyenda va debajo, una parte por fila.", render: () => <DistributionBar title="Cómo llegan las citas" unit="citas" segments={CANALES} /> },
      row: { skip: "En la app la leyenda va siempre en columna: en fila no cabe el dedo." },
      hint: { render: () => <DistributionBar title="Cuándo se reservan" unit="citas" segments={HORARIOS} /> },
      tone: {
        render: () => (
          <DistributionBar
            title="En qué acabaron las citas"
            unit="citas"
            segments={[
              { id: "done", label: "Completadas", value: 247 },
              { id: "cancelled", label: "Canceladas", value: 38 },
              { id: "missed", label: "No vino", value: 13, tone: "negative" },
            ]}
          />
        ),
      },
    },
    casos: {
      franjas: {
        note: "Los tramos van en su orden: mañana, tarde y noche. Toca uno para destacarlo en la barra.",
        render: () => <DistributionBar title="Cuándo se reservan" description="Diciembre" unit="citas" segments={HORARIOS} />,
      },
      "sin-tono": {
        note: "Sin tone reparte la escala dorada. Sin title es solo la barra con su leyenda, para otro panel.",
        render: () => <DistributionBar unit="citas" segments={CANALES} />,
      },
    },
    estados: {
      data: { render: () => <DistributionBar title="Cómo llegan las citas" unit="citas" segments={CANALES} /> },
      zero: {
        render: () => (
          <DistributionBar
            title="Cuándo se reservan"
            unit="citas"
            segments={[
              { id: "morning", label: "Mañana", value: 105 },
              { id: "afternoon", label: "Tarde", value: 138 },
              { id: "night", label: "Noche", value: 0 },
            ]}
          />
        ),
      },
      empty: { render: () => <DistributionBar title="Cómo llegan las citas" segments={[]} emptyLabel="Sin citas en diciembre" /> },
    },
  },
});
