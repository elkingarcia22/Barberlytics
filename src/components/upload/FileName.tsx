import { cn } from "@/lib/utils"

/** Cuántas letras del final se ven siempre: la extensión y un poco más, que es lo que distingue «v2» de «v3». */
const TAIL = 8

/**
 * El nombre de un archivo que cede por el medio («nomina-sept…re.xlsx»). Cortado al final se perdía la extensión, y con
 * el dedo no hay globo que enseñe el nombre entero. El lector lo oye completo.
 */
export function FileName({ name, className }: { name: string; className?: string }) {
  const cut = name.length > TAIL * 2 ? name.length - TAIL : name.length
  return (
    <span className={cn("flex min-w-0", className)} title={name}>
      <span className="sr-only">{name}</span>
      <span aria-hidden className="truncate">
        {name.slice(0, cut)}
      </span>
      {cut < name.length && (
        <span aria-hidden className="shrink-0 whitespace-pre">
          {name.slice(cut)}
        </span>
      )}
    </span>
  )
}
