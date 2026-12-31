import * as React from "react";
import { KpiCard, MetricCard, MetricDial, MetricRing, SparklineChart } from "@/components/charts";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import type { DocVisual } from "../../types";
import { toSeries } from "../_shared";
import { ThemedChart } from "../themed";
import { CITAS_POR_DIA, Frame, INGRESOS_POR_MES, InlinePin, MOLD_HISTORY, NO_SHOWS_POR_MES, Pin, Stage } from "./shared";

/**
 * Las fichas de los indicadores: SparklineChart (la línea diminuta), KpiCard (la tarjeta clásica) y MetricCard (la
 * de las filas de indicadores de Barberlytics).
 */

/** Citas de los últimos 14 días, con los domingos cerrados en cero. */
const CITAS_14_DIAS = toSeries(
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14"],
  [22, 24, 27, 31, 38, 0, 19, 23, 26, 29, 35, 42, 0, 21]
);

/* ── Piezas de los «Haz y evita» ──────────────────────────────────────────────────────── */

/** Una fila de la nómina: el barbero, su línea y, si toca, su número. */
function SparkRow({ name, total, height = 32, rolling }: { name: string; total?: number; height?: number; rolling?: number }) {
  return (
    <ThemedChart>
      <div className="grid w-[260px] grid-cols-[1fr_120px_40px] items-center gap-3 border-b border-border/60 py-2 text-sm">
        <span className="text-text-primary">{name}</span>
        <SparklineChart data={CITAS_14_DIAS} rolling={rolling} height={height} ariaLabel={`Citas de ${name} en 14 días`} />
        <span className="text-right font-semibold tabular-nums text-text-primary">{total ?? ""}</span>
      </div>
    </ThemedChart>
  );
}

/* ── SparklineChart ────────────────────────────────────────────────────────────────────── */

export const sparklineChartVisual: DocVisual = {
  variants: {
    layout: "showcase",
    lead: "Una línea sin ejes: la forma de la tendencia junto al número. Toca una.",
    items: [
      { id: "trend", label: "Tendencia", note: "La línea con su relleno que se desvanece. trend da el matiz del relleno.", code: '<SparklineChart data={ingresos} trend="positive" />', render: () => <ThemedChart><Stage className="w-[560px]"><SparklineChart data={INGRESOS_POR_MES} trend="positive" height={140} ariaLabel="Ingresos del semestre" /></Stage></ThemedChart> },
      { id: "neutral", label: "Sin tendencia", note: "Sin trend el relleno es más suave: contexto, sin juicio.", code: "<SparklineChart data={citas} />", render: () => <ThemedChart><Stage className="w-[560px]"><SparklineChart data={CITAS_POR_DIA} height={140} ariaLabel="Citas de la semana" /></Stage></ThemedChart> },
      { id: "rolling", label: "Suavizada", note: "rolling={3}: los domingos cerrados no tiran la línea a cero.", code: "<SparklineChart data={citas14} rolling={3} />", render: () => <ThemedChart><Stage className="w-[560px]"><SparklineChart data={CITAS_14_DIAS} rolling={3} height={140} ariaLabel="Citas de 14 días" /></Stage></ThemedChart> },
      { id: "raw", label: "Sin suavizar", note: "La misma serie sin rolling: dientes sueltos en cada cierre.", code: "<SparklineChart data={citas14} />", render: () => <ThemedChart><Stage className="w-[560px]"><SparklineChart data={CITAS_14_DIAS} height={140} ariaLabel="Citas de 14 días" /></Stage></ThemedChart> },
    ],
  },
  anatomy: {
    lead: "Solo la serie: sin ejes, sin rejilla, a sangre de borde a borde. El número lo pone quien la usa.",
    render: () => (
      <ThemedChart>
        <div className="relative w-full max-w-xs">
          <Pin n={1} className="-left-2 top-2" />
          <Pin n={2} className="-bottom-2 right-6" />
          <SparklineChart data={INGRESOS_POR_MES} trend="positive" height={80} ariaLabel="Ingresos del semestre" />
        </div>
      </ThemedChart>
    ),
    marks: [
      "La línea, de 1,5 px, que llega a los dos bordes (boundaryGap: false) y flota un poco sobre el piso.",
      "El relleno que se desvanece hacia abajo; trend lo hace más presente.",
    ],
  },
  sizes: {
    lead: "height en píxeles: 32 por defecto. Pasa por encima para medirlos.",
    items: [
      { id: "32", label: "32", note: "En una fila de tabla", render: () => <ThemedChart><Frame className="w-[140px]"><SparklineChart data={INGRESOS_POR_MES} height={32} ariaLabel="Ingresos" /></Frame></ThemedChart> },
      { id: "48", label: "48", note: "Junto a un número", render: () => <ThemedChart><Frame className="w-[140px]"><SparklineChart data={INGRESOS_POR_MES} height={48} ariaLabel="Ingresos" /></Frame></ThemedChart> },
      { id: "72", label: "72", note: "A sangre bajo una tarjeta", render: () => <ThemedChart><Frame className="w-[140px]"><SparklineChart data={INGRESOS_POR_MES} height={72} ariaLabel="Ingresos" /></Frame></ThemedChart> },
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "data", label: "Con datos", render: () => <ThemedChart><Frame className="w-[220px]"><SparklineChart data={INGRESOS_POR_MES} height={56} ariaLabel="Ingresos" /></Frame></ThemedChart> },
      { id: "tooltip", label: "Con tooltip", note: "showTooltip: pasar el ratón dice el valor del punto.", render: () => <ThemedChart><Frame className="w-[220px]"><SparklineChart data={INGRESOS_POR_MES} height={56} showTooltip ariaLabel="Ingresos" /></Frame></ThemedChart> },
      { id: "loading", label: "Cargando", render: () => <ThemedChart><Frame className="w-[220px]"><SparklineChart data={INGRESOS_POR_MES} height={56} loading ariaLabel="Ingresos" /></Frame></ThemedChart> },
      { id: "empty", label: "Vacío", render: () => <ThemedChart><Frame className="w-[220px]"><SparklineChart data={[]} height={56} empty ariaLabel="Ingresos" /></Frame></ThemedChart> },
    ],
  },
  inAction: {
    lead: "Una fila de la nómina: cada barbero con su número y la forma de sus dos últimas semanas.",
    render: () => (
      <ThemedChart>
        <ul className="flex w-full max-w-md flex-col divide-y divide-border/60">
          {[
            { name: "Mateo", total: 46, data: CITAS_14_DIAS },
            { name: "Daniela", total: 39, data: CITAS_14_DIAS.map((item) => ({ ...item, value: Math.round(item.value * 0.8) })) },
            { name: "Camilo", total: 31, data: CITAS_14_DIAS.map((item, index) => ({ ...item, value: Math.round(item.value * (0.4 + index * 0.04)) })) },
          ].map((row) => (
            <li key={row.name} className="grid grid-cols-[1fr_120px_48px] items-center gap-3 py-2.5 text-sm">
              <span className="text-text-primary">{row.name}</span>
              <SparklineChart data={row.data} rolling={3} height={32} ariaLabel={`Citas de ${row.name} en 14 días`} summary={`${row.total} citas en 14 días`} />
              <span className="text-right font-semibold tabular-nums text-text-primary">{row.total}</span>
            </li>
          ))}
        </ul>
      </ThemedChart>
    ),
  },
  rules: [
    {
      title: "El número va escrito al lado",
      bad: { note: "Solo la línea: se ve que sube, pero no cuántas citas lleva Mateo.", render: () => <SparkRow name="Mateo" rolling={3} /> },
      good: { note: "La línea da la forma; el 46 escrito da el dato.", render: () => <SparkRow name="Mateo" total={46} rolling={3} /> },
    },
    {
      title: "Suaviza las series diarias",
      bad: { note: "Cada domingo cerrado tira la línea a cero: dientes que no son tendencia.", render: () => <SparkRow name="Mateo" total={46} /> },
      good: { note: "rolling={3}: los cierres no esconden que va subiendo.", render: () => <SparkRow name="Mateo" total={46} rolling={3} /> },
    },
    {
      title: "Alto según el sitio",
      bad: { note: "72 px en una fila de tabla: la línea empuja la fila y gana al número.", render: () => <SparkRow name="Mateo" total={46} rolling={3} height={72} /> },
      good: { note: "32 px en una fila; 48 a 72, solo en una tarjeta.", render: () => <SparkRow name="Mateo" total={46} rolling={3} height={32} /> },
    },
  ],
  checks: [
    { id: "number", title: "El número va escrito al lado", detail: "La sparkline es contexto: el dato está en texto, nunca solo en la línea.", code: "<span>46</span><SparklineChart …/>" },
    { id: "label", title: "ariaLabel propio", detail: "Por defecto dice «Sparkline chart»: nómbrala con lo que muestra.", code: 'ariaLabel="Citas de Mateo en 14 días"' },
    { id: "rolling", title: "Suaviza las series diarias", detail: "Con días cerrados en cero, rolling={3} para que se lea la tendencia.", code: "rolling={3}" },
    { id: "height", title: "Alto fijo", detail: "Sin alto el canvas no mide: 32 en una fila, 48–72 en tarjeta.", code: "height={32}" },
  ],
  history: [MOLD_HISTORY, { date: "23 dic 2026", title: "Se lee al tocarla en la app", body: "Dentro de una MetricCard que no se abre, tocar la línea escribe el dato de ese punto. Suelta, con onPointChange." }, { date: "22 sep 2026", title: "Media móvil", body: "rolling suaviza las series diarias con días cerrados." }, { date: "20 sep 2026", title: "Nace SparklineChart", body: "Línea mínima sin ejes para tarjetas e indicadores." }],
};

/* ── KpiCard ───────────────────────────────────────────────────────────────────────────── */

const MORE = <Button variant="ghost" size="icon-sm" aria-label="Más opciones del indicador"><ThemaIcon name="more" /></Button>;

export const kpiCardVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El delta toma el color de trend: sube, baja o se queda. Toca una.",
    items: [
      { id: "positive", label: "Positivo", note: "trend=\"positive\": el delta en verde.", code: '<KpiCard title="Ingresos del mes" value="$24,5 M" delta="+7,5 %" trend="positive" />', render: () => <Frame><KpiCard title="Ingresos del mes" value="$24,5 M" delta="+7,5 %" trend="positive" /></Frame> },
      { id: "negative", label: "Negativo", note: "trend=\"negative\": el delta en rojo. Ojo: que bajen las inasistencias es bueno; elige trend por lo que significa.", code: '<KpiCard title="Ticket promedio" value="$41.200" delta="-3,1 %" trend="negative" />', render: () => <Frame><KpiCard title="Ticket promedio" value="$41.200" delta="-3,1 %" trend="negative" /></Frame> },
      { id: "neutral", label: "Neutro", note: "trend=\"neutral\" (por defecto): sin juicio.", code: '<KpiCard title="Sillas abiertas" value="5" delta="igual" />', render: () => <Frame><KpiCard title="Sillas abiertas" value="5" delta="igual" /></Frame> },
    ],
  },
  anatomy: {
    lead: "Título, número, delta y, si hace falta, una sparkline y un pie. El número no depende del gráfico.",
    render: () => (
      <ThemedChart>
        <div className="relative w-full max-w-xs">
          <Pin n={1} className="-left-2 top-5" />
          <Pin n={2} className="-left-2 top-[4.5rem]" />
          <Pin n={4} className="-left-2 top-[9.5rem]" />
          <KpiCard
            title="Ingresos del mes"
            value="$24,5 M"
            delta="+7,5 %"
            trend="positive"
            description="Frente a noviembre"
            sparklineData={INGRESOS_POR_MES}
            actions={<span className="flex items-center gap-1"><InlinePin n={3} />{MORE}</span>}
            footer={<span className="flex items-center gap-2"><InlinePin n={5} />Corte: hoy 6:00 p. m.</span>}
          />
        </div>
      </ThemedChart>
    ),
    marks: [
      "El título: qué se mide.",
      "El valor en texto grande y el delta coloreado por trend; la descripción dice contra qué compara.",
      "Las acciones a la derecha del título.",
      "La sparkline opcional, como contexto (sparklineData).",
      "El pie con la fuente o el corte.",
    ],
  },
  cases: {
    lead: "Lo que se arma con la tarjeta.",
    items: [
      { id: "spark", label: "Con sparkline", note: "La forma del semestre bajo el número.", code: '<KpiCard title="Ingresos del mes" value="$24,5 M" sparklineData={ingresosPorMes} trend="positive" />', render: () => <ThemedChart><Frame><KpiCard title="Ingresos del mes" value="$24,5 M" delta="+7,5 %" trend="positive" sparklineData={INGRESOS_POR_MES} /></Frame></ThemedChart> },
      { id: "footer", label: "Con pie", note: "footer con la fuente del dato.", code: '<KpiCard … footer="Fuente: caja de la sucursal Centro" />', render: () => <Frame><KpiCard title="Citas hoy" value="34" description="De 41 sillas-hora" footer="Fuente: agenda de la sucursal Centro" /></Frame> },
      { id: "actions", label: "Con acciones", note: "Un menú junto al título.", code: "<KpiCard … actions={<Button size=\"icon-sm\" aria-label=\"Más opciones\">…</Button>} />", render: () => <Frame><KpiCard title="Inasistencias del mes" value="4" delta="-2" trend="positive" actions={MORE} /></Frame> },
    ],
  },
  inAction: {
    lead: "La fila de arriba del tablero de la sucursal: tres indicadores con el mismo alto.",
    render: () => (
      <ThemedChart>
        <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-3">
          <KpiCard title="Ingresos del mes" value="$24,5 M" delta="+7,5 %" trend="positive" sparklineData={INGRESOS_POR_MES} />
          <KpiCard title="Citas de la semana" value="166" delta="+12" trend="positive" sparklineData={CITAS_POR_DIA} />
          <KpiCard title="Inasistencias del mes" value="4" delta="-2" trend="positive" sparklineData={NO_SHOWS_POR_MES} />
        </div>
      </ThemedChart>
    ),
  },
  rules: [
    {
      title: "El color del delta, por significado",
      bad: { note: "Bajaron las inasistencias y sale en rojo: la buena noticia parece alarma.", render: () => <Frame className="w-[260px]"><KpiCard title="Inasistencias del mes" value="4" delta="-2" trend="negative" description="Frente a noviembre" /></Frame> },
      good: { note: "trend=\"positive\": bajar las inasistencias es bueno, y se ve verde.", render: () => <Frame className="w-[260px]"><KpiCard title="Inasistencias del mes" value="4" delta="-2" trend="positive" description="Frente a noviembre" /></Frame> },
    },
    {
      title: "El valor, formateado y con unidad",
      bad: { note: "24500000 sin puntos ni signo: hay que contar ceros.", render: () => <Frame className="w-[260px]"><KpiCard title="Ingresos del mes" value={24500000} delta="+7,5 %" trend="positive" description="Frente a noviembre" /></Frame> },
      good: { note: "«$24,5 M» se lee de un golpe.", render: () => <Frame className="w-[260px]"><KpiCard title="Ingresos del mes" value="$24,5 M" delta="+7,5 %" trend="positive" description="Frente a noviembre" /></Frame> },
    },
    {
      title: "Contra qué compara",
      bad: { note: "+12 citas… ¿frente a qué? Sin referencia el delta no dice nada.", render: () => <Frame className="w-[260px]"><KpiCard title="Citas de la semana" value="166" delta="+12" trend="positive" /></Frame> },
      good: { note: "description dice el periodo de referencia.", render: () => <Frame className="w-[260px]"><KpiCard title="Citas de la semana" value="166" delta="+12" trend="positive" description="Frente a la semana pasada" /></Frame> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "llega a las acciones de la cabecera; el resto de la tarjeta no toma el foco" },
    { key: "Enter / Espacio", does: "activa la acción que tiene el foco" },
  ],
  checks: [
    { id: "text", title: "El valor siempre en texto", detail: "Ya formateado y con su unidad: «$24,5 M», no 24500000.", code: 'value="$24,5 M"' },
    { id: "trend", title: "trend por significado", detail: "Que bajen las inasistencias es bueno: trend=\"positive\" aunque el delta sea negativo.", code: 'delta="-2" trend="positive"' },
    { id: "compare", title: "Contra qué compara", detail: "description dice el periodo de referencia del delta.", code: 'description="Frente a noviembre"' },
    { id: "metric", title: "En filas nuevas, MetricCard", detail: "KpiCard es la tarjeta clásica; las filas de Barberlytics usan MetricCard.", code: "<MetricCard label=\"…\" />" },
    { id: "contrast", title: "Contraste del delta", detail: "El verde y el rojo del delta llegan a 4,5:1 sobre la tarjeta: mídelo abajo.", code: "AA · texto normal" },
  ],
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace KpiCard", body: "Tarjeta de indicador con delta y sparkline opcional." }],
};

/* ── MetricCard ────────────────────────────────────────────────────────────────────────── */

function LoadingThenData() {
  const [loading, setLoading] = React.useState(true);
  return (
    <div className="flex w-full max-w-3xl flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Ingresos del mes" value="$24,5 M" delta={7.5} deltaLabel="+7,5 %" caption="Frente a noviembre" icon="wallet" loading={loading} chartPlacement="bottom" chart={<ThemedChart><SparklineChart data={INGRESOS_POR_MES} height={44} ariaLabel="Ingresos del semestre" /></ThemedChart>} />
        <MetricCard label="Ocupación" value="82 %" delta={4} deltaLabel="+4 pp" caption="Sillas-hora vendidas" icon="barberChair" tone="positive" loading={loading} chart={<ThemedChart><MetricRing value={82} label="82%" ariaLabel="Ocupación de 82 %" /></ThemedChart>} />
        <MetricCard label="Inasistencias" value="4" delta={-2} deltaLabel="-2" deltaTone="positive" caption="Citas perdidas este mes" icon="appointment" tone="negative" hint="Citas confirmadas a las que el cliente no llegó ni avisó." loading={loading} />
      </div>
      <Button variant="outline" size="sm" className="self-start" onClick={() => setLoading((value) => !value)}>
        <ThemaIcon name="refresh" />
        {loading ? "Traer las cifras" : "Volver a cargar"}
      </Button>
    </div>
  );
}

export const metricCardVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El gráfico pequeño cambia según lo que se lee; la tarjeta es la misma. Toca una.",
    items: [
      { id: "plain", label: "Solo número", note: "Sin chart: número, píldora y pie.", code: '<MetricCard label="Ticket promedio" value="$41.200" delta={-3.1} deltaLabel="-3,1 %" />', render: () => <Frame><MetricCard label="Ticket promedio" value="$41.200" delta={-3.1} deltaLabel="-3,1 %" caption="Frente a noviembre" icon="cashRegister" /></Frame> },
      { id: "ring", label: "Anillo al lado", note: "MetricRing junto al número: una parte de un total (ocupación).", code: '<MetricCard chart={<MetricRing value={82} label="82%" ariaLabel="Ocupación" />} />', render: () => <ThemedChart><Frame><MetricCard label="Ocupación" value="82 %" delta={4} deltaLabel="+4 pp" tone="positive" icon="barberChair" chart={<MetricRing value={82} label="82%" ariaLabel="Ocupación de 82 %" />} /></Frame></ThemedChart> },
      { id: "bottom", label: "Línea a sangre", note: "chartPlacement=\"bottom\": la sparkline corre por el borde inferior.", code: '<MetricCard chartPlacement="bottom" chart={<SparklineChart data={ingresos} height={44} />} />', render: () => <ThemedChart><Frame><MetricCard label="Ingresos del mes" value="$24,5 M" delta={7.5} deltaLabel="+7,5 %" icon="wallet" chartPlacement="bottom" chart={<SparklineChart data={INGRESOS_POR_MES} height={36} ariaLabel="Ingresos del semestre" />} /></Frame></ThemedChart> },
      { id: "dial", label: "Medidor", note: "MetricDial para una nota de 0 a 100 por zonas (satisfacción).", code: '<MetricCard chart={<MetricDial value={88} ariaLabel="Satisfacción" />} />', render: () => <ThemedChart><Frame><MetricCard label="Satisfacción" value="88" delta={2} deltaLabel="+2" icon="star" chart={<MetricDial value={88} ariaLabel="Satisfacción de 88 sobre 100" />} /></Frame></ThemedChart> },
    ],
  },
  anatomy: {
    lead: "El color se gasta solo donde significa algo: el acento, el chip del icono y el gráfico.",
    render: () => (
      <ThemedChart>
        <div className="relative w-full max-w-xs">
          <Pin n={1} className="-left-2 top-5" />
          <Pin n={2} className="-top-2 right-3" />
          <Pin n={3} className="-left-2 top-[4.25rem]" />
          <Pin n={4} className="-left-2 top-[6.5rem]" />
          <Pin n={5} className="-right-2 top-16" />
          <MetricCard label="Ocupación" value="82 %" delta={4} deltaLabel="+4 pp" caption="Sillas-hora vendidas" hint="Horas con cita sobre horas de silla abierta." tone="positive" icon="barberChair" chart={<MetricRing value={82} label="82%" ariaLabel="Ocupación de 82 %" />} />
        </div>
      </ThemedChart>
    ),
    marks: [
      "El acento vertical del tono y el título; hint pone el icono de información con su tooltip.",
      "El icono en su chip, teñido del tono.",
      "El número grande y neutro, con la píldora de variación (DeltaPill) al lado.",
      "El pie apagado: sobre qué se calcula o contra qué compara.",
      "El gráfico pequeño, junto al número o a sangre por abajo.",
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "data", label: "Con datos", render: () => <Frame><MetricCard label="Citas de la semana" value={166} delta={12} deltaLabel="+12" caption="Frente a la semana pasada" icon="appointment" /></Frame> },
      { id: "loading", label: "Cargando", note: "loading: el título y el icono se quedan; el número y el pie son skeleton.", render: () => <Frame><MetricCard label="Citas de la semana" value={166} icon="appointment" loading /></Frame> },
      { id: "good-down", label: "Baja y es bueno", note: "deltaTone=\"positive\" cuando el signo miente: menos inasistencias es buena noticia.", render: () => <Frame><MetricCard label="Inasistencias" value="4" delta={-2} deltaLabel="-2" deltaTone="positive" caption="Citas perdidas este mes" icon="appointment" tone="negative" /></Frame> },
      { id: "flat", label: "Sin cambio", note: "Con menos de medio punto la píldora queda plana y neutra.", render: () => <Frame><MetricCard label="Ticket promedio" value="$41.200" delta={0.2} deltaLabel="+0,2 %" caption="Frente a noviembre" icon="cashRegister" /></Frame> },
    ],
  },
  inAction: { lead: "La fila de indicadores del tablero: cargan juntas y se quedan del mismo alto.", hint: "Toca «Traer las cifras»", render: () => <LoadingThenData /> },
  rules: [
    {
      title: "deltaTone cuando el signo miente",
      bad: { note: "Las inasistencias bajaron y la píldora sale roja: castiga lo que salió bien.", render: () => <Frame className="w-[260px]"><MetricCard label="Inasistencias" value="4" delta={-2} deltaLabel="-2" caption="Citas perdidas este mes" icon="appointment" /></Frame> },
      good: { note: "deltaTone=\"positive\": menos inasistencias, en verde.", render: () => <Frame className="w-[260px]"><MetricCard label="Inasistencias" value="4" delta={-2} deltaLabel="-2" deltaTone="positive" caption="Citas perdidas este mes" icon="appointment" /></Frame> },
    },
    {
      title: "Título corto, el pie explica",
      bad: { note: "Una frase entera de título: se parte en tres líneas y empuja el número.", render: () => <Frame className="w-[260px]"><MetricCard label="Citas confirmadas a las que el cliente no llegó este mes" value="4" icon="appointment" /></Frame> },
      good: { note: "«Inasistencias» arriba; lo demás, en caption.", render: () => <Frame className="w-[260px]"><MetricCard label="Inasistencias" value="4" caption="Citas perdidas este mes" icon="appointment" /></Frame> },
    },
    {
      title: "Un tono que signifique",
      bad: { note: "Ingresos que suben en tono negativo: el acento rojo contradice al número.", render: () => <Frame className="w-[260px]"><MetricCard label="Ingresos del mes" value="$24,5 M" delta={7.5} deltaLabel="+7,5 %" caption="Frente a noviembre" icon="wallet" tone="negative" /></Frame> },
      good: { note: "brand por defecto; el rojo, solo si la métrica es mala.", render: () => <Frame className="w-[260px]"><MetricCard label="Ingresos del mes" value="$24,5 M" delta={7.5} deltaLabel="+7,5 %" caption="Frente a noviembre" icon="wallet" /></Frame> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "llega al icono de información cuando hay hint" },
    { key: "Escape", does: "cierra el tooltip del hint" },
  ],
  checks: [
    { id: "label", title: "Título corto", detail: "Dos o tres palabras: el pie explica el resto.", code: 'label="Inasistencias"' },
    { id: "delta-tone", title: "El tono del delta por significado", detail: "deltaTone cuando subir es malo o bajar es bueno.", code: 'delta={-2} deltaTone="positive"' },
    { id: "delta-label", title: "La unidad del delta", detail: "deltaLabel con su unidad: «+4 pp» no es «+4 %».", code: 'deltaLabel="+4 pp"' },
    { id: "chart-label", title: "El gráfico se nombra", detail: "MetricRing y MetricDial piden ariaLabel; el número ya está en texto.", code: 'ariaLabel="Ocupación de 82 %"' },
    { id: "tone", title: "Un tono que signifique", detail: "brand por defecto; positive/negative solo si la métrica lo es.", code: 'tone="negative"' },
    { id: "loading", title: "loading en vez de ocultar", detail: "La tarjeta conserva título e icono mientras llega la cifra.", code: "loading={isPending}" },
  ],
  history: [MOLD_HISTORY, { date: "28 dic 2026", title: "El icono de información lleva el puntero de ayuda", body: "Con el ratón, el puntero dice que ahí hay una explicación y no una acción." }, { date: "24 dic 2026", title: "A media fila, el texto cabe", body: "En el teléfono, el rótulo y la nota de una tarjeta a media fila ocupan hasta tres líneas en vez de cortarse." }, { date: "24 dic 2026", title: "Se traduce con la app", body: "Los textos que trae de fábrica salen de `useT`: en inglés ya no aparecen en español. Si pasas los tuyos, ganan igual que antes." }, { date: "23 dic 2026", title: "La ayuda se abre con un toque", body: "El rótulo ocupa hasta dos líneas y el «?» responde al dedo, también en una tarjeta que se abre. En la app, la tarjeta que se abre lleva una flecha." }, { date: "16 dic 2026", title: "Estado de carga", body: "loading conserva título e icono y pone skeleton en el número." }, { date: "22 sep 2026", title: "Nace MetricCard", body: "La tarjeta de las filas de indicadores, con DeltaPill y gráficos pequeños." }],
};
