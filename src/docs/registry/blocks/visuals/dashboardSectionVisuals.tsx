import * as React from "react";
import { DashboardGrid, DashboardSection, MetricRow } from "@/components/blocks";
import { BarList, CompositionDonut } from "@/components/charts";
import { InfoCard } from "@/components/layout";
import { SegmentedControl } from "@/components/selection";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { Miniature, Pinned } from "../../layout/visuals/shared";
import { NUMBERS } from "./metricRowVisuals";
import { noop } from "./faces";

/** La ficha de DashboardSection y DashboardGrid: un grupo de gráficas con su título y sus doce columnas. */

const SERVICES = [{ id: "c", label: "Corte", value: 96 }, { id: "b", label: "Barba", value: 61 }, { id: "cb", label: "Corte y barba", value: 48 }, { id: "k", label: "Cejas", value: 19 }];
const SOURCES = [{ id: "online", label: "En línea", value: 186 }, { id: "phone", label: "Por teléfono", value: 94 }, { id: "walk", label: "Sin cita", value: 51 }];
const PERIODS = [{ value: "month", label: "Mes" }, { value: "year", label: "Año" }];

/** Las columnas salen del ancho de la ventana; las miniaturas las fijan para verse igual en cualquier pantalla. */
const FIXED = "grid-cols-12";

function Bars({ className }: { className?: string }) {
  return <div className={cn("min-w-0", className)}><BarList title="Servicios más pedidos" items={SERVICES} className="h-full" /></div>;
}
function Donut({ className }: { className?: string }) {
  return <div className={cn("min-w-0", className)}><CompositionDonut title="Cómo reservaron" slices={SOURCES} /></div>;
}
const PERIOD = <SegmentedControl size="sm" className="w-auto" ariaLabel="Periodo" options={PERIODS} value="month" onChange={noop} />;

function Section({ actions, children }: { actions?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="w-[860px] text-left">
      <DashboardSection title="Qué piden" description="Los servicios y por dónde llegan" actions={actions}>
        {children ?? (
          <DashboardGrid className={FIXED}>
            <Bars className="col-span-7" />
            <Donut className="col-span-5" />
          </DashboardGrid>
        )}
      </DashboardSection>
    </div>
  );
}

/** Dos secciones seguidas, como se leen en un tablero. */
export function DashboardScene() {
  const [period, setPeriod] = React.useState("month");
  const factor = period === "month" ? 1 : 11;
  return (
    <div className="flex w-full min-w-0 flex-col gap-section">
      <MetricRow label="Cómo va la clientela" items={NUMBERS.slice(0, 3)} />
      <DashboardSection title="Qué piden" description="Los servicios y por dónde llegan" actions={<SegmentedControl size="sm" className="w-auto" ariaLabel="Periodo" options={PERIODS} value={period} onChange={setPeriod} />}>
        <DashboardGrid>
          <div className="min-w-0 lg:col-span-7"><BarList title="Servicios más pedidos" items={SERVICES.map((item) => ({ ...item, value: item.value * factor }))} className="h-full" /></div>
          <div className="min-w-0 lg:col-span-5"><CompositionDonut title="Cómo reservaron" slices={SOURCES.map((item) => ({ ...item, value: item.value * factor }))} /></div>
        </DashboardGrid>
      </DashboardSection>
    </div>
  );
}

export const dashboardSectionVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El título del grupo y la rejilla. Van juntos o por separado.",
    items: [
      { id: "both", label: "Sección con rejilla", note: "Las gráficas que responden la misma pregunta.", code: '<DashboardSection title="Qué piden"><DashboardGrid>…</DashboardGrid></DashboardSection>', render: () => <Miniature width={860} height={290} scale={0.45}><Section /></Miniature> },
      { id: "grid", label: "Solo la rejilla", note: "Cuando la pantalla entera es un solo grupo.", code: '<DashboardGrid><ChartCard className="lg:col-span-7" />…</DashboardGrid>', render: () => <Miniature width={860} height={226} scale={0.45}><DashboardGrid className={FIXED}><Bars className="col-span-7" /><Donut className="col-span-5" /></DashboardGrid></Miniature> },
      { id: "section", label: "Solo la sección", note: "Con una tabla o una sola pieza a todo el ancho.", code: '<DashboardSection title="Qué piden"><BarList … /></DashboardSection>', render: () => <Miniature width={860} height={283} scale={0.45}><Section><Bars /></Section></Miniature> },
    ],
  },
  anatomy: {
    lead: "Un título liviano sobre el fondo. Las tarjetas son las de dentro.",
    render: () => (
      <Pinned pins={[{ left: "0%", top: "4%" }, { left: "0%", top: "11%" }, { left: "100%", top: "7%" }, { left: "0%", top: "58%" }, { left: "58.5%", top: "58%" }]}>
        <Miniature width={860} height={290} scale={0.48}>
          <Section actions={PERIOD} />
        </Miniature>
      </Pinned>
    ),
    marks: ["La pregunta que responde el grupo.", "Una línea, si el título no basta.", "El control que cambia todas las gráficas del grupo.", "Cada tarjeta dice cuántas de las doce columnas ocupa.", "El mismo espacio entre tarjetas en todo el producto."],
  },
  cases: {
    items: [
      { id: "eight-four", label: "8 + 4", note: "La que manda y la que la explica.", code: "lg:col-span-8 · lg:col-span-4", render: () => <Miniature width={860} height={340} scale={0.42}><DashboardGrid className={FIXED}><Bars className="col-span-8" /><Donut className="col-span-4" /></DashboardGrid></Miniature> },
      { id: "halves", label: "6 + 6", note: "Dos que se comparan.", code: "lg:col-span-6 · lg:col-span-6", render: () => <Miniature width={860} height={226} scale={0.42}><DashboardGrid className={FIXED}><Bars className="col-span-6" /><Donut className="col-span-6" /></DashboardGrid></Miniature> },
      { id: "full", label: "12", note: "Una tabla o una línea larga en el tiempo.", code: "lg:col-span-12", render: () => <Miniature width={860} height={219} scale={0.42}><DashboardGrid className={FIXED}><Bars className="col-span-12" /></DashboardGrid></Miniature> },
    ],
  },
  states: {
    lead: "El título no espera a los datos.",
    items: [
      { id: "loading", label: "Cargando", note: "`loading` anuncia una sola vez que está cargando; dentro van las siluetas con el mismo reparto.", code: '<DashboardGrid loading><Skeleton className="lg:col-span-7" />…</DashboardGrid>', render: () => <Miniature width={860} height={288} scale={0.5}><Section><DashboardGrid loading className={FIXED}><Skeleton className="col-span-7 h-56 rounded-2xl" /><Skeleton className="col-span-5 h-56 rounded-2xl" /></DashboardGrid></Section></Miniature> },
      { id: "ready", label: "Con datos", render: () => <Miniature width={860} height={290} scale={0.5}><Section /></Miniature> },
    ],
  },
  inAction: { lead: "Las cifras arriba y, debajo, un grupo con su periodo.", hint: "Cambia de mes a año", render: () => <DashboardScene /> },
  rules: [
    {
      title: "La sección no es una tarjeta",
      bad: { note: "Tarjetas dentro de otra tarjeta: dos bordes para lo mismo.", render: () => <Miniature width={860} height={361} scale={0.42}><div className="w-[860px] text-left"><InfoCard title="Qué piden" description="Los servicios y por dónde llegan"><DashboardGrid className={FIXED}><Bars className="col-span-7" /><Donut className="col-span-5" /></DashboardGrid></InfoCard></div></Miniature> },
      good: { note: "El título va sobre el fondo y solo las gráficas llevan borde.", render: () => <Miniature width={860} height={290} scale={0.42}><Section /></Miniature> },
    },
    {
      title: "Vecinas con formas distintas",
      bad: { note: "Dos listas de barras: hay que leer los títulos para saber cuál es cuál.", render: () => <Miniature width={860} height={283} scale={0.42}><Section><DashboardGrid className={FIXED}><Bars className="col-span-6" /><div className="col-span-6 min-w-0"><BarList title="Cómo reservaron" items={SOURCES} className="h-full" /></div></DashboardGrid></Section></Miniature> },
      good: { note: "Un ranking y un reparto se distinguen sin leer.", render: () => <Miniature width={860} height={290} scale={0.42}><Section /></Miniature> },
    },
  ],
  keyboard: [{ key: "Tab", does: "pasa por el control de la sección y por las gráficas que se abren, en el orden en que se leen" }],
  checks: [
    { id: "span", title: "Cada fila suma doce", detail: "Si no, queda un hueco a la derecha.", code: "lg:col-span-7 + lg:col-span-5" },
    { id: "min", title: "Las gráficas se encogen", detail: "Sin esto, una gráfica empuja el ancho de la página.", code: "min-w-0" },
    { id: "skeleton", title: "La silueta con el mismo reparto", detail: "Nada cambia de sitio al llegar los datos.", code: "<DashboardGrid loading>" },
    { id: "anchor", title: "Se llega con un enlace", detail: "El título no queda tapado por la cabecera.", code: 'id="ritmo"' },
  ],
  history: [{ date: "18 dic 2026", title: "Nacen DashboardSection y DashboardGrid", body: "Retención, la ficha del cliente y Métricas de Fidelización tenían cada una su copia." }],
};
