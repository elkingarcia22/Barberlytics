import type { ReactNode } from "react";
import { useT } from "@/i18n";
import { LoadingRegion } from "@/components/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/*
 * Lo que ve el cliente mientras la reserva espera datos: cada pieza copia el
 * marco de la que va a llegar (tarjeta de servicio, tarjeta de cita, horas por
 * franja, barberos con sus horas, perfil de sede) para que al cargar no salte
 * nada. Todas van dentro de un `LoadingRegion`, que anuncia «cargando» una vez.
 */

const range = (count: number) => Array.from({ length: count }, (_, index) => index);
const LINE_WIDTHS = ["w-3/5", "w-2/5", "w-1/2", "w-2/3"] as const;
const widthAt = (index: number) => LINE_WIDTHS[index % LINE_WIDTHS.length];

/** El aviso de carga, en el idioma del cliente. */
function Region({ label, className, children }: { label?: string; className?: string; children: ReactNode }) {
  const t = useT();
  return (
    <LoadingRegion label={label ?? t("common.loading")} className={className}>
      {children}
    </LoadingRegion>
  );
}

/* ── Servicios ──────────────────────────────────────────── */

/** Una tarjeta de servicio (MagicCard): foto, nombre, descripción, duración y precio, y la casilla. */
function ServiceCardSkeleton({ index }: { index: number }) {
  return (
    <div className="flex items-start gap-3 rounded-[12px] border-[1.5px] border-border bg-surface p-4">
      <Skeleton className="size-16 shrink-0 rounded-lg" />
      <div className="flex min-w-0 flex-1 flex-col gap-2 pt-0.5">
        <Skeleton className={cn("h-4", widthAt(index))} />
        <Skeleton className="h-3 w-11/12" />
        <Skeleton className="h-3.5 w-1/3" />
      </div>
      <Skeleton className="size-5 shrink-0 rounded-md" />
    </div>
  );
}

export function ServiceCardsSkeleton({ count = 5, isWide = false, className }: { count?: number; isWide?: boolean; className?: string }) {
  return (
    <Region className={cn("grid grid-cols-1 gap-3", isWide && "lg:grid-cols-2", className)}>
      {range(count).map((index) => (
        <ServiceCardSkeleton key={index} index={index} />
      ))}
    </Region>
  );
}

/* ── Arranque de la reserva ─────────────────────────────── */

/** La reserva entera antes de tener la barbería: la cabecera, el título del paso y sus tarjetas. */
export function BookingFlowSkeleton({ className }: { className?: string }) {
  return (
    <Region className={cn("flex h-full flex-col", className)}>
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-3">
        <Skeleton className="size-8 rounded-lg" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="ml-auto size-8 rounded-full" />
      </div>
      <div className="flex flex-col gap-5 p-5">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-2/3" />
          <Skeleton className="h-3.5 w-4/5" />
        </div>
        <div className="flex gap-2">
          {range(3).map((index) => (
            <Skeleton key={index} className="h-8 w-20 rounded-full" />
          ))}
        </div>
        <div className="flex flex-col gap-3">
          {range(4).map((index) => (
            <ServiceCardSkeleton key={index} index={index} />
          ))}
        </div>
      </div>
    </Region>
  );
}

/* ── Citas ──────────────────────────────────────────────── */

/** Una AppointmentCard: cuándo arriba, las filas de detalle y el pie con precio y acciones. */
function AppointmentCardSkeleton() {
  return (
    <div className="flex flex-col rounded-2xl border border-border bg-surface shadow-sm">
      <div className="flex items-center gap-3 p-4">
        <Skeleton className="size-12 shrink-0 rounded-lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3.5 w-1/3" />
        </div>
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
      <div className="flex flex-col gap-3 border-t border-border px-4 py-3">
        {range(3).map((index) => (
          <div key={index} className="grid grid-cols-[5.5rem_1fr] items-center gap-3">
            <Skeleton className="h-3 w-14" />
            <Skeleton className={cn("h-3.5", widthAt(index))} />
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2.5">
        <Skeleton className="h-4 w-16" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-24 rounded-lg" />
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function AppointmentCardsSkeleton({ count = 2, className }: { count?: number; className?: string }) {
  return (
    <Region className={cn("flex flex-col gap-3", className)}>
      {range(count).map((index) => (
        <AppointmentCardSkeleton key={index} />
      ))}
    </Region>
  );
}

/* ── Bienvenida «Tu ritmo» ──────────────────────────────── */

/** Lo de siempre (foto, servicio, «Cambiar») y las fechas propuestas como hoja de calendario. */
export function WelcomeSkeleton({ options = 3 }: { options?: number }) {
  return (
    <Region className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-24" />
        <div className="flex items-center gap-3">
          <Skeleton className="size-12 shrink-0 rounded-lg" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-2/5" />
          </div>
          <Skeleton className="h-8 w-16 rounded-lg" />
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-5 w-1/2" />
        <div className="flex flex-col gap-2">
          {range(options).map((index) => (
            <div key={index} className="flex items-center gap-4 rounded-[12px] border-[1.5px] border-border bg-surface p-4">
              <Skeleton className="h-[3.25rem] w-12 shrink-0 rounded-xl" />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Skeleton className="h-5 w-20" />
                <Skeleton className={cn("h-3", widthAt(index))} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Region>
  );
}

/* ── Horas ──────────────────────────────────────────────── */

const CHIPS_BY_WINDOW = [5, 7, 4] as const;

/** Las horas por franja (TimeSlotGroups): la etiqueta de mañana, tarde y noche y sus píldoras. */
export function TimeWindowsSkeleton({ isLarge = false, className }: { isLarge?: boolean; className?: string }) {
  return (
    <Region className={cn("flex flex-col gap-5", className)}>
      {CHIPS_BY_WINDOW.map((chips, group) => (
        <div key={group} className="flex flex-col gap-2.5">
          <Skeleton className="h-3 w-16" />
          <div className="flex flex-wrap gap-2">
            {range(chips).map((index) => (
              <Skeleton key={index} className={cn("rounded-full", isLarge ? "h-11 w-[5.5rem]" : "h-9 w-[4.75rem]")} />
            ))}
          </div>
        </div>
      ))}
    </Region>
  );
}

/* ── Otros barberos con horas ───────────────────────────── */

const OFFER_TIMES = 4;

/** Las tarjetas de «otros barberos»: cara, nombre y nivel, y una fila de horas. */
export function BarberOffersSkeleton({ count = 2, isWide = false, label }: { count?: number; isWide?: boolean; label?: string }) {
  return (
    <Region label={label} className={cn("grid gap-3", isWide && "grid-cols-2")}>
      {range(count).map((index) => (
        <div key={index} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="size-11 shrink-0 rounded-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Skeleton className={cn("h-3.5", widthAt(index))} />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {range(OFFER_TIMES).map((time) => (
              <Skeleton key={time} className="h-8 rounded-lg" />
            ))}
          </div>
        </div>
      ))}
    </Region>
  );
}

/* ── Campo de la Agenda ─────────────────────────────────── */

/** Un PickerField de la Agenda: icono, etiqueta pequeña, valor y la flecha. */
export function PickerFieldSkeleton({ isLarge = false }: { isLarge?: boolean }) {
  return (
    <Region className={cn("flex w-full items-center gap-3 rounded-xl border border-input bg-surface px-3 shadow-sm", isLarge ? "min-h-[4.5rem] py-3" : "min-h-16 py-2.5")}>
      <Skeleton className={cn("shrink-0 rounded-md", isLarge ? "size-12" : "size-9")} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton className="h-2.5 w-16" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <Skeleton className="size-4 shrink-0 rounded-sm" />
    </Region>
  );
}

/* ── Perfil de la sede ──────────────────────────────────── */

/** Un bloque de filas con marco (contacto, horario, servicios): título y filas separadas. */
function FramedRows({ rows, withIcon = false, withAction = false }: { rows: number; withIcon?: boolean; withAction?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-4 w-28" />
      <div className="flex flex-col divide-y divide-border rounded-xl border border-border">
        {range(rows).map((index) => (
          <div key={index} className="flex items-center gap-3 px-3 py-2.5">
            {withIcon && <Skeleton className="size-7 shrink-0 rounded-sm" />}
            <Skeleton className={cn("h-3.5 flex-1", widthAt(index))} />
            {withAction ? <Skeleton className="h-8 w-20 shrink-0 rounded-lg" /> : <Skeleton className="h-3.5 w-24 shrink-0" />}
          </div>
        ))}
      </div>
    </div>
  );
}

const WEEK_DAYS = 7;
const TEAM_PREVIEW = 4;

/** El perfil de una sede: estado de hoy, fotos, descripción, contacto, horario, servicios y equipo. */
export function BranchProfileSkeleton() {
  return (
    <Region className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-3.5 w-28" />
      </div>
      <div className="grid grid-cols-[2fr_1fr] gap-2">
        <Skeleton className="aspect-[4/3] w-full rounded-xl" />
        <div className="grid grid-rows-2 gap-2">
          <Skeleton className="size-full rounded-xl" />
          <Skeleton className="size-full rounded-xl" />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3.5 w-11/12" />
        <Skeleton className="h-3.5 w-3/4" />
      </div>
      <FramedRows rows={2} withIcon withAction />
      <FramedRows rows={WEEK_DAYS} />
      <FramedRows rows={3} withIcon />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-20" />
        <div className="grid grid-cols-4 gap-3">
          {range(TEAM_PREVIEW).map((index) => (
            <div key={index} className="flex flex-col items-center gap-1.5">
              <Skeleton className="size-12 rounded-full" />
              <Skeleton className="h-3 w-12" />
            </div>
          ))}
        </div>
      </div>
    </Region>
  );
}

/* ── Página de la barbería (vista previa del widget) ────── */

/** Las tarjetas de servicios destacados de la página de demo. */
export function SiteServicesSkeleton({ count }: { count: number }) {
  return (
    <Region className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {range(count).map((index) => (
        <div key={index} className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4">
          <Skeleton className="size-16 shrink-0 rounded-lg" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className={cn("h-4", widthAt(index))} />
            <Skeleton className="h-3.5 w-1/3" />
          </div>
        </div>
      ))}
    </Region>
  );
}

/** Las caras del equipo de la página de demo. */
export function SiteTeamSkeleton({ count }: { count: number }) {
  return (
    <Region className="flex flex-wrap gap-6">
      {range(count).map((index) => (
        <div key={index} className="flex w-24 flex-col items-center gap-2">
          <Skeleton className="size-12 rounded-full" />
          <Skeleton className="h-3 w-14" />
        </div>
      ))}
    </Region>
  );
}

/* ── Páginas sueltas (anticipo, confirmar) ──────────────── */

/** La tarjeta de una página suelta del cliente: icono, título, detalle y, si hay que pagar, monto y botón. */
export function NoticeCardSkeleton({ withAction = false, centered = false }: { withAction?: boolean; centered?: boolean }) {
  return (
    <Region className={cn("flex flex-col gap-4 rounded-2xl border border-border/60 bg-surface p-6 shadow-card sm:p-8", centered && "items-center")}>
      <Skeleton className="size-10 rounded-lg" />
      <Skeleton className="h-6 w-3/4" />
      <div className={cn("flex w-full flex-col gap-2", centered && "items-center")}>
        <Skeleton className="h-3.5 w-11/12" />
        <Skeleton className="h-3.5 w-2/3" />
      </div>
      {withAction && (
        <>
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="h-3 w-4/5" />
        </>
      )}
    </Region>
  );
}
