import * as React from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MetricCard } from "@/components/charts";
import { SkeletonChart, SkeletonDetail, SkeletonList, SkeletonMetricRow, SkeletonPage, SkeletonPanel, SkeletonTable } from "@/components/feedback";
import { defineEntry, definePlayground } from "../types";
import { skeletonVisual } from "./visuals/feedbackVisuals";

const SHAPES = ["línea", "círculo", "rectángulo"] as const;
type Shape = (typeof SHAPES)[number];

const SHAPE_CLASS: Record<Shape, string> = {
  línea: "h-4 w-48",
  círculo: "size-10 rounded-full",
  rectángulo: "h-24 w-56 rounded-xl",
};

function ProfileSkeleton() {
  return (
    <div className="flex w-full max-w-sm items-center gap-3">
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
  );
}

const LOAD_MS = 1600;

function LoadThenShow() {
  const [isLoading, setIsLoading] = React.useState(true);
  React.useEffect(() => {
    if (!isLoading) return;
    const timer = window.setTimeout(() => setIsLoading(false), LOAD_MS);
    return () => window.clearTimeout(timer);
  }, [isLoading]);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      {isLoading ? (
        <ProfileSkeleton />
      ) : (
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">AS</span>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-text-primary">Ana Suárez</span>
            <span className="text-xs text-text-secondary">People Lead · Bogotá</span>
          </div>
        </div>
      )}
      <Button size="sm" variant="outline" className="self-start" onClick={() => setIsLoading(true)} disabled={isLoading}>
        {isLoading ? "Cargando…" : "Volver a cargar"}
      </Button>
    </div>
  );
}

export const skeletonEntry = defineEntry({
  id: "skeleton",
  name: "Skeleton",
  group: "ui",
  description:
    "Marcador de posición que ocupa el sitio del contenido mientras llega, con un barrido de luz compartido por toda la pantalla. Hay un kit con la silueta de cada pieza (cifras, gráficas, tablas, listas, cajones, fichas y páginas) y las piezas del sistema lo traen con `loading`.",
  importPath: 'import { Skeleton } from "@/components/ui/skeleton"',
  sourcePath: "src/components/ui/skeleton.tsx",
  status: "stable",
  tags: ["loading", "css"],
  playground: definePlayground({
    controls: {
      shape: { type: "select", label: "Forma", options: SHAPES, default: "línea" },
      count: { type: "number", label: "Cantidad", default: 3, min: 1, max: 6, step: 1 },
    },
    render: ({ shape, count }) => (
      <div className="flex flex-col gap-2">
        {Array.from({ length: count }, (_, index) => (
          <Skeleton key={index} className={SHAPE_CLASS[shape as Shape]} />
        ))}
      </div>
    ),
    code: ({ shape, count }) => {
      const cls = SHAPE_CLASS[shape as Shape];
      return Array.from({ length: count }, () => `<Skeleton className="${cls}" />`).join("\n");
    },
  }),
  examples: [
    {
      id: "profile",
      title: "Perfil",
      description: "Avatar redondo y dos líneas de distinto largo: la forma del contenido real.",
      code: `<div className="flex items-center gap-3">
  <Skeleton className="size-10 rounded-full" />
  <div className="flex flex-1 flex-col gap-2">
    <Skeleton className="h-4 w-2/3" />
    <Skeleton className="h-3 w-1/3" />
  </div>
</div>`,
      render: () => <ProfileSkeleton />,
    },
    {
      id: "metrics",
      title: "Fila de cifras",
      description: "`SkeletonMetricRow` cuando aún no hay nada; `MetricCard loading` cuando ya se sabe el título: lo conserva y solo el número espera.",
      code: `<SkeletonMetricRow count={3} />
<MetricCard label="Servicios atendidos" value={0} icon="scissors" loading />`,
      render: () => (
        <div className="flex w-full flex-col gap-stack">
          <SkeletonMetricRow count={2} className="lg:grid-cols-2" />
          <MetricCard label="Servicios atendidos" value={0} icon="scissors" loading className="max-w-xs" />
        </div>
      ),
    },
    {
      id: "charts",
      title: "Gráficas",
      description: "Barras, línea o dona. Las gráficas del sistema lo ponen solas con `loading` (los presets eligen la silueta); `loadingShape` la cambia en `ChartCard`.",
      code: `<SkeletonChart shape="bar" />
<SkeletonChart shape="line" />
<SkeletonChart shape="donut" />
<BarChart loading … />`,
      render: () => (
        <div className="grid w-full gap-stack lg:grid-cols-3">
          <SkeletonChart shape="bar" height={160} />
          <SkeletonChart shape="line" height={160} />
          <SkeletonChart shape="donut" height={160} />
        </div>
      ),
    },
    {
      id: "table",
      title: "Tabla",
      description: "`SkeletonTable` es una TableShell entera. Si la lista ya está montada, `DataListBlock loading` o `TableShell loading` dejan la cabecera (buscador, filtros) y solo esperan las filas.",
      code: `<DataListBlock loading={query.isPending} rows={query.data?.items ?? []} … />
<SkeletonTable rows={4} />`,
      render: () => <SkeletonTable rows={4} className="w-full" />,
    },
    {
      id: "list-panel",
      title: "Lista y cajón",
      description: "`SkeletonList` para historiales y casos; `DrawerShell loading` (y `SidePanelShell`) deja la cabecera del cajón y pone `SkeletonPanel` en el cuerpo.",
      code: `<SkeletonList rows={3} />
<DrawerShell title="Cita" loading={query.isPending}>…</DrawerShell>`,
      render: () => (
        <div className="grid w-full gap-section lg:grid-cols-2">
          <SkeletonList rows={3} />
          <SkeletonPanel />
        </div>
      ),
    },
    {
      id: "detail",
      title: "Ficha",
      description: "La ficha de una persona, un servicio o un producto: cabecera con avatar, pestañas y dos columnas.",
      code: `<QueryBoundary query={query} skeleton="detail">…</QueryBoundary>`,
      render: () => <SkeletonDetail className="w-full" />,
    },
    {
      id: "page",
      title: "Página",
      description: "La espera de una ruta que todavía se descarga: título, cifras y tabla. Es lo que pinta `PageLoader`.",
      code: `<SkeletonPage layout="dashboard" />`,
      render: () => <SkeletonPage className="w-full" />,
    },
    {
      id: "swap",
      title: "Sustitución por contenido",
      description: "El esqueleto y el contenido comparten dimensiones, así el cambio no mueve nada.",
      code: `{isLoading ? <ProfileSkeleton /> : <ProfileRow user={user} />}`,
      render: () => <LoadThenShow />,
    },
  ],
  props: [
    { name: "QueryBoundary skeleton", type: '"text" | "metrics" | "chart" | "chart-line" | "chart-donut" | "table" | "list" | "cards" | "form" | "panel" | "detail" | "page" | "page-list"', description: "El skeleton del kit por su nombre. Es la forma normal de dar carga a una consulta." },
    { name: "loading (MetricCard, ChartCard, TableShell, DataListBlock, DrawerShell, SidePanelShell)", type: "boolean", description: "La pieza conserva su marco y su cabecera y pone skeleton solo donde va el dato." },
    { name: "className", type: "string", description: "Define ancho, alto y radio. Sin clases mide 0px: el esqueleto siempre necesita dimensiones." },
    { name: "...props", type: 'React.ComponentProps<"div">', description: "Cualquier atributo nativo de <div>." },
  ],
  choose: {
    when: ["Se esperan datos: ocupa el sitio con la silueta de lo que viene."],
    instead: [
      { need: "Es una acción en curso", use: "spinner" },
      { need: "Se conoce el porcentaje", use: "progress" },
      { need: "Es un trozo de pantalla que se repite", use: "screen-skeletons" },
    ],
    pitfalls: ["Ya entra con 120 ms de retraso: no lo retrases otra vez."],
  },
  guidelines: {
    do: [
      "Toda espera de datos lleva skeleton con la silueta de lo que viene: `QueryBoundary skeleton=…` o el `loading` de la pieza.",
      "Si la pieza ya sabe su título (una tarjeta de cifra, una lista, un cajón), deja el título y pon skeleton solo en el dato: `loading`.",
      "Una pantalla con varias consultas carga por partes: cada tarjeta, gráfica o tabla con su propio skeleton, no un skeleton de toda la página.",
      "Compón con el kit antes de escribir bloques a mano; si falta una silueta, añádela al kit.",
    ],
    dont: [
      "No pongas un único bloque gris gigante ni un spinner en medio de la pantalla: dicen menos de lo que viene.",
    ],
  },
  related: ["progress", "card", "table"],
  visual: skeletonVisual,
});
