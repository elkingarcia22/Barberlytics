import * as React from "react";
import { AreaChart, BarChart, DonutChart, HeatmapChart, LineChart, type HeatmapDatum } from "@/components/charts";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ThemaIcon } from "@/icons";
import type { DocVisual, DocVisualItem } from "../../types";
import { ThemedChart } from "../themed";
import {
  CANVAS_KEYBOARD,
  CITAS_POR_BARBERO,
  CITAS_POR_DIA,
  ERROR_REPORTES,
  Frame,
  Mini,
  INGRESOS_POR_DIA,
  INGRESOS_POR_MES,
  InlinePin,
  MOLD_HISTORY,
  NO_SHOWS_POR_MES,
  Pin,
  SERVICIOS,
  seriesSummary,
} from "./shared";

/**
 * Las fichas de los presets montados sobre ChartCard: BarChart, LineChart, AreaChart, DonutChart y HeatmapChart.
 * Todos comparten cabecera, estados (cargando, vacío, error) y la forma de anunciar sus datos.
 */

type PresetState = "data" | "loading" | "empty" | "error";

/** Los cuatro estados de un preset, con la misma pieza de fondo. */
function presetStates(render: (props: { loading?: boolean; empty?: boolean; error?: string | null }) => React.ReactNode): NonNullable<DocVisual["states"]> {
  const item = (id: PresetState, label: string, note: string): DocVisualItem => ({
    id,
    label,
    note,
    render: () => (
      <ThemedChart>
        <Frame className="w-[360px]">{render({ loading: id === "loading", empty: id === "empty", error: id === "error" ? ERROR_REPORTES : null })}</Frame>
      </ThemedChart>
    ),
  });
  return {
    lead: "La tarjeta no cambia de alto entre estados: el título se queda y solo cambia el lienzo. Se recorren solos.",
    items: [
      item("data", "Con datos", "El lienzo con la serie y su tooltip."),
      item("loading", "Cargando", "loading: el skeleton dibuja la silueta de la gráfica mientras llega el reporte."),
      item("empty", "Vacío", "empty: sin citas en el periodo, un aviso en lugar de ejes vacíos."),
      item("error", "Error", "error=\"…\": el mensaje dice qué falló; la tarjeta no desaparece."),
    ],
  };
}

/** Las comprobaciones que valen para todos los presets, más las propias de cada uno al principio. */
function presetChecks(own: NonNullable<DocVisual["checks"]>): NonNullable<DocVisual["checks"]> {
  return [
    ...own,
    { id: "title", title: "El título dice qué y de cuándo", detail: "Es también la etiqueta accesible del lienzo: «Citas por día · esta semana», no «Gráfica».", code: 'title="Citas por día" description="Semana del 14 al 19 de dic"' },
    { id: "summary", title: "Los datos en texto", detail: "El canvas no se lee con lector de pantalla: summary lleva la lista de valores.", code: "summary={<ul><li>Lun: 18</li>…</ul>}" },
    { id: "states", title: "Cargando, vacío y error", detail: "Pasa loading, empty o error en vez de esconder la tarjeta: el tablero no salta.", code: 'loading={isPending} error={error?.message ?? null}' },
    { id: "contrast", title: "Contraste de 3:1 en las series", detail: "Mídelo abajo con el tema del producto: barras y líneas contra la superficie.", code: "AA · elementos gráficos" },
  ];
}

const DOWNLOAD = (
  <Button variant="ghost" size="icon-sm" aria-label="Descargar el reporte">
    <ThemaIcon name="download" />
  </Button>
);

/** La anatomía común de una tarjeta de preset, con su número en cada parte. */
function PresetAnatomy({ children }: { children: React.ReactNode }) {
  return (
    <ThemedChart>
      <div className="relative w-full max-w-md">
        <Pin n={1} className="-left-2 top-5" />
        <Pin n={3} className="-left-2 top-1/2" />
        {children}
      </div>
    </ThemedChart>
  );
}

const PRESET_MARKS = [
  "Cabecera: el título (obligatorio, nombra el lienzo) y la descripción con el periodo.",
  "Acciones a la derecha: descargar, cambiar de vista. Son lo único que toma el foco.",
  "El lienzo role=\"img\" con aria-label = título; summary va en sr-only al lado.",
  "El pie: la fuente o la fecha de corte, en texto apagado.",
];

const anatomyActions = (
  <span className="flex items-center gap-1">
    <InlinePin n={2} />
    {DOWNLOAD}
  </span>
);
const anatomyFooter = (
  <span className="flex items-center gap-2">
    <InlinePin n={4} />
    Corte: hoy 6:00 p. m. · sede Centro
  </span>
);

/* ── BarChart ──────────────────────────────────────────────────────────────────────────── */

function BarsByPeriod() {
  const [period, setPeriod] = React.useState("week");
  const week = period === "week";
  return (
    <ThemedChart>
      <div className="w-full max-w-lg">
        <BarChart
          title={week ? "Citas por día" : "Citas por barbero"}
          description={week ? "Semana del 14 al 19 de dic" : "Diciembre, hasta hoy"}
          data={week ? CITAS_POR_DIA : CITAS_POR_BARBERO}
          horizontal={!week}
          seriesName="Citas"
          height={220}
          summary={seriesSummary(week ? CITAS_POR_DIA : CITAS_POR_BARBERO)}
          actions={DOWNLOAD}
          filters={
            <ToggleGroup type="single" variant="segmented" size="sm" value={period} onValueChange={(value) => value && setPeriod(value)} aria-label="Ver por">
              <ToggleGroupItem value="week">Por día</ToggleGroupItem>
              <ToggleGroupItem value="barber">Por barbero</ToggleGroupItem>
            </ToggleGroup>
          }
          footer="Solo citas atendidas; los no-show no cuentan."
        />
      </div>
    </ThemedChart>
  );
}

export const barChartVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Dos orientaciones según lo que se compara. Toca una.",
    items: [
      { id: "vertical", label: "Vertical", note: "Para una secuencia ordenada (días, meses): el tiempo corre a lo ancho.", code: "<BarChart data={citasPorDia} />", render: () => <ThemedChart><Mini><BarChart title="Citas por día" data={CITAS_POR_DIA} seriesName="Citas" height={140} /></Mini></ThemedChart> },
      { id: "horizontal", label: "Horizontal", note: "horizontal para un ranking con nombres largos: barberos o servicios se leen sin girar.", code: "<BarChart horizontal data={citasPorBarbero} />", render: () => <ThemedChart><Mini><BarChart title="Citas por barbero" data={CITAS_POR_BARBERO} seriesName="Citas" horizontal height={140} /></Mini></ThemedChart> },
      { id: "actions", label: "Con acciones", note: "actions a la derecha del título: descargar o abrir el detalle.", code: "<BarChart actions={<Button size=\"icon-sm\" aria-label=\"Descargar\">…</Button>} />", render: () => <ThemedChart><Mini><BarChart title="Servicios del mes" data={SERVICIOS} seriesName="Pedidos" actions={DOWNLOAD} height={140} /></Mini></ThemedChart> },
    ],
  },
  anatomy: {
    lead: "Un preset es una ChartCard con su option ya escrita: tú das los datos, la tarjeta pone lo demás.",
    render: () => (
      <PresetAnatomy>
        <BarChart title="Citas por día" description="Semana del 14 al 19 de dic" data={CITAS_POR_DIA} seriesName="Citas" height={160} actions={anatomyActions} footer={anatomyFooter} />
      </PresetAnatomy>
    ),
    marks: PRESET_MARKS,
  },
  states: presetStates((state) => <BarChart title="Citas por día" data={CITAS_POR_DIA} seriesName="Citas" height={150} {...state} />),
  inAction: { lead: "Métricas de la sede: la misma tarjeta cambia de corte con el filtro de la cabecera y gira a horizontal para el ranking.", hint: "Cambia «Ver por»", render: () => <BarsByPeriod /> },
  keyboard: CANVAS_KEYBOARD,
  checks: presetChecks([
    { id: "orientation", title: "Horizontal para nombres", detail: "Si las etiquetas son nombres (barberos, servicios), horizontal: no se cortan ni se giran.", code: "horizontal" },
    { id: "zero", title: "El eje empieza en cero", detail: "Las barras comparan longitudes: no recortes el eje para exagerar diferencias.", code: "yAxis: { min: 0 }" },
  ]),
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace BarChart", body: "Preset de barras sobre ChartCard, vertical u horizontal." }],
};

/* ── LineChart ─────────────────────────────────────────────────────────────────────────── */

function LineByMetric() {
  const [metric, setMetric] = React.useState("income");
  const income = metric === "income";
  return (
    <ThemedChart>
      <div className="w-full max-w-lg">
        <LineChart
          title={income ? "Ingresos por mes" : "No-show por mes"}
          description={income ? "En millones de pesos · último semestre" : "Citas perdidas · último semestre"}
          data={income ? INGRESOS_POR_MES : NO_SHOWS_POR_MES}
          seriesName={income ? "Ingresos (M)" : "No-show"}
          height={220}
          summary={seriesSummary(income ? INGRESOS_POR_MES : NO_SHOWS_POR_MES)}
          filters={
            <ToggleGroup type="single" variant="segmented" size="sm" value={metric} onValueChange={(value) => value && setMetric(value)} aria-label="Métrica">
              <ToggleGroupItem value="income">Ingresos</ToggleGroupItem>
              <ToggleGroupItem value="noshow">No-show</ToggleGroupItem>
            </ToggleGroup>
          }
        />
      </div>
    </ThemedChart>
  );
}

export const lineChartVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La misma serie con la curva suave o con tramos rectos. Toca una.",
    items: [
      { id: "smooth", label: "Suave", note: "smooth por defecto: una tendencia que se lee de un vistazo.", code: "<LineChart data={ingresosPorMes} />", render: () => <ThemedChart><Mini><LineChart title="Ingresos por mes" data={INGRESOS_POR_MES} seriesName="Ingresos (M)" height={140} /></Mini></ThemedChart> },
      { id: "straight", label: "Recta", note: "smooth={false} cuando cada punto es un corte exacto (cierre de mes) y la curva inventaría valores.", code: "<LineChart smooth={false} data={ingresosPorMes} />", render: () => <ThemedChart><Mini><LineChart title="Ingresos por mes" data={INGRESOS_POR_MES} seriesName="Ingresos (M)" smooth={false} height={140} /></Mini></ThemedChart> },
      { id: "falling", label: "Bajando", note: "Una serie que cae (no-show) usa el mismo color: lo bueno o lo malo lo dice el título, no el tono.", code: "<LineChart title=\"No-show por mes\" data={noShows} />", render: () => <ThemedChart><Mini><LineChart title="No-show por mes" data={NO_SHOWS_POR_MES} seriesName="No-show" height={140} /></Mini></ThemedChart> },
    ],
  },
  anatomy: {
    lead: "Una línea sobre el tiempo dentro de ChartCard: los meses abajo, el valor a la izquierda, el tooltip por eje.",
    render: () => (
      <PresetAnatomy>
        <LineChart title="Ingresos por mes" description="En millones de pesos" data={INGRESOS_POR_MES} seriesName="Ingresos (M)" height={160} actions={anatomyActions} footer={anatomyFooter} />
      </PresetAnatomy>
    ),
    marks: PRESET_MARKS,
  },
  states: presetStates((state) => <LineChart title="Ingresos por mes" data={INGRESOS_POR_MES} seriesName="Ingresos (M)" height={150} {...state} />),
  inAction: { lead: "El semestre de la sede: el filtro cambia de métrica y el título cambia con ella.", hint: "Cambia la métrica", render: () => <LineByMetric /> },
  keyboard: CANVAS_KEYBOARD,
  checks: presetChecks([
    { id: "time", title: "Solo para series en el tiempo", detail: "Si el eje X no es tiempo (barberos, servicios), es un BarChart.", code: "data={ingresosPorMes}" },
    { id: "unit", title: "La unidad en la descripción", detail: "«En millones de pesos»: el eje solo pone números.", code: 'description="En millones de pesos"' },
  ]),
  history: [MOLD_HISTORY, { date: "16 dic 2026", title: "Skeleton con su silueta", body: "Mientras carga, el skeleton dibuja una línea en vez de barras." }, { date: "20 sep 2026", title: "Nace LineChart", body: "Preset de línea sobre ChartCard." }],
};

/* ── AreaChart ─────────────────────────────────────────────────────────────────────────── */

const INGRESOS_ACUMULADOS = INGRESOS_POR_DIA.reduce<{ label: string; value: number }[]>((acc, item) => [...acc, { label: item.label, value: (acc.at(-1)?.value ?? 0) + item.value }], []);

export const areaChartVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El área pesa más que la línea: para un volumen que se acumula. Toca una.",
    items: [
      { id: "cumulative", label: "Acumulado", note: "Lo que llevas facturado en la semana: el área crece y nunca baja.", code: "<AreaChart data={ingresosAcumulados} />", render: () => <ThemedChart><Mini><AreaChart title="Ingresos acumulados" data={INGRESOS_ACUMULADOS} seriesName="Miles de pesos" height={140} /></Mini></ThemedChart> },
      { id: "daily", label: "Por día", note: "Un volumen por día, cuando importa el tamaño y no solo la tendencia.", code: "<AreaChart data={ingresosPorDia} />", render: () => <ThemedChart><Mini><AreaChart title="Ingresos por día" data={INGRESOS_POR_DIA} seriesName="Miles de pesos" height={140} /></Mini></ThemedChart> },
      { id: "straight", label: "Recta", note: "smooth={false} para cortes exactos sin interpolar.", code: "<AreaChart smooth={false} … />", render: () => <ThemedChart><Mini><AreaChart title="Ingresos por mes" data={INGRESOS_POR_MES} seriesName="Millones" smooth={false} height={140} /></Mini></ThemedChart> },
    ],
  },
  anatomy: {
    lead: "La línea con su relleno degradado hacia el eje, dentro de ChartCard.",
    render: () => (
      <PresetAnatomy>
        <AreaChart title="Ingresos acumulados" description="Semana del 14 al 19 de dic · miles de pesos" data={INGRESOS_ACUMULADOS} seriesName="Miles de pesos" height={160} actions={anatomyActions} footer={anatomyFooter} />
      </PresetAnatomy>
    ),
    marks: PRESET_MARKS,
  },
  states: presetStates((state) => <AreaChart title="Ingresos acumulados" data={INGRESOS_ACUMULADOS} seriesName="Miles de pesos" height={150} {...state} />),
  inAction: {
    lead: "Cierre de semana en la caja: el área acumulada dice cuánto va facturado y el pie, contra qué meta.",
    render: () => (
      <ThemedChart>
        <div className="w-full max-w-lg">
          <AreaChart title="Ingresos acumulados" description="Semana del 14 al 19 de dic · miles de pesos" data={INGRESOS_ACUMULADOS} seriesName="Miles de pesos" height={220} summary={seriesSummary(INGRESOS_ACUMULADOS, " mil")} actions={DOWNLOAD} footer="Meta de la semana: 7.000 mil · vas en 7.400." />
        </div>
      </ThemedChart>
    ),
  },
  keyboard: CANVAS_KEYBOARD,
  checks: presetChecks([
    { id: "volume", title: "Área para volumen", detail: "Si solo importa la tendencia, LineChart pesa menos en el tablero.", code: "<LineChart …/>" },
    { id: "one", title: "Una serie por tarjeta", detail: "Dos áreas encima se tapan: separa en dos tarjetas o usa líneas.", code: "data={ingresosAcumulados}" },
  ]),
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace AreaChart", body: "Preset de área sobre ChartCard, con relleno del color del tema." }],
};

/* ── DonutChart ────────────────────────────────────────────────────────────────────────── */

const PAGOS = [
  { label: "Tarjeta", value: 46 },
  { label: "Efectivo", value: 31 },
  { label: "Transferencia", value: 18 },
  { label: "Saldo a favor", value: 5 },
];

export const donutChartVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Anillo o torta: la misma partición de un total. Toca una.",
    items: [
      { id: "donut", label: "Dona", note: "variant=\"donut\" por defecto: el hueco aligera y deja ver el reparto.", code: "<DonutChart data={formasDePago} />", render: () => <ThemedChart><Mini><DonutChart title="Formas de pago" data={PAGOS} seriesName="Cuentas" height={140} /></Mini></ThemedChart> },
      { id: "pie", label: "Torta", note: "variant=\"pie\" cuando una parte domina y se quiere ver su peso entero.", code: '<DonutChart variant="pie" data={formasDePago} />', render: () => <ThemedChart><Mini><DonutChart title="Formas de pago" data={PAGOS} seriesName="Cuentas" variant="pie" height={140} /></Mini></ThemedChart> },
    ],
  },
  anatomy: {
    lead: "Un reparto sobre un total con la leyenda que pone ECharts, dentro de ChartCard.",
    render: () => (
      <PresetAnatomy>
        <DonutChart title="Formas de pago" description="Cuentas de diciembre" data={PAGOS} seriesName="Cuentas" height={180} actions={anatomyActions} footer={anatomyFooter} />
      </PresetAnatomy>
    ),
    marks: PRESET_MARKS,
  },
  states: presetStates((state) => <DonutChart title="Formas de pago" data={PAGOS} seriesName="Cuentas" height={160} {...state} />),
  inAction: {
    lead: "La caja del mes: cómo pagan los clientes, con el detalle en texto para quien no ve el anillo.",
    render: () => (
      <ThemedChart>
        <div className="w-full max-w-md">
          <DonutChart title="Formas de pago" description="Cuentas de diciembre · 100 cobros" data={PAGOS} seriesName="Cuentas" height={240} summary={seriesSummary(PAGOS, " %")} actions={DOWNLOAD} />
        </div>
      </ThemedChart>
    ),
  },
  rules: [
    {
      title: "Pocas porciones",
      bad: { note: "Siete servicios en un anillo: las porciones pequeñas no se distinguen.", render: () => <ThemedChart><Frame><DonutChart title="Servicios" data={[...SERVICIOS, { label: "Mascarilla", value: 6 }, { label: "Tinte", value: 4 }]} height={110} /></Frame></ThemedChart> },
      good: { note: "Hasta cinco partes; para un ranking más largo, BarList o barras horizontales.", render: () => <ThemedChart><Frame><DonutChart title="Formas de pago" data={PAGOS} height={110} /></Frame></ThemedChart> },
    },
  ],
  keyboard: CANVAS_KEYBOARD,
  checks: presetChecks([
    { id: "parts", title: "De dos a cinco partes", detail: "Más porciones no se leen: agrupa en «Otros» o cambia a barras.", code: "data.length <= 5" },
    { id: "total", title: "Las partes suman un total", detail: "Si no son partes de lo mismo (citas y clientes), no es una dona.", code: "Σ value = 100 %" },
  ]),
  history: [MOLD_HISTORY, { date: "25 nov 2026", title: "Anillo más fino", body: "Gráficas más finas en todo el sistema." }, { date: "20 sep 2026", title: "Nace DonutChart", body: "Preset de dona o torta sobre ChartCard." }],
};

/* ── HeatmapChart ──────────────────────────────────────────────────────────────────────── */

const FRANJAS = ["9 a. m.", "11 a. m.", "1 p. m.", "3 p. m.", "5 p. m.", "7 p. m."];
const OCUPACION = [
  [40, 55, 60, 70, 85, 95],
  [35, 50, 45, 65, 80, 90],
  [45, 60, 55, 75, 90, 98],
  [50, 65, 60, 80, 95, 100],
  [60, 75, 70, 90, 100, 100],
  [85, 95, 90, 100, 100, 92],
];
const OCUPACION_DATA: HeatmapDatum[] = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].flatMap((day, row) => FRANJAS.map((slot, col) => ({ x: slot, y: day, value: OCUPACION[row][col] })));
const DIAS_FILA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

const heatmap = (props: Partial<React.ComponentProps<typeof HeatmapChart>> & { height: number }) => (
  <HeatmapChart title="Ocupación de sillas" xLabels={FRANJAS} yLabels={DIAS_FILA} data={OCUPACION_DATA} seriesName="Ocupación %" {...props} />
);

export const heatmapChartVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La escala sale de los datos o se fija a mano. Toca una.",
    items: [
      { id: "auto", label: "Escala de los datos", note: "Sin min/max el color va del valor más bajo al más alto de la serie.", code: "<HeatmapChart xLabels={franjas} yLabels={dias} data={ocupacion} />", render: () => <ThemedChart><Mini>{heatmap({ height: 140 })}</Mini></ThemedChart> },
      { id: "fixed", label: "Escala fija", note: "min={0} max={100} para porcentajes: dos semanas se comparan con el mismo color.", code: "<HeatmapChart min={0} max={100} … />", render: () => <ThemedChart><Mini>{heatmap({ height: 140, min: 0, max: 100 })}</Mini></ThemedChart> },
    ],
  },
  anatomy: {
    lead: "Una rejilla día × franja en canvas: el color dice cuánto, el tooltip dice el número exacto.",
    render: () => <PresetAnatomy>{heatmap({ height: 200, description: "Semana del 14 al 19 de dic · % de sillas ocupadas", min: 0, max: 100, actions: anatomyActions, footer: anatomyFooter })}</PresetAnatomy>,
    marks: [PRESET_MARKS[0], PRESET_MARKS[1], "La rejilla con la escala de color (visualMap); cada celda es una franja de un día.", PRESET_MARKS[3]],
  },
  states: presetStates((state) => heatmap({ height: 170, min: 0, max: 100, ...state })),
  inAction: {
    lead: "Planear turnos: dónde se llenan las sillas y cuándo sobra un barbero.",
    render: () => (
      <ThemedChart>
        <div className="w-full max-w-xl">{heatmap({ height: 260, min: 0, max: 100, description: "Semana del 14 al 19 de dic · % de sillas ocupadas", footer: "Viernes y sábado desde las 5 p. m. pasan del 95 %: abre una silla más.", summary: <p>Viernes y sábado por la tarde, ocupación de 95 a 100 %. Martes por la mañana, 35 %.</p> })}</div>
      </ThemedChart>
    ),
  },
  keyboard: CANVAS_KEYBOARD,
  checks: presetChecks([
    { id: "scale", title: "Escala fija para porcentajes", detail: "min={0} max={100}: si no, una semana floja se ve igual de roja que una llena.", code: "min={0} max={100}" },
    { id: "matrix", title: "Si hay que tocar celdas, HeatmapMatrix", detail: "El canvas no toma foco; para celdas con acción o filas que se abren, la matriz en HTML.", code: "<HeatmapMatrix onCellClick={…} />" },
  ]),
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace HeatmapChart", body: "Preset de mapa de calor con visualMap sobre ChartCard." }],
};
