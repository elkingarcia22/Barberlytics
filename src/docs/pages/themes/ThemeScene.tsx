import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { ensureFontLoaded } from "@/themes";
import { TEAM_PHOTOS } from "@/mocks/media";
import { cn } from "@/lib/utils";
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

const APPOINTMENTS = [
  {
    time: "9:00",
    client: "Andrés Gómez",
    service: "Corte clásico · $30.000",
    barber: "Mateo Ruiz",
    photo: TEAM_PHOTOS["team-04"],
    status: { label: "Pagada", variant: "positive" },
  },
  {
    time: "9:45",
    client: "Carlos Rojas",
    service: "Barba · $15.000",
    barber: "Daniela Osorio",
    photo: TEAM_PHOTOS["team-01"],
    status: { label: "En silla", variant: "info" },
  },
  {
    time: "10:30",
    client: "Julián Mora",
    service: "Corte + barba · $45.000",
    barber: "Santiago Pérez",
    photo: TEAM_PHOTOS["team-07"],
    status: { label: "Sin confirmar", variant: "warning" },
  },
] as const;

/**
 * La pantalla de muestra: la agenda de la mañana con lo que más cambia entre temas — primario,
 * superficies, texto, estados, el gradiente de IA, radio y espaciado.
 */
export function BarberScene({ name, compact = false }: { name: string; compact?: boolean }) {
  const [sms, setSms] = React.useState(true);
  const rows = compact ? APPOINTMENTS.slice(0, 2) : APPOINTMENTS;
  return (
    <div className={cn("space-y-stack", compact ? "p-3" : "p-card")}>
      <div className="flex items-center justify-between gap-inline">
        <div className="min-w-0">
          <p className={cn("truncate font-heading font-bold tracking-tight text-text-primary", compact ? "text-sm" : "text-xl")}>Agenda de hoy</p>
          {!compact && <p className="text-xs text-text-secondary">Martes 17 · sede Centro</p>}
        </div>
        <Badge variant="outline" className="shrink-0">
          {name}
        </Badge>
      </div>

      <ul className="space-y-1.5">
        {rows.map((item) => (
          <li key={item.time} className="flex items-center gap-inline rounded-xl border border-border/60 bg-card px-3 py-2">
            <span className="w-10 shrink-0 font-mono text-[11px] tabular-nums text-text-muted">{item.time}</span>
            <Avatar className="size-7">
              <AvatarImage src={item.photo} alt="" />
              <AvatarFallback>{item.barber.slice(0, 1)}</AvatarFallback>
            </Avatar>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-text-primary">{item.client}</span>
              {!compact && <span className="block truncate text-[11px] text-text-secondary">{item.service}</span>}
            </span>
            <Badge variant={item.status.variant} className="hidden shrink-0 sm:inline-flex">
              {item.status.label}
            </Badge>
          </li>
        ))}
      </ul>

      {!compact && (
        <>
          <div className="rounded-xl border border-border/60 bg-surface p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-text-secondary">Ocupación de la mañana</span>
              <span className="font-mono tabular-nums text-text-primary">64 %</span>
            </div>
            <Progress value={64} className="mt-2" />
          </div>
          <div className="flex items-center gap-inline rounded-xl border border-ai-border bg-ai-bg p-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ai-gradient text-[color:var(--color-ai-ink)]">
              <ThemaIcon name="sparkles" className="size-3.5" />
            </span>
            <p className="min-w-0 text-xs text-text-primary">Clipper sugiere mover a Julián Mora a las 11:00: Santiago queda libre.</p>
          </div>
          <div className="flex flex-wrap items-center gap-inline">
            <Button size="sm" tabIndex={-1}>
              <ThemaIcon name="cashRegister" /> Cobrar $45.000
            </Button>
            <Button size="sm" variant="outline" tabIndex={-1}>
              Reagendar
            </Button>
            <label className="ml-auto flex items-center gap-2 text-xs text-text-secondary">
              Recordatorio por SMS
              <Switch checked={sms} onCheckedChange={setSms} />
            </label>
          </div>
        </>
      )}
    </div>
  );
}
