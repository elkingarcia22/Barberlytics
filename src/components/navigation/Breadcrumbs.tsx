import * as React from "react"
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { ChevronLeft } from "@/icons/glyphs/ChevronLeft";
import { cn } from "@/lib/utils"
import { useInCompactHeader } from "./shellHeaderPlacement"
import { useT } from "@/i18n";

export interface BreadcrumbItem {
  label: string
  /** A dónde lleva este tramo. Sin ella, el tramo es solo contexto —una
   *  sección sin pantalla propia, como "Componentes" o "Fundamentos"— y se
   *  queda como texto, igual que ya pasaba con todos los tramos. */
  onClick?: () => void
}

interface BreadcrumbsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onClick"> {
  /** De la raíz a la página actual. Un string es un tramo sin destino; para
   *  que navegue, pasa `{ label, onClick }`. El último tramo nunca es
   *  clicable —es la página en la que ya se está—, aunque traiga `onClick`. */
  items: readonly (string | BreadcrumbItem)[]
  /**
   * En la cabecera del marco, en pantalla chica, las migas son «Atrás» —al tramo anterior que navega— y el nombre de
   * la pantalla. Con `false` no hay «Atrás»: la pantalla es una pestaña de su módulo y no hay de dónde volver.
   */
  back?: boolean
}

const Breadcrumbs = React.forwardRef<HTMLDivElement, BreadcrumbsProps>(
  ({ items, back = true, className, ...props }, ref) => {
    const t = useT()
    const inCompactHeader = useInCompactHeader()
    if (inCompactHeader) {
      const parent = back ? items.slice(0, -1).reverse().find((item): item is BreadcrumbItem => typeof item !== "string" && Boolean(item.onClick)) : undefined
      const last = items[items.length - 1]
      const label = typeof last === "string" ? last : last?.label
      return (
        <div ref={ref} data-slot="breadcrumbs" className={cn("flex min-w-0 items-center", className)} {...props}>
          {parent && (
            <button
              type="button"
              data-shell-back
              onClick={parent.onClick}
              aria-label={`${t("common.back")}: ${parent.label}`}
              className="-ml-3 flex size-11 shrink-0 items-center justify-center rounded-full text-text-primary transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:bg-surface-muted"
            >
              <ChevronLeft className="size-6" strokeWidth={2} />
            </button>
          )}
          {/* Si la pantalla trae su propio título, manda ese: el nombre no sale dos veces. */}
          <span className="min-w-0 font-heading text-lg font-semibold leading-tight tracking-tight text-foreground [overflow-wrap:anywhere] group-has-[[data-shell-title]:not(:empty)]/compact-header:hidden">{label}</span>
        </div>
      )
    }
    return (
      <nav
        ref={ref}
        data-slot="breadcrumbs"
        aria-label={t("common.breadcrumb")}
        className={cn("flex min-w-0 items-center space-x-1 text-xs", className)}
        {...props}
      >
        {items.map((raw, index) => {
          const item = typeof raw === "string" ? { label: raw } : raw
          const isLast = index === items.length - 1
          const isClickable = !isLast && !!item.onClick
          // En el celular solo cabe la página actual: los tramos de antes se esconden y ella se recorta.
          const ancestor = !isLast && "max-sm:hidden"

          return (
            <React.Fragment key={index}>
              {isClickable ? (
                <button
                  type="button"
                  onClick={item.onClick}
                  // Con dedo crece de verdad a 44 px: una zona invisible taparía el tramo de al lado.
                  className={cn("shrink-0 rounded-sm text-text-muted transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 pointer-coarse:min-h-11 pointer-coarse:min-w-11", ancestor)}
                >
                  {item.label}
                </button>
              ) : (
                <span
                  className={cn(
                    "transition-colors",
                    isLast ? "min-w-0 truncate text-text-primary font-medium" : "shrink-0 text-text-muted cursor-default",
                    ancestor
                  )}
                >
                  {item.label}
                </span>
              )}
              {!isLast && (
                <ChevronRight className="h-3 w-3 text-text-muted shrink-0 max-sm:hidden" />
              )}
            </React.Fragment>
          )
        })}
      </nav>
    )
  }
)

Breadcrumbs.displayName = "Breadcrumbs"

export { Breadcrumbs }
