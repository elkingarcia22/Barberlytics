import * as React from "react"
import { useT } from "@/i18n"
import { useCompactViewport } from "@/lib/viewport"
import { useKeyboardScroll } from "@/hooks/useKeyboardScroll"
import { cn } from "@/lib/utils"
import { Card, CardHeader, CardDescription, CardContent } from "@/components/ui/card"
import { Heading } from "@/components/typography"
import { EmptyState, LoadingRegion, SkeletonList, SkeletonTableRows } from "@/components/feedback"

interface TableShellProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /**
   * El título de la lista. Acepta un nodo, no solo texto, para lo que suele
   * ir pegado a él: el total en un `Badge`, una insignia de estado.
   */
  title?: React.ReactNode
  description?: string
  /** Buscador, filtros, configuración de columnas: lo que opera la lista. */
  actions?: React.ReactNode
  children: React.ReactNode
  empty?: boolean
  emptyState?: React.ReactNode
  /**
   * Mientras llegan las filas: la cabecera (título, acciones) se queda y el
   * cuerpo muestra filas de skeleton. Gana sobre `empty`.
   */
  loading?: boolean
  /** Cuántas filas de skeleton (por defecto 6) y si la primera columna lleva avatar. */
  loadingRows?: number
  loadingAvatar?: boolean
  stickyHeader?: boolean
  /**
   * Dónde pinta el marco. `card` lo pone en todo: fondo y borde alrededor de
   * la tabla. `header` los deja solo en la barra de título y descarga el
   * cuerpo, para cuando las filas ya traen su propio borde —una lista de
   * tarjetas— y encerrarlas otra vez sería una caja dentro de otra.
   */
  surface?: "card" | "header"
  /**
   * El pie del marco: paginación, el resumen de «x de y», una acción de
   * cierre. Va dentro de la tarjeta y separado por su propia línea, para que
   * la paginación no quede flotando fuera de la lista a la que pertenece.
   */
  footer?: React.ReactNode
}

/**
 * TableShell
 *
 * El marco de una lista: una sola superficie que sostiene la barra de título
 * y acciones, la tabla y su pie.
 *
 * La tabla va a sangre dentro del marco (`CardContent` sin padding) y lo que
 * se alinea con el título es el **texto** de la primera columna, no la caja:
 * así las líneas que separan las filas cruzan la tarjeta de lado a lado —como
 * en una lista de verdad— y las columnas siguen empezando donde empieza el
 * título. Nunca una caja con borde dentro de otra: el marco ya es el borde.
 */
export function TableShell({
  title,
  description,
  actions,
  children,
  empty = false,
  emptyState,
  loading = false,
  loadingRows = 6,
  loadingAvatar = true,
  stickyHeader = false,
  surface = "card",
  footer,
  className,
  ...props
}: TableShellProps) {
  const t = useT()
  const hasHeader = Boolean(title || description || actions)
  const headerOnly = surface === "header"
  // Lo que carga se parece a lo que llega: en pantalla chica, filas de lista y no columnas.
  const compact = useCompactViewport()
  const scroller = useKeyboardScroll()
  const listLoading = compact && headerOnly

  return (
    <Card
      className={cn(
        // El radio se queda aunque el marco se descargue: `overflow-hidden` lo
        // recorta sobre la cabecera, que es la que sigue teniendo superficie, y
        // así conserva las esquinas redondeadas del tema.
        "overflow-hidden",
        headerOnly ? cn("border-transparent bg-transparent shadow-none", compact && "rounded-none border-0") : "border-border bg-surface",
        className
      )}
      {...props}
    >
      {hasHeader && (
        <CardHeader
          className={cn(
            "flex flex-row flex-wrap items-center justify-between gap-inline space-y-0 border-b border-border/60 pb-4",
            // En pantalla chica la cabecera no es otra caja encima del bloque de filas: el título queda a la
            // altura del texto de las filas y los controles van a su lado, a la derecha; si no caben, bajan.
            headerOnly && (compact ? "gap-3 border-0 p-0 pb-3" : "bg-surface")
          )}
        >
          {/*
            El bloque del título crece y se encoge antes de que las acciones bajen de línea, pero nunca por debajo
            de lo que pide el renglón del título (título, total, recuento de lo marcado): ese renglón no se parte.
            La descripción no cuenta para ese mínimo —se corta con «…»—. En el celular, si no cabe, el título se
            corta y las acciones bajan.
          */}
          <div className={cn("flex max-w-full flex-1 basis-64 flex-col gap-1", headerOnly && compact && "basis-auto pl-card")}>
            {/*
              Encabezado de verdad, no una `CardTitle` (que es un `div`): el
              título de una lista es la cabecera de su sección, y quien navega
              por encabezados tiene que poder saltar a ella. Nivel 2 porque el
              h1 de la pantalla es su `PageHeader`.
            */}
            {title && (
              <Heading level={3} as="h2" className="flex min-w-0 items-center gap-inline whitespace-nowrap text-base font-semibold text-text-primary">
                {title}
              </Heading>
            )}
            {/* La descripción va siempre en una línea: si no cabe se corta con «…» y se lee entera al pasar el cursor. */}
            {description && (
              <CardDescription className="w-0 min-w-full truncate text-sm text-text-secondary" title={description}>
                {description}
              </CardDescription>
            )}
          </div>
          {/* Si no caben en una línea (un rango de fechas en móvil), bajan a la siguiente en vez de salirse del marco. */}
          {actions && <div className={cn("flex min-w-0 flex-wrap items-center justify-end gap-inline", compact && "has-[[data-slot=data-list-compact-header]]:contents", headerOnly && compact && "w-full")}>{actions}</div>}
        </CardHeader>
      )}

      <CardContent className="p-0">
        {loading ? (
          <LoadingRegion>
            {listLoading ? (
              <SkeletonList rows={loadingRows} avatar={loadingAvatar} leading={loadingAvatar} className="gap-2.5 [&>*]:rounded-2xl [&>*]:border [&>*]:border-border/60 [&>*]:bg-surface [&>*]:px-4 [&>*]:py-3.5" />
            ) : (
              <SkeletonTableRows rows={loadingRows} avatar={loadingAvatar} />
            )}
          </LoadingRegion>
        ) : empty ? (
          <div className="p-card">
            {emptyState || (
              <EmptyState
                icon="layers"
                title={t("table.noInfo")}
                description={t("table.noInfoHint")}
                className="border-none bg-transparent shadow-none"
              />
            )}
          </div>
        ) : (
          <div
            ref={scroller}
            className={cn(
              "relative w-full overflow-x-auto",
              // El texto de los bordes se alinea con el título; la línea de
              // cada fila sigue cruzando la tarjeta completa.
              "[&_td:first-child]:pl-card [&_th:first-child]:pl-card [&_td:last-child]:pr-card [&_th:last-child]:pr-card",
              stickyHeader && "[&_thead]:sticky [&_thead]:top-0 [&_thead]:z-raised [&_thead]:bg-surface"
            )}
          >
            {children}
          </div>
        )}
      </CardContent>

      {footer && (
        <div className={cn("flex flex-wrap items-center gap-inline border-t border-border/60 px-card py-3", headerOnly && compact && "border-0")}>{footer}</div>
      )}
    </Card>
  )
}
