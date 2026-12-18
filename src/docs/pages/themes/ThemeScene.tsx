import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ensureFontLoaded } from "@/themes";
import { TEAM_PHOTOS } from "@/mocks/media";
import { scopeFonts, scopeStyle, type ScopeOptions } from "./themeScope";

/**
 * Una caja con su propio tema: los tokens viajan en el `style` y lo de dentro los hereda. Carga
 * la fuente del tema si hace falta (cargar una hoja no cambia el tema de quien mira).
 */
export function ScopedTheme({ options, className, children }: { options: ScopeOptions; className?: string; children: React.ReactNode }) {
  const { bodyOption, headingOption } = scopeFonts(options);
  React.useEffect(() => {
    ensureFontLoaded(bodyOption);
    ensureFontLoaded(headingOption);
  }, [bodyOption, headingOption]);
  return (
    <div data-theme-scope={options.preset.id} className={className} style={scopeStyle(options)}>
      {children}
    </div>
  );
}

/** La cita del calendario: la pieza con la que se enseñan el radio, el aire y los colores de un tema. */
export function AppointmentCard() {
  return (
    <div className="relative w-full max-w-[320px] space-y-stack rounded-2xl border border-border/70 bg-card p-card shadow-card">
      <div className="flex items-center justify-between gap-inline">
        <span className="rounded-md bg-primary/15 px-2 py-1 font-mono text-xs font-semibold text-primary">9:45 – 10:30</span>
        <Badge variant="info">En silla</Badge>
      </div>
      <div className="flex items-center gap-inline">
        <Avatar className="size-11">
          <AvatarImage src={TEAM_PHOTOS["team-07"]} alt="" />
          <AvatarFallback>C</AvatarFallback>
        </Avatar>
        <span className="min-w-0">
          <span className="block truncate font-heading text-base font-bold text-text-primary">Carlos Rojas</span>
          <span className="block truncate text-xs text-text-secondary">Corte + barba · con Mateo</span>
        </span>
      </div>
      <div className="flex gap-inline">
        <Button size="sm" tabIndex={-1} className="flex-1">
          Cobrar $45.000
        </Button>
        <Button size="sm" variant="outline" tabIndex={-1}>
          Reagendar
        </Button>
      </div>
    </div>
  );
}
