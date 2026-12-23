import * as React from "react";
import { ChartCard, ChartShell, EChart, type EChartsOption } from "@/components/charts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ThemaIcon } from "@/icons";
import type { DocVisual } from "../../types";
import { ThemedChart } from "../themed";
import { CANVAS_KEYBOARD, CITAS_POR_BARBERO, CITAS_POR_DIA, DIAS_ABIERTOS, ERROR_REPORTES, Frame, INGRESOS_POR_DIA, Mini, InlinePin, MOLD_HISTORY, Pin, SERVICIOS, seriesSummary, Stage } from "./shared";

/**
 * Las fichas de la base de las gráficas: EChart (el lienzo), ChartShell (lienzo + estados + a11y) y ChartCard
 * (la tarjeta con cabecera). Los presets se montan encima de las tres.
 */

const labels = (data: readonly { label: string }[]) => data.map((item) => item.label);
const values = (data: readonly { value: number }[]) => data.map((item) => item.value);

const barsOption: EChartsOption = {
  tooltip: { trigger: "axis" },
  grid: { left: 28, right: 8, top: 12, bottom: 24 },
  xAxis: { type: "category", data: labels(CITAS_POR_DIA) },
  yAxis: { type: "value" },
  series: [{ name: "Citas", type: "bar", data: values(CITAS_POR_DIA), barMaxWidth: 28 }],
};

const lineOption: EChartsOption = {
  tooltip: { trigger: "axis" },
  grid: { left: 36, right: 8, top: 12, bottom: 24 },
  xAxis: { type: "category", data: [...DIAS_ABIERTOS], boundaryGap: false },
  yAxis: { type: "value" },
  series: [{ name: "Ingresos (miles)", type: "line", smooth: true, data: values(INGRESOS_POR_DIA) }],
};

const mixedOption: EChartsOption = {
  tooltip: { trigger: "axis" },
  legend: { top: 0 },
  grid: { left: 36, right: 36, top: 32, bottom: 24 },
  xAxis: { type: "category", data: [...DIAS_ABIERTOS] },
  yAxis: [{ type: "value" }, { type: "value" }],
  series: [
    { name: "Citas", type: "bar", data: values(CITAS_POR_DIA), barMaxWidth: 24 },
    { name: "Ingresos (miles)", type: "line", smooth: true, yAxisIndex: 1, data: values(INGRESOS_POR_DIA) },
  ],
};

const pieOption: EChartsOption = {
  tooltip: { trigger: "item" },
  series: [{ name: "Servicios", type: "pie", radius: ["55%", "80%"], label: { show: false }, data: SERVICIOS.map((item) => ({ name: item.label, value: item.value })) }],
};

const radarOption: EChartsOption = {
  tooltip: {},
  radar: { radius: "68%", indicator: [{ name: "Puntualidad", max: 5 }, { name: "Trato", max: 5 }, { name: "Corte", max: 5 }, { name: "Limpieza", max: 5 }, { name: "Precio", max: 5 }] },
  series: [{ type: "radar", data: [{ name: "Mateo", value: [4.8, 4.9, 4.7, 4.6, 4.1] }] }],
};

const SHAPES = [
  { id: "bar", label: "Barras", note: "type: \"bar\". Comparar cantidades: citas por día.", code: 'series: [{ type: "bar", data }]', option: barsOption },
  { id: "line", label: "Línea", note: "type: \"line\". Una tendencia en el tiempo.", code: 'series: [{ type: "line", smooth: true, data }]', option: lineOption },
  { id: "mixed", label: "Mixta", note: "Barras y línea con dos ejes: citas e ingresos de la misma semana.", code: "yAxis: [{…}, {…}], series: [{ type: \"bar\" }, { type: \"line\", yAxisIndex: 1 }]", option: mixedOption },
  { id: "pie", label: "Anillo", note: "type: \"pie\" con radius en dos valores: un reparto.", code: 'series: [{ type: "pie", radius: ["55%", "80%"] }]', option: pieOption },
  { id: "radar", label: "Radar", note: "type: \"radar\" para la nota de un barbero en cinco ejes. Registrado en registerECharts.", code: 'radar: { indicator }, series: [{ type: "radar" }]', option: radarOption },
] as const;

/* ── Opciones de los «Haz y evita» ──────────────────────────────────────────────────────── */

/** Un color por barra: la paleta se gasta en adornar, no en decir algo. */
const rainbowBarsOption: EChartsOption = { ...barsOption, series: [{ name: "Citas", type: "bar", colorBy: "data", data: values(CITAS_POR_DIA), barMaxWidth: 28 }] };

const CITAS_BARBERO_DIA: Record<string, number[]> = {
  Mateo: [6, 7, 6, 8, 9, 11],
  Daniela: [5, 6, 7, 6, 8, 10],
  Camilo: [3, 4, 5, 6, 7, 9],
  Julián: [2, 3, 4, 4, 6, 7],
  Andrés: [2, 2, 2, 3, 4, 4],
};

const linesGrid = { left: 24, right: 8, top: 12, bottom: 24 };

/** Cinco barberos en cinco líneas que se cruzan: nadie sigue una. */
const spaghettiOption: EChartsOption = {
  tooltip: { trigger: "axis" },
  grid: linesGrid,
  xAxis: { type: "category", data: [...DIAS_ABIERTOS], boundaryGap: false },
  yAxis: { type: "value" },
  series: Object.entries(CITAS_BARBERO_DIA).map(([name, data]) => ({ name, type: "line" as const, data, symbol: "none" })),
};

/** Lo que se quiere leer contra su referencia: Mateo frente al promedio del equipo. */
const focusOption: EChartsOption = {
  tooltip: { trigger: "axis" },
  legend: { top: 0, itemWidth: 12, itemHeight: 8 },
  grid: { ...linesGrid, top: 28 },
  xAxis: { type: "category", data: [...DIAS_ABIERTOS], boundaryGap: false },
  yAxis: { type: "value" },
  series: [
    { name: "Mateo", type: "line", data: CITAS_BARBERO_DIA.Mateo, symbol: "none" },
    { name: "Promedio", type: "line", data: [4, 4, 5, 5, 7, 8], symbol: "none", lineStyle: { type: "dashed", width: 1 } },
  ],
};

/** Una semana sin citas dibujada igual: ejes y barras en cero que parecen un fallo. */
const zeroBarsOption: EChartsOption = { ...barsOption, series: [{ name: "Citas", type: "bar", data: DIAS_ABIERTOS.map(() => 0), barMaxWidth: 28 }] };

/** El eje recortado: el sábado parece el doble que el jueves y no lo es. */
const cutAxisOption: EChartsOption = { ...barsOption, yAxis: { type: "value", min: 16 } };
const zeroAxisOption: EChartsOption = { ...barsOption, yAxis: { type: "value", min: 0 } };

/** Una tarjeta del sistema reducida para el comparador. */
function RuleCard({ children }: { children: React.ReactNode }) {
  return (
    <ThemedChart>
      <Mini>{children}</Mini>
    </ThemedChart>
  );
}

/** Un lienzo suelto, a su ancho fijo. */
function RuleCanvas({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <ThemedChart>
      <Frame className={className ?? "w-[260px]"}>{children}</Frame>
    </ThemedChart>
  );
}

/* ── EChart ────────────────────────────────────────────────────────────────────────────── */

function ShapeSwitcher() {
  const [shape, setShape] = React.useState<string>("bar");
  const current = SHAPES.find((item) => item.id === shape) ?? SHAPES[0];
  return (
    <ThemedChart>
      <div className="flex w-full max-w-lg flex-col gap-3">
        <ToggleGroup type="single" variant="segmented" size="sm" value={shape} onValueChange={(value) => value && setShape(value)} aria-label="Forma">
          {SHAPES.map((item) => (
            <ToggleGroupItem key={item.id} value={item.id}>{item.label}</ToggleGroupItem>
          ))}
        </ToggleGroup>
        <EChart key={current.id} option={current.option} height={240} />
      </div>
    </ThemedChart>
  );
}

export const echartVisual: DocVisual = {
  variants: {
    layout: "showcase",
    lead: "Cualquier serie registrada en registerECharts, con los colores del tema. Toca una.",
    items: SHAPES.map((shape) => ({ id: shape.id, label: shape.label, note: shape.note, code: shape.code, render: () => <ThemedChart><Stage><EChart option={shape.option} height={320} /></Stage></ThemedChart> })),
  },
  anatomy: {
    lead: "EChart no pinta marco: es el div que ECharts convierte en canvas, más el skeleton y el vacío encima.",
    render: () => (
      <ThemedChart>
        <div className="relative w-full max-w-md">
          <Pin n={1} className="-left-2 -top-2" />
          <Pin n={2} className="right-2 top-0" />
          <Pin n={3} className="-bottom-2 left-1/2" />
          <EChart option={mixedOption} height={200} />
        </div>
      </ThemedChart>
    ),
    marks: [
      "El contenedor con su height fijo: ResizeObserver lo redimensiona al cambiar el ancho.",
      "El tema: getChartTheme() lee los tokens del <html> y se rehace al cambiar de tema o de modo.",
      "Encima, cuando toca, el skeleton (loading) o el aviso de vacío (empty); el canvas sigue en el DOM.",
    ],
  },
  states: {
    lead: "EChart solo sabe de carga y vacío; el error lo pone ChartShell. Se recorren solos.",
    items: [
      { id: "data", label: "Con datos", render: () => <ThemedChart><Frame><EChart option={barsOption} height={160} /></Frame></ThemedChart> },
      { id: "loading", label: "Cargando", note: "loading con loadingShape=\"bar\" | \"line\" | \"donut\".", render: () => <ThemedChart><Frame><EChart option={barsOption} height={160} loading /></Frame></ThemedChart> },
      { id: "loading-line", label: "Cargando una línea", note: "loadingShape=\"line\": la silueta anticipa la forma.", render: () => <ThemedChart><Frame><EChart option={lineOption} height={160} loading loadingShape="line" /></Frame></ThemedChart> },
      { id: "empty", label: "Vacío", note: "empty: sin datos, el aviso en lugar de ejes sueltos.", render: () => <ThemedChart><Frame><EChart option={barsOption} height={160} empty /></Frame></ThemedChart> },
    ],
  },
  inAction: { lead: "La misma semana de la sucursal en cinco formas: cambia la option, el tema no se toca.", hint: "Cambia la forma", render: () => <ShapeSwitcher /> },
  rules: [
    {
      title: "El color dice algo o no se usa",
      bad: { note: "Un color por día: parece que cada barra es una categoría distinta.", render: () => <RuleCanvas><EChart option={rainbowBarsOption} height={150} /></RuleCanvas> },
      good: { note: "Una serie, un color del tema: se comparan las alturas.", render: () => <RuleCanvas><EChart option={barsOption} height={150} /></RuleCanvas> },
    },
    {
      title: "Pocas series a la vez",
      bad: { note: "Cinco barberos en cinco líneas que se cruzan: no se sigue ninguna.", render: () => <RuleCanvas><EChart option={spaghettiOption} height={150} /></RuleCanvas> },
      good: { note: "La que importa contra su referencia: Mateo frente al promedio.", render: () => <RuleCanvas><EChart option={focusOption} height={150} /></RuleCanvas> },
    },
    {
      title: "No va solo",
      bad: { note: "Un lienzo pelado: nadie sabe qué cuenta ni de qué semana es.", render: () => <RuleCanvas><EChart option={barsOption} height={130} /></RuleCanvas> },
      good: { note: "Dentro de ChartCard: título, periodo y etiqueta accesible.", render: () => <RuleCard><ChartCard title="Citas por día" description="Semana del 14 al 19 de dic" option={barsOption} height={120} /></RuleCard> },
    },
  ],
  checks: [
    { id: "label", title: "No va solo", detail: "EChart no tiene role ni etiqueta: en una pantalla va dentro de ChartShell o ChartCard.", code: "<ChartShell ariaLabel=\"Citas por día\" option={option} />" },
    { id: "height", title: "Alto fijo", detail: "Sin height el canvas no mide: pasa un número o un valor CSS.", code: "height={240}" },
    { id: "colors", title: "Colores del tema", detail: "No escribas hex en la option: el tema pone la paleta y la cambia con claro/oscuro.", code: "series: [{ type: \"bar\", data }] // sin itemStyle.color" },
    { id: "register", title: "Serie registrada", detail: "Una serie nueva (gauge, sankey) se registra en registerECharts o junto a su pieza.", code: "echarts.use([GaugeChart])" },
    { id: "contrast", title: "Contraste de 3:1 en las series", detail: "Mídelo abajo con el tema del producto.", code: "AA · elementos gráficos" },
  ],
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace EChart", body: "Wrapper de Apache ECharts con el tema leído de los tokens." }],
};

/* ── ChartShell ────────────────────────────────────────────────────────────────────────── */

export const chartShellVisual: DocVisual = {
  variants: {
    layout: "showcase",
    lead: "La estructura sin tarjeta: lienzo, estados y lo accesible. Toca una.",
    items: [
      { id: "option", label: "Con option", note: "Le pasas la option y pinta EChart dentro.", code: '<ChartShell ariaLabel="Citas por día" option={option} />', render: () => <ThemedChart><Stage><ChartShell ariaLabel="Citas por día" option={barsOption} height={300} /></Stage></ThemedChart> },
      { id: "footer", label: "Con pie", note: "footer bajo el lienzo: la fuente o la fecha de corte.", code: '<ChartShell footer="Corte: hoy 6:00 p. m." … />', render: () => <ThemedChart><Stage><ChartShell ariaLabel="Citas por día" option={barsOption} height={280} footer="Corte: hoy 6:00 p. m." /></Stage></ThemedChart> },
      { id: "children", label: "Con hijos", note: "children en vez de option: una visualización en HTML con los mismos estados.", code: '<ChartShell ariaLabel="Meta de la semana"><MiBarra /></ChartShell>', render: () => <Stage><ChartShell ariaLabel="Meta de la semana" height={60}><GoalBar /></ChartShell></Stage> },
    ],
  },
  anatomy: {
    lead: "Un section con su etiqueta, el lienzo role=\"img\" y el pie. Todo lo que comparten las gráficas sin la tarjeta.",
    render: () => (
      <ThemedChart>
        <div className="relative w-full max-w-md">
          <Pin n={1} className="-left-2 -top-2" />
          <Pin n={2} className="-left-2 top-1/3" />
          <ChartShell ariaLabel="Citas por día" summary={seriesSummary(CITAS_POR_DIA)} option={barsOption} height={180} footer={<span className="flex items-center gap-2"><InlinePin n={3} />Corte: hoy 6:00 p. m. · sucursal Centro</span>} />
        </div>
      </ThemedChart>
    ),
    marks: [
      "La etiqueta sr-only (ariaLabel) y el summary con los datos en texto: lo que oye el lector de pantalla.",
      "La región role=\"img\" con su alto: EChart, los hijos, el skeleton o el error, siempre del mismo alto.",
      "El pie, en texto apagado.",
    ],
  },
  states: {
    lead: "Los cuatro estados en el mismo alto. Se recorren solos.",
    items: [
      { id: "data", label: "Con datos", render: () => <ThemedChart><Frame><ChartShell ariaLabel="Citas por día" option={barsOption} height={160} /></Frame></ThemedChart> },
      { id: "loading", label: "Cargando", render: () => <ThemedChart><Frame><ChartShell ariaLabel="Citas por día" option={barsOption} height={160} loading /></Frame></ThemedChart> },
      { id: "empty", label: "Vacío", render: () => <ThemedChart><Frame><ChartShell ariaLabel="Citas por día" option={barsOption} height={160} empty /></Frame></ThemedChart> },
      { id: "error", label: "Error", note: "error=\"…\": el recuadro dice qué falló.", render: () => <ThemedChart><Frame><ChartShell ariaLabel="Citas por día" option={barsOption} height={160} error={ERROR_REPORTES} /></Frame></ThemedChart> },
    ],
  },
  rules: [
    {
      title: "Vacío, no ejes en cero",
      bad: { note: "Una semana sin citas pintada como datos: parece que se rompió.", render: () => <RuleCanvas><ChartShell ariaLabel="Citas por día" option={zeroBarsOption} height={140} /></RuleCanvas> },
      good: { note: "empty: el aviso dice que no hubo citas.", render: () => <RuleCanvas><ChartShell ariaLabel="Citas por día" option={zeroBarsOption} height={140} empty /></RuleCanvas> },
    },
    {
      title: "El error dice qué hacer",
      bad: { note: "«Error» a secas: ni qué falló ni qué hacer ahora.", render: () => <RuleCanvas><ChartShell ariaLabel="Citas por día" option={barsOption} height={140} error="Error" /></RuleCanvas> },
      good: { note: "Qué no llegó y que se puede intentar de nuevo.", render: () => <RuleCanvas><ChartShell ariaLabel="Citas por día" option={barsOption} height={140} error={ERROR_REPORTES} /></RuleCanvas> },
    },
    {
      title: "Sin caja propia",
      bad: { note: "ChartShell metido en una Card con su título a mano: dos piezas haciendo una.", render: () => <RuleCanvas><Card><CardHeader className="pb-2"><CardTitle className="text-sm">Citas por día</CardTitle></CardHeader><CardContent><ChartShell ariaLabel="Citas por día" option={barsOption} height={100} /></CardContent></Card></RuleCanvas> },
      good: { note: "Si lleva título, es una ChartCard: la cabecera ya viene.", render: () => <RuleCard><ChartCard title="Citas por día" description="Semana del 14 al 19 de dic" option={barsOption} height={120} /></RuleCard> },
    },
  ],
  checks: [
    { id: "label", title: "ariaLabel propio", detail: "Por defecto dice «Gráfico»: nómbralo con lo que muestra.", code: 'ariaLabel="Citas por día"' },
    { id: "summary", title: "Los datos en texto", detail: "summary lleva la lista de valores para quien no ve el canvas.", code: "summary={<ul>…</ul>}" },
    { id: "error", title: "El error dice qué hacer", detail: "Un mensaje que explique y, si se puede, cómo intentarlo de nuevo.", code: 'error="No se pudo traer el reporte. Inténtalo de nuevo en un momento."' },
    { id: "frame", title: "Sin caja propia", detail: "ChartShell no pinta tarjeta: si necesitas título, ChartCard; no le pongas un borde a mano.", code: "<ChartCard title=\"…\">" },
  ],
  history: [MOLD_HISTORY, { date: "22 sep 2026", title: "Hijos y pie", body: "Acepta children en vez de option y un footer bajo el lienzo." }, { date: "20 sep 2026", title: "Nace ChartShell", body: "Lienzo, estados y a11y comunes a todas las gráficas." }],
};

/** Una barra de meta en HTML, para mostrar ChartShell con hijos. */
function GoalBar() {
  return (
    <div className="flex h-full flex-col justify-center gap-1.5">
      <div className="flex justify-between text-xs text-text-secondary"><span>Meta de la semana</span><span className="font-semibold tabular-nums text-text-primary">74 %</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full w-full origin-left rounded-full bg-primary" style={{ transform: "scaleX(0.74)" }} /></div>
    </div>
  );
}

/* ── ChartCard ─────────────────────────────────────────────────────────────────────────── */

function CardWithPeriod() {
  const [view, setView] = React.useState("day");
  const byDay = view === "day";
  const data = byDay ? CITAS_POR_DIA : CITAS_POR_BARBERO;
  const option: EChartsOption = { ...barsOption, xAxis: { type: "category", data: labels(data) }, series: [{ name: "Citas", type: "bar", data: values(data), barMaxWidth: 28 }] };
  return (
    <ThemedChart>
      <div className="w-full max-w-lg">
        <ChartCard
          meta="Sucursal Centro"
          title={byDay ? "Citas por día" : "Citas por barbero"}
          description="Semana del 14 al 19 de dic"
          actions={<Button variant="ghost" size="icon-sm" aria-label="Descargar el reporte"><ThemaIcon name="download" /></Button>}
          filters={
            <ToggleGroup type="single" variant="segmented" size="sm" value={view} onValueChange={(value) => value && setView(value)} aria-label="Ver por">
              <ToggleGroupItem value="day">Por día</ToggleGroupItem>
              <ToggleGroupItem value="barber">Por barbero</ToggleGroupItem>
            </ToggleGroup>
          }
          option={option}
          height={220}
          summary={seriesSummary(data)}
          footer="Solo citas atendidas."
        />
      </div>
    </ThemedChart>
  );
}

const DOWNLOAD = <Button variant="ghost" size="icon-sm" aria-label="Descargar el reporte"><ThemaIcon name="download" /></Button>;

export const chartCardVisual: DocVisual = {
  variants: {
    layout: "showcase",
    lead: "Lo que lleva la cabecera, de menos a más. Toca una.",
    items: [
      { id: "title", label: "Solo título", note: "title es obligatorio: también nombra el lienzo.", code: '<ChartCard title="Citas por día" option={option} />', render: () => <ThemedChart><Stage><ChartCard title="Citas por día" option={barsOption} height={300} /></Stage></ThemedChart> },
      { id: "meta", label: "Con antetítulo", note: "meta encima: la sucursal o el periodo, en versalitas.", code: '<ChartCard meta="Sucursal Centro" title="Citas por día" />', render: () => <ThemedChart><Stage><ChartCard meta="Sucursal Centro" title="Citas por día" option={barsOption} height={300} /></Stage></ThemedChart> },
      { id: "actions", label: "Con acciones", note: "actions a la derecha: descargar, abrir el detalle.", code: "<ChartCard actions={<Button size=\"icon-sm\" aria-label=\"Descargar\">…</Button>} />", render: () => <ThemedChart><Stage><ChartCard title="Citas por día" actions={DOWNLOAD} option={barsOption} height={300} /></Stage></ThemedChart> },
      { id: "children", label: "Con hijos", note: "children para una pieza en HTML con la misma cabecera.", code: '<ChartCard title="Meta de la semana"><MiBarra /></ChartCard>', render: () => <Stage className="w-[420px]"><ChartCard title="Meta de la semana" height={50}><GoalBar /></ChartCard></Stage> },
    ],
  },
  anatomy: {
    lead: "La tarjeta del tablero: cabecera con título, acciones y filtros, y ChartShell debajo.",
    render: () => (
      <ThemedChart>
        <div className="relative w-full max-w-md">
          <Pin n={1} className="-left-2 top-5" />
          <Pin n={4} className="-left-2 top-[62%]" />
          <ChartCard
            meta="Sucursal Centro"
            title="Citas por día"
            description="Semana del 14 al 19 de dic"
            actions={<span className="flex items-center gap-1"><InlinePin n={2} />{DOWNLOAD}</span>}
            filters={<span className="flex items-center gap-2"><InlinePin n={3} /><ToggleGroup type="single" variant="segmented" size="sm" defaultValue="day" aria-label="Ver por"><ToggleGroupItem value="day">Por día</ToggleGroupItem><ToggleGroupItem value="barber">Por barbero</ToggleGroupItem></ToggleGroup></span>}
            option={barsOption}
            height={150}
            footer={<span className="flex items-center gap-2"><InlinePin n={5} />Solo citas atendidas.</span>}
          />
        </div>
      </ThemedChart>
    ),
    marks: [
      "Antetítulo, título y descripción: qué se mide, dónde y de cuándo.",
      "Acciones a la derecha, alineadas con el título.",
      "Filtros bajo la cabecera: el corte de los datos (por día, por barbero).",
      "El ChartShell: lienzo, estados y resumen accesible.",
      "El pie: fuente o aclaración.",
    ],
  },
  states: {
    lead: "La cabecera no se mueve; el lienzo cambia. Se recorren solos.",
    items: [
      { id: "data", label: "Con datos", render: () => <ThemedChart><Frame className="w-[360px]"><ChartCard title="Citas por día" option={barsOption} height={150} /></Frame></ThemedChart> },
      { id: "loading", label: "Cargando", note: "loading con loadingShape para la silueta.", render: () => <ThemedChart><Frame className="w-[360px]"><ChartCard title="Citas por día" option={barsOption} height={150} loading /></Frame></ThemedChart> },
      { id: "empty", label: "Vacío", render: () => <ThemedChart><Frame className="w-[360px]"><ChartCard title="Citas por día" option={barsOption} height={150} empty /></Frame></ThemedChart> },
      { id: "error", label: "Error", render: () => <ThemedChart><Frame className="w-[360px]"><ChartCard title="Citas por día" option={barsOption} height={150} error={ERROR_REPORTES} /></Frame></ThemedChart> },
    ],
  },
  inAction: { lead: "Una tarjeta del tablero de Métricas: el filtro cambia el corte y el título lo acompaña.", hint: "Cambia «Ver por»", render: () => <CardWithPeriod /> },
  rules: [
    {
      title: "Las barras empiezan en cero",
      bad: { note: "El eje arranca en 16: el lunes casi desaparece y no es así.", render: () => <RuleCard><ChartCard title="Citas por día" description="Semana del 14 al 19 de dic" option={cutAxisOption} height={120} /></RuleCard> },
      good: { note: "Desde cero, las alturas dicen la proporción real.", render: () => <RuleCard><ChartCard title="Citas por día" description="Semana del 14 al 19 de dic" option={zeroAxisOption} height={120} /></RuleCard> },
    },
    {
      title: "El título dice qué y de cuándo",
      bad: { note: "«Gráfica»: el lector de pantalla y el dueño oyen lo mismo, nada.", render: () => <RuleCard><ChartCard title="Gráfica" option={barsOption} height={120} /></RuleCard> },
      good: { note: "Qué se mide y de qué semana; también nombra el lienzo.", render: () => <RuleCard><ChartCard title="Citas por día" description="Semana del 14 al 19 de dic" option={barsOption} height={120} /></RuleCard> },
    },
    {
      title: "Nada de caja dentro de caja",
      bad: { note: "La ChartCard dentro de otra Card: dos bordes y doble margen.", render: () => <RuleCanvas className="w-[280px]"><Card className="p-3"><Mini width={400}><ChartCard title="Citas por día" option={barsOption} height={110} /></Mini></Card></RuleCanvas> },
      good: { note: "ChartCard ya es la tarjeta: va directa en la rejilla.", render: () => <RuleCard><ChartCard title="Citas por día" description="Semana del 14 al 19 de dic" option={barsOption} height={120} /></RuleCard> },
    },
  ],
  keyboard: CANVAS_KEYBOARD,
  checks: [
    { id: "title", title: "El título nombra el lienzo", detail: "Se usa como ariaLabel si no pasas otro: que diga qué y de cuándo.", code: 'title="Citas por día" description="Semana del 14 al 19 de dic"' },
    { id: "icon-actions", title: "Acciones con nombre", detail: "Un botón de solo icono en actions lleva aria-label.", code: 'aria-label="Descargar el reporte"' },
    { id: "summary", title: "Los datos en texto", detail: "summary con la lista de valores; el canvas no se lee.", code: "summary={<ul>…</ul>}" },
    { id: "height", title: "Mismo alto en la fila", detail: "Las tarjetas vecinas con el mismo height: el tablero no queda dentado.", code: "height={240}" },
    { id: "nobox", title: "Nada de caja dentro de caja", detail: "ChartCard ya es la tarjeta: no la metas en otra Card.", code: "<ChartCard …/> // directo en la rejilla" },
  ],
  history: [MOLD_HISTORY, { date: "23 dic 2026", title: "Título entero en el teléfono", body: "El título ya no se corta y las acciones bajan de línea si no caben." }, { date: "16 dic 2026", title: "Skeleton con su silueta", body: "loadingShape elige barras, línea o dona mientras carga." }, { date: "20 sep 2026", title: "Nace ChartCard", body: "Cabecera, acciones, filtros y ChartShell en una tarjeta." }],
};
