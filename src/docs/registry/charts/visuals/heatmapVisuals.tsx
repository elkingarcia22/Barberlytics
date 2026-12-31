import * as React from "react";
import { HeatmapExplorer, HeatmapMatrix, type HeatmapColumn, type HeatmapRow } from "@/components/charts";
import { Badge } from "@/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { DocVisual } from "../../types";
import { Frame, MOLD_HISTORY, Pin, Stage } from "./shared";

/**
 * Las fichas de los mapas de calor en HTML: HeatmapMatrix (la tabla con bandas) y HeatmapExplorer (la matriz con
 * su marco, Personalizar y pantalla completa).
 */

const SEDES: readonly HeatmapColumn[] = [
  { id: "centro", label: "Centro" },
  { id: "norte", label: "Norte" },
  { id: "chapinero", label: "Chapinero" },
];

/** Satisfacción (0–100) por servicio y sucursal, con los barberos de cada servicio dentro. */
const SATISFACCION: readonly HeatmapRow[] = [
  {
    id: "corte",
    label: "Corte clásico",
    caption: "64 reseñas",
    values: { centro: 92, norte: 78, chapinero: 85 },
    children: [
      { id: "corte-mateo", label: "Mateo", values: { centro: 96, norte: null, chapinero: 88 } },
      { id: "corte-camilo", label: "Camilo", values: { centro: 88, norte: 78, chapinero: null } },
    ],
  },
  {
    id: "barba",
    label: "Corte + barba",
    caption: "48 reseñas",
    values: { centro: 71, norte: 44, chapinero: 63 },
    children: [
      { id: "barba-daniela", label: "Daniela", values: { centro: 81, norte: 52, chapinero: 63 } },
      { id: "barba-julian", label: "Julián", values: { centro: 61, norte: 36, chapinero: null } },
    ],
  },
  { id: "fade", label: "Fade", caption: "37 reseñas", values: { centro: 58, norte: 22, chapinero: 49 } },
];

const FLAT = SATISFACCION.map((row) => ({ id: row.id, label: row.label, caption: row.caption, values: row.values }));

const PLAZOS: readonly HeatmapColumn[] = [
  { id: "d30", label: "A 30 días" },
  { id: "d60", label: "A 60 días" },
  { id: "d90", label: "A 90 días" },
];

/** Qué parte de los clientes nuevos de cada mes volvió en cada plazo. */
const COHORTES: readonly HeatmapRow[] = [
  { id: "jul", label: "jul 2026", total: 12, values: { d30: 58, d60: 75, d90: 83 } },
  { id: "ago", label: "ago 2026", total: 9, values: { d30: 67, d60: 89, d90: 89 } },
  { id: "sep", label: "sept 2026", total: 11, values: { d30: 45, d60: 64, d90: 73 } },
  { id: "oct", label: "oct 2026", total: 8, values: { d30: 50, d60: 63, d90: null }, caption: "Aún sin 90 días" },
  { id: "nov", label: "nov 2026", total: 14, values: { d30: 29, d60: null, d90: null }, caption: "Aún sin 60 días", hints: { d30: "4 de 14 volvieron." } },
];

const POR_BARBERO: readonly HeatmapRow[] = [
  { id: "mateo", label: "Mateo", total: 16, values: { d30: 71, d60: 86, d90: 93 } },
  { id: "daniela", label: "Daniela", total: 14, values: { d30: 57, d60: 71, d90: 79 } },
  { id: "camilo", label: "Camilo", total: 13, values: { d30: 31, d60: 46, d90: 54 } },
];

const percent = (value: number) => `${value}%`;

/** Las cohortes recientes con los plazos que aún no llegan rellenos con cero: parecen un desastre. */
const COHORTES_EN_CERO: readonly HeatmapRow[] = COHORTES.slice(3).map((row) => ({ ...row, caption: undefined, values: Object.fromEntries(Object.entries(row.values).map(([key, value]) => [key, value ?? 0])) }));
const COHORTES_RECIENTES = COHORTES.slice(3);

/* ── HeatmapMatrix ─────────────────────────────────────────────────────────────────────── */

function MatrixWithDetail() {
  const [picked, setPicked] = React.useState<string | null>(null);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <HeatmapMatrix
        columns={SEDES}
        rows={SATISFACCION}
        rowHeaderLabel="Servicio"
        formatValue={percent}
        caption="Satisfacción por servicio y sucursal"
        onCellClick={(row, column, value) => setPicked(`${row.label} en ${column.label}: ${value} %`)}
      />
      <p className="text-sm text-text-secondary" aria-live="polite">
        {picked ? <>Abriendo las reseñas de <span className="font-semibold text-text-primary">{picked}</span>.</> : "Toca una celda para ver sus reseñas."}
      </p>
    </div>
  );
}

export const heatmapMatrixVisual: DocVisual = {
  variants: {
    layout: "showcase",
    lead: "La misma matriz plana, con filas que se abren o con su columna de total. Toca una.",
    items: [
      { id: "flat", label: "Plana", note: "Filas sin hijos: servicios por sucursal.", code: "<HeatmapMatrix columns={sucursales} rows={servicios} />", render: () => <Stage><HeatmapMatrix columns={SEDES} rows={FLAT} formatValue={percent} /></Stage> },
      { id: "tree", label: "Con filas que se abren", note: "children en la fila: el servicio y, dentro, sus barberos.", code: "rows={[{ id, label, values, children: [...] }]}", render: () => <Stage><HeatmapMatrix columns={SEDES} rows={SATISFACCION} formatValue={percent} /></Stage> },
      { id: "total", label: "Con total", note: "totalColumn: una columna fija con el tamaño de cada fila.", code: '<HeatmapMatrix totalColumn={{ label: "Nuevos", tone: "plain" }} />', render: () => <Stage><HeatmapMatrix columns={PLAZOS} rows={COHORTES} formatValue={percent} totalColumn={{ label: "Nuevos", tone: "plain", formatValue: String }} /></Stage> },
    ],
  },
  anatomy: {
    lead: "Una tabla de verdad (th con scope) con cada valor en su banda de color y el número siempre escrito.",
    render: () => (
      <div className="relative w-full max-w-lg">
        <Pin n={1} className="-left-2 -top-2" />
        <Pin n={2} className="-left-2 top-14" />
        <Pin n={3} className="left-1/2 top-14" />
        <Pin n={4} className="-left-2 -bottom-2" />
        <HeatmapMatrix columns={SEDES} rows={SATISFACCION.slice(0, 2)} rowHeaderLabel="Servicio" formatValue={percent} defaultExpanded={["corte"]} />
      </div>
    ),
    marks: [
      "La cabecera de columnas, fija arriba; la primera columna (las filas) queda fija al desplazar.",
      "La fila con su flecha para abrir (aria-expanded) y su subtítulo.",
      "La celda: número + banda. Con onCellClick es un botón; con su tooltip de valor, banda y pista.",
      "La leyenda de bandas: Crítico, Bajo, Medio… con su tramo.",
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "data", label: "Con datos", render: () => <Frame className="w-[360px]"><HeatmapMatrix columns={SEDES} rows={FLAT} formatValue={percent} legend={false} /></Frame> },
      { id: "nodata", label: "Celdas sin dato", note: "null pinta «—» en gris: aún no hay reseñas ahí, no es un cero.", render: () => <Frame className="w-[360px]"><HeatmapMatrix columns={PLAZOS} rows={COHORTES.slice(3)} formatValue={percent} legend={false} /></Frame> },
      { id: "collapsed", label: "Filas cerradas", note: "defaultExpanded={[]}: solo los servicios; los barberos esperan.", render: () => <Frame className="w-[360px]"><HeatmapMatrix columns={SEDES} rows={SATISFACCION} formatValue={percent} legend={false} defaultExpanded={[]} /></Frame> },
      { id: "highlight", label: "Una banda resaltada", note: "highlightBands: las celdas fuera de la banda se apagan, el número se queda.", render: () => <Frame className="w-[360px]"><HeatmapMatrix columns={SEDES} rows={FLAT} formatValue={percent} legend={false} highlightBands={new Set(["critical", "low"])} /></Frame> },
    ],
  },
  inAction: { lead: "Satisfacción por sucursal: abrir un servicio muestra sus barberos y tocar una celda lleva a sus reseñas.", hint: "Abre una fila o toca una celda", render: () => <MatrixWithDetail /> },
  rules: [
    {
      title: "Sin dato no es cero",
      bad: { note: "Noviembre aún no cumple 60 días y sale en rojo con 0 %: alarma falsa.", render: () => <Frame className="w-[300px]"><HeatmapMatrix columns={PLAZOS} rows={COHORTES_EN_CERO} formatValue={percent} legend={false} /></Frame> },
      good: { note: "null pinta «—» en gris: todavía no hay dato, no es que nadie volviera.", render: () => <Frame className="w-[300px]"><HeatmapMatrix columns={PLAZOS} rows={COHORTES_RECIENTES} formatValue={percent} legend={false} /></Frame> },
    },
    {
      title: "Las filas largas, cerradas",
      bad: { note: "Todo abierto: los barberos tapan la comparación entre servicios.", render: () => <Frame className="w-[300px]"><HeatmapMatrix columns={SEDES} rows={SATISFACCION.slice(0, 2)} formatValue={percent} legend={false} defaultExpanded={["corte", "barba"]} /></Frame> },
      good: { note: "Cerradas por defecto: se comparan servicios y se abre el que interesa.", render: () => <Frame className="w-[300px]"><HeatmapMatrix columns={SEDES} rows={SATISFACCION} formatValue={percent} legend={false} defaultExpanded={[]} /></Frame> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa por las flechas de las filas y por las celdas con acción, en orden de lectura" },
    { key: "Enter / Espacio", does: "abre o cierra la fila, o abre el detalle de la celda" },
    { key: "Shift + Tab", does: "vuelve al control anterior" },
  ],
  checks: [
    { id: "caption", title: "La tabla tiene nombre", detail: "caption sr-only con lo que mide la matriz.", code: 'caption="Satisfacción por servicio y sucursal"' },
    { id: "number", title: "El número siempre escrito", detail: "El color es la banda; el valor va en la celda para quien no distingue colores.", code: "formatValue={(v) => `${v}%`}" },
    { id: "null", title: "Sin dato no es cero", detail: "null o undefined pintan «—»: no rellenes con 0.", code: "values: { norte: null }" },
    { id: "click", title: "Celdas que hacen algo", detail: "Con onCellClick cada celda es un botón con su aria-label completo.", code: "onCellClick={(fila, columna) => abrir(fila.id, columna.id)}" },
    { id: "bands", title: "Bandas del dominio", detail: "FAVORABILITY_BANDS va de 0 a 100; otra escala, otras bands.", code: "bands={misBandas}" },
  ],
  history: [MOLD_HISTORY, { date: "24 dic 2026", title: "Cifras legibles en claro", body: "El texto de cada banda baja de tono hasta 4,5:1 sobre su fondo." }, { date: "23 dic 2026", title: "Se lee con el dedo", body: "Tocar una celda abre su globo. En el teléfono, los nombres saltan de línea y las celdas miden 44." }, { date: "27 nov 2026", title: "Total y resaltado", body: "totalColumn, filas resaltadas y bandas atenuadas para HeatmapExplorer." }, { date: "22 sep 2026", title: "Nace HeatmapMatrix", body: "Mapa de calor en HTML con filas jerárquicas y bandas." }],
};

/* ── HeatmapExplorer ───────────────────────────────────────────────────────────────────── */

function ExplorerByView() {
  const [view, setView] = React.useState<"month" | "barber">("month");
  const month = view === "month";
  return (
    <div className="w-full max-w-2xl">
      <HeatmapExplorer
        title={month ? "Cohortes por mes de primera visita" : "Cohortes por barbero"}
        description={month ? "54 nuevos en 5 grupos" : "43 nuevos en 3 grupos"}
        actions={
          <ToggleGroup type="single" variant="segmented" size="sm" value={view} onValueChange={(value) => (value === "month" || value === "barber") && setView(value)} aria-label="Ver por">
            <ToggleGroupItem value="month">Por mes</ToggleGroupItem>
            <ToggleGroupItem value="barber">Por barbero</ToggleGroupItem>
          </ToggleGroup>
        }
        columns={PLAZOS}
        rows={month ? COHORTES : POR_BARBERO}
        rowHeaderLabel={month ? "Mes" : "Barbero"}
        totalColumn={{ label: "Nuevos", tone: "plain", formatValue: String }}
        formatValue={percent}
        onCellClick={() => undefined}
        legendDescription="Cada celda es la parte que volvió en ese plazo; «—»: todavía no tuvieron esos días."
      />
    </div>
  );
}

const explorer = (props: Partial<React.ComponentProps<typeof HeatmapExplorer>>) => (
  <HeatmapExplorer title="Cohortes por mes" description="54 nuevos en 5 grupos" columns={PLAZOS} rows={COHORTES} rowHeaderLabel="Mes" formatValue={percent} {...props} />
);

export const heatmapExplorerVisual: DocVisual = {
  variants: {
    layout: "showcase",
    lead: "El marco pone o quita sus herramientas. Toca una.",
    items: [
      { id: "full", label: "Completo", note: "Personalizar, pantalla completa y resaltar filas: todo por defecto.", code: '<HeatmapExplorer title="Cohortes por mes" columns={plazos} rows={cohortes} />', render: () => <Stage>{explorer({})}</Stage> },
      { id: "compact", label: "Sin pantalla completa", note: "expandable={false} cuando el mapa ya cabe entero.", code: "<HeatmapExplorer expandable={false} … />", render: () => <Stage>{explorer({ expandable: false })}</Stage> },
      { id: "total", label: "Con total", note: "totalColumn: cuántos clientes tiene cada cohorte.", code: '<HeatmapExplorer totalColumn={{ label: "Nuevos", tone: "plain" }} … />', render: () => <Stage>{explorer({ totalColumn: { label: "Nuevos", tone: "plain", formatValue: String } })}</Stage> },
    ],
  },
  anatomy: {
    lead: "Una HeatmapMatrix dentro de su marco: cabecera con controles, la tabla a sangre y la leyenda abajo.",
    render: () => (
      <div className="relative w-full max-w-xl">
        <Pin n={1} className="-left-2 top-5" />
        <Pin n={2} className="-top-2 right-24" />
        <Pin n={3} className="-top-2 right-3" />
        <Pin n={4} className="-left-2 top-1/2" />
        <Pin n={5} className="-bottom-2 -left-2" />
        {explorer({ rows: COHORTES.slice(0, 3), totalColumn: { label: "Nuevos", tone: "plain", formatValue: String }, legendDescription: "«—»: todavía no tuvieron esos días." })}
      </div>
    ),
    marks: [
      "Título y descripción: qué se agrupa y cuántos son.",
      "Personalizar: ocultar columnas y resaltar bandas, con un número de ajustes hechos.",
      "Pantalla completa: la misma matriz en un modal a todo el ancho.",
      "La matriz: celdas con su número y banda; la diana de cada fila la resalta.",
      "La leyenda de bandas y la nota de lectura.",
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "data", label: "Con datos", render: () => <Frame className="w-[380px]">{explorer({ rows: COHORTES.slice(0, 3), expandable: false })}</Frame> },
      { id: "highlighted", label: "Con ajustes", note: "Tras resaltar una fila o apagar bandas aparece «Restablecer» bajo la cabecera.", render: () => <Frame className="w-[380px]">{explorer({ rows: COHORTES.slice(0, 3), expandable: false, applied: <Badge variant="secondary">Sucursal Centro</Badge> })}</Frame> },
      { id: "empty", label: "Vacío", note: "empty: sin clientes nuevos en el periodo, el mensaje en lugar de la tabla.", render: () => <Frame className="w-[380px]">{explorer({ rows: [], expandable: false, empty: <p className="text-sm text-text-muted">Sin clientes nuevos en este periodo.</p> })}</Frame> },
    ],
  },
  inAction: { lead: "Retención: las cohortes por mes o por barbero, sin perder lo de Personalizar al cambiar.", hint: "Cambia la vista o abre Personalizar", render: () => <ExplorerByView /> },
  rules: [
    {
      title: "Un vacío con mensaje",
      bad: { note: "Sin clientes nuevos y sin empty: queda un marco sin explicación.", render: () => <Frame className="w-[320px]">{explorer({ rows: [], expandable: false })}</Frame> },
      good: { note: "empty dice qué pasó en el periodo.", render: () => <Frame className="w-[320px]">{explorer({ rows: [], expandable: false, empty: <p className="text-sm text-text-muted">Sin clientes nuevos en este periodo.</p> })}</Frame> },
    },
    {
      title: "La nota de lectura",
      bad: { note: "Celdas con «—» y nadie dice por qué: parece que falta información.", render: () => <Frame className="w-[320px]">{explorer({ rows: COHORTES_RECIENTES, expandable: false })}</Frame> },
      good: { note: "legendDescription explica la celda y el «—».", render: () => <Frame className="w-[320px]">{explorer({ rows: COHORTES_RECIENTES, expandable: false, legendDescription: "Cada celda es la parte que volvió; «—»: aún no tuvieron esos días." })}</Frame> },
    },
    {
      title: "Pantalla completa solo si hace falta",
      bad: { note: "Tres columnas que ya caben y un botón para agrandarlas: ruido en la cabecera.", render: () => <Frame className="w-[320px]">{explorer({ rows: COHORTES.slice(0, 2) })}</Frame> },
      good: { note: "expandable={false}: la cabecera se queda con lo que sirve.", render: () => <Frame className="w-[320px]">{explorer({ rows: COHORTES.slice(0, 2), expandable: false })}</Frame> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "recorre los controles de la cabecera, la diana de cada fila y las celdas con acción" },
    { key: "Enter / Espacio", does: "abre Personalizar, resalta la fila o abre la celda" },
    { key: "Escape", does: "cierra Personalizar o la pantalla completa y devuelve el foco a su botón" },
  ],
  checks: [
    { id: "title", title: "El título nombra la región", detail: "La sección se etiqueta con title: que diga qué se agrupa.", code: 'title="Cohortes por mes de primera visita"' },
    { id: "legend", title: "La nota de lectura", detail: "legendDescription explica qué es una celda y qué significa «—».", code: 'legendDescription="Cada celda es la parte que volvió…"' },
    { id: "empty", title: "Un vacío con mensaje", detail: "empty con texto para cuando no hay filas.", code: "empty={<p>Sin clientes nuevos en este periodo.</p>}" },
    { id: "view", title: "«Ver por» en actions", detail: "El cambio de agrupación va en actions, junto a Personalizar.", code: "actions={<SingleSelect … />}" },
    { id: "fit", title: "Pantalla completa solo si hace falta", detail: "Con pocas columnas, expandable={false}.", code: "expandable={false}" },
  ],
  history: [MOLD_HISTORY, { date: "27 nov 2026", title: "Nace HeatmapExplorer", body: "La matriz con su marco, Personalizar y pantalla completa, para el mapa de cohortes de Retención." }],
};

