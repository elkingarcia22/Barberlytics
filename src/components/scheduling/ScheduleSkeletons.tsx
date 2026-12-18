import { LoadingRegion, SkeletonTableRows } from "@/components/feedback/Skeletons";
import { Text } from "@/components/typography";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/*
 * Lo que se ve del calendario mientras llega el día, la semana o el mes: la
 * misma silueta de la rejilla real (cabecera por barbero, horas y algunas
 * citas) para que al cargar no salte nada.
 */

const range = (count: number) => Array.from({ length: count }, (_, index) => index);

/** Citas de ejemplo por columna: fila de inicio y cuántas filas dura (media fila = 30 min). */
const SAMPLE_BLOCKS: ReadonlyArray<ReadonlyArray<{ start: number; span: number }>> = [
  [{ start: 0.5, span: 1 }, { start: 2, span: 1.5 }, { start: 5, span: 1 }],
  [{ start: 1, span: 1.5 }, { start: 4, span: 1 }, { start: 6.5, span: 1 }],
  [{ start: 0, span: 1 }, { start: 3, span: 2 }],
  [{ start: 1.5, span: 1 }, { start: 3.5, span: 1 }, { start: 6, span: 1.5 }],
];

/** Alto de cada fila de hora: el mismo en la clase y en el cálculo de las citas. */
const HOUR_ROW = "h-14";
const HOUR_ROW_REM = 3.5;
/** El ancho de la columna de horas de ResourceDayGrid. */
const GUTTER = "w-[4.5rem]";

export interface AgendaGridSkeletonProps {
  /** Columnas de la rejilla: barberos en el día, días en la semana de un barbero. */
  columns?: number;
  /** Filas de hora visibles. */
  hours?: number;
  /** Cabecera de día (nombre corto y número) en vez de barbero con avatar. */
  perDay?: boolean;
  className?: string;
}

/** La rejilla de la agenda (día o semana de un barbero) mientras carga. En pantalla estrecha, una columna, como la real. */
export function AgendaGridSkeleton({ columns = 4, hours = 8, perDay = false, className }: AgendaGridSkeletonProps) {
  return (
    <LoadingRegion className={cn("overflow-hidden rounded-xl border border-border bg-surface", className)} data-testid="calendar-grid-skeleton">
      <div className="flex border-b border-border">
        <div className={cn(GUTTER, "shrink-0 border-r border-border")} />
        {range(columns).map((column) => (
          <div key={column} className={cn("min-w-0 flex-1 items-center justify-center gap-2 border-l border-border px-2 py-2.5 first:border-l-0", column === 0 ? "flex" : "hidden md:flex")}>
            {perDay ? (
              <div className="flex flex-col items-center gap-1.5">
                <Skeleton className="h-3 w-8" />
                <Skeleton className="size-7 rounded-full" />
              </div>
            ) : (
              <>
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <div className="flex min-w-0 flex-col gap-1.5">
                  <Skeleton className="h-3.5 w-20" />
                  <Skeleton className="h-3 w-14" />
                </div>
              </>
            )}
          </div>
        ))}
      </div>
      <div className="flex">
        <div className={cn(GUTTER, "shrink-0 border-r border-border")}>
          {range(hours).map((hour) => (
            <div key={hour} className={cn("flex justify-end border-b border-border/60 pr-1.5 pt-1 last:border-b-0", HOUR_ROW)}>
              <Skeleton className="h-3 w-10" />
            </div>
          ))}
        </div>
        {range(columns).map((column) => (
          <div key={column} className={cn("relative min-w-0 flex-1 border-l border-border first:border-l-0", column === 0 ? "block" : "hidden md:block")}>
            {range(hours).map((hour) => (
              <div key={hour} className={cn("border-b border-border/60 last:border-b-0", HOUR_ROW)} />
            ))}
            {SAMPLE_BLOCKS[column % SAMPLE_BLOCKS.length]
              .filter((block) => block.start + block.span <= hours)
              .map((block) => (
                <div
                  key={block.start}
                  className="absolute inset-x-1 flex flex-col gap-1.5 overflow-hidden rounded-lg border border-border/60 p-2"
                  style={{ top: `${block.start * HOUR_ROW_REM + 0.125}rem`, height: `${block.span * HOUR_ROW_REM - 0.25}rem` }}
                >
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-2.5 w-1/2" />
                </div>
              ))}
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}

/** La tabla de la semana (barberos × días) mientras carga. */
export function WeekTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <LoadingRegion className="overflow-hidden rounded-xl border border-border bg-surface" data-testid="calendar-week-skeleton">
      <SkeletonTableRows rows={rows} columns={8} />
    </LoadingRegion>
  );
}

/** El mes mientras carga: las tres cifras (con su título) y la rejilla de días. */
export function MonthSkeleton({ titles }: { titles: readonly string[] }) {
  return (
    <LoadingRegion className="space-y-4" data-testid="calendar-month-skeleton">
      <div className="grid gap-4 md:grid-cols-3">
        {titles.map((title) => (
          <Card key={title} className="flex flex-col gap-3 p-6">
            <Text as="span" variant="muted" weight="medium">
              {title}
            </Text>
            <Skeleton className="h-8 w-24" />
          </Card>
        ))}
      </div>
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="grid grid-cols-7 border-b border-border bg-surface-subtle">
          {range(7).map((day) => (
            <div key={day} className="flex justify-center px-2 py-2.5">
              <Skeleton className="h-3 w-8" />
            </div>
          ))}
        </div>
        {range(5).map((week) => (
          <div key={week} className="grid grid-cols-7">
            {range(7).map((day) => (
              <div key={day} className="flex h-24 flex-col gap-2 border-b border-l border-border/60 p-2 first:border-l-0">
                <Skeleton className="h-3.5 w-5" />
                <Skeleton className="mt-auto h-1.5 w-full rounded-full" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}
