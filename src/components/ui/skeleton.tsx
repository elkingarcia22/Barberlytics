import { cn } from "@/lib/utils"

/**
 * El bloque base del skeleton: translúcido, con el barrido de luz compartido
 * de la pantalla (ver `.skeleton` en `globals.css`). Para piezas enteras
 * (tabla, gráfica, tarjeta de cifra, cajón) usa el kit de
 * `@/components/feedback` (`SkeletonTable`, `SkeletonChart`…).
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden
      className={cn("skeleton rounded-md", className)}
      {...props}
    />
  )
}

export { Skeleton }
