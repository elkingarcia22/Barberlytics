import * as React from "react";
import { View } from "react-native";

import type { ChartSpec } from "@/lib/charts/spec";
import { AreaChart, BarChart, BarList, CartesianChart, ChartCard, ChartLegend, ChartShell, CompositionDonut, DistributionBar, formatNumber, HeatmapChart, MetricCard, SegmentDonut, SparklineChart, useChartColors, WaffleChart, type SparklineDatum } from "~/vaho/charts";
import { Menu } from "~/vaho/overlays";
import { Text } from "~/vaho/typography";

import { say } from "../samples";
import { defineScenes } from "./types";

const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const CITAS_POR_DIA = [18, 22, 24, 27, 34, 41].map((value, index) => ({ label: DAYS[index], value }));
/** En miles de pesos. */
const INGRESOS_ACUMULADOS = [820, 1760, 2770, 3950, 5510, 7400].map((value, index) => ({ label: DAYS[index], value }));
const MESES = ["Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
/** En millones de pesos. */
const INGRESOS_POR_MES = [18.4, 19.1, 20.6, 21.3, 22.8, 24.5].map((value, index) => ({ label: MESES[index], value }));
const CITAS: ChartSpec = {
  categories: DAYS,
  series: [{ id: "citas", label: "Citas", kind: "bar", values: [18, 22, 24, 27, 34, 41] }],
  summary: "El sábado fue el día más lleno: 41 citas",
};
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
const CITAS_DE_DICIEMBRE = [
  { id: "done", label: "Atendidas", value: 412 },
  { id: "cancelled", label: "Canceladas", value: 38 },
  { id: "missed", label: "No-show", value: 17, tone: "negative" },
] as const;
const SERVICIOS = [
  { id: "corte", label: "Corte clásico", value: 64, meta: "$2,2 M" },
  { id: "corte-barba", label: "Corte + barba", value: 48, meta: "$2,6 M" },
  { id: "fade", label: "Fade", value: 37, meta: "$1,4 M" },
  { id: "barba", label: "Barba", value: 29, meta: "$0,7 M" },
];
const CANALES = [
  { id: "online", label: "Reserva en línea", value: 58 },
  { id: "phone", label: "Por teléfono", value: 27 },
  { id: "walkin", label: "Sin cita", value: 15 },
];

function ActionsMenu() {
  return <Menu items={[{ id: "download", label: "Descargar" }, { id: "share", label: "Compartir" }]} onSelect={say("Prepara el archivo")} />;
}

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

/** Cómo suenan los comentarios. */
function useComentarios() {
  const { gold, tones } = useChartColors();
  return [
    { id: "positive", label: "Positivos", value: 72, color: gold[0] },
    { id: "mixed", label: "De los dos", value: 12, color: gold[1] },
    { id: "negative", label: "Negativos", value: 16, color: tones.negative },
  ];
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

function DonutOfSize({ size, thickness }: { size: number; thickness?: number }) {
  const clientela = useClientela();
  const [focus, setFocus] = React.useState<string | null>(null);
  return (
    <SegmentDonut segments={clientela} size={size} thickness={thickness} focusId={focus} onFocusChange={setFocus}>
      <Text size="lg" weight="bold" tabular>{clientela.find((part) => part.id === focus)?.value ?? 243}</Text>
    </SegmentDonut>
  );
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

function WaffleOfSize({ size }: { size: number }) {
  const resenas = useResenas();
  const [focus, setFocus] = React.useState<string | null>(null);
  const shown = resenas.find((part) => part.id === focus);
  return (
    <View className="items-center gap-2">
      <WaffleChart segments={resenas} size={size} focusId={focus} onFocusChange={setFocus} />
      <Text variant="caption" tabular>{shown ? `${shown.label} · ${shown.value} %` : "Reseñas del mes"}</Text>
    </View>
  );
}

function SparklineOfSize({ width, height }: { width?: number; height: number }) {
  const [point, setPoint] = React.useState<SparklineDatum | null>(null);
  return (
    <View className="gap-1">
      <SparklineChart data={INGRESOS_POR_MES} width={width} height={height} label="Ingresos por mes" onPointChange={setPoint} />
      <Text variant="caption" tabular>{point ? `${point.label} · $${formatNumber(point.value)} M` : "Por mes"}</Text>
    </View>
  );
}

function FullLegend() {
  const comentarios = useComentarios();
  return <ChartLegend items={comentarios.map((part) => ({ ...part, value: `${part.value} %`, hint: `· ${part.value * 2}` }))} onSelect={say("Abre su detalle")} />;
}

/** Anatomía y tamaños de esta familia; sus muestras están en `charts.tsx`. */
export const CHARTS_PARTS = defineScenes({
  "chart-shell": {
    anatomia: {
      pieza: {
        lead: "El titular escrito, el lienzo y el pie: lo que comparten todas las gráficas, sin la tarjeta.",
        parts: [
          { mark: "El titular (summary): lo que pasó, escrito. Al tocar la gráfica, aquí se lee el valor.", at: "El sábado fue el día más lleno: 41 citas" },
          { mark: "El lienzo. Mientras carga, sin datos o con error, el aviso ocupa su lugar.", at: "css:[data-testid=chart-canvas] ^2" },
          { mark: "Sin conexión, desde cuándo es la cifra (staleLabel).", at: "Cifras de hace 2 h ^1" },
          { mark: "El pie (footer), en texto apagado: la fuente o la fecha de corte.", at: "Fuente: citas cobradas" },
        ],
        render: () => <ChartShell staleLabel="Cifras de hace 2 h" footer="Fuente: citas cobradas"><CartesianChart spec={CITAS} /></ChartShell>,
      },
    },
  },
  "chart-card": {
    anatomia: {
      pieza: {
        lead: "La tarjeta del tablero: cabecera con título y menú, y ChartShell debajo. Va a lo ancho, una por fila.",
        parts: [
          { mark: "Antetítulo, título y descripción: dónde, qué se mide y de cuándo.", at: ["Sucursal Centro", "Citas por día", "Del 14 al 19 de diciembre"] },
          { mark: "El menú «⋯» con lo secundario (actions), a la derecha del título.", at: "Más acciones" },
          { mark: "El ChartShell: el titular, el lienzo y sus estados.", at: ["El sábado fue el día más lleno: 41 citas", "css:[data-testid=chart-canvas] ^2"] },
          { mark: "El pie: la fuente o una aclaración.", at: "Fuente: citas cobradas" },
          { mark: "«Ver detalle» (onOpen): un botón aparte, porque tocar el lienzo sirve para leer.", at: "Ver detalle: Citas por día" },
        ],
        render: () => <ChartCard meta="Sucursal Centro" title="Citas por día" description="Del 14 al 19 de diciembre" spec={CITAS} actions={<ActionsMenu />} footer="Fuente: citas cobradas" onOpen={say("Abre el detalle de las citas")} />,
      },
    },
  },
  "bar-chart": {
    anatomia: {
      pieza: {
        lead: "Una ChartCard que ya sabe pintar barras: tú das los datos y la tarjeta pone lo demás.",
        parts: [
          { mark: "Cabecera: el título (obligatorio, nombra la tarjeta) y la descripción con el periodo.", at: ["Citas de la semana", "Del 14 al 19 de diciembre"] },
          { mark: "El menú «⋯» a la derecha: descargar, compartir.", at: "Más acciones" },
          { mark: "El titular, escrito. Al tocar una barra, aquí se lee su valor, donde no lo tapa el dedo.", at: "El sábado llegó casi el doble que el martes" },
          { mark: "El lienzo: toca o arrastra. El lector lo recorre barra por barra.", at: "css:[data-testid=chart-canvas] ^2" },
          { mark: "El pie: la fuente o la fecha de corte, en texto apagado.", at: "Fuente: citas cobradas" },
        ],
        render: () => <BarChart title="Citas de la semana" description="Del 14 al 19 de diciembre" seriesName="Citas" data={CITAS_POR_DIA} summary="El sábado llegó casi el doble que el martes" actions={<ActionsMenu />} footer="Fuente: citas cobradas" />,
      },
    },
  },
  "area-chart": {
    anatomia: {
      pieza: {
        lead: "La línea con un relleno suave hasta el eje, dentro de ChartCard.",
        parts: [
          { mark: "Cabecera: el título (obligatorio, nombra la tarjeta) y la descripción con el periodo.", at: ["Ingresos acumulados", "Del 14 al 19 de diciembre"] },
          { mark: "El menú «⋯» a la derecha: descargar, compartir.", at: "Más acciones" },
          { mark: "El titular, escrito. Al tocar la gráfica, aquí se lee el valor de ese día.", at: "Casi la mitad de la semana entró entre viernes y sábado" },
          { mark: "El lienzo: toca o arrastra. El lector lo recorre punto por punto.", at: "css:[data-testid=chart-canvas] ^2" },
          { mark: "El pie: la fuente o la fecha de corte, en texto apagado.", at: "Fuente: citas cobradas" },
        ],
        render: () => <AreaChart title="Ingresos acumulados" description="Del 14 al 19 de diciembre" seriesName="Miles de pesos" data={INGRESOS_ACUMULADOS} summary="Casi la mitad de la semana entró entre viernes y sábado" actions={<ActionsMenu />} footer="Fuente: citas cobradas" />,
      },
    },
  },
  "sparkline-chart": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "La línea, de 2 puntos de grueso, que llega a los dos bordes.", at: "css:[data-testid=tendencia] path[stroke-linecap=round]" },
          { mark: "El relleno, que se desvanece hasta el piso. La cifra va al lado; al tocar la línea se escribe la de ese punto.", at: "css:[data-testid=relleno]" },
        ],
        render: () => (
          <View testID="tendencia">
            <SparklineChart data={INGRESOS_POR_MES} height={120} tone="positive" />
            <View testID="relleno" className="absolute inset-x-0 bottom-0 h-8" />
          </View>
        ),
      },
    },
    tamanos: {
      "32": { label: "32", note: "El alto por defecto: en una fila de lista", hug: true, render: () => <SparklineOfSize width={96} height={32} /> },
      "48": { label: "48", hug: true, render: () => <SparklineOfSize width={144} height={48} /> },
      "72": { label: "72", render: () => <SparklineOfSize height={72} /> },
    },
  },
  "metric-card": {
    anatomia: {
      pieza: {
        lead: "El color se gasta solo donde significa algo: el acento, el icono y la gráfica.",
        parts: [
          { mark: "El acento vertical del tono y el título.", at: ["css:[aria-label^='Ingresos del mes'] > div > div > div:first-child", "Ingresos del mes"] },
          { mark: "El icono, teñido del tono. Con hint, su lugar lo ocupa la «i» que explica la cifra.", at: "css:[aria-label^='Ingresos del mes'] svg" },
          { mark: "El número grande y neutro, con la variación (DeltaPill) debajo.", at: ["$24,5 M", "+7,5 % ^1"] },
          { mark: "El pie apagado: sobre qué se calcula o contra qué compara.", at: "Frente a noviembre" },
          { mark: "La gráfica pequeña, a sangre por abajo o junto al número.", at: "css:[data-testid=grafica]" },
        ],
        render: () => (
          <MetricCard
            label="Ingresos del mes"
            value="$24,5 M"
            delta={7.5}
            deltaLabel="+7,5 %"
            caption="Frente a noviembre"
            icon="wallet"
            chartPlacement="bottom"
            chart={<View testID="grafica"><SparklineChart data={INGRESOS_POR_MES} height={56} /></View>}
          />
        ),
      },
    },
  },
  "heatmap-chart": {
    anatomia: {
      pieza: {
        lead: "Una cuadrícula de día por franja: el color dice cuánto y, al tocar una casilla, el número exacto sale arriba.",
        parts: [
          { mark: "Cabecera: el título (obligatorio, nombra la tarjeta) y la descripción con el periodo.", at: ["Ocupación de sillas", "Semana del 14 al 19 de dic"] },
          { mark: "El menú «⋯» a la derecha: descargar, compartir.", at: "Más acciones" },
          { mark: "El titular, escrito. Al tocar una casilla, aquí se lee su cifra.", at: "El viernes desde las 5 p. m. no queda una silla libre" },
          { mark: "La cuadrícula: cada casilla es una franja de un día. Mide 40 de alto, para el dedo.", at: ["Lun", "css:[data-testid=heatmap] ^2"] },
          { mark: "La escala de color, de menos a más, con sus dos extremos escritos.", at: "css:[aria-label^='La escala va de']" },
          { mark: "El pie: la fuente o la fecha de corte, en texto apagado.", at: "Fuente: citas cobradas" },
        ],
        render: () => (
          <HeatmapChart
            title="Ocupación de sillas"
            description="Semana del 14 al 19 de dic"
            xLabels={DAYS}
            yLabels={HORAS}
            data={SILLAS_OCUPADAS}
            seriesName="Ocupación"
            formatValue={(value) => `${value} %`}
            summary="El viernes desde las 5 p. m. no queda una silla libre"
            actions={<ActionsMenu />}
            footer="Fuente: citas cobradas"
          />
        ),
      },
    },
  },
  "segment-donut": {
    anatomia: {
      pieza: {
        lead: "El lector salta el anillo: la leyenda de la pantalla es el control y el centro dice la cifra.",
        parts: [
          { mark: "Las porciones, con su color del producto y un aire de 3 puntos entre ellas. También se tocan.", at: "css:[data-testid=donut]" },
          { mark: "El centro (children): el total, o la cifra de la porción destacada.", at: ["243", "clientes"] },
          { mark: "La leyenda, debajo, que pone la pantalla. Comparte focusId: al tocar una fila se destaca su porción.", at: "css:[role=list]" },
        ],
        render: () => <DonutWithLegend />,
      },
    },
    tamanos: {
      "120": { label: "120", hug: true, render: () => <DonutOfSize size={120} thickness={14} /> },
      "160": { label: "160", note: "Por defecto", hug: true, render: () => <DonutOfSize size={160} /> },
      "208": { label: "208", note: "Cuando es lo principal de la pantalla", hug: true, render: () => <DonutOfSize size={208} thickness={24} /> },
    },
  },
  "waffle-chart": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "La cuadrícula: cada parte, sus celdas seguidas, del color que diga la pantalla. El lector la salta.", at: "css:[data-testid=waffle]" },
          { mark: "La leyenda, debajo, que pone la pantalla: dice la cifra exacta y comparte focusId.", at: "css:[role=list]" },
        ],
        render: () => <WaffleWithLegend />,
      },
    },
    tamanos: {
      "120": { label: "120", hug: true, render: () => <WaffleOfSize size={120} /> },
      "160": { label: "160", note: "Por defecto", hug: true, render: () => <WaffleOfSize size={160} /> },
      "200": { label: "200", note: "Cuando es lo principal de la pantalla", hug: true, render: () => <WaffleOfSize size={200} /> },
    },
  },
  "chart-legend": {
    anatomia: {
      pieza: {
        lead: "Una parte por fila, de 44 de alto. La fila entera es el botón: color, nombre y cifra se tocan juntos.",
        parts: [
          { mark: "El color, el mismo de su parte en la gráfica.", at: "css:[aria-label^='Positivos'] > div:first-child" },
          { mark: "El nombre, que es lo que se lee.", at: "Positivos" },
          { mark: "La cifra (value), ya escrita: «31», «28 %».", at: "72 %" },
          { mark: "Lo que la completa (hint): de cuántos, qué parte es.", at: "· 144" },
          { mark: "La flecha, cuando la fila abre su detalle (onSelect).", at: "css:[aria-label^='Positivos'] svg" },
        ],
        render: () => <FullLegend />,
      },
    },
  },
  "composition-donut": {
    anatomia: {
      pieza: {
        lead: "El anillo con su cifra en el centro y la leyenda debajo, que es lo que se lee.",
        parts: [
          { mark: "La cabecera: título, descripción y acciones.", at: ["Citas de diciembre", "Por cómo terminaron", "Más acciones"] },
          { mark: "El anillo, con el total en el centro o lo que pases en center. Al tocar una porción, dice la suya.", at: "css:[data-testid=donut]" },
          { mark: "La leyenda: nombre, valor y %. Cada fila destaca su porción; con onSliceClick, el segundo toque abre su detalle.", at: "css:[role=list]" },
        ],
        render: () => <CompositionDonut title="Citas de diciembre" description="Por cómo terminaron" center={{ value: "467", label: "citas" }} slices={CITAS_DE_DICIEMBRE} showShare actions={<ActionsMenu />} />,
      },
    },
    tamanos: {
      "96": { label: "96", note: "Cuando el reparto acompaña a otra cosa", render: () => <CompositionDonut title="Citas de diciembre" size={96} slices={CITAS_DE_DICIEMBRE} /> },
      "120": { label: "120", note: "Por defecto", render: () => <CompositionDonut title="Citas de diciembre" slices={CITAS_DE_DICIEMBRE} /> },
      "136": { label: "136", note: "Con más aire para una cifra larga", render: () => <CompositionDonut title="Citas de diciembre" size={136} slices={CITAS_DE_DICIEMBRE} /> },
    },
  },
  "bar-list": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "La cabecera: título, cuenta y descripción.", at: ["Servicios más pedidos", "190", "Diciembre, hasta hoy"] },
          { mark: "El nombre. Si alguno no cabe al lado de su barra, todos van encima.", at: "Corte clásico" },
          { mark: "La barra, proporcional al valor más alto.", at: "css:[aria-label^='Corte clásico'] > div > div:last-child" },
          { mark: "El valor en negrita y el meta apagado.", at: "64 ^1" },
        ],
        render: () => <BarList title="Servicios más pedidos" count={190} description="Diciembre, hasta hoy" items={SERVICIOS} />,
      },
    },
  },
  "distribution-bar": {
    anatomia: {
      pieza: {
        lead: "Una barra de tramos y, debajo, una fila de leyenda por tramo, en el mismo orden.",
        parts: [
          { mark: "La cabecera, solo si pasas title.", at: ["Cómo llegan las citas", "Diciembre, sede Centro"] },
          { mark: "La barra: cada tramo mide según su parte y, al tocarlo, destaca su fila. El lector la salta y lee la leyenda.", at: "css:[data-testid=segment-online] ^1" },
          { mark: "La leyenda: nombre y pista a la izquierda; valor, unidad y % a la derecha. Toca una fila para destacar su tramo.", at: "css:[role=list]" },
        ],
        render: () => <DistributionBar title="Cómo llegan las citas" description="Diciembre, sede Centro" unit="%" segments={CANALES} />,
      },
    },
  },
});
