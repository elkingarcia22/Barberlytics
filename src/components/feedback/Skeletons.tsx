import * as React from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

/*
 * El kit de carga del sistema: una pieza de skeleton por cada pieza real
 * (tarjeta de cifra, gráfica, tabla, lista, formulario, cajón, ficha, página).
 * Cada una copia la silueta de lo que va a llegar —mismo marco, mismas
 * alturas— para que al cargar no salte nada. Todas anuncian «cargando» a los
 * lectores de pantalla una sola vez, desde `LoadingRegion`.
 */

const range = (count: number) => Array.from({ length: count }, (_, index) => index);

/** Anchos que se van alternando para que las líneas no parezcan una rejilla. */
const LINE_WIDTHS = ["w-11/12", "w-4/5", "w-2/3", "w-3/4", "w-1/2"] as const;
const widthAt = (index: number) => LINE_WIDTHS[index % LINE_WIDTHS.length];

export interface LoadingRegionProps extends React.ComponentProps<"div"> {
  /** Lo que se anuncia a los lectores de pantalla. Por defecto, «Cargando…» en el idioma de la persona. */
  label?: string;
}

/** El contenedor de cualquier skeleton: `role="status"` y el aviso para lectores de pantalla. */
export function LoadingRegion({ label, className, children, ...props }: LoadingRegionProps) {
  const t = useT();
  return (
    <div role="status" aria-busy="true" aria-live="polite" data-slot="loading-region" className={className} {...props}>
      <span className="sr-only">{label ?? t("common.loading")}</span>
      {children}
    </div>
  );
}

/* ── Texto ──────────────────────────────────────────────── */

export interface SkeletonTextProps {
  lines?: number;
  /** Una línea de título más alta encima del párrafo. */
  heading?: boolean;
  className?: string;
}

export function SkeletonText({ lines = 3, heading = false, className }: SkeletonTextProps) {
  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      {heading && <Skeleton className="mb-1 h-5 w-1/3" />}
      {range(lines).map((index) => (
        <Skeleton key={index} className={cn("h-3.5", index === lines - 1 ? "w-1/2" : widthAt(index))} />
      ))}
    </div>
  );
}

/* ── Tarjeta de cifra ───────────────────────────────────── */

/** El cuerpo de una MetricCard mientras carga: número, píldora y pie. Sin marco: lo pone quien lo usa. */
/** `half`: la tarjeta va en media fila y, bajo 1024 px, no lleva gráfica al lado. */
export function SkeletonMetricBody({ half = false }: { half?: boolean }) {
  return (
    <div className="flex items-end justify-between gap-inline">
      <div className="flex min-w-0 flex-col gap-2">
        <div className={cn("flex items-center gap-2", half && "max-lg:flex-col max-lg:items-start")}>
          <Skeleton className="h-[26px] w-24" />
          <Skeleton className="h-4 w-12 rounded-full" />
        </div>
        <Skeleton className="h-3 w-32 max-w-full" />
      </div>
      <Skeleton className={cn("h-9 w-16 rounded-lg", half && "max-lg:hidden")} />
    </div>
  );
}

export function SkeletonMetricCard({ className }: { className?: string }) {
  return (
    <Card className={cn("flex flex-col gap-stack p-card", className)}>
      <div className="flex items-center gap-inline">
        <Skeleton className="h-4 w-[3px] rounded-full" />
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="ml-auto size-6 rounded-md" />
      </div>
      <SkeletonMetricBody />
    </Card>
  );
}

export interface SkeletonMetricRowProps {
  count?: number;
  className?: string;
}

/** La fila de indicadores de arriba de una pantalla. */
export function SkeletonMetricRow({ count = 3, className }: SkeletonMetricRowProps) {
  return (
    <div className={cn("grid gap-stack sm:grid-cols-2 lg:grid-cols-3", count >= 4 && "xl:grid-cols-4", className)}>
      {range(count).map((index) => (
        <SkeletonMetricCard key={index} />
      ))}
    </div>
  );
}

/* ── Gráfica ────────────────────────────────────────────── */

export type SkeletonChartShape = "bar" | "line" | "donut" | "grid";

const BAR_HEIGHTS = [46, 72, 58, 88, 64, 80, 52, 94, 70, 60, 84, 66];

/** El área de una gráfica mientras carga, sin marco: barras, una línea, una dona o una rejilla. */
export function SkeletonChartArea({ shape = "bar", height = 240 }: { shape?: SkeletonChartShape; height?: number | string }) {
  if (shape === "donut") {
    return (
      <div className="flex items-center justify-center gap-8" style={{ height }}>
        <div className="skeleton aspect-square h-[78%] rounded-full [mask:radial-gradient(circle,transparent_54%,#000_55%)]" />
        <div className="flex flex-col gap-3">
          {range(4).map((index) => (
            <div key={index} className="flex items-center gap-2">
              <Skeleton className="size-2.5 rounded-full" />
              <Skeleton className={cn("h-3", index % 2 ? "w-16" : "w-24")} />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (shape === "grid") {
    return (
      <div className="grid grid-cols-6 grid-rows-5 gap-1.5" style={{ height }}>
        {range(30).map((index) => (
          <Skeleton key={index} className="size-full rounded-md" />
        ))}
      </div>
    );
  }
  if (shape === "line") {
    return (
      <div className="relative flex flex-col justify-between" style={{ height }}>
        {range(4).map((index) => (
          <div key={index} className="h-px w-full bg-border/60" />
        ))}
        <div className="skeleton absolute inset-x-0 bottom-0 h-[70%] rounded-md [mask:linear-gradient(to_top,black,transparent)] [clip-path:polygon(0_70%,12%_52%,25%_60%,38%_34%,52%_44%,66%_20%,80%_32%,100%_8%,100%_100%,0_100%)]" />
      </div>
    );
  }
  return (
    <div className="flex items-end gap-[3%] border-b border-border/60" style={{ height }}>
      {BAR_HEIGHTS.map((value, index) => (
        <Skeleton key={index} className="flex-1 rounded-b-none rounded-t-md" style={{ height: `${value}%` }} />
      ))}
    </div>
  );
}

export interface SkeletonChartProps {
  shape?: SkeletonChartShape;
  height?: number | string;
  /** Con la tarjeta y la cabecera (título y descripción) de una ChartCard. */
  framed?: boolean;
  className?: string;
}

export function SkeletonChart({ shape = "bar", height = 240, framed = true, className }: SkeletonChartProps) {
  const area = <SkeletonChartArea shape={shape} height={height} />;
  if (!framed) return <div className={className}>{area}</div>;
  return (
    <Card className={cn("flex flex-col gap-stack p-card", className)}>
      <div className="flex items-start justify-between gap-inline">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-56" />
        </div>
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
      {area}
    </Card>
  );
}

/* ── Tabla y lista ──────────────────────────────────────── */

export interface SkeletonTableRowsProps {
  rows?: number;
  columns?: number;
  /** La primera columna lleva avatar y dos líneas (persona, servicio…). */
  avatar?: boolean;
  /** Con la fila de cabeceras de columna. */
  head?: boolean;
}

/** Las filas de una tabla mientras carga, a sangre: van dentro del marco de la TableShell. */
export function SkeletonTableRows({ rows = 6, columns = 5, avatar = true, head = true }: SkeletonTableRowsProps) {
  const rest = Math.max(columns - 1, 0);
  const grid = { gridTemplateColumns: `minmax(0,2.2fr) repeat(${rest}, minmax(0,1fr))` };
  return (
    <div className="flex flex-col">
      {head && (
        <div className="grid items-center gap-4 border-b border-border/60 px-card py-3" style={grid}>
          {range(columns).map((index) => (
            <Skeleton key={index} className={cn("h-3", index === 0 ? "w-20" : "w-14")} />
          ))}
        </div>
      )}
      {range(rows).map((row) => (
        <div key={row} className="grid items-center gap-4 border-b border-border/60 px-card py-3 last:border-0" style={grid}>
          {avatar ? (
            <div className="flex items-center gap-3">
              <Skeleton className="size-8 shrink-0 rounded-full" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Skeleton className={cn("h-3.5", widthAt(row))} />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ) : (
            <Skeleton className={cn("h-3.5", widthAt(row))} />
          )}
          {range(rest).map((cell) => (
            <Skeleton key={cell} className={cn("h-3.5", cell === rest - 1 ? "w-12 rounded-full" : widthAt(row + cell + 2))} />
          ))}
        </div>
      ))}
    </div>
  );
}

export interface SkeletonTableProps extends SkeletonTableRowsProps {
  /** La barra de buscador y filtros de la cabecera. */
  toolbar?: boolean;
  className?: string;
}

/** Una TableShell entera mientras carga: título, barra de herramientas y filas. */
export function SkeletonTable({ toolbar = true, className, ...rows }: SkeletonTableProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <div className="flex flex-wrap items-center justify-between gap-inline border-b border-border/60 p-card pb-4">
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-5 w-8 rounded-full" />
        </div>
        {toolbar && (
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-48 rounded-lg" />
            <Skeleton className="h-8 w-20 rounded-lg" />
            <Skeleton className="size-8 rounded-lg" />
          </div>
        )}
      </div>
      <SkeletonTableRows {...rows} />
    </Card>
  );
}

export interface SkeletonListProps {
  rows?: number;
  avatar?: boolean;
  /** Sin avatar ni icono a la izquierda: filas que empiezan por el texto (proveedores, movimientos). */
  leading?: boolean;
  className?: string;
}

/** Una lista de elementos (historial, casos, notificaciones): icono o avatar, dos líneas y un dato al final. */
export function SkeletonList({ rows = 5, avatar = true, leading = true, className }: SkeletonListProps) {
  return (
    <div className={cn("flex flex-col divide-y divide-border/60", className)}>
      {range(rows).map((row) => (
        <div key={row} className="flex items-center gap-3 py-3">
          {leading && <Skeleton className={cn("size-9 shrink-0", avatar ? "rounded-full" : "rounded-lg")} />}
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Skeleton className={cn("h-3.5", widthAt(row))} />
            <Skeleton className="h-3 w-2/5" />
          </div>
          <Skeleton className="h-3.5 w-14" />
        </div>
      ))}
    </div>
  );
}

export interface SkeletonCardsProps {
  count?: number;
  /** Alto de cada tarjeta. */
  height?: string;
  className?: string;
}

/** Una cuadrícula de tarjetas (catálogo, galería, temas). */
export function SkeletonCards({ count = 6, height = "h-40", className }: SkeletonCardsProps) {
  return (
    <div className={cn("grid gap-stack sm:grid-cols-2 lg:grid-cols-3", className)}>
      {range(count).map((index) => (
        <Card key={index} className="flex flex-col gap-3 p-card">
          <Skeleton className={cn("w-full rounded-lg", height)} />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </Card>
      ))}
    </div>
  );
}

/* ── Formulario, cajón, ficha y página ──────────────────── */

export function SkeletonForm({ fields = 4, className }: { fields?: number; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-5", className)}>
      {range(fields).map((index) => (
        <div key={index} className="flex flex-col gap-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-9 w-full rounded-lg" />
        </div>
      ))}
    </div>
  );
}

/** El cuerpo de un cajón o panel lateral mientras carga: lo importante arriba, datos y una lista. */
export function SkeletonPanel({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-section", className)}>
      <div className="flex flex-col gap-3 rounded-xl border border-border/60 p-4">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-7 w-2/5" />
        <Skeleton className="h-3 w-3/5" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        {range(4).map((index) => (
          <div key={index} className="flex flex-col gap-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className={cn("h-4", widthAt(index))} />
          </div>
        ))}
      </div>
      <SkeletonList rows={3} avatar={false} />
    </div>
  );
}

/** Una ficha (persona, servicio, producto): cabecera con avatar, pestañas y dos columnas de tarjetas. */
export function SkeletonDetail({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-section", className)}>
      <div className="flex items-center gap-4">
        <Skeleton className="size-16 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-3.5 w-40" />
        </div>
        <Skeleton className="hidden h-9 w-28 rounded-lg sm:block" />
      </div>
      <div className="flex gap-2">
        {range(4).map((index) => (
          <Skeleton key={index} className="h-8 w-24 rounded-lg" />
        ))}
      </div>
      <div className="grid gap-stack lg:grid-cols-[2fr_1fr]">
        <Card className="p-card">
          <SkeletonText lines={5} heading />
        </Card>
        <Card className="p-card">
          <SkeletonList rows={3} />
        </Card>
      </div>
    </div>
  );
}

export type SkeletonPageLayout = "dashboard" | "list" | "detail" | "settings";

/** Una pantalla entera mientras carga: título y lo que la pantalla suele traer debajo. */
export function SkeletonPage({ layout = "dashboard", className }: { layout?: SkeletonPageLayout; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-section", className)}>
      {layout !== "detail" && (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-3.5 w-80 max-w-full" />
        </div>
      )}
      {layout === "dashboard" && (
        <>
          <SkeletonMetricRow />
          <SkeletonTable />
        </>
      )}
      {layout === "list" && <SkeletonTable rows={8} />}
      {layout === "detail" && <SkeletonDetail />}
      {layout === "settings" && (
        <Card className="p-card">
          <SkeletonForm fields={5} />
        </Card>
      )}
    </div>
  );
}

/* ── Atajos ─────────────────────────────────────────────── */

/** Los skeletons que se piden por nombre (`QueryBoundary skeleton="table"`). */
export type SkeletonPreset =
  | "text"
  | "metrics"
  | "chart"
  | "chart-line"
  | "chart-donut"
  | "table"
  | "list"
  | "cards"
  | "form"
  | "panel"
  | "detail"
  | "page"
  | "page-list";

const PRESETS: Record<SkeletonPreset, () => React.ReactNode> = {
  text: () => <SkeletonText />,
  metrics: () => <SkeletonMetricRow />,
  chart: () => <SkeletonChart />,
  "chart-line": () => <SkeletonChart shape="line" />,
  "chart-donut": () => <SkeletonChart shape="donut" />,
  table: () => <SkeletonTable />,
  list: () => <SkeletonList />,
  cards: () => <SkeletonCards />,
  form: () => <SkeletonForm />,
  panel: () => <SkeletonPanel />,
  detail: () => <SkeletonDetail />,
  page: () => <SkeletonPage />,
  "page-list": () => <SkeletonPage layout="list" />,
};

/** Un skeleton por su nombre, ya dentro de su `LoadingRegion`. */
export function SkeletonFor({ preset, label, className }: { preset: SkeletonPreset; label?: string; className?: string }) {
  return (
    <LoadingRegion label={label} className={className}>
      {PRESETS[preset]()}
    </LoadingRegion>
  );
}
