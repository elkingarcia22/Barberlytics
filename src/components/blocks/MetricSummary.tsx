import * as React from "react"
import { ChevronRight } from "@/icons/glyphs/ChevronRight"
import { DrawerShell } from "@/components/overlays/DrawerShell"
import { Skeleton } from "@/components/ui/skeleton"
import { useCompactViewport } from "@/lib/viewport"
import { cn } from "@/lib/utils"
import { MetricRow, type MetricRowItem, type MetricRowProps } from "./MetricRow"

export interface MetricSummaryProps extends Omit<MetricRowProps, "stacked"> {
  /** El título de la hoja que se abre en el teléfono: «Cómo va». Sin él, `label`. */
  title?: string
}

/** Con cuatro cifras, dos y dos: cuatro columnas en 320 px no dejan leer los nombres. */
const STRIP_COLUMNS: Readonly<Record<number, string>> = { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-2" }

/**
 * METRIC SUMMARY
 *
 * Las cifras que acompañan a una lista. En computador son la `MetricRow` de siempre. Por debajo de 1024 px se quedan
 * en una sola línea —la cifra y su nombre— para que la lista, que es a lo que se viene, empiece en la primera pantalla;
 * al tocarla se abre una hoja con las tarjetas completas.
 */
export function MetricSummary({ title, ...props }: MetricSummaryProps) {
  const compact = useCompactViewport()
  return compact ? <MetricStrip title={title} {...props} /> : <MetricRow {...props} />
}

/** La cara de `MetricSummary` en pantalla chica. Suelta, solo para la documentación: en una pantalla va `MetricSummary`. */
export function MetricStrip({ title, label, items, loading = false, className, testId }: MetricSummaryProps) {
  const [open, setOpen] = React.useState(false)
  const shown = items.filter((item): item is MetricRowItem => Boolean(item))
  if (shown.length === 0) return null
  return (
    <>
      <button
        type="button"
        disabled={loading}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={cn(
          "flex w-full min-w-0 shrink-0 items-center gap-2 rounded-2xl border border-border/60 bg-surface px-card py-3 text-left shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:bg-surface-subtle",
          className
        )}
        data-slot="metric-summary"
        data-testid={testId}
      >
        <span className="sr-only">{title ?? label}: </span>
        <span className={cn("grid min-w-0 flex-1 gap-x-3 gap-y-2", STRIP_COLUMNS[shown.length] ?? "grid-cols-2")}>
          {shown.map((item) => (
            <span key={item.label} className="flex min-w-0 flex-col gap-0.5">
              {loading ? <Skeleton className="h-6 w-14" /> : <span className="text-base font-semibold tabular-nums leading-tight max-[359px]:text-sm text-text-primary [overflow-wrap:anywhere]">{item.value}</span>}
              <span className="line-clamp-2 text-xs leading-tight text-text-secondary">{item.label}</span>
            </span>
          ))}
        </span>
        <ChevronRight className="size-4 shrink-0 text-text-muted" aria-hidden />
      </button>
      <DrawerShell open={open} onOpenChange={setOpen} title={title ?? label}>
        <MetricRow label={label} items={items} />
      </DrawerShell>
    </>
  )
}
