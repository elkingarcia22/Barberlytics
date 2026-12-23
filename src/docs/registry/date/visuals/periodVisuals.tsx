import * as React from "react";
import {
  DatePicker,
  DateRangePicker,
  EventCalendar,
  endOfDay,
  startOfDay,
  PeriodNavigator,
  compareDates,
  formatDate,
  formatDateRange,
  formatMonthYear,
  formatQuarter,
  getQuarterFromDate,
  isDateInRange,
  periodRange,
  toIsoDate,
  type CalendarEvent,
  type CalendarView,
  type PeriodGranularity,
} from "@/components/date";
import { RangeSlider } from "@/components/range";
import { cn } from "@/lib/utils";
import type { DocRuleCase, DocVisual } from "../../types";
import { CARD, MOLD_HISTORY, Mini, Pinned, REF_DAY, Zoomed, on } from "./kit";

/** Las fichas de PeriodNavigator, las utilidades de fecha, RangeSlider y EventCalendar. */

const noop = () => undefined;

/* ── PeriodNavigator ───────────────────────────────────────────────────────────────────── */

const NAV_LABELS = { day: "Día", week: "Semana", month: "Mes", today: "Ir a hoy", previous: "Periodo anterior", next: "Periodo siguiente", aria: "Periodo" };

function StaticNavigator({ granularity }: { granularity: PeriodGranularity }) {
  return <PeriodNavigator granularity={granularity} onGranularityChange={noop} date={REF_DAY} onDateChange={noop} labels={NAV_LABELS} />;
}

const REVENUE: Record<PeriodGranularity, string> = { day: "$ 512.000 · 14 citas", week: "$ 3.480.000 · 112 citas", month: "$ 14.920.000 · 471 citas" };

function MetricsNavigator() {
  const [granularity, setGranularity] = React.useState<PeriodGranularity>("week");
  const [date, setDate] = React.useState(REF_DAY);
  const range = periodRange(date, granularity);
  return (
    <div className="w-full max-w-xl rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-text-primary">Ingresos</p>
        <PeriodNavigator granularity={granularity} onGranularityChange={setGranularity} date={date} onDateChange={setDate} labels={NAV_LABELS} />
      </div>
      <p key={`${granularity}-${toIsoDate(range.from)}`} className="dos-rise mt-5 text-2xl font-semibold tabular-nums text-text-primary">{REVENUE[granularity]}</p>
      <p className="mt-1 font-mono text-[11px] text-text-muted">?period={granularity}&amp;from={toIsoDate(range.from)}&amp;to={toIsoDate(range.to)}</p>
    </div>
  );
}

const EN_LABELS = { day: "Day", week: "Week", month: "Month", today: "Today", previous: "Previous", next: "Next", aria: "Period" };

/** El navegador sobre la cifra que gobierna: lo que se ve al cambiar de periodo. */
function NavigatorFigure({ date, figure, clamp = false, labels = NAV_LABELS, locale = "es-CO" }: { date: Date; figure: string; clamp?: boolean; labels?: typeof NAV_LABELS; locale?: string }) {
  return (
    <div className="flex w-[300px] flex-col gap-3">
      <PeriodNavigator granularity="month" onGranularityChange={noop} date={date} onDateChange={noop} labels={labels} locale={locale} clampToToday={clamp} />
      <p className="text-xl font-semibold tabular-nums text-text-primary">{figure}</p>
    </div>
  );
}

const PERIOD_NAVIGATOR_RULES: DocRuleCase[] = [
  {
    title: "Sin futuro vacío",
    bad: { note: "Avanzó a octubre: un mes que no ha pasado se lee como «cero ventas».", render: () => <NavigatorFigure date={on(9, 1)} figure="$ 0 · 0 citas" /> },
    good: { note: "Con clampToToday el tablero se queda en lo que ya pasó.", render: () => <NavigatorFigure date={REF_DAY} figure={REVENUE.month} clamp /> },
  },
  {
    title: "Rótulos e idioma de la app",
    bad: { note: "Rótulos y periodo en inglés en una pantalla en español.", render: () => <NavigatorFigure date={REF_DAY} figure={REVENUE.month} labels={EN_LABELS} locale="en-US" /> },
    good: { note: "labels traducidos y el locale activo: «septiembre de 2026».", render: () => <NavigatorFigure date={REF_DAY} figure={REVENUE.month} /> },
  },
];

export const periodNavigatorVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El mismo control con tres granos: día, semana o mes. Toca uno.",
    items: [
      { id: "month", label: "Mes", note: "Para tableros de lo que ya pasó: «septiembre de 2026».", code: '<PeriodNavigator granularity="month" … />', render: () => <StaticNavigator granularity="month" /> },
      { id: "week", label: "Semana", note: "De lunes a domingo; el rótulo dice los dos extremos.", code: '<PeriodNavigator granularity="week" … />', render: () => <StaticNavigator granularity="week" /> },
      { id: "day", label: "Día", note: "El cierre de caja de un día.", code: '<PeriodNavigator granularity="day" … />', render: () => <StaticNavigator granularity="day" /> },
    ],
  },
  anatomy: {
    lead: "Grano, flechas, periodo e «ir a hoy» en un solo grupo con nombre.",
    render: () => (
      <Pinned pins={[{ n: 1, at: "-top-6 left-6" }, { n: 2, at: "-top-6 left-[45%]" }, { n: 3, at: "-bottom-6 left-[55%]" }, { n: 4, at: "-top-6 right-2" }]}>
        <StaticNavigator granularity="month" />
      </Pinned>
    ),
    marks: [
      "El grano en un SegmentedControl: al cambiarlo la fecha ancla se conserva.",
      "Anterior y siguiente; con clampToToday, «siguiente» se apaga cuando el periodo ya incluye hoy.",
      "El periodo escrito en el idioma de la app; aria-live lo anuncia al cambiar.",
      "«Ir a hoy» vuelve al periodo actual.",
    ],
  },
  inAction: { lead: "La cabecera de Ingresos: el rango que se consulta sale de periodRange y viaja en la URL.", hint: "Cambia el grano o avanza", render: () => <MetricsNavigator /> },
  keyboard: [
    { key: "Tab", does: "pasa del grano a anterior, siguiente e «ir a hoy»" },
    { key: "Enter / Espacio", does: "activa el grano o el botón enfocado" },
  ],
  rules: PERIOD_NAVIGATOR_RULES,
  checks: [
    { id: "labels", title: "Rótulos traducidos", detail: "labels trae los tres granos, las flechas y el aria del grupo; no hay valores por defecto.", code: "labels={{ day: \"Día\", …, aria: \"Periodo\" }}" },
    { id: "locale", title: "El idioma activo", detail: "Pasa useLocale().current.intl, no uno escrito a mano.", code: "locale={current.intl}" },
    { id: "url", title: "Grano y fecha en la URL", detail: "Y el rango se deriva siempre con periodRange.", code: "periodRange(date, granularity)" },
    { id: "future", title: "Sin futuro vacío", detail: "clampToToday en tableros de lo que ya pasó.", code: "clampToToday" },
  ],
  history: [
    { date: "22 dic 2026", title: "Cabe en una tarjeta", body: "Baja a una segunda línea cuando le falta sitio, también dentro de una tarjeta estrecha en una pantalla grande." },
    { date: "18 dic 2026", title: "Cabe en un teléfono", body: "En pantallas angostas el periodo baja a una segunda línea; antes empujaba la página de lado." },
    MOLD_HISTORY,
    { date: "30 sep 2026", title: "Nace PeriodNavigator", body: "Para la pantalla de Métricas: grano, flechas e «ir a hoy» en un grupo." }],
};

/* ── Utilidades de fecha ───────────────────────────────────────────────────────────────── */

function Results({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid w-[280px] gap-1 text-left">
      {rows.map(([expr, result]) => (
        <div key={expr} className="flex items-baseline justify-between gap-3">
          <dt className="truncate font-mono text-[11px] text-text-muted">{expr}</dt>
          <dd className="shrink-0 font-mono text-[11px] font-semibold text-text-primary">{result}</dd>
        </div>
      ))}
    </dl>
  );
}

const SEP_9 = on(8, 9);

/** Lo que se lee en pantalla con cada función: la fecha ya escrita y, al pie, para qué sirve. */
function Written({ items }: { items: readonly { text: string; use: string }[] }) {
  return (
    <ul className="grid w-full max-w-[320px] gap-2 text-left">
      {items.map((item) => (
        <li key={item.use} className="rounded-xl border border-border/60 bg-surface px-4 py-3">
          <p className="text-base font-semibold tabular-nums text-text-primary">{item.text}</p>
          <p className="text-xs text-text-muted">{item.use}</p>
        </li>
      ))}
    </ul>
  );
}

const CORTE_DAYS = [8, 9, 10, 11, 12, 13, 14];

/** Una semana y dos fechas que se tocan: `compareDates` dice cuál va antes, sin mirar la hora. */
function CompareDays() {
  const [day, setDay] = React.useState(9);
  const order = compareDates(on(8, day), on(8, 11));
  const answer = order === 0 ? "Es el mismo día de la cita" : order < 0 ? "Va antes de la cita" : "Va después de la cita";
  return (
    <div className="grid w-full max-w-[320px] gap-3 rounded-xl border border-border/60 bg-surface p-4 text-left">
      <p className="text-sm text-text-secondary">La cita es el {formatDate(on(8, 11), "es-ES")}. Toca un día.</p>
      <div className="grid grid-cols-7 gap-1">
        {CORTE_DAYS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === day}
            onClick={() => setDay(item)}
            className={cn("h-10 rounded-lg text-sm font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary", item === day ? "bg-primary text-primary-foreground" : "text-text-primary hover:bg-muted", item === 11 && item !== day && "ring-1 ring-primary")}
          >
            {item}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="text-base font-semibold text-text-primary">{answer}</p>
    </div>
  );
}

const CUT_FROM = on(8, 1);
const CUT_TO = on(8, 30);
const LATE_VISIT = on(8, 30, 17);
const SAME_DAY = on(8, 25);

/** Una pregunta y lo que contesta el código: el resultado de cada forma de escribirlo. */
function Answer({ question, rows }: { question: string; rows: [string, string][] }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium text-text-primary">{question}</p>
      <Results rows={rows} />
    </div>
  );
}

const DATE_UTILS_RULES: DocRuleCase[] = [
  {
    title: "Un formato en toda la app",
    bad: { note: "El filtro y la fila escriben la misma fecha de dos formas.", render: () => <div className="flex w-[280px] flex-col gap-2"><DatePicker label="Desde" value={SEP_9} locale="es-ES" /><p className="text-sm text-text-secondary">Julián Torres · Fade bajo · {SEP_9.toLocaleDateString("en-US")}</p></div> },
    good: { note: "formatDate con el mismo locale: filtro y tabla dicen lo mismo.", render: () => <div className="flex w-[280px] flex-col gap-2"><DatePicker label="Desde" value={SEP_9} locale="es-ES" /><p className="text-sm text-text-secondary">Julián Torres · Fade bajo · {formatDate(SEP_9, "es-ES")}</p></div> },
  },
  {
    title: "Nada de === con fechas",
    bad: { note: "Dos Date del mismo día no son el mismo objeto: === dice que no.", render: () => <Answer question="¿La cita es el 25 de septiembre?" rows={[["cita === hoy", String(SAME_DAY === REF_DAY)]]} /> },
    good: { note: "compareDates compara año, mes y día.", render: () => <Answer question="¿La cita es el 25 de septiembre?" rows={[["compareDates(cita, hoy) === 0", String(compareDates(SAME_DAY, REF_DAY) === 0)]]} /> },
  },
  {
    title: "El día completo",
    bad: { note: "El fin a las 00:00 deja fuera la cita del 30 a las 17:00.", render: () => <Answer question="¿Entra la cita del 30 sep, 17:00?" rows={[["isDateInRange(cita, 1 sep, 30 sep)", String(isDateInRange(LATE_VISIT, CUT_FROM, CUT_TO))]]} /> },
    good: { note: "endOfDay al fin del rango y entra todo el día.", render: () => <Answer question="¿Entra la cita del 30 sep, 17:00?" rows={[["isDateInRange(cita, 1 sep, endOfDay(30 sep))", String(isDateInRange(LATE_VISIT, startOfDay(CUT_FROM), endOfDay(CUT_TO)))]]} /> },
  },
];

export const dateUtilsVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Funciones puras sobre Date nativo e Intl. Cada grupo resuelve una cosa. Toca uno.",
    items: [
      { id: "format", label: "Formatear", note: "formatDate y formatDateRange: lo mismo que escriben los pickers.", code: 'formatDate(fecha, "es-ES")', render: () => <Written items={[{ text: formatDate(REF_DAY, "es-ES"), use: "Una fecha, en español" }, { text: formatDate(REF_DAY, "en-US"), use: "La misma, en inglés" }, { text: formatDateRange(SEP_9, on(8, 23), "es-ES"), use: "Un rango" }]} /> },
      { id: "periods", label: "Periodos", note: "Mes y trimestre escritos igual en toda la app.", code: "formatQuarter(2026, getQuarterFromDate(fecha))", render: () => <Written items={[{ text: formatMonthYear(2026, 8, "es-ES"), use: "El mes" }, { text: formatQuarter(2026, getQuarterFromDate(SEP_9)), use: "El trimestre de esa fecha" }]} /> },
      { id: "compare", label: "Comparar", note: "Solo año, mes y día: la hora no cuenta.", code: "compareDates(a, b) // -1 | 0 | 1", render: () => <CompareDays /> },
    ],
  },
  cases: {
    lead: "Lo que se hace con ellas en las pantallas de la barbería.",
    items: [
      { id: "header", label: "Rango del informe", note: "La cabecera escribe el rango con la misma función que el picker.", code: 'formatDateRange(range.from, range.to, "es-ES")', render: () => <p className="text-sm font-semibold text-text-primary">Ventas · {formatDateRange(on(8, 1), on(8, 30), "es-ES")}</p> },
      { id: "quarter", label: "Trimestre de una fecha", note: "Para agrupar cobros por trimestre.", code: "formatQuarter(2026, getQuarterFromDate(cobro.fecha))", render: () => <p className="text-sm text-text-secondary">El cobro del 9 sep. cae en <span className="font-semibold text-text-primary">{formatQuarter(2026, getQuarterFromDate(SEP_9))}</span></p> },
    ],
  },
  rules: DATE_UTILS_RULES,
  checks: [
    { id: "same", title: "Mismo formato que los pickers", detail: "Formatea con estas funciones y el mismo locale: tabla y filtro dicen lo mismo.", code: 'formatDate(d, "es-ES")' },
    { id: "compare", title: "Nada de === con fechas", detail: "Dos Date iguales no son el mismo objeto; usa compareDates.", code: "compareDates(a, b) === 0" },
    { id: "day", title: "El día completo", detail: "Al filtrar un rango, startOfDay al inicio y endOfDay al fin.", code: "endOfDay(range.to)" },
    { id: "zero", title: "Mes base cero", detail: "formatMonthYear(2026, 8) es septiembre.", code: "formatMonthYear(year, month)" },
  ],
  history: [{ date: "23 dic 2026", title: "Se ven escritas", body: "La ficha enseña cómo quedan las fechas en pantalla, no la llamada en código." }, MOLD_HISTORY, { date: "20 sep 2026", title: "Nacen las utilidades", body: "Validar, formatear y comparar sobre Date nativo con Intl." }],
};

/* ── RangeSlider ───────────────────────────────────────────────────────────────────────── */

type Pair = [number, number];
const cop = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const SERVICES = [
  { name: "Corte clásico", price: 35_000, minutes: 30 },
  { name: "Arreglo de barba", price: 25_000, minutes: 30 },
  { name: "Corte + barba", price: 55_000, minutes: 60 },
  { name: "Fade", price: 40_000, minutes: 45 },
  { name: "Afeitado con toalla caliente", price: 45_000, minutes: 40 },
  { name: "Ritual premium", price: 95_000, minutes: 90 },
];

function PriceFilter() {
  const [value, setValue] = React.useState<Pair>([30_000, 60_000]);
  const matches = SERVICES.filter((service) => service.price >= value[0] && service.price <= value[1]);
  return (
    <div className={CARD}>
      <RangeSlider value={value} onChange={setValue} label="Precio" min={20_000} max={100_000} step={5_000} valueFormatter={(v) => cop.format(v)} />
      <ul className="mt-4 flex min-h-[132px] flex-col gap-1 text-sm">
        {matches.map((service) => (
          <li key={service.name} className="dos-rise flex justify-between rounded-lg px-2 py-1 text-text-primary hover:bg-muted/60">
            {service.name}
            <span className="tabular-nums text-text-muted">{cop.format(service.price)}</span>
          </li>
        ))}
        {matches.length === 0 && <li className="px-2 py-1 text-text-muted">Ningún servicio en ese rango.</li>}
      </ul>
    </div>
  );
}

const sliderBox = "w-64";

const RANGE_SLIDER_RULES: DocRuleCase[] = [
  {
    title: "Con unidad",
    bad: { note: "«30000 — 60000»: ¿pesos, minutos, puntos?", render: () => <RangeSlider className={sliderBox} label="Precio" value={[30_000, 60_000]} min={20_000} max={100_000} step={5_000} /> },
    good: { note: "valueFormatter con la moneda: se lee sin contexto.", render: () => <RangeSlider className={sliderBox} label="Precio" value={[30_000, 60_000]} min={20_000} max={100_000} step={5_000} valueFormatter={(v) => cop.format(v)} /> },
  },
  {
    title: "Tiene etiqueta",
    bad: { note: "Solo la pista: ni la vista ni el lector saben qué se acota.", render: () => <RangeSlider className={sliderBox} value={[30, 60]} min={15} max={120} step={15} valueFormatter={(v) => `${v} min`} /> },
    good: { note: "label nombra el filtro y los dos manejadores.", render: () => <RangeSlider className={sliderBox} label="Duración del servicio" value={[30, 60]} min={15} max={120} step={15} valueFormatter={(v) => `${v} min`} /> },
  },
  {
    title: "No para fechas",
    bad: { note: "Días del mes en una pista: no hay semanas ni nombres de día.", render: () => <RangeSlider className={sliderBox} label="Días de septiembre" value={[1, 15]} min={1} max={30} /> },
    good: { note: "Para fechas, el selector de rango con su calendario.", render: () => <DateRangePicker className={sliderBox} label="Periodo" value={{ from: on(8, 1), to: on(8, 15) }} locale="es-ES" /> },
  },
];

export const rangeSliderVisual: DocVisual = {
  variants: {
    lead: "Dos manejadores sobre una pista. Lo que cambia es la unidad. Toca uno.",
    items: [
      { id: "currency", label: "Precio", note: "valueFormatter con la moneda: el rango se lee sin contexto.", code: "<RangeSlider valueFormatter={(v) => cop.format(v)} step={5000} … />", render: () => <RangeSlider className={sliderBox} label="Precio" value={[30_000, 60_000]} min={20_000} max={100_000} step={5_000} valueFormatter={(v) => cop.format(v)} /> },
      { id: "minutes", label: "Duración", note: "Minutos de servicio con paso de 15.", code: '<RangeSlider min={15} max={120} step={15} valueFormatter={(v) => `${v} min`} />', render: () => <RangeSlider className={sliderBox} label="Duración" value={[30, 60]} min={15} max={120} step={15} valueFormatter={(v) => `${v} min`} /> },
      { id: "percent", label: "Porcentaje", note: "Sin formato: 0 a 100.", code: '<RangeSlider label="Ocupación" value={value} onChange={setValue} />', render: () => <RangeSlider className={sliderBox} label="Ocupación" value={[40, 85]} valueFormatter={(v) => `${v} %`} /> },
      { id: "novalue", label: "Sin cifra", note: "showValue={false} cuando las cifras ya se ven en otro sitio.", code: "<RangeSlider showValue={false} … />", render: () => <RangeSlider className={sliderBox} label="Ocupación" value={[20, 70]} showValue={false} /> },
    ],
  },
  anatomy: {
    lead: "Etiqueta y valores arriba; la pista con el tramo elegido y dos manejadores; ayuda debajo.",
    render: () => (
      <Pinned className="w-72" pins={[{ n: 1, at: "-left-7 -top-0.5" }, { n: 2, at: "-right-7 -top-0.5" }, { n: 3, at: "-left-7 top-7" }, { n: 4, at: "-right-7 top-7" }, { n: 5, at: "-left-7 top-[52px]" }]}>
        <RangeSlider label="Precio" value={[30_000, 60_000]} min={20_000} max={100_000} step={5_000} valueFormatter={(v) => cop.format(v)} description="Paso de 5.000 COP." />
      </Pinned>
    ),
    marks: [
      "La etiqueta, enlazada a los dos manejadores por aria-labelledby.",
      "Los dos valores formateados: «inicio — fin».",
      "La pista; el tramo entre los manejadores va con el color primario (o destructivo con error).",
      "Dos manejadores (Slider de Radix): uno no pasa al otro.",
      "Ayuda o error.",
    ],
  },
  states: {
    items: [
      { id: "rest", label: "Reposo", render: () => <RangeSlider className={sliderBox} label="Precio" value={[30_000, 60_000]} min={20_000} max={100_000} valueFormatter={(v) => cop.format(v)} /> },
      { id: "error", label: "Error", note: "error tiñe pista y manejadores.", render: () => <RangeSlider className={sliderBox} label="Precio" value={[55_000, 60_000]} min={20_000} max={100_000} valueFormatter={(v) => cop.format(v)} error="El rango es demasiado estrecho." /> },
      { id: "disabled", label: "Deshabilitado", render: () => <RangeSlider className={sliderBox} label="Precio" value={[30_000, 60_000]} min={20_000} max={100_000} valueFormatter={(v) => cop.format(v)} disabled /> },
    ],
  },
  inAction: { lead: "Filtrar el catálogo de servicios por precio: la lista se ajusta mientras se arrastra.", hint: "Mueve los manejadores", render: () => <PriceFilter /> },
  keyboard: [
    { key: "Tab", does: "pasa del manejador de inicio al de fin" },
    { key: "← → ↑ ↓", does: "mueve el manejador enfocado un paso" },
    { key: "Re Pág / Av Pág", does: "mueve diez pasos" },
    { key: "Inicio / Fin", does: "lleva el manejador al mínimo o al máximo" },
  ],
  rules: RANGE_SLIDER_RULES,
  checks: [
    { id: "unit", title: "Con unidad", detail: "valueFormatter con moneda o minutos.", code: "valueFormatter={(v) => cop.format(v)}" },
    { id: "label", title: "Tiene etiqueta", detail: "Sin label, los manejadores no tienen nombre para el lector.", code: 'label="Precio"' },
    { id: "thumbs", title: "Los dos manejadores se distinguen", detail: "Cada uno tiene su nombre: «Precio · mínimo» y «Precio · máximo».", code: "thumbLabels" },
    { id: "bounds", title: "value dentro de [min, max]", detail: "Si cambias los límites desde fuera, recorta el valor.", code: "[Math.max(min, a), Math.min(max, b)]" },
    { id: "exact", title: "¿Hace falta un valor exacto?", detail: "Ofrece inputs numéricos junto a la pista.", code: '<Input inputMode="numeric" />' },
  ],
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace RangeSlider", body: "Rango numérico con etiqueta, formato y error sobre el Slider del sistema." }],
};

/* ── EventCalendar ─────────────────────────────────────────────────────────────────────── */

const at = (day: number, hour = 0, minute = 0) => on(8, day, hour, minute);
const NOW = at(25, 11, 20);

const MONTH_EVENTS: readonly CalendarEvent[] = [
  { id: "m1", title: "Inventario de productos", start: at(1), allDay: true, tone: "neutral" },
  { id: "m2", title: "Capacitación de fade", start: at(8, 9), end: at(8, 11), tone: "primary", location: "Sede Centro" },
  { id: "m3", title: "Visita del proveedor", start: at(10, 15), end: at(10, 16), tone: "info" },
  { id: "m4", title: "Pago de nómina", start: at(15), allDay: true, tone: "warning" },
  { id: "m5", title: "Jornada de barba gratis", start: at(19, 10), end: at(19, 14), tone: "positive" },
  { id: "m6", title: "Mantenimiento de sillas", start: at(22, 8), end: at(22, 9), tone: "neutral" },
  { id: "m7", title: "Reunión de equipo", start: at(25, 9), end: at(25, 9, 30), tone: "primary" },
  { id: "m8", title: "Vence el arriendo", start: at(30), allDay: true, tone: "negative" },
];

const DAY_EVENTS: readonly CalendarEvent[] = [
  { id: "d1", title: "Reunión de equipo", start: at(25, 9), end: at(25, 9, 30), tone: "primary", location: "Sede Centro" },
  { id: "d2", title: "Entrega de pedido de ceras", start: at(25, 10), end: at(25, 10, 30), tone: "info" },
  { id: "d3", title: "Capacitación de Camilo", start: at(25, 11), end: at(25, 12, 30), tone: "positive", meta: "Con Mateo" },
];

function MiniCalendar({ view, events = MONTH_EVENTS }: { view: CalendarView; events?: readonly CalendarEvent[] }) {
  return (
    <Mini width={760} scale={0.3}>
      <EventCalendar view={view} date={REF_DAY} now={NOW} events={events} dayStart={8} dayEnd={14} />
    </Mini>
  );
}

function TeamCalendar() {
  const [view, setView] = React.useState<CalendarView>("week");
  const [date, setDate] = React.useState(REF_DAY);
  const [last, setLast] = React.useState("Toca un evento o un hueco");
  return (
    <div className="w-full max-w-4xl space-y-3">
      <EventCalendar
        events={MONTH_EVENTS}
        view={view}
        onViewChange={setView}
        date={date}
        onDateChange={setDate}
        now={NOW}
        dayStart={8}
        dayEnd={17}
        onEventClick={(event) => setLast(`Abrir: ${event.title}`)}
        onSlotClick={(slot) => setLast(`Nuevo evento: ${slot.toLocaleString("es-CO", { weekday: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}`)}
      />
      <p key={last} className="dos-rise font-mono text-[11px] text-text-muted">{last}</p>
    </div>
  );
}

/** El calendario a un tamaño que se lee en el comparador. */
function RuleCalendar({ events = DAY_EVENTS, dayStart = 9, dayEnd = 13, scale = 0.62 }: { events?: readonly CalendarEvent[]; dayStart?: number; dayEnd?: number; scale?: number }) {
  return (
    <Zoomed width={500} scale={scale}>
      <EventCalendar view="day" date={REF_DAY} now={NOW} events={events} dayStart={dayStart} dayEnd={dayEnd} />
    </Zoomed>
  );
}

const UNNAMED_EVENTS: readonly CalendarEvent[] = DAY_EVENTS.map((event) => ({ ...event, title: "Evento", location: undefined, meta: undefined }));

const EVENT_CALENDAR_RULES: DocRuleCase[] = [
  {
    title: "La jornada real",
    bad: { note: "De 7 a 18: horas vacías arriba y abajo, y los eventos se pierden.", render: () => <RuleCalendar dayStart={7} dayEnd={18} scale={0.42} /> },
    good: { note: "dayStart y dayEnd a las horas de la sucursal.", render: () => <RuleCalendar /> },
  },
  {
    title: "El título dice qué es",
    bad: { note: "Tres «Evento» de colores: hay que adivinar cuál es la reunión.", render: () => <RuleCalendar events={UNNAMED_EVENTS} /> },
    good: { note: "El título nombra la cosa; el tono solo la refuerza.", render: () => <RuleCalendar /> },
  },
];

export const eventCalendarVisual: DocVisual = {
  variants: {
    lead: "Un calendario de eventos con tres vistas. Toca una.",
    items: [
      { id: "month", label: "Mes", note: "Lo que viene en el mes: chips por día y «+n» cuando no caben.", code: '<EventCalendar view="month" events={eventos} … />', render: () => <MiniCalendar view="month" /> },
      { id: "week", label: "Semana", note: "Siete columnas por horas; los que se solapan se reparten el ancho.", code: '<EventCalendar view="week" dayStart={8} dayEnd={14} … />', render: () => <MiniCalendar view="week" /> },
      { id: "day", label: "Día", note: "Un día con su línea de «ahora».", code: '<EventCalendar view="day" … />', render: () => <MiniCalendar view="day" events={DAY_EVENTS} /> },
    ],
  },
  anatomy: {
    lead: "Cabecera con el periodo, la navegación y el conmutador de vista; debajo, la rejilla del periodo.",
    render: () => (
      <Pinned className="w-full max-w-2xl" pins={[{ n: 1, at: "-left-3 top-3" }, { n: 2, at: "right-1/3 top-3" }, { n: 3, at: "-right-3 top-3" }, { n: 4, at: "left-1/3 top-[180px]" }, { n: 5, at: "-left-3 top-[150px]" }]}>
        <EventCalendar view="day" date={REF_DAY} now={NOW} events={DAY_EVENTS} dayStart={9} dayEnd={13} />
      </Pinned>
    ),
    marks: [
      "El título del periodo («viernes 25 de septiembre»).",
      "Anterior, siguiente y «Hoy».",
      "El conmutador de vista: mes, semana o día.",
      "Cada evento con su tono; su etiqueta accesible lleva la hora completa.",
      "La línea roja del «ahora» (now); lo de todo el día va arriba, fuera de las horas.",
    ],
  },
  states: {
    items: [
      { id: "busy", label: "Con eventos", render: () => <MiniCalendar view="month" /> },
      { id: "empty", label: "Sin eventos", note: "La rejilla sigue: los huecos se pueden tocar para crear.", render: () => <MiniCalendar view="month" events={[]} /> },
      { id: "today", label: "Hoy", note: "El día de hoy va marcado y, en semana y día, la línea del ahora.", render: () => <MiniCalendar view="week" /> },
    ],
  },
  inAction: { lead: "El calendario de la sede: tocar un evento lo abre; tocar un hueco propone crear uno a esa hora.", hint: "Cambia de vista o toca un hueco", render: () => <TeamCalendar /> },
  keyboard: [
    { key: "Tab", does: "entra en la rejilla del mes y sale a los eventos" },
    { key: "← →", does: "día anterior o siguiente" },
    { key: "↑ ↓", does: "misma columna, semana anterior o siguiente" },
    { key: "Inicio / Fin", does: "primer o último día de la semana" },
    { key: "Re Pág / Av Pág", does: "mes anterior o siguiente" },
    { key: "Enter / Espacio", does: "en un día, llama a onSlotClick; en un evento, lo abre" },
  ],
  rules: EVENT_CALENDAR_RULES,
  checks: [
    { id: "now", title: "now fijo en doc y pruebas", detail: "Sin él la línea y el «hoy» cambian cada día.", code: "now={new Date(2026, 8, 25, 11, 20)}" },
    { id: "tone", title: "El tono no es lo único", detail: "El título dice qué es; el color lo refuerza.", code: 'title="Vence el arriendo" tone="negative"' },
    { id: "hours", title: "Jornada real", detail: "dayStart y dayEnd a las horas de la sucursal.", code: "dayStart={8} dayEnd={20}" },
    { id: "slot", title: "Crear desde el hueco", detail: "Con onSlotClick el hueco vacío es el sitio natural para empezar.", code: "onSlotClick={(fecha) => crear(fecha)}" },
    { id: "end", title: "end después de start", detail: "Si no, el bloque se asume de una hora.", code: "end={at(25, 9, 30)}" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "3 oct 2026", title: "Rediseño del calendario", body: "Ajustes para la agenda con IA de la barbería." },
    { date: "22 sep 2026", title: "Nace EventCalendar", body: "Mes, semana y día con teclado en la rejilla y línea del ahora." },
  ],
};
