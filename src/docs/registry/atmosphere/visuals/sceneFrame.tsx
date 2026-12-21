import * as React from "react";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Los marcos de «En acción» de la atmósfera: la landing de Barberlytics, la portada de la reserva
 * de una barbería y una pantalla de la app. La atmósfera vive en la marca; en el producto es fondo.
 */

/** Una página de la landing de Barberlytics: barra con el logo y el cuerpo `relative isolate`. */
export function LandingFrame({ children, className, bodyClassName }: { children: React.ReactNode; className?: string; bodyClassName?: string }) {
  return (
    <div className={cn("w-full max-w-2xl overflow-hidden rounded-3xl border border-border/60 bg-background shadow-premium", className)}>
      <div className="relative z-raised flex h-12 items-center justify-between border-b border-border/60 px-5">
        <BarberlyticsLogo height={18} className="text-text-primary" />
        <Button size="sm" variant="ghost">Entrar</Button>
      </div>
      <div className={cn("relative isolate overflow-hidden", bodyClassName)}>{children}</div>
    </div>
  );
}

/** La portada de la reserva en línea de una barbería: su nombre arriba y el cuerpo `relative isolate`. */
export function BookingFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative isolate w-full max-w-sm overflow-hidden rounded-3xl border border-border/60 bg-background shadow-premium", className)}>
      {children}
    </div>
  );
}
