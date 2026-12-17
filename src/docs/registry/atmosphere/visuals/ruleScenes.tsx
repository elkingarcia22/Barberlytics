import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/**
 * Las escenas de «Haz y evita» de la atmósfera: pantallas pequeñas de la barbería (la agenda, un
 * formulario, una métrica) sobre las que se ve dónde sobra un fondo y dónde cabe.
 */

/** El marco de cada caso: una pantalla pequeña, `relative` y recortada, con el fondo de la app. */
export function RuleStage({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("relative isolate h-[176px] w-[260px] overflow-hidden rounded-xl border border-border/60 bg-background", className)}>{children}</div>;
}

export const AGENDA = [
  { time: "10:30", client: "Julián Torres", service: "Fade bajo", price: "$38.000" },
  { time: "11:15", client: "Santiago Pérez", service: "Corte + barba", price: "$55.000" },
  { time: "12:00", client: "Andrés Gómez", service: "Cejas", price: "$12.000" },
  { time: "12:30", client: "Mateo Ruiz", service: "Barba perfilada", price: "$25.000" },
] as const;

/** La agenda del día: la pantalla de trabajo densa donde la atmósfera no entra. */
export function AgendaRows({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("relative flex h-full flex-col p-3", className)}>
      <p className="mb-1 text-xs font-semibold text-text-primary">Agenda de hoy · Sede Norte</p>
      <ul className="flex flex-col divide-y divide-border/60">
        {AGENDA.slice(0, rows).map((row) => (
          <li key={row.time} className="flex items-center gap-2 py-1.5 text-xs">
            <span className="w-9 shrink-0 tabular-nums text-text-muted">{row.time}</span>
            <span className="min-w-0 flex-1 truncate text-text-primary">{row.client}<span className="text-text-muted"> · {row.service}</span></span>
            <span className="tabular-nums text-text-secondary">{row.price}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** El formulario de la reserva: texto que hay que leer y escribir sin nada moviéndose detrás. */
export function BookingForm() {
  const id = React.useId();
  return (
    <div className="relative flex h-full flex-col justify-center gap-2 p-4">
      <div className="flex flex-col gap-1">
        <Label htmlFor={`${id}-name`} className="text-xs">Tu nombre</Label>
        <Input id={`${id}-name`} defaultValue="Julián Torres" className="h-7 text-xs" />
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor={`${id}-phone`} className="text-xs">Celular</Label>
        <Input id={`${id}-phone`} defaultValue="300 123 4567" className="h-7 text-xs" />
      </div>
      <Button size="sm" className="mt-1">Reservar Fade bajo</Button>
    </div>
  );
}

/** Una métrica del inicio en su tarjeta; `children` va detrás del contenido, dentro de la tarjeta. */
export function MetricCard({ label, value, children, className }: { label: string; value: string; children?: React.ReactNode; className?: string }) {
  return (
    <Card className={cn("relative isolate overflow-hidden p-3", className)}>
      {children}
      <div className="relative">
        <p className="text-xs text-text-muted">{label}</p>
        <p className="font-heading text-lg font-semibold tabular-nums text-text-primary">{value}</p>
      </div>
    </Card>
  );
}

/** Dos métricas del día, en fila. */
export function MetricPair({ children }: { children?: React.ReactNode }) {
  return (
    <div className="relative grid h-full grid-cols-2 content-center gap-2 p-3">
      <MetricCard label="Ingresos hoy" value="$1.240.000" />
      <MetricCard label="Citas" value="14" />
      {children}
    </div>
  );
}

/** Un titular corto, como en una portada. */
export function HeroTitle({ eyebrow, title, className }: { eyebrow?: string; title: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative flex h-full flex-col items-center justify-center gap-1 p-4 text-center", className)}>
      {eyebrow && <p className="text-xs uppercase tracking-wide text-text-muted">{eyebrow}</p>}
      <p className="font-heading text-lg font-semibold leading-tight text-text-primary">{title}</p>
    </div>
  );
}

/** Una fila de «cargando» con el indicador a la izquierda. */
export function LoadingRow({ children }: { children: React.ReactNode }) {
  return (
    <Card className="flex w-[260px] items-center gap-3 p-4">
      {children}
      <p className="text-sm text-text-secondary">Cargando la agenda…</p>
    </Card>
  );
}
