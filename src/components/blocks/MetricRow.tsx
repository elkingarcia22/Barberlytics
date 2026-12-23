import { MetricCard, type MetricCardProps } from "@/components/charts/MetricCard"
import { cn } from "@/lib/utils"

/** Una cifra de la fila. Mientras carga basta con el título, el icono y el tono. */
export type MetricRowItem = Omit<MetricCardProps, "value" | "loading" | "half"> & { value?: MetricCardProps["value"] }

export interface MetricRowProps {
  /** Qué cuentan juntas estas cifras, para el lector de pantalla. */
  label: string
  /** En orden. Una que no toca (`false`: no hay permiso para ver el dinero) se salta y la fila se reacomoda. */
  items: readonly (MetricRowItem | false | null | undefined)[]
  /** Mientras llegan: mismas tarjetas, mismos títulos, la cifra en skeleton. */
  loading?: boolean
  /** Apiladas en una columna desde `lg`: la fila va al lado de una gráfica. */
  stacked?: boolean
  className?: string
  testId?: string
}

const COLUMNS: Readonly<Record<number, string>> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-2 lg:grid-cols-3",
}
const MANY = "grid-cols-2 xl:grid-cols-4"

/**
 * METRIC ROW
 *
 * La fila de cifras de una pantalla. Las columnas salen de cuántas hay: dos, tres o cuatro, y a partir
 * de cinco se parte en filas de cuatro. La misma lista sirve cargando y con datos, así que nada cambia
 * de sitio cuando llegan.
 *
 * Bajo 1024 px van de dos en dos, como en la app: apiladas, cuatro cifras empujaban la lista fuera de la
 * pantalla. Si son impares, la primera ocupa la fila entera.
 */
export function MetricRow({ label, items, loading = false, stacked = false, className, testId }: MetricRowProps) {
  const shown = items.filter((item): item is MetricRowItem => Boolean(item))
  if (shown.length === 0) return null
  const isOdd = shown.length % 2 === 1
  return (
    <section aria-label={label} className={cn("grid min-w-0 shrink-0 gap-stack max-lg:gap-3", stacked && shown.length > 1 ? "grid-cols-2 lg:grid-cols-1" : (COLUMNS[shown.length] ?? MANY), className)} data-slot="metric-row" data-testid={testId}>
      {shown.map(({ value = "", ...item }, index) => {
        const isWide = isOdd && index === 0
        return <MetricCard key={item.label} {...item} value={value} loading={loading} half={!isWide} className={cn(isWide && "max-lg:col-span-2", item.className)} />
      })}
    </section>
  )
}
