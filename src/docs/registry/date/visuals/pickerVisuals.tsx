import * as React from "react";
import {
  DateFilterBar,
  DatePicker,
  DateRangePicker,
  DualDateRangePicker,
  MonthPicker,
  PeriodSelector,
  QuarterSelector,
  formatDate,
  formatDateRange,
  formatMonthYear,
  formatQuarter,
  type DateFilterMode,
  type PeriodSelectorOption,
} from "@/components/date";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DocRuleCase, DocVisual } from "../../types";
import { CARD, MOLD_HISTORY, Pinned, on } from "./kit";

/**
 * Las fichas de los selectores de fecha (DatePicker, DateRangePicker, DualDateRangePicker,
 * MonthPicker, QuarterSelector, PeriodSelector y DateFilterBar), con escenas de la barbería.
 */

type Range = { from?: Date; to?: Date } | undefined;

const SEP_25 = on(8, 25);
const OCT_2 = on(8, 25 + 7);
const longDay = (date?: Date) => (date ? date.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" }) : "");

/** Las teclas del calendario de react-day-picker que llevan todos los pickers de día. */
const CALENDAR_KEYS = [
  { key: "Enter / Espacio", does: "abre el calendario desde el campo y, dentro, elige el día enfocado" },
  { key: "← → ↑ ↓", does: "mueve el foco un día o una semana" },
  { key: "Re Pág / Av Pág", does: "mes anterior o siguiente (con Mayús, año)" },
  { key: "Inicio / Fin", does: "primer o último día de la semana" },
  { key: "Escape", does: "cierra el calendario y devuelve el foco al campo" },
];

const SELECT_KEYS = [
  { key: "Enter / Espacio / ↓", does: "abre la lista desde el campo" },
  { key: "↑ ↓", does: "recorre las opciones" },
  { key: "Letra", does: "salta a la opción que empieza por esa letra" },
  { key: "Enter", does: "elige la opción enfocada y cierra" },
  { key: "Escape", does: "cierra sin cambiar el valor" },
];

/* ── DatePicker ────────────────────────────────────────────────────────────────────────── */

function NextVisit() {
  const [date, setDate] = React.useState<Date | undefined>(OCT_2);
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Próxima visita de Santiago Pérez</p>
      <p className="mt-0.5 text-xs text-text-muted">Viene cada 3 semanas; corte + barba con Mateo.</p>
      <DatePicker className="mt-4" value={date} onChange={setDate} label="Fecha" minDate={SEP_25} maxDate={on(10, 30)} description="Desde hoy y hasta fin de noviembre." locale="es-ES" />
      <p key={date?.getTime() ?? 0} className="dos-rise mt-4 text-sm text-text-secondary">
        {date ? <>Le avisamos por SMS el día antes: <span className="font-medium text-text-primary">{longDay(new Date(date.getTime() - 86_400_000))}</span>.</> : "Sin fecha no hay recordatorio."}
      </p>
    </div>
  );
}

const SEP_MONTH = { from: on(8, 1), to: on(8, 30) };

/** Una tarjeta pequeña de formulario para los «haz y evita»: el contexto donde vive el campo. */
function RuleCard({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex w-[280px] flex-col gap-3 rounded-2xl border border-border/60 bg-surface p-4 shadow-card">
      <div>
        <p className="text-sm font-semibold text-text-primary">{title}</p>
        {hint && <p className="text-xs text-text-muted">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

const DATE_PICKER_RULES: DocRuleCase[] = [
  {
    title: "En el idioma de la app",
    bad: { note: "Sin locale el campo sale en inglés en una pantalla en español.", render: () => <DatePicker className="w-64" label="Fecha de la cita" value={SEP_25} /> },
    good: { note: "locale=\"es-ES\": campo y calendario hablan como el resto.", render: () => <DatePicker className="w-64" label="Fecha de la cita" value={SEP_25} locale="es-ES" /> },
  },
  {
    title: "El error dice qué hacer",
    // voz-ignora: ejemplo de lo que no va
    bad: { note: "«Inválido» y un borde rojo: no se sabe qué cambiar.", render: () => <DatePicker className="w-64" label="Fecha de la cita" value={on(8, 20)} error="Inválido" locale="es-ES" /> },
    good: { note: "La causa y la salida en una frase.", render: () => <DatePicker className="w-64" label="Fecha de la cita" value={on(8, 20)} error="Ese día ya pasó. Elige desde hoy, 25 de septiembre." locale="es-ES" /> },
  },
  {
    title: "Un rango no son dos días sueltos",
    bad: { note: "«Desde» y «Hasta» por separado: nada impide que el fin quede antes del inicio.", render: () => <div className="flex w-[300px] gap-2"><DatePicker className="min-w-0 flex-1" label="Desde" value={on(8, 30)} locale="es-ES" /><DatePicker className="min-w-0 flex-1" label="Hasta" value={on(8, 1)} locale="es-ES" /></div> },
    good: { note: "Un DateRangePicker: un campo, un calendario y el orden asegurado.", render: () => <DateRangePicker className="w-64" label="Periodo del informe" value={SEP_MONTH} locale="es-ES" /> },
  },
];

export const datePickerVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Un campo que abre un calendario. Lo que cambia es lo que lleva alrededor. Toca uno.",
    items: [
      { id: "label", label: "Con etiqueta", note: "La forma de siempre en un formulario: etiqueta arriba y el campo enlazado a ella.", code: '<DatePicker label="Fecha de la cita" value={date} onChange={setDate} locale="es-ES" />', render: () => <DatePicker className="w-64" label="Fecha de la cita" value={SEP_25} locale="es-ES" /> },
      { id: "bare", label: "Solo el campo", note: "En una fila de filtros, donde la etiqueta ya la pone la cabecera.", code: '<DatePicker value={date} onChange={setDate} placeholder="Elige una fecha" locale="es-ES" />', render: () => <DatePicker className="w-64" placeholder="Elige una fecha" locale="es-ES" /> },
      { id: "help", label: "Con ayuda", note: "description explica el límite antes de que alguien se equivoque.", code: '<DatePicker label="Inicio" description="Solo desde hoy." minDate={hoy} … />', render: () => <DatePicker className="w-64" label="Inicio de la promoción" description="Solo desde hoy." value={OCT_2} minDate={SEP_25} locale="es-ES" /> },
      { id: "locale", label: "Otro idioma", note: "Sin locale el campo sale en en-US: en producto pasa siempre el de la app.", code: '<DatePicker value={date} onChange={setDate} />', render: () => <DatePicker className="w-64" label="en-US (por defecto)" value={SEP_25} /> },
    ],
  },
  anatomy: {
    lead: "Etiqueta, campo y una línea de ayuda o de error; el calendario sale encima al tocar el campo.",
    render: () => (
      <Pinned className="w-72" pins={[{ n: 1, at: "-left-7 top-0" }, { n: 2, at: "-left-7 top-8" }, { n: 3, at: "-right-7 top-8" }, { n: 4, at: "-left-7 top-[76px]" }]}>
        <DatePicker label="Fecha de la cita" value={SEP_25} description="Formato día, mes y año." locale="es-ES" />
      </Pinned>
    ),
    marks: [
      "La etiqueta nombra el campo para el lector de pantalla (aria-labelledby).",
      "El campo con el icono de calendario y la fecha escrita según el locale.",
      "Al tocarlo abre un Popover con el calendario; los días fuera de minDate y maxDate salen apagados.",
      "La ayuda; con error, el mismo sitio lleva el mensaje en rojo y el borde se tiñe.",
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", note: "El placeholder dice qué falta.", render: () => <DatePicker className="w-64" label="Fecha de la cita" placeholder="Elige una fecha" locale="es-ES" /> },
      { id: "filled", label: "Con fecha", render: () => <DatePicker className="w-64" label="Fecha de la cita" value={SEP_25} locale="es-ES" /> },
      { id: "error", label: "Error", note: "error pinta el borde y deja el mensaje bajo el campo.", render: () => <DatePicker className="w-64" label="Fecha de la cita" error="Elige el día de la cita." locale="es-ES" /> },
      { id: "disabled", label: "Deshabilitado", render: () => <DatePicker className="w-64" label="Fecha de la cita" value={SEP_25} disabled locale="es-ES" /> },
    ],
  },
  inAction: { lead: "Proponer la siguiente visita de un cliente frecuente: solo fechas desde hoy, y el recordatorio se recalcula al elegir.", hint: "Cambia la fecha", render: () => <NextVisit /> },
  keyboard: CALENDAR_KEYS,
  rules: DATE_PICKER_RULES,
  checks: [
    { id: "label", title: "Tiene etiqueta", detail: "Sin label visible, el campo necesita otra forma de nombrarse en la fila que lo contiene.", code: 'label="Fecha de la cita"' },
    { id: "locale", title: "Habla el idioma de la app", detail: "El valor por defecto es en-US; pasa el locale activo para campo y calendario.", code: 'locale="es-ES"' },
    { id: "bounds", title: "Los límites se ven", detail: "minDate y maxDate apagan los días; di el porqué en description.", code: 'minDate={hoy} description="Solo desde hoy."' },
    { id: "error", title: "El error dice qué hacer", detail: "Un mensaje accionable, no solo el borde rojo.", code: 'error="Elige el día de la cita."' },
    { id: "focus", title: "El foco vuelve al campo", detail: "Al cerrar con Escape o al elegir, el foco regresa al botón del campo.", code: "<PopoverTrigger asChild>" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "30 dic 2026", title: "La etiqueta pesa igual que en Field", body: "Junto a otros campos, la etiqueta de la fecha se ve del mismo grosor." },
    { date: "24 dic 2026", title: "Se lee la fecha elegida", body: "El botón se anuncia con la etiqueta y el valor; antes solo con la etiqueta." }, { date: "22 dic 2026", title: "Año a mano y fecha opcional", body: "pickYear elige mes y año de una lista, clearable quita la fecha y Field ya lo puede envolver. Abre en el mes de la fecha guardada." },
    { date: "25 nov 2026", title: "La altura de un campo", body: "Los selectores de fecha miden lo mismo que un Input y encajan en las filas de filtros." },
    { date: "20 sep 2026", title: "Nace DatePicker", body: "Popover + Calendar en un campo con etiqueta, ayuda y error, sobre Date nativo." },
  ],
};

/* ── DateRangePicker ───────────────────────────────────────────────────────────────────── */

const PRESETS = [
  { id: "7", label: "7 días" },
  { id: "30", label: "30 días" },
  { id: "90", label: "Trimestre" },
];
const SEP_RANGE = { from: on(8, 1), to: on(8, 30) };
const SALES: Record<string, string> = { "7": "$ 3.480.000 · 112 citas", "30": "$ 14.920.000 · 471 citas", "90": "$ 41.300.000 · 1.302 citas" };

function MetricsHeader() {
  const [preset, setPreset] = React.useState<string | null>("30");
  const [range, setRange] = React.useState<Range>();
  const summary = preset ? SALES[preset] : range?.from && range.to ? "Periodo a medida: se recalcula al aplicar." : "Elige el final del rango.";
  return (
    <div className="w-full max-w-lg rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-text-primary">Ventas de Barbería Centro</p>
        <DateRangePicker
          size="sm"
          className="w-56"
          value={range}
          onChange={(next) => {
            setRange(next);
            setPreset(null);
          }}
          presets={PRESETS}
          preset={preset}
          onPresetChange={(id) => {
            setPreset(id);
            setRange(undefined);
          }}
          presetsLabel="Periodo"
          locale="es-ES"
        />
      </div>
      <p key={summary} className="dos-rise mt-5 text-2xl font-semibold tabular-nums text-text-primary">{summary}</p>
      <p className="mt-1 text-xs text-text-muted">{preset ? `Atajo: ${PRESETS.find((item) => item.id === preset)?.label}` : formatDateRange(range?.from, range?.to, "es-ES") || "—"}</p>
    </div>
  );
}

const DATE_RANGE_RULES: DocRuleCase[] = [
  {
    title: "Los atajos van dentro",
    bad: { note: "Botones de periodo junto al campo: dos sitios dicen el periodo y pueden contradecirse.", render: () => <div className="flex w-[300px] items-center gap-1">{PRESETS.map((item) => <Button key={item.id} size="sm" variant={item.id === "30" ? "secondary" : "ghost"}>{item.label}</Button>)}<DateRangePicker size="sm" className="min-w-0 flex-1" value={SEP_RANGE} locale="es-ES" /></div> },
    good: { note: "presets dentro del selector: un solo filtro dice el periodo.", render: () => <DateRangePicker size="sm" className="w-56" presets={PRESETS} preset="30" presetsLabel="Periodo" locale="es-ES" /> },
  },
  {
    title: "Fechas en el idioma de la app",
    bad: { note: "Sin locale el rango sale en inglés.", render: () => <DateRangePicker className="w-64" label="Periodo del informe" value={SEP_RANGE} /> },
    good: { note: "Con el locale activo, igual que la cabecera del informe.", render: () => <DateRangePicker className="w-64" label="Periodo del informe" value={SEP_RANGE} locale="es-ES" /> },
  },
  {
    title: "Para filtrar, no para crear",
    bad: { note: "En un formulario, un solo campo mezcla el error del inicio y el del cierre.", render: () => <RuleCard title="Promoción «Barba de diciembre»"><DateRangePicker label="Fechas de la promoción" value={{ from: on(11, 1) }} error="Falta una fecha." locale="es-ES" /></RuleCard> },
    good: { note: "DualDateRangePicker: cada extremo con su campo, su error y Aplicar.", render: () => <DualDateRangePicker className="w-[420px]" startLabel="Empieza" endLabel="Termina" startDate={on(11, 1)} endError="Indica la fecha de cierre." /> },
  },
];

export const dateRangePickerVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Un rango en un solo campo. Con atajos, lo rápido y lo a medida viven juntos. Toca uno.",
    items: [
      { id: "range", label: "Rango", note: "Dos clics en el calendario de dos meses: inicio y fin; al segundo se cierra.", code: '<DateRangePicker value={range} onChange={setRange} label="Periodo" locale="es-ES" />', render: () => <DateRangePicker className="w-64" label="Periodo del informe" value={SEP_RANGE} locale="es-ES" /> },
      { id: "presets", label: "Con atajos", note: "presets a la izquierda del calendario; el campo dice el que está puesto.", code: '<DateRangePicker presets={[…]} preset={preset} onPresetChange={setPreset} presetsLabel="Periodo" />', render: () => <DateRangePicker className="w-64" label="Periodo" presets={PRESETS} preset="30" locale="es-ES" /> },
      { id: "sm", label: "En la cabecera", note: "size=\"sm\" (32 px) junto al buscador y los filtros de una tabla.", code: '<DateRangePicker size="sm" value={range} onChange={setRange} />', render: () => <DateRangePicker size="sm" className="w-56" value={SEP_RANGE} locale="es-ES" /> },
      { id: "bounded", label: "Acotado", note: "minDate y maxDate: solo lo que ya pasó, por ejemplo.", code: '<DateRangePicker minDate={subDays(hoy, 90)} maxDate={hoy} … />', render: () => <DateRangePicker className="w-64" label="Últimos 90 días" description="Solo fechas pasadas." maxDate={SEP_25} locale="es-ES" /> },
    ],
  },
  anatomy: {
    lead: "Un campo con las dos fechas; dentro, los atajos a un lado y dos meses al otro.",
    render: () => (
      <Pinned className="w-72" pins={[{ n: 1, at: "-left-7 top-0" }, { n: 2, at: "-left-7 top-8" }, { n: 3, at: "-right-7 top-8" }, { n: 4, at: "-left-7 top-[76px]" }]}>
        <DateRangePicker label="Periodo del informe" value={SEP_RANGE} description="Incluye el día de inicio y el de fin." locale="es-ES" />
      </Pinned>
    ),
    marks: [
      "La etiqueta del filtro.",
      "El campo: «inicio – fin» escrito con el locale, o el nombre del atajo puesto.",
      "El Popover: atajos (role=\"group\", cada uno con aria-pressed) y un calendario de dos meses.",
      "Ayuda o error bajo el campo.",
    ],
  },
  sizes: {
    lead: "Dos alturas: la de un campo de formulario y la de la cabecera de una tabla.",
    items: [
      { id: "sm", label: "sm", note: "Cabecera de tabla (32 px)", render: () => <DateRangePicker size="sm" className="w-56" value={SEP_RANGE} locale="es-ES" /> },
      { id: "default", label: "default", note: "Formularios y filtros (40 px)", render: () => <DateRangePicker className="w-56" value={SEP_RANGE} locale="es-ES" /> },
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", render: () => <DateRangePicker className="w-64" label="Periodo" placeholder="Elige un rango" locale="es-ES" /> },
      { id: "range", label: "Con rango", render: () => <DateRangePicker className="w-64" label="Periodo" value={SEP_RANGE} locale="es-ES" /> },
      { id: "preset", label: "Atajo puesto", note: "El campo muestra el nombre del atajo en vez de las fechas.", render: () => <DateRangePicker className="w-64" label="Periodo" presets={PRESETS} preset="90" locale="es-ES" /> },
      { id: "error", label: "Error", render: () => <DateRangePicker className="w-64" label="Periodo" error="Elige el final del rango." value={{ from: on(8, 1) }} locale="es-ES" /> },
      { id: "disabled", label: "Deshabilitado", render: () => <DateRangePicker className="w-64" label="Periodo" value={SEP_RANGE} disabled locale="es-ES" /> },
    ],
  },
  inAction: { lead: "La cabecera de Métricas: un solo filtro con atajos y fechas a mano; la cifra cambia con el periodo.", hint: "Elige un atajo o un rango", render: () => <MetricsHeader /> },
  keyboard: [...CALENDAR_KEYS.slice(0, 1), { key: "Tab", does: "dentro del popover, pasa de los atajos al calendario" }, ...CALENDAR_KEYS.slice(1)],
  rules: DATE_RANGE_RULES,
  checks: [
    { id: "presets-label", title: "Los atajos tienen nombre", detail: "presetsLabel titula la columna y nombra el grupo para el lector.", code: 'presetsLabel="Periodo"' },
    { id: "one", title: "Un atajo o un rango, no los dos", detail: "Al elegir uno, limpia el otro: el campo solo puede decir una cosa.", code: "onPresetChange={(id) => { setPreset(id); setRange(undefined) }}" },
    { id: "size", title: "Altura de la fila", detail: "En la cabecera de una tabla, sm como el buscador; en un formulario, default.", code: 'size="sm"' },
    { id: "locale", title: "Fechas en el idioma de la app", detail: "Sin locale el rango sale en en-US.", code: 'locale="es-ES"' },
    { id: "contrast", title: "Contraste de 4,5:1 o más", detail: "Mídelo arriba: el placeholder es el texto más débil del campo.", code: "AA · texto normal" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "30 dic 2026", title: "El calendario habla tu idioma", body: "Los meses y los días salen en el idioma de la app; antes, siempre en inglés." },
    { date: "24 dic 2026", title: "Se lee la fecha elegida", body: "El botón se anuncia con la etiqueta y el valor; antes solo con la etiqueta." }, { date: "8 dic 2026", title: "Atajos dentro del selector", body: "presets, preset y onPresetChange: el periodo rápido y el personalizado en un solo filtro." },
    { date: "27 nov 2026", title: "Tamaño sm", body: "Para la cabecera única de las tablas, a 32 px junto al buscador." },
    { date: "20 sep 2026", title: "Nace DateRangePicker", body: "Rango en un campo con calendario de dos meses." },
  ],
};

/* ── DualDateRangePicker ───────────────────────────────────────────────────────────────── */

type Dual = { startDate?: Date; endDate?: Date };

function CampaignDates() {
  const [range, setRange] = React.useState<Dual>({ startDate: on(11, 1), endDate: on(11, 24) });
  const [applied, setApplied] = React.useState<Dual>(range);
  return (
    <div className="w-full max-w-xl rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <p className="text-sm font-semibold text-text-primary">Promoción «Barba de diciembre»</p>
      <p className="mt-0.5 text-xs text-text-muted">20 % en arreglo de barba para clientes que no vienen hace 60 días.</p>
      <DualDateRangePicker className="mt-4" startDate={range.startDate} endDate={range.endDate} onChange={setRange} onApply={() => setApplied(range)} startLabel="Empieza" endLabel="Termina" />
      <p key={`${applied.startDate?.getTime()}-${applied.endDate?.getTime()}`} className="dos-rise mt-4 text-sm text-text-secondary">
        Guardada: <span className="font-medium text-text-primary">{formatDateRange(applied.startDate, applied.endDate, "es-ES") || "sin fechas"}</span>
      </p>
    </div>
  );
}

const DUAL_RANGE_RULES: DocRuleCase[] = [
  {
    title: "Cada campo, su error",
    bad: { note: "Los dos fallos en un mensaje bajo el cierre: el inicio parece correcto.", render: () => <DualDateRangePicker className="w-[420px]" startLabel="Empieza" endLabel="Termina" endError="Faltan el inicio y el cierre." /> },
    good: { note: "startError y endError: cada campo dice lo suyo.", render: () => <DualDateRangePicker className="w-[420px]" startLabel="Empieza" endLabel="Termina" startError="Indica la fecha de inicio." endError="Indica la fecha de cierre." /> },
  },
  {
    title: "Le das ancho",
    bad: { note: "Apretado en 240 px, las fechas se cortan y el calendario no cabe.", render: () => <DualDateRangePicker className="w-[240px]" startLabel="Empieza" endLabel="Termina" startDate={on(11, 1)} endDate={on(11, 24)} /> },
    good: { note: "Con unos 420–560 px cada fecha se lee entera.", render: () => <DualDateRangePicker className="w-[420px]" startLabel="Empieza" endLabel="Termina" startDate={on(11, 1)} endDate={on(11, 24)} /> },
  },
  {
    title: "No es un filtro de tabla",
    bad: { note: "Dos campos y un Aplicar en la cabecera de una tabla: pesa más que el buscador.", render: () => <div className="flex w-[440px] items-end gap-2"><Input className="h-8 w-36" placeholder="Buscar cliente" /><DualDateRangePicker className="min-w-0 flex-1" startDate={on(8, 1)} endDate={on(8, 30)} /></div> },
    good: { note: "En la cabecera basta un DateRangePicker de 32 px.", render: () => <div className="flex w-[360px] items-center gap-2"><Input className="h-8 w-36" placeholder="Buscar cliente" /><DateRangePicker size="sm" className="min-w-0 flex-1" value={SEP_RANGE} locale="es-ES" /></div> },
  },
];

export const dualDateRangePickerVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Dos campos con un calendario compartido y Aplicar. Toca uno.",
    items: [
      { id: "empty", label: "Por llenar", note: "Inicio y cierre obligatorios en un formulario de creación.", code: "<DualDateRangePicker startDate={start} endDate={end} onChange={setRange} onApply={guardar} />", render: () => <DualDateRangePicker className="w-[420px]" /> },
      { id: "filled", label: "Con fechas", note: "Cada campo escribe su fecha completa: «Mar. 1 dic. 2026».", code: "<DualDateRangePicker startDate={inicio} endDate={cierre} … />", render: () => <DualDateRangePicker className="w-[420px]" startDate={on(11, 1)} endDate={on(11, 24)} /> },
      { id: "labels", label: "Etiquetas propias", note: "startLabel y endLabel dicen qué empieza y qué termina.", code: '<DualDateRangePicker startLabel="Inicio de la campaña" endLabel="Cierre de la campaña" … />', render: () => <DualDateRangePicker className="w-[420px]" startLabel="Inicio de la campaña" endLabel="Cierre de la campaña" startDate={on(11, 1)} /> },
      { id: "errors", label: "Con errores", note: "Un error por campo: startError y endError.", code: '<DualDateRangePicker startError="…" endError="…" />', render: () => <DualDateRangePicker className="w-[420px]" endError="Indica la fecha de cierre." startDate={on(11, 1)} /> },
    ],
  },
  anatomy: {
    lead: "Dos campos que comparten un solo calendario; nada se guarda hasta Aplicar.",
    render: () => (
      <Pinned className="w-[440px] max-w-full" pins={[{ n: 1, at: "-left-6 top-0" }, { n: 2, at: "left-1/2 top-0" }, { n: 3, at: "-right-6 top-8" }]}>
        <DualDateRangePicker startDate={on(11, 1)} endDate={on(11, 24)} startLabel="Empieza" endLabel="Termina" />
      </Pinned>
    ),
    marks: [
      "El campo de inicio, con su etiqueta y su error.",
      "El campo de cierre: el calendario resalta cuál de los dos se está eligiendo.",
      "El Popover a lo ancho de los dos: dos meses, vista previa del rango al pasar el ratón y los botones Borrar y Aplicar.",
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", render: () => <DualDateRangePicker className="w-[380px]" /> },
      { id: "start", label: "Solo inicio", note: "Tras elegir el inicio, el calendario pasa al cierre.", render: () => <DualDateRangePicker className="w-[380px]" startDate={on(11, 1)} /> },
      { id: "full", label: "Completo", render: () => <DualDateRangePicker className="w-[380px]" startDate={on(11, 1)} endDate={on(11, 24)} /> },
      { id: "error", label: "Error", render: () => <DualDateRangePicker className="w-[380px]" startError="Indica la fecha de inicio." endError="Indica la fecha de cierre." /> },
      { id: "disabled", label: "Deshabilitado", render: () => <DualDateRangePicker className="w-[380px]" startDate={on(11, 1)} endDate={on(11, 24)} disabled /> },
    ],
  },
  inAction: { lead: "Las fechas de una promoción: se eligen las dos y solo al Aplicar quedan guardadas.", hint: "Cambia las fechas y aplica", render: () => <CampaignDates /> },
  keyboard: [...CALENDAR_KEYS, { key: "Tab", does: "del calendario a Borrar y Aplicar" }],
  rules: DUAL_RANGE_RULES,
  checks: [
    { id: "width", title: "Le das ancho", detail: "Unos 560 px: el popover se alinea al ancho de los dos campos.", code: 'className="max-w-xl"' },
    { id: "apply", title: "Guarda en onApply", detail: "onChange solo refleja lo elegido; persistir va en onApply.", code: "onApply={guardar}" },
    { id: "errors", title: "Cada campo, su error", detail: "No juntes los dos mensajes en uno: hay que saber cuál corregir.", code: 'endError="Indica la fecha de cierre."' },
    { id: "labels", title: "Etiquetas del dominio", detail: "«Empieza» y «Termina» dicen más que «Fecha de inicio».", code: 'startLabel="Empieza" endLabel="Termina"' },
    { id: "open", title: "No lo cierres por fuera", detail: "Si controlas open, deja que se confirme con Aplicar.", code: "open={open} onOpenChange={setOpen}" },
  ],
  history: [MOLD_HISTORY, { date: "24 dic 2026", title: "Cada fecha es su botón", body: "El lector oye la fecha elegida junto a su etiqueta y qué panel está abierto." }, { date: "20 sep 2026", title: "Nace DualDateRangePicker", body: "Dos campos, un calendario con pasos guiados y confirmación con Aplicar." }],
};

/* ── MonthPicker ───────────────────────────────────────────────────────────────────────── */

type MonthValue = { year: number; month: number };
const PAYROLL = [4_820_000, 5_110_000, 5_340_000, 4_990_000, 5_420_000, 5_870_000, 6_010_000, 5_760_000, 6_230_000, 6_480_000, 6_120_000, 7_050_000];
const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

function PayrollMonth() {
  const [value, setValue] = React.useState<MonthValue>({ year: 2026, month: 8 });
  return (
    <div className={CARD}>
      <MonthPicker value={value} onChange={setValue} label="Nómina del mes" minYear={2025} maxYear={2026} />
      <div key={`${value.year}-${value.month}`} className="dos-rise mt-5">
        <p className="text-xs text-text-muted">{formatMonthYear(value.year, value.month, "es-ES")} · 6 barberos</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-text-primary">{money.format(PAYROLL[value.month] ?? 0)}</p>
      </div>
    </div>
  );
}

const pickerPins = [{ n: 1, at: "-left-7 top-0" }, { n: 2, at: "-left-7 top-8" }, { n: 3, at: "-right-7 top-8" }, { n: 4, at: "-left-7 top-[76px]" }];

const MONTH_PICKER_RULES: DocRuleCase[] = [
  {
    title: "Un mes, no un día",
    bad: { note: "Para la nómina de septiembre se pide un día: ¿el 1 o el 30?", render: () => <DatePicker className="w-56" label="Nómina de" value={on(8, 1)} locale="es-ES" /> },
    good: { note: "MonthPicker: se elige el mes y nada más.", render: () => <MonthPicker className="w-56" label="Nómina del mes" value={{ year: 2026, month: 8 }} /> },
  },
  {
    title: "Con etiqueta y ayuda",
    bad: { note: "Un campo suelto con «Elige»: no se sabe para qué es el mes.", render: () => <MonthPicker className="w-56" placeholder="Elige" /> },
    good: { note: "La etiqueta dice qué mes es y la ayuda, qué pasa con él.", render: () => <MonthPicker className="w-56" label="Mes de cierre" description="Se cierra el último día del mes." value={{ year: 2026, month: 8 }} /> },
  },
];

export const monthPickerVisual: DocVisual = {
  variants: {
    lead: "Un mes y su año, sin día. Toca uno.",
    items: [
      { id: "value", label: "Con mes", note: "Cierres, nóminas e informes mensuales.", code: '<MonthPicker value={{ year: 2026, month: 8 }} onChange={setValue} label="Mes de cierre" />', render: () => <MonthPicker className="w-56" label="Mes de cierre" value={{ year: 2026, month: 8 }} /> },
      { id: "empty", label: "Por elegir", code: '<MonthPicker placeholder="Elige un mes" … />', render: () => <MonthPicker className="w-56" label="Mes de cierre" placeholder="Elige un mes" /> },
      { id: "bounded", label: "Años acotados", note: "minYear y maxYear con los años que tienen datos.", code: "<MonthPicker minYear={2025} maxYear={2026} … />", render: () => <MonthPicker className="w-56" label="Periodo contable" description="2025 y 2026." minYear={2025} maxYear={2026} value={{ year: 2026, month: 0 }} /> },
    ],
  },
  anatomy: {
    lead: "Un campo que abre una rejilla de doce meses con el año arriba.",
    render: () => (
      <Pinned className="w-64" pins={pickerPins}>
        <MonthPicker label="Mes de cierre" value={{ year: 2026, month: 8 }} description="Se cierra el último día del mes." />
      </Pinned>
    ),
    marks: [
      "La etiqueta.",
      "El campo (role=\"combobox\") con el mes escrito.",
      "El Popover: flechas para cambiar de año y doce botones de mes; el elegido va relleno.",
      "La ayuda; con error se oculta y sale el mensaje.",
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", render: () => <MonthPicker className="w-56" label="Mes de cierre" placeholder="Elige un mes" /> },
      { id: "filled", label: "Con mes", render: () => <MonthPicker className="w-56" label="Mes de cierre" value={{ year: 2026, month: 8 }} /> },
      { id: "error", label: "Error", render: () => <MonthPicker className="w-56" label="Mes de cierre" error="Elige un mes." /> },
      { id: "disabled", label: "Deshabilitado", render: () => <MonthPicker className="w-56" label="Mes de cierre" value={{ year: 2026, month: 8 }} disabled /> },
    ],
  },
  inAction: { lead: "La nómina de un mes: se cambia el mes y el total del equipo se recalcula.", hint: "Elige otro mes", render: () => <PayrollMonth /> },
  keyboard: [
    { key: "Enter / Espacio", does: "abre la rejilla desde el campo y elige el mes enfocado" },
    { key: "Tab", does: "pasa por las flechas del año y los doce meses" },
    { key: "Escape", does: "cierra sin cambiar el valor" },
  ],
  rules: MONTH_PICKER_RULES,
  checks: [
    { id: "zero", title: "El mes es base cero", detail: "month va de 0 (enero) a 11; al construir un Date no sumes uno de más.", code: "new Date(value.year, value.month, 1)" },
    { id: "years", title: "Años con datos", detail: "Los límites por defecto (1900–2100) obligan a navegar en vano.", code: "minYear={2025} maxYear={2026}" },
    { id: "arrows", title: "Flechas del año con nombre", detail: "Las flechas de solo icono dicen «Año anterior» y «Año siguiente» al lector.", code: 'aria-label="Año anterior"' },
    { id: "label", title: "Tiene etiqueta", detail: "label visible sobre el campo.", code: 'label="Mes de cierre"' },
  ],
  history: [MOLD_HISTORY, { date: "24 dic 2026", title: "La etiqueta nombra el campo", body: "El botón se anuncia con su etiqueta o, si no hay, con su `placeholder`." }, { date: "20 sep 2026", title: "Nace MonthPicker", body: "Mes y año en un popover con rejilla de doce meses." }],
};

/* ── QuarterSelector ───────────────────────────────────────────────────────────────────── */

type QuarterValue = { year: number; quarter: 1 | 2 | 3 | 4 };
const GOALS: Record<number, { goal: number; done: number }> = { 1: { goal: 1200, done: 1236 }, 2: { goal: 1300, done: 1281 }, 3: { goal: 1350, done: 1302 }, 4: { goal: 1450, done: 640 } };

function QuarterGoal() {
  const [value, setValue] = React.useState<QuarterValue>({ year: 2026, quarter: 3 });
  const goal = GOALS[value.quarter];
  const pct = Math.round((goal.done / goal.goal) * 100);
  return (
    <div className={CARD}>
      <QuarterSelector value={value} onChange={setValue} label="Trimestre" minYear={2026} maxYear={2026} />
      <div key={value.quarter} className="dos-rise mt-5">
        <p className="text-xs text-text-muted">{formatQuarter(value.year, value.quarter)} · meta de citas atendidas</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-text-primary">{goal.done} <span className="text-sm font-normal text-text-muted">de {goal.goal}</span></p>
        <p className={pct >= 100 ? "mt-1 text-sm font-medium text-success-text" : "mt-1 text-sm text-text-secondary"}>{pct >= 100 ? "Meta cumplida" : `Va en ${pct} %`}</p>
      </div>
    </div>
  );
}

const QUARTER_RULES: DocRuleCase[] = [
  {
    title: "El trimestre por su nombre",
    bad: { note: "Un rango a mano para un trimestre: dos clics y cabe equivocarse de día.", render: () => <DateRangePicker className="w-64" label="Trimestre" value={{ from: on(6, 1), to: on(8, 30) }} locale="es-ES" /> },
    good: { note: "QuarterSelector: «Q3 2026» y el rango sale de una sola fuente.", render: () => <QuarterSelector className="w-56" label="Trimestre" value={{ year: 2026, quarter: 3 }} /> },
  },
  {
    title: "Dice qué meses son",
    bad: { note: "«Q3 2026» sin más: no todos saben qué meses entran.", render: () => <QuarterSelector className="w-56" value={{ year: 2026, quarter: 3 }} /> },
    good: { note: "Con etiqueta y los meses en la ayuda.", render: () => <QuarterSelector className="w-56" label="Trimestre" description="Julio a septiembre." value={{ year: 2026, quarter: 3 }} /> },
  },
];

export const quarterSelectorVisual: DocVisual = {
  variants: {
    lead: "Un trimestre y su año. Toca uno.",
    items: [
      { id: "value", label: "Con trimestre", note: "Metas y reportes trimestrales.", code: "<QuarterSelector value={{ year: 2026, quarter: 3 }} onChange={setValue} />", render: () => <QuarterSelector className="w-56" label="Trimestre" value={{ year: 2026, quarter: 3 }} /> },
      { id: "empty", label: "Por elegir", code: '<QuarterSelector placeholder="Elige un trimestre" … />', render: () => <QuarterSelector className="w-56" label="Trimestre" placeholder="Elige un trimestre" /> },
      { id: "bounded", label: "Años acotados", code: "<QuarterSelector minYear={2025} maxYear={2026} … />", render: () => <QuarterSelector className="w-56" label="Trimestre fiscal" description="Solo 2025 y 2026." minYear={2025} maxYear={2026} value={{ year: 2025, quarter: 4 }} /> },
    ],
  },
  anatomy: {
    lead: "Un campo que abre cuatro trimestres con el año arriba.",
    render: () => (
      <Pinned className="w-64" pins={pickerPins}>
        <QuarterSelector label="Trimestre" value={{ year: 2026, quarter: 3 }} description="Julio a septiembre." />
      </Pinned>
    ),
    marks: ["La etiqueta.", "El campo (role=\"combobox\") con «Q3 2026».", "El Popover: año con flechas y los cuatro trimestres.", "Ayuda o error."],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", render: () => <QuarterSelector className="w-56" label="Trimestre" placeholder="Elige un trimestre" /> },
      { id: "filled", label: "Con trimestre", render: () => <QuarterSelector className="w-56" label="Trimestre" value={{ year: 2026, quarter: 3 }} /> },
      { id: "error", label: "Error", render: () => <QuarterSelector className="w-56" label="Trimestre" error="Selecciona un trimestre." /> },
      { id: "disabled", label: "Deshabilitado", render: () => <QuarterSelector className="w-56" label="Trimestre" value={{ year: 2026, quarter: 3 }} disabled /> },
    ],
  },
  inAction: { lead: "La meta de citas del trimestre: al cambiarlo se ve cuánto se lleva.", hint: "Elige otro trimestre", render: () => <QuarterGoal /> },
  keyboard: [
    { key: "Enter / Espacio", does: "abre los trimestres y elige el enfocado" },
    { key: "Tab", does: "pasa por las flechas del año y los cuatro trimestres" },
    { key: "Escape", does: "cierra sin cambiar el valor" },
  ],
  rules: QUARTER_RULES,
  checks: [
    { id: "years", title: "Años con datos", detail: "No dejes 1900–2100 en una pantalla de producto.", code: "minYear={2025} maxYear={2026}" },
    { id: "source", title: "Una sola fuente", detail: "Traduce fechas a trimestre con getQuarterFromDate y escríbelo con formatQuarter.", code: "getQuarterFromDate(fecha)" },
    { id: "arrows", title: "Flechas del año con nombre", detail: "Las flechas de solo icono dicen «Año anterior» y «Año siguiente» al lector.", code: 'aria-label="Año siguiente"' },
    { id: "label", title: "Tiene etiqueta", detail: "label visible sobre el campo.", code: 'label="Trimestre"' },
  ],
  history: [MOLD_HISTORY, { date: "24 dic 2026", title: "La etiqueta nombra el campo", body: "El botón se anuncia con su etiqueta o, si no hay, con su `placeholder`." }, { date: "20 sep 2026", title: "Nace QuarterSelector", body: "Trimestre y año en un popover." }],
};

/* ── PeriodSelector ────────────────────────────────────────────────────────────────────── */

const PERIODS: PeriodSelectorOption[] = [
  { label: "Hoy", value: "today" },
  { label: "Últimos 7 días", value: "last_7_days" },
  { label: "Últimos 30 días", value: "last_30_days" },
  { label: "Este mes", value: "this_month" },
  { label: "Rango personalizado", value: "custom" },
];
const CYCLES: PeriodSelectorOption[] = [
  { label: "Temporada alta", value: "high", description: "Noviembre – enero" },
  { label: "Temporada media", value: "mid", description: "Febrero – junio" },
  { label: "Temporada baja", value: "low", description: "Julio – octubre" },
];
const PERIOD_FIGURES: Record<string, string> = { today: "14 citas · 3 huecos", last_7_days: "112 citas · 8 sin cita", last_30_days: "471 citas · 36 sin cita", this_month: "402 citas · 29 sin cita", custom: "Elige el rango en el calendario." };

function PeriodBoard() {
  const [value, setValue] = React.useState("last_7_days");
  return (
    <div className={CARD}>
      <PeriodSelector value={value} onChange={setValue} options={PERIODS} label="Periodo" />
      <p key={value} className="dos-rise mt-5 text-xl font-semibold tabular-nums text-text-primary">{PERIOD_FIGURES[value]}</p>
      <p className="mt-1 text-xs text-text-muted">Barbería Centro · todos los barberos</p>
    </div>
  );
}

const PERIOD_SELECTOR_RULES: DocRuleCase[] = [
  {
    title: "El error dice qué falta",
    // voz-ignora: ejemplo de lo que no va
    bad: { note: "«Inválido» no dice qué hacer para ver el informe.", render: () => <PeriodSelector className="w-56" label="Periodo" error="Inválido" /> },
    good: { note: "Dice qué elegir y para qué.", render: () => <PeriodSelector className="w-56" label="Periodo" error="Elige un periodo para ver las ventas." /> },
  },
  {
    title: "Con etiqueta",
    bad: { note: "Sin etiqueta, «Hoy» puede ser el periodo o la fecha de algo.", render: () => <PeriodSelector className="w-56" options={PERIODS} value="today" /> },
    good: { note: "La etiqueta y la ayuda dicen contra qué se compara.", render: () => <PeriodSelector className="w-56" label="Periodo" description="Se compara con el periodo anterior." options={PERIODS} value="today" /> },
  },
];

export const periodSelectorVisual: DocVisual = {
  variants: {
    lead: "Una lista de periodos con nombre. Toca uno.",
    items: [
      { id: "relative", label: "Relativos", note: "Hoy, 7 días, 30 días… y «Rango personalizado» al final.", code: "<PeriodSelector options={periodos} value={value} onChange={setValue} />", render: () => <PeriodSelector className="w-56" label="Periodo" options={PERIODS} value="last_30_days" /> },
      { id: "described", label: "Con descripción", note: "Cada opción puede llevar una línea secundaria.", code: '{ label: "Temporada alta", value: "high", description: "Noviembre – enero" }', render: () => <PeriodSelector className="w-56" label="Temporada" options={CYCLES} value="high" /> },
      { id: "empty", label: "Por elegir", code: '<PeriodSelector placeholder="Elige un periodo" … />', render: () => <PeriodSelector className="w-56" label="Periodo" options={PERIODS} placeholder="Elige un periodo" /> },
    ],
  },
  anatomy: {
    lead: "Un Select de Radix con etiqueta, ayuda y error alrededor.",
    render: () => (
      <Pinned className="w-64" pins={pickerPins}>
        <PeriodSelector label="Periodo" options={PERIODS} value="last_7_days" description="Se compara con el periodo anterior." />
      </Pinned>
    ),
    marks: ["La etiqueta.", "El trigger con el periodo elegido.", "La lista: cada opción con su descripción opcional.", "Ayuda o error."],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", render: () => <PeriodSelector className="w-56" label="Periodo" options={PERIODS} placeholder="Elige un periodo" /> },
      { id: "filled", label: "Con periodo", render: () => <PeriodSelector className="w-56" label="Periodo" options={PERIODS} value="this_month" /> },
      { id: "error", label: "Error", render: () => <PeriodSelector className="w-56" label="Periodo" options={PERIODS} error="Elige un periodo." /> },
      { id: "disabled", label: "Deshabilitado", render: () => <PeriodSelector className="w-56" label="Periodo" options={PERIODS} value="today" disabled /> },
    ],
  },
  inAction: { lead: "El resumen del día y de la semana: el periodo cambia la cifra.", hint: "Cambia el periodo", render: () => <PeriodBoard /> },
  keyboard: SELECT_KEYS,
  rules: PERIOD_SELECTOR_RULES,
  checks: [
    { id: "spanish", title: "Opciones en el idioma de la app", detail: "Las de por defecto ya salen traducidas; si pasas options propias, tradúcelas tú.", code: "options={periodos}" },
    { id: "custom", title: "Hay salida a medida", detail: "Una opción custom que abra un DateRangePicker.", code: '{ label: "Rango personalizado", value: "custom" }' },
    { id: "resolve", title: "Un solo traductor a fechas", detail: "Resuelve cada value a fechas en un helper; todos los informes coinciden.", code: "rangoDe(value)" },
    { id: "label", title: "Tiene etiqueta", detail: "label visible o un nombre en la fila que lo contiene.", code: 'label="Periodo"' },
  ],
  history: [MOLD_HISTORY, { date: "24 dic 2026", title: "Etiqueta de fuera", body: "`aria-labelledby` lo enlaza con una etiqueta que no pinta él." }, { date: "20 sep 2026", title: "Nace PeriodSelector", body: "Periodos con nombre sobre el Select del sistema." }],
};

/* ── DateFilterBar ─────────────────────────────────────────────────────────────────────── */

function FilterBarDemo() {
  const [mode, setMode] = React.useState<DateFilterMode>("period");
  const [period, setPeriod] = React.useState<string | undefined>("last_30_days");
  const [date, setDate] = React.useState<Date | undefined>(SEP_25);
  const [range, setRange] = React.useState<Range>(SEP_RANGE);
  const summary = mode === "period" ? period ?? "—" : mode === "date" ? formatDate(date, "es-ES") : formatDateRange(range?.from, range?.to, "es-ES");
  return (
    <div className="w-full max-w-2xl rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <p className="mb-3 text-sm font-semibold text-text-primary">Historial de cobros</p>
      <DateFilterBar mode={mode} onModeChange={setMode} period={period} onPeriodChange={setPeriod} date={date} onDateChange={setDate} range={range} onRangeChange={setRange} />
      <p key={`${mode}-${summary}`} className="dos-rise mt-4 font-mono text-[11px] text-text-muted">filtro: {mode} · {summary}</p>
    </div>
  );
}

const DATE_FILTER_BAR_RULES: DocRuleCase[] = [
  {
    title: "Necesita ancho",
    bad: { note: "En 240 px los controles se apilan y la fila deja de leerse como un filtro.", render: () => <DateFilterBar className="w-[240px]" mode="range" range={SEP_RANGE} /> },
    good: { note: "Desde unos 420 px el modo y su control van en una fila.", render: () => <DateFilterBar className="w-[430px]" mode="range" range={SEP_RANGE} /> },
  },
  {
    title: "Es de filtro, no de formulario",
    bad: { note: "En el alta de una cita, sus rótulos de filtro sobran y confunden.", render: () => <RuleCard title="Nueva cita · Julián Torres" hint="Corte + barba con Mateo"><DateFilterBar mode="date" date={SEP_25} /></RuleCard> },
    good: { note: "En un formulario, un DatePicker con su etiqueta.", render: () => <RuleCard title="Nueva cita · Julián Torres" hint="Corte + barba con Mateo"><DatePicker label="Fecha de la cita" value={SEP_25} locale="es-ES" /></RuleCard> },
  },
];

export const dateFilterBarVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Un select de modo y, al lado, el control de ese modo. Toca uno.",
    items: [
      { id: "period", label: "Periodo", note: "mode=\"period\": la lista de periodos con nombre.", code: '<DateFilterBar mode="period" period={period} onPeriodChange={setPeriod} … />', render: () => <DateFilterBar className="w-[460px]" mode="period" period="last_30_days" /> },
      { id: "date", label: "Un día", note: "mode=\"date\": un DatePicker.", code: '<DateFilterBar mode="date" date={date} onDateChange={setDate} … />', render: () => <DateFilterBar className="w-[460px]" mode="date" date={SEP_25} /> },
      { id: "range", label: "Rango", note: "mode=\"range\": un DateRangePicker.", code: '<DateFilterBar mode="range" range={range} onRangeChange={setRange} … />', render: () => <DateFilterBar className="w-[460px]" mode="range" range={SEP_RANGE} /> },
    ],
  },
  anatomy: {
    lead: "Dos piezas del sistema en fila: el modo decide cuál de los tres controles se ve.",
    render: () => (
      <Pinned className="w-[460px] max-w-full" pins={[{ n: 1, at: "-left-7 top-6" }, { n: 2, at: "-right-7 top-6" }]}>
        <DateFilterBar mode="range" range={SEP_RANGE} />
      </Pinned>
    ),
    marks: ["El select de modo: periodo, día o rango. Su rótulo («Filtrar por») sale en el idioma de la pantalla.", "El control del modo: PeriodSelector, DatePicker o DateRangePicker, con su propio valor."],
  },
  states: {
    items: [
      { id: "period", label: "Periodo", render: () => <DateFilterBar className="w-[380px]" mode="period" period="this_month" /> },
      { id: "date", label: "Un día", render: () => <DateFilterBar className="w-[380px]" mode="date" date={SEP_25} /> },
      { id: "range", label: "Rango", render: () => <DateFilterBar className="w-[380px]" mode="range" range={SEP_RANGE} /> },
      { id: "disabled", label: "Deshabilitada", note: "disabled apaga los dos controles.", render: () => <DateFilterBar className="w-[380px]" mode="date" date={SEP_25} disabled /> },
    ],
  },
  inAction: { lead: "El historial de cobros: cambiar de modo no pierde lo elegido en los otros.", hint: "Cambia el modo", render: () => <FilterBarDemo /> },
  keyboard: [{ key: "Tab", does: "del select de modo al control del modo" }, ...SELECT_KEYS.slice(0, 2), { key: "Escape", does: "cierra la lista o el calendario abierto" }],
  rules: DATE_FILTER_BAR_RULES,
  checks: [
    { id: "keep", title: "Los tres valores en el padre", detail: "Así volver a un modo recupera lo que había.", code: "period · date · range en useState" },
    { id: "width", title: "Necesita ancho", detail: "Por debajo de ~420 px los controles se apilan y se pierde la lectura en fila.", code: 'className="min-w-[420px]"' },
    { id: "lang", title: "En el idioma de la app", detail: "Rótulos, modos y periodos salen del idioma activo; options propias van traducidas.", code: "options={periodos}" },
    { id: "filter", title: "Es de filtro", detail: "No la uses en formularios: sus etiquetas fijas son de cabecera de informe.", code: "<DateFilterBar /> en la cabecera" },
  ],
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace DateFilterBar", body: "Periodo, día o rango en una sola fila de filtro." }],
};
