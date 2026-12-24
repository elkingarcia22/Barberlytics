import * as React from "react";
import { BarList, CompositionDonut, DistributionBar, SegmentDonut, WaffleChart, goldCss, type BarListItem, type CompositionSlice, type DistributionSegment } from "@/components/charts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { ThemedChart } from "../themed";
import { Frame, MOLD_HISTORY, Pin, Stage } from "./shared";

/**
 * Las fichas de los repartos y rankings: SegmentDonut y WaffleChart (la parte visual, la leyenda la pone la pantalla),
 * CompositionDonut (el reparto con su tarjeta), BarList (el ranking) y DistributionBar (la barra partida).
 */

/* ── Datos ─────────────────────────────────────────────────────────────────────────────── */

const CLIENTELA = [
  { id: "ok", label: "Al día", value: 142, color: goldCss(1) },
  { id: "due", label: "Le toca", value: 48, color: goldCss(0) },
  { id: "late", label: "Tarde", value: 31, color: goldCss(2) },
  { id: "lost", label: "Perdido", value: 22, color: "var(--color-negative)" },
];

const RESENAS = [
  { id: "positive", label: "Positivas", value: 72, color: goldCss(0) },
  { id: "mixed", label: "De los dos", value: 12, color: goldCss(2) },
  { id: "negative", label: "Negativas", value: 16, color: "var(--color-negative)" },
];

const CITAS_ESTADO: CompositionSlice[] = [
  { id: "done", label: "Atendidas", value: 412 },
  { id: "cancelled", label: "Canceladas", value: 38 },
  { id: "noShow", label: "No vino", value: 17, tone: "negative" },
];

const SERVICIOS_ITEMS: BarListItem[] = [
  { id: "classic", label: "Corte clásico", value: 64, meta: "$2,2 M" },
  { id: "beard", label: "Corte + barba", value: 48, meta: "$2,6 M" },
  { id: "fade", label: "Fade", value: 37, meta: "$1,4 M" },
  { id: "only-beard", label: "Barba", value: 29, meta: "$0,7 M" },
  { id: "brows", label: "Cejas", value: 12, meta: "$0,1 M" },
];

const BARBEROS_ITEMS: BarListItem[] = [
  { id: "mateo", label: "Mateo", value: 42 },
  { id: "daniela", label: "Daniela", value: 38 },
  { id: "camilo", label: "Camilo", value: 31 },
  { id: "julian", label: "Julián", value: 27 },
  { id: "andres", label: "Andrés", value: 19, tone: "warning" },
];

const ORIGEN: DistributionSegment[] = [
  { id: "online", label: "Reserva en línea", value: 58 },
  { id: "phone", label: "Por teléfono", value: 27 },
  { id: "walkIn", label: "Sin cita", value: 15 },
];

const FRANJAS: DistributionSegment[] = [
  { id: "morning", label: "Mañana", value: 31, hint: "9–12" },
  { id: "afternoon", label: "Tarde", value: 46, hint: "12–5" },
  { id: "evening", label: "Noche", value: 23, hint: "5–8" },
];

/* ── Leyenda compartida (SegmentDonut y WaffleChart) ───────────────────────────────────── */

interface LegendPart {
  id: string;
  label: string;
  value: number;
  color: string;
}

/** La leyenda con botones: el control accesible que comparte la parte destacada con la gráfica. */
function FocusLegend({ parts, focus, onFocus, unit = "" }: { parts: readonly LegendPart[]; focus: string | null; onFocus: (id: string | null) => void; unit?: string }) {
  return (
    <ul className="flex flex-col gap-1">
      {parts.map((part) => (
        <li key={part.id}>
          <button
            type="button"
            aria-pressed={focus === part.id}
            className={cn("flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", focus === part.id && "bg-muted/60")}
            onMouseEnter={() => onFocus(part.id)}
            onMouseLeave={() => onFocus(null)}
            onFocus={() => onFocus(part.id)}
            onBlur={() => onFocus(null)}
          >
            <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: part.color }} />
            <span className="text-text-secondary">{part.label}</span>
            <span className="ml-auto font-semibold tabular-nums text-text-primary">{part.value}{unit}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function DonutCenter({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <>
      <span className="text-2xl font-semibold tabular-nums text-text-primary">{value}</span>
      <span className="text-xs text-text-muted">{label}</span>
    </>
  );
}

/* ── Piezas de los «Haz y evita» ──────────────────────────────────────────────────────── */

/** Nueve servicios en un anillo: las porciones chicas no se distinguen. */
const NUEVE_SERVICIOS: LegendPart[] = [
  ["classic", "Corte clásico", 64], ["beard", "Corte + barba", 48], ["fade", "Fade bajo", 37], ["only-beard", "Barba", 29], ["brows", "Cejas", 12],
  ["kids", "Corte niño", 9], ["mask", "Mascarilla", 6], ["dye", "Tinte", 4], ["wax", "Cera", 3],
].map(([id, label, value], index) => ({ id: String(id), label: String(label), value: Number(value), color: goldCss(index) }));

/** Los mismos servicios en cuatro partes: los tres primeros y «Otros». */
const SERVICIOS_AGRUPADOS: LegendPart[] = [
  ...NUEVE_SERVICIOS.slice(0, 3),
  { id: "others", label: "Otros", value: NUEVE_SERVICIOS.slice(3).reduce((sum, part) => sum + part.value, 0), color: "var(--color-border)" },
];

/** La clientela con el rojo en el sitio equivocado: «Al día» parece lo malo. */
const CLIENTELA_ROJO_MAL = CLIENTELA.map((part) => ({ ...part, color: part.id === "ok" ? "var(--color-negative)" : part.id === "lost" ? goldCss(1) : part.color }));

/** Siete clases de reseña en cien celdas: ruido. */
const RESENAS_SIETE: LegendPart[] = [
  ["5", "Cinco estrellas", 41], ["4", "Cuatro", 21], ["3", "Tres", 12], ["2", "Dos", 9], ["1", "Una", 7], ["mixed", "Mixtas", 6], ["none", "Sin nota", 4],
].map(([id, label, value], index) => ({ id: String(id), label: String(label), value: Number(value), color: goldCss(index) }));

/** El anillo y su leyenda, sin estado: para las comparaciones. */
function DonutWithLegend({ parts, total, label }: { parts: readonly LegendPart[]; total: number; label: string }) {
  return (
    <div className="flex w-[280px] items-center gap-3">
      <SegmentDonut segments={parts} size={110} thickness={16}>
        <DonutCenter value={total} label={label} />
      </SegmentDonut>
      <div className="min-w-0 flex-1"><FocusLegend parts={parts} focus={null} onFocus={() => undefined} /></div>
    </div>
  );
}

/** La cuadrícula y su leyenda, sin estado: para las comparaciones. */
function WaffleWithLegend({ parts }: { parts: readonly LegendPart[] }) {
  return (
    <div className="flex w-[280px] items-center gap-3">
      <WaffleChart segments={parts} size={110} />
      <div className="min-w-0 flex-1"><FocusLegend parts={parts} focus={null} onFocus={() => undefined} unit=" %" /></div>
    </div>
  );
}

const ORIGEN_EN_MIGAS: DistributionSegment[] = [
  { id: "online", label: "Reserva en línea", value: 58 },
  { id: "phone", label: "Por teléfono", value: 27 },
  { id: "walkIn", label: "Sin cita", value: 9 },
  { id: "instagram", label: "Instagram", value: 2 },
  { id: "whatsapp", label: "WhatsApp", value: 2 },
  { id: "referral", label: "Referido", value: 1 },
  { id: "kiosk", label: "Kiosco", value: 1 },
];
const ORIGEN_AGRUPADO: DistributionSegment[] = [...ORIGEN_EN_MIGAS.slice(0, 2), { id: "other", label: "Sin cita y otros", value: 15 }];
const FRANJAS_DESORDEN: DistributionSegment[] = [FRANJAS[2], FRANJAS[0], FRANJAS[1]];

/* ── SegmentDonut ──────────────────────────────────────────────────────────────────────── */

function ClientelaDonut({ size = 180, half = false }: { size?: number; half?: boolean }) {
  const [focus, setFocus] = React.useState<string | null>(null);
  const total = CLIENTELA.reduce((sum, part) => sum + part.value, 0);
  const current = CLIENTELA.find((part) => part.id === focus);
  return (
    <div className="flex flex-wrap items-center gap-6">
      <SegmentDonut segments={CLIENTELA} size={size} half={half} focusId={focus} onFocusChange={setFocus}>
        <DonutCenter value={current?.value ?? total} label={current?.label ?? "clientes"} />
      </SegmentDonut>
      <div className="w-48"><FocusLegend parts={CLIENTELA} focus={focus} onFocus={setFocus} /></div>
    </div>
  );
}

export const segmentDonutVisual: DocVisual = {
  variants: {
    layout: "showcase",
    lead: "Anillo entero para un reparto, medio para un avance. Toca uno.",
    items: [
      { id: "full", label: "Anillo", note: "La vuelta entera: cómo se reparte la clientela.", code: "<SegmentDonut segments={clientela}>…</SegmentDonut>", render: () => <SegmentDonut segments={CLIENTELA} size={240} thickness={32}><span className="text-4xl font-semibold tabular-nums text-text-primary">243</span></SegmentDonut> },
      { id: "half", label: "Medio anillo", note: "half: de izquierda a derecha, para cuánto va resuelto.", code: "<SegmentDonut half segments={avance} />", render: () => <SegmentDonut half segments={[{ id: "done", value: 34, color: goldCss(0) }, { id: "left", value: 7, color: "var(--color-border)" }]} size={280} thickness={32}><span className="text-4xl font-semibold tabular-nums text-text-primary">34/41</span></SegmentDonut> },
      { id: "focus", label: "Con porción destacada", note: "focusId: la porción crece y las demás se atenúan.", code: '<SegmentDonut focusId="lost" … />', render: () => <SegmentDonut segments={CLIENTELA} size={240} thickness={32} focusId="lost"><span className="text-4xl font-semibold tabular-nums text-text-primary">22</span></SegmentDonut> },
      { id: "thin", label: "Fino", note: "thickness menor para un anillo de apoyo junto a otras cifras.", code: "<SegmentDonut thickness={20} … />", render: () => <SegmentDonut segments={RESENAS} size={240} thickness={20} /> },
    ],
  },
  anatomy: {
    lead: "El anillo en SVG va aria-hidden: la leyenda de la pantalla es el control y el centro dice la cifra.",
    render: () => (
      <div className="relative">
        <Pin n={1} className="-left-2 top-2" />
        <Pin n={2} className="left-[5.5rem] top-[5.25rem]" />
        <Pin n={3} className="right-0 -top-2" />
        <ClientelaDonut size={180} />
      </div>
    ),
    marks: [
      "Las porciones, con su color del producto (goldCss, color-mix) y un aire de 3 px entre ellas.",
      "El centro (children) con aria-live: el total, o la cifra de la porción destacada.",
      "La leyenda con botones que pone la pantalla: comparte focusId con el anillo.",
    ],
  },
  sizes: {
    lead: "size en píxeles; thickness acompaña. Pasa por encima para medirlos.",
    items: [
      { id: "120", label: "120", note: "Junto a una cifra", render: () => <SegmentDonut segments={CLIENTELA} size={120} thickness={16} /> },
      { id: "160", label: "160", note: "En un tercio de fila", render: () => <SegmentDonut segments={CLIENTELA} size={160} thickness={22} /> },
      { id: "208", label: "208", note: "Por defecto", render: () => <SegmentDonut segments={CLIENTELA} /> },
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "rest", label: "Reposo", note: "El total en el centro.", render: () => <SegmentDonut segments={CLIENTELA} size={160} thickness={22}><DonutCenter value={243} label="clientes" /></SegmentDonut> },
      { id: "focus", label: "Porción destacada", note: "Al pasar por la leyenda: la porción crece y el centro dice su cifra.", render: () => <SegmentDonut segments={CLIENTELA} size={160} thickness={22} focusId="due"><DonutCenter value={48} label="Le toca" /></SegmentDonut> },
      { id: "single", label: "Una sola parte", note: "Sin aire entre porciones cuando solo hay una.", render: () => <SegmentDonut segments={[{ id: "ok", value: 41, color: goldCss(0) }]} size={160} thickness={22}><DonutCenter value={41} label="al día" /></SegmentDonut> },
      { id: "empty", label: "Vacío", note: "Todo en cero: queda la pista gris.", render: () => <SegmentDonut segments={CLIENTELA.map((part) => ({ ...part, value: 0 }))} size={160} thickness={22}><DonutCenter value={0} label="clientes" /></SegmentDonut> },
    ],
  },
  inAction: { lead: "La clientela hoy en Clientes: pasar por una condición la destaca en el anillo y el centro da su número.", hint: "Pasa o tabula por la leyenda", render: () => <ClientelaDonut size={200} /> },
  rules: [
    {
      title: "Pocas porciones",
      bad: { note: "Nueve servicios: Tinte, Cera y Mascarilla son astillas que no se ven.", render: () => <SegmentDonut segments={NUEVE_SERVICIOS} size={150} thickness={20}><DonutCenter value={212} label="servicios" /></SegmentDonut> },
      good: { note: "Los tres que pesan y «Otros»; el detalle, en BarList.", render: () => <DonutWithLegend parts={SERVICIOS_AGRUPADOS} total={212} label="servicios" /> },
    },
    {
      title: "El rojo solo para lo malo",
      bad: { note: "«Al día» en rojo y «Perdido» en dorado: el color dice lo contrario.", render: () => <DonutWithLegend parts={CLIENTELA_ROJO_MAL} total={243} label="clientes" /> },
      good: { note: "Dorado para la clientela sana; el rojo, para los perdidos.", render: () => <DonutWithLegend parts={CLIENTELA} total={243} label="clientes" /> },
    },
    {
      title: "Con su leyenda",
      bad: { note: "El anillo solo: es aria-hidden y nadie sabe qué es cada color.", render: () => <SegmentDonut segments={CLIENTELA} size={150} thickness={20} /> },
      good: { note: "El total en el centro y la leyenda con nombres y cifras.", render: () => <DonutWithLegend parts={CLIENTELA} total={243} label="clientes" /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "el anillo no toma el foco: se llega a cada fila de la leyenda que lo acompaña" },
    { key: "Enter / Espacio", does: "activa la fila de la leyenda (filtrar, abrir), si la pantalla lo conecta" },
  ],
  checks: [
    { id: "legend", title: "Con su leyenda", detail: "El anillo va aria-hidden: la leyenda con botones dice las cifras.", code: "<SegmentDonut …/><ul><li><button>Al día · 142</button></li></ul>" },
    { id: "focus", title: "Leyenda y anillo comparten foco", detail: "onFocus/onBlur de la leyenda mueven focusId: con teclado también se destaca.", code: "onFocus={() => setFocus(id)} onBlur={() => setFocus(null)}" },
    { id: "colors", title: "Colores con nombre", detail: "Los de la ficha o la escala dorada; el rojo solo para lo que está mal.", code: 'color: "var(--color-negative)"' },
    { id: "parts", title: "Hasta siete porciones", detail: "Más, una tabla o BarList.", code: "segments.length <= 7" },
    { id: "contrast", title: "Porciones distinguibles", detail: "3:1 entre porciones vecinas y contra la superficie: mídelo abajo.", code: "AA · elementos gráficos" },
  ],
  history: [MOLD_HISTORY, { date: "15 dic 2026", title: "Medio anillo", body: "half para avances en el Resumen de Fidelización." }, { date: "27 nov 2026", title: "Nace SegmentDonut", body: "La clientela por condición en una dona, en SVG." }],
};

/* ── WaffleChart ───────────────────────────────────────────────────────────────────────── */

function ResenasWaffle({ size = 180 }: { size?: number }) {
  const [focus, setFocus] = React.useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-6">
      <WaffleChart segments={RESENAS} size={size} focusId={focus} onFocusChange={setFocus} />
      <div className="w-48"><FocusLegend parts={RESENAS} focus={focus} onFocus={setFocus} unit=" %" /></div>
    </div>
  );
}

export const waffleChartVisual: DocVisual = {
  variants: {
    layout: "showcase",
    lead: "La cuadrícula cambia de grano con side. Toca una.",
    items: [
      { id: "hundred", label: "Cien celdas", note: "side={10}: cada celda es el 1 %.", code: "<WaffleChart segments={resenas} />", render: () => <WaffleChart segments={RESENAS} size={260} /> },
      { id: "fifty", label: "Grano grueso", note: "side={5}: 25 celdas, para un tamaño pequeño.", code: "<WaffleChart side={5} … />", render: () => <WaffleChart segments={RESENAS} side={5} size={260} /> },
      { id: "focus", label: "Con parte destacada", note: "focusId: las demás se atenúan.", code: '<WaffleChart focusId="negative" … />', render: () => <WaffleChart segments={RESENAS} size={260} focusId="negative" /> },
    ],
  },
  anatomy: {
    lead: "Cien celdas pintadas por orden; las que sobran del redondeo van a quien más le faltaba, así siempre suman cien.",
    render: () => (
      <div className="relative">
        <Pin n={1} className="-left-2 -top-2" />
        <Pin n={2} className="right-0 -top-2" />
        <ResenasWaffle />
      </div>
    ),
    marks: [
      "La cuadrícula aria-hidden: cada parte, sus celdas seguidas, del color que diga la pantalla.",
      "La leyenda que pone la pantalla: dice la cifra exacta y comparte focusId.",
    ],
  },
  sizes: {
    lead: "size en píxeles, ancho y alto. Pasa por encima para medirlos.",
    items: [
      { id: "120", label: "120", render: () => <WaffleChart segments={RESENAS} size={120} /> },
      { id: "160", label: "160", render: () => <WaffleChart segments={RESENAS} size={160} /> },
      { id: "200", label: "200", note: "Por defecto", render: () => <WaffleChart segments={RESENAS} /> },
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "rest", label: "Reposo", render: () => <WaffleChart segments={RESENAS} size={170} /> },
      { id: "focus", label: "Parte destacada", note: "Al pasar por la leyenda o por la cuadrícula.", render: () => <WaffleChart segments={RESENAS} size={170} focusId="negative" /> },
      { id: "empty", label: "Vacío", note: "Sin datos no pinta celdas: pon un aviso al lado.", render: () => <div className="flex flex-col items-center gap-2"><WaffleChart segments={RESENAS.map((part) => ({ ...part, value: 0 }))} size={170} /><p className="text-sm text-text-muted">Sin reseñas este mes</p></div> },
    ],
  },
  inAction: { lead: "Satisfacción en Fidelización: «casi una de cada seis reseñas es negativa», contado con los ojos.", hint: "Pasa o tabula por la leyenda", render: () => <ResenasWaffle size={200} /> },
  rules: [
    {
      title: "De dos a cuatro partes",
      bad: { note: "Siete clases de reseña en cien celdas: un mosaico sin lectura.", render: () => <WaffleWithLegend parts={RESENAS_SIETE} /> },
      good: { note: "Positivas, mixtas y negativas: «una de cada seis es negativa».", render: () => <WaffleWithLegend parts={RESENAS} /> },
    },
    {
      title: "Con su leyenda",
      bad: { note: "La cuadrícula sola: se ven tres colores pero no qué son ni cuánto.", render: () => <WaffleChart segments={RESENAS} size={150} /> },
      good: { note: "La leyenda dice cada parte con su porcentaje.", render: () => <WaffleWithLegend parts={RESENAS} /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "la cuadrícula no toma el foco: se llega a cada fila de la leyenda" },
    { key: "Enter / Espacio", does: "activa la fila de la leyenda, si la pantalla lo conecta" },
  ],
  checks: [
    { id: "legend", title: "Con su leyenda", detail: "La cuadrícula va aria-hidden: la leyenda dice las cifras.", code: "<WaffleChart …/><ul>…</ul>" },
    { id: "parts", title: "De dos a cuatro partes", detail: "Más partes en cien celdas se vuelven ruido.", code: "segments.length <= 4" },
    { id: "share", title: "Partes de un total", detail: "Si comparas periodos, una línea o barras.", code: "Σ value = 100 %" },
    { id: "focus", title: "El teclado también destaca", detail: "onFocus/onBlur de la leyenda mueven focusId.", code: "onFocus={() => setFocus(id)}" },
    { id: "contrast", title: "Partes distinguibles", detail: "3:1 entre colores vecinos: mídelo abajo.", code: "AA · elementos gráficos" },
  ],
  history: [MOLD_HISTORY, { date: "15 dic 2026", title: "Nace WaffleChart", body: "Cuadrícula de cien celdas para el Resumen de Fidelización." }],
};

/* ── CompositionDonut ──────────────────────────────────────────────────────────────────── */

function CitasPorEstado() {
  const [picked, setPicked] = React.useState<string | null>(null);
  const slice = CITAS_ESTADO.find((item) => item.id === picked);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ThemedChart>
        <CompositionDonut title="Citas de diciembre" description="Por cómo terminaron" slices={CITAS_ESTADO} showShare center={{ value: "467", label: "citas" }} onSliceClick={setPicked} />
      </ThemedChart>
      <p className="text-sm text-text-secondary" aria-live="polite">{slice ? <>Abriendo las <span className="font-semibold text-text-primary">{slice.label.toLowerCase()}</span> ({slice.value}).</> : "Toca una parte para ver sus citas."}</p>
    </div>
  );
}

export const compositionDonutVisual: DocVisual = {
  variants: {
    layout: "showcase",
    lead: "Con tarjeta o metida en otro panel; la leyenda al lado o debajo. Toca una.",
    items: [
      { id: "card", label: "Tarjeta", note: "variant=\"card\" por defecto: la Card con su cabecera.", code: '<CompositionDonut title="Citas de diciembre" slices={citas} />', render: () => <ThemedChart><Stage className="w-[520px]"><CompositionDonut title="Citas de diciembre" slices={CITAS_ESTADO} size={176} layout="side" /></Stage></ThemedChart> },
      { id: "inset", label: "Sin tarjeta", note: "variant=\"inset\" dentro de otro panel: sin caja dentro de caja.", code: '<CompositionDonut variant="inset" … />', render: () => <ThemedChart><Stage className="w-[520px]"><CompositionDonut variant="inset" title="Citas de diciembre" slices={CITAS_ESTADO} size={176} layout="side" /></Stage></ThemedChart> },
      { id: "share", label: "Con porcentaje", note: "showShare añade el % junto a cada valor.", code: "<CompositionDonut showShare … />", render: () => <ThemedChart><Stage className="w-[520px]"><CompositionDonut variant="inset" title="Citas de diciembre" slices={CITAS_ESTADO} size={176} layout="side" showShare /></Stage></ThemedChart> },
    ],
  },
  anatomy: {
    lead: "El anillo en canvas con su cifra en el centro y la leyenda en HTML, que es lo que se lee.",
    render: () => (
      <div className="relative w-full max-w-sm">
        <Pin n={1} className="-left-2 top-5" />
        <Pin n={2} className="left-14 top-[6.5rem]" />
        <Pin n={3} className="right-6 top-20" />
        <ThemedChart><CompositionDonut title="Citas de diciembre" description="Por cómo terminaron" slices={CITAS_ESTADO} center={{ value: "467", label: "citas" }} showShare layout="side" /></ThemedChart>
      </div>
    ),
    marks: [
      "La cabecera (PanelHeading): título, descripción y acciones.",
      "El anillo role=\"img\" con aria-label que lista las partes; el centro, el total o lo que pases en center.",
      "La leyenda: nombre, valor y %; con onSliceClick cada fila es un botón.",
    ],
  },
  sizes: {
    lead: "size es el diámetro del anillo. Pasa por encima para medirlos.",
    items: [
      { id: "96", label: "96", note: "Tarjeta estrecha", render: () => <ThemedChart><Frame className="w-[240px]"><CompositionDonut variant="inset" title="Citas" slices={CITAS_ESTADO} size={96} layout="side" /></Frame></ThemedChart> },
      { id: "136", label: "136", note: "Por defecto", render: () => <ThemedChart><Frame className="w-[280px]"><CompositionDonut variant="inset" title="Citas" slices={CITAS_ESTADO} layout="side" /></Frame></ThemedChart> },
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "data", label: "Con datos", render: () => <ThemedChart><Frame className="w-[340px]"><CompositionDonut title="Citas de diciembre" slices={CITAS_ESTADO} layout="side" /></Frame></ThemedChart> },
      { id: "stacked", label: "Leyenda debajo", note: "layout=\"stacked\" (o auto, si no cabe al lado): una fila por parte.", render: () => <ThemedChart><Frame className="w-[300px]"><CompositionDonut title="Citas de diciembre" slices={CITAS_ESTADO} layout="stacked" showShare /></Frame></ThemedChart> },
      { id: "empty", label: "Vacío", note: "Todo en cero: anillo gris y emptyLabel.", render: () => <ThemedChart><Frame className="w-[340px]"><CompositionDonut title="Citas de diciembre" slices={CITAS_ESTADO.map((slice) => ({ ...slice, value: 0 }))} layout="side" emptyLabel="Sin citas en diciembre" /></Frame></ThemedChart> },
    ],
  },
  inAction: { lead: "Cómo terminaron las citas del mes: tocar una parte abre su lista.", hint: "Toca una fila de la leyenda", render: () => <CitasPorEstado /> },
  rules: [
    {
      title: "El rojo solo para lo malo",
      bad: { note: "Las atendidas en rojo: el mes parece un desastre y fue bueno.", render: () => <ThemedChart><Frame className="w-[280px]"><CompositionDonut variant="inset" title="Citas de diciembre" slices={CITAS_ESTADO.map((slice) => ({ ...slice, tone: slice.id === "done" ? "negative" : undefined }))} size={88} layout="side" /></Frame></ThemedChart> },
      good: { note: "tone=\"negative\" solo en «No vino»; el resto, en la escala dorada.", render: () => <ThemedChart><Frame className="w-[280px]"><CompositionDonut variant="inset" title="Citas de diciembre" slices={CITAS_ESTADO} size={88} layout="side" /></Frame></ThemedChart> },
    },
    {
      title: "El centro dice qué cuenta",
      bad: { note: "«467» solo: ¿citas, clientes, pesos?", render: () => <ThemedChart><Frame className="w-[280px]"><CompositionDonut variant="inset" title="Diciembre" slices={CITAS_ESTADO} center={{ value: "467" }} size={88} layout="side" /></Frame></ThemedChart> },
      good: { note: "center con su label: «467 citas».", render: () => <ThemedChart><Frame className="w-[280px]"><CompositionDonut variant="inset" title="Citas de diciembre" slices={CITAS_ESTADO} center={{ value: "467", label: "citas" }} size={88} layout="side" /></Frame></ThemedChart> },
    },
    {
      title: "inset dentro de otro panel",
      bad: { note: "La tarjeta dentro de otra Card: dos bordes, doble aire.", render: () => <ThemedChart><Frame className="w-[290px]"><Card className="p-3"><CompositionDonut title="Citas de diciembre" slices={CITAS_ESTADO} size={72} layout="side" /></Card></Frame></ThemedChart> },
      good: { note: "variant=\"inset\": el panel pone el borde, el reparto se descarga.", render: () => <ThemedChart><Frame className="w-[290px]"><Card className="p-3"><CompositionDonut variant="inset" title="Citas de diciembre" slices={CITAS_ESTADO} size={72} layout="side" /></Card></Frame></ThemedChart> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "con onSliceClick, pasa por cada fila de la leyenda y por las acciones de la cabecera" },
    { key: "Enter / Espacio", does: "abre el detalle de la parte que tiene el foco" },
  ],
  checks: [
    { id: "tone", title: "El rojo solo para lo malo", detail: "Las partes sin tone van en la escala dorada; tone=\"negative\" para «No vino».", code: '{ id: "noShow", tone: "negative" }' },
    { id: "center", title: "El centro dice qué cuenta", detail: "center con su label: «467 citas», no un número solo.", code: 'center={{ value: "467", label: "citas" }}' },
    { id: "inset", title: "inset dentro de otro panel", detail: "Si ya hay tarjeta alrededor, variant=\"inset\".", code: 'variant="inset"' },
    { id: "empty", title: "Un vacío que diga el periodo", detail: "emptyLabel concreto.", code: 'emptyLabel="Sin citas en diciembre"' },
    { id: "parts", title: "De dos a seis partes", detail: "Con más, BarList.", code: "slices.length <= 6" },
  ],
  history: [{ date: "23 dic 2026", title: "Muchas partes en el teléfono", body: "Bajo 1024 px, con más de cuatro partes la leyenda va debajo y en una columna: los nombres se leen enteros. Del quinto color en adelante ya no se repite el primero." }, MOLD_HISTORY, { date: "25 nov 2026", title: "Anillo continuo", body: "Tramos pegados y leyenda en dos líneas." }, { date: "30 sep 2026", title: "Nace CompositionDonut", body: "El reparto con su tarjeta para la pantalla de Métricas." }],
};

/* ── BarList ───────────────────────────────────────────────────────────────────────────── */

function ServiciosRanking() {
  const [picked, setPicked] = React.useState<string | null>(null);
  const [all, setAll] = React.useState(false);
  const item = SERVICIOS_ITEMS.find((row) => row.id === picked);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <BarList
        title="Servicios más pedidos"
        description="Diciembre, hasta hoy"
        count={190}
        items={SERVICIOS_ITEMS}
        limit={all ? undefined : 3}
        onItemClick={setPicked}
        actions={<Button variant="ghost" size="sm" onClick={() => setAll((value) => !value)}>{all ? "Ver menos" : "Ver todos"}</Button>}
      />
      <p className="text-sm text-text-secondary" aria-live="polite">{item ? <>Abriendo <span className="font-semibold text-text-primary">{item.label}</span>: {item.value} pedidos.</> : "Toca un servicio para ver sus citas."}</p>
    </div>
  );
}

export const barListVisual: DocVisual = {
  variants: {
    layout: "showcase",
    lead: "Un ranking con tarjeta o suelto, con un dato extra o con tonos. Toca uno.",
    items: [
      { id: "card", label: "Con tarjeta", note: "Con title se envuelve en su Card con cabecera y cuenta.", code: '<BarList title="Servicios más pedidos" count={190} items={servicios} />', render: () => <Stage className="w-[520px]"><BarList title="Servicios" count={190} items={SERVICIOS_ITEMS.map((row) => ({ id: row.id, label: row.label, value: row.value }))} /></Stage> },
      { id: "bare", label: "Suelta", note: "Sin title es solo la lista, para otro panel.", code: "<BarList items={barberos} />", render: () => <Stage className="w-[520px]"><BarList items={BARBEROS_ITEMS.map((row) => ({ id: row.id, label: row.label, value: row.value }))} /></Stage> },
      { id: "meta", label: "Con dato extra", note: "meta a la derecha del valor: lo facturado.", code: '{ label: "Corte + barba", value: 48, meta: "$2,6 M" }', render: () => <Stage className="w-[520px]"><BarList items={SERVICIOS_ITEMS} /></Stage> },
      { id: "tone", label: "Con tono", note: "tone por fila: el que va por debajo, en aviso.", code: '{ label: "Andrés", value: 19, tone: "warning" }', render: () => <Stage className="w-[520px]"><BarList items={BARBEROS_ITEMS.slice(1)} /></Stage> },
    ],
  },
  anatomy: {
    lead: "Cada fila: nombre, barra proporcional al máximo y valor escrito. La barra compara; el número informa.",
    render: () => (
      <div className="relative w-full max-w-sm">
        <Pin n={1} className="-left-2 top-5" />
        <Pin n={2} className="-left-2 top-[5.5rem]" />
        <Pin n={3} className="left-1/2 top-[5.5rem]" />
        <Pin n={4} className="-right-2 top-[5.5rem]" />
        <BarList title="Servicios más pedidos" description="Diciembre, hasta hoy" count={190} items={SERVICIOS_ITEMS.slice(0, 4)} />
      </div>
    ),
    marks: [
      "La cabecera (PanelHeading): título, cuenta y descripción.",
      "El nombre, que cede ancho antes que la barra.",
      "La barra, animada con scaleX desde el borde izquierdo.",
      "El valor en negrita y el meta apagado.",
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "data", label: "Con datos", render: () => <Frame className="w-[340px]"><BarList title="Citas por barbero" items={BARBEROS_ITEMS} /></Frame> },
      { id: "limit", label: "Recortada", note: "limit={3}: el top y un «Ver todos» en actions.", render: () => <Frame className="w-[340px]"><BarList title="Citas por barbero" items={BARBEROS_ITEMS} limit={3} actions={<Button variant="ghost" size="sm">Ver todos</Button>} /></Frame> },
      { id: "clickable", label: "Filas que se tocan", note: "onItemClick: cada fila es un botón con su nombre y valor.", render: () => <Frame className="w-[340px]"><BarList title="Citas por barbero" items={BARBEROS_ITEMS} onItemClick={() => undefined} /></Frame> },
      { id: "empty", label: "Vacío", note: "emptyLabel concreto en vez de una lista vacía.", render: () => <Frame className="w-[340px]"><BarList title="Citas por barbero" items={[]} emptyLabel="Ningún barbero atendió en este periodo" /></Frame> },
    ],
  },
  inAction: { lead: "Métricas de servicios: el top tres, «Ver todos» lo abre y tocar un servicio lleva a sus citas.", hint: "Toca una fila o «Ver todos»", render: () => <ServiciosRanking /> },
  rules: [
    {
      title: "El tono solo si significa",
      bad: { note: "Un color por fila: parece que cada barbero es una categoría distinta.", render: () => <Frame><BarList items={BARBEROS_ITEMS.slice(0, 4).map((row, index) => ({ ...row, tone: (["brand", "positive", "warning", "negative"] as const)[index] }))} /></Frame> },
      good: { note: "Un solo tono y, aparte, el aviso para el que va por debajo.", render: () => <Frame><BarList items={BARBEROS_ITEMS.slice(1)} /></Frame> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "con onItemClick, pasa por cada fila, de la primera a la última" },
    { key: "Enter / Espacio", does: "abre el detalle de la fila que tiene el foco" },
  ],
  checks: [
    { id: "format", title: "El valor con su formato", detail: "formatValue para pesos o porcentajes; meta para el segundo dato.", code: "formatValue={(v) => `${v} %`}" },
    { id: "sorted", title: "De mayor a menor", detail: "sorted por defecto; apágalo solo si el orden significa algo (franjas del día).", code: "sorted={false}" },
    { id: "limit", title: "Recorta los largos", detail: "limit con un «Ver todos» en actions para más de seis filas.", code: "limit={5}" },
    { id: "nobox", title: "Sin title dentro de otra tarjeta", detail: "Si ya hay panel, quita title: sin caja dentro de caja.", code: "<BarList items={…} />" },
    { id: "contrast", title: "Contraste del nombre y el valor", detail: "4,5:1 en texto; la barra, 3:1 contra la pista. Mídelo abajo.", code: "AA · texto normal" },
  ],
  history: [MOLD_HISTORY, { date: "23 dic 2026", title: "Nombres enteros en el teléfono", body: "Bajo 1024 px el nombre va encima de su barra, sin cortarse. En la app, la fila que se abre lleva una flecha." }, { date: "25 nov 2026", title: "Barra más fina", body: "Gráficas más finas en todo el sistema." }, { date: "30 sep 2026", title: "Nace BarList", body: "El ranking de la pantalla de Métricas." }],
};

/* ── DistributionBar ───────────────────────────────────────────────────────────────────── */

export const distributionBarVisual: DocVisual = {
  variants: {
    layout: "showcase",
    lead: "Una barra partida con su leyenda en columna o en fila. Toca una.",
    items: [
      { id: "column", label: "Leyenda en columna", note: "legend=\"column\" por defecto: cabe en un tercio de fila.", code: '<DistributionBar title="Cómo llegan las citas" segments={origen} unit="%" />', render: () => <Stage className="w-[560px]"><DistributionBar segments={ORIGEN} unit="%" /></Stage> },
      { id: "row", label: "Leyenda en fila", note: "legend=\"row\" cuando hay ancho.", code: '<DistributionBar legend="row" … />', render: () => <Stage className="w-[560px]"><DistributionBar segments={ORIGEN} unit="%" legend="row" /></Stage> },
      { id: "hint", label: "Con pista", note: "hint junto al nombre: la franja horaria.", code: '{ label: "Tarde", value: 46, hint: "12–5" }', render: () => <Stage className="w-[560px]"><DistributionBar segments={FRANJAS} unit="%" legend="row" /></Stage> },
      { id: "tone", label: "Con tono", note: "tone=\"negative\" en la parte que está mal; el resto, dorado.", code: '{ label: "No vino", value: 4, tone: "negative" }', render: () => <Stage className="w-[560px]"><DistributionBar segments={[{ id: "done", label: "Atendidas", value: 88 }, { id: "cancel", label: "Canceladas", value: 8 }, { id: "ns", label: "No vino", value: 4, tone: "negative" }]} unit="%" legend="row" /></Stage> },
    ],
  },
  anatomy: {
    lead: "Una barra de tramos con flex-grow y una fila de leyenda por tramo, en el mismo orden.",
    render: () => (
      <div className="relative w-full max-w-sm">
        <Pin n={1} className="-left-2 top-5" />
        <Pin n={2} className="-left-2 top-[4.75rem]" />
        <Pin n={3} className="-left-2 top-28" />
        <DistributionBar title="Cómo llegan las citas" description="Diciembre, sucursal Centro" segments={ORIGEN} unit="%" />
      </div>
    ),
    marks: [
      "La cabecera (PanelHeading), solo si pasas title.",
      "La barra role=\"img\" con aria-label que lista los tramos; cada tramo con su title.",
      "La leyenda: nombre (y pista) arriba, valor, unidad y % abajo.",
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "data", label: "Con datos", render: () => <Frame className="w-[340px]"><DistributionBar title="Cómo llegan las citas" segments={ORIGEN} unit="%" /></Frame> },
      { id: "zero", label: "Un tramo en cero", note: "No se pinta en la barra pero sigue en la leyenda, con su color.", render: () => <Frame className="w-[340px]"><DistributionBar title="Cómo llegan las citas" segments={[ORIGEN[0], { ...ORIGEN[1], value: 0 }, ORIGEN[2]]} unit="%" /></Frame> },
      { id: "empty", label: "Vacío", note: "Todo en cero: emptyLabel.", render: () => <Frame className="w-[340px]"><DistributionBar title="Cómo llegan las citas" segments={ORIGEN.map((segment) => ({ ...segment, value: 0 }))} emptyLabel="Sin citas en diciembre" /></Frame> },
    ],
  },
  inAction: {
    lead: "La agenda del mes: de dónde llegan las citas y a qué hora, una debajo de la otra.",
    render: () => (
      <div className="grid w-full max-w-2xl gap-3 sm:grid-cols-2">
        <DistributionBar title="Cómo llegan las citas" description="Diciembre, sucursal Centro" segments={ORIGEN} unit="%" actions={<Button variant="ghost" size="icon-sm" aria-label="Descargar el reporte"><ThemaIcon name="download" /></Button>} />
        <DistributionBar title="A qué hora" description="Diciembre, sucursal Centro" segments={FRANJAS} unit="%" />
      </div>
    ),
  },
  rules: [
    {
      title: "Tramos pequeños, agrupados",
      bad: { note: "Siete orígenes, cuatro de 1 o 2 %: astillas que no se ven en la barra.", render: () => <Frame className="w-[280px]"><DistributionBar segments={ORIGEN_EN_MIGAS} unit="%" legend="row" /></Frame> },
      good: { note: "Los dos que pesan y uno que agrupa el resto.", render: () => <Frame className="w-[280px]"><DistributionBar segments={ORIGEN_AGRUPADO} unit="%" legend="row" /></Frame> },
    },
    {
      title: "La unidad junto al valor",
      bad: { note: "58, 27, 15: ¿citas o porcentaje?", render: () => <Frame className="w-[280px]"><DistributionBar segments={ORIGEN} legend="row" /></Frame> },
      good: { note: "unit=\"%\": cada valor dice lo que es.", render: () => <Frame className="w-[280px]"><DistributionBar segments={ORIGEN} unit="%" legend="row" /></Frame> },
    },
    {
      title: "En un orden que signifique",
      bad: { note: "Noche, mañana, tarde: el día leído a saltos.", render: () => <Frame className="w-[280px]"><DistributionBar segments={FRANJAS_DESORDEN} unit="%" legend="row" /></Frame> },
      good: { note: "Las franjas en el orden del reloj.", render: () => <Frame className="w-[280px]"><DistributionBar segments={FRANJAS} unit="%" legend="row" /></Frame> },
    },
  ],
  checks: [
    { id: "label", title: "aria-label con los tramos", detail: "Sin title, pasa ariaLabel: la barra es role=\"img\".", code: 'ariaLabel="Origen de las citas: en línea 58, teléfono 27, sin cita 15"' },
    { id: "unit", title: "La unidad", detail: "unit junto a cada valor: «58 %», «12 citas».", code: 'unit="%"' },
    { id: "parts", title: "De dos a cinco tramos", detail: "Tramos de menos de 3 % no se ven: agrúpalos.", code: "segments.length <= 5" },
    { id: "order", title: "En un orden que signifique", detail: "Las franjas del día en orden; los orígenes de mayor a menor.", code: "segments={franjasEnOrden}" },
    { id: "contrast", title: "Tramos distinguibles", detail: "3:1 entre tramos vecinos: mídelo abajo.", code: "AA · elementos gráficos" },
  ],
  history: [MOLD_HISTORY, { date: "23 dic 2026", title: "La barra se toca en la app", body: "Tocar un tramo destaca su fila en la leyenda. La barra crece al entrar." }, { date: "25 nov 2026", title: "Barra más fina", body: "Leyenda en dos líneas, para tarjetas estrechas." }, { date: "30 sep 2026", title: "Nace DistributionBar", body: "La barra partida de la pantalla de Métricas." }],
};
