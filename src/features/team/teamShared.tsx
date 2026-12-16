import * as React from "react";
import { useAppT } from "@/app/i18n";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { SectionHeader } from "@/components/utility";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { LoadingRegion } from "@/components/feedback";
import { initialsOf } from "@/components/scheduling";
import { cn } from "@/lib/utils";
import { MEMBER_STATUS_KEYS, TEAM_ROLE_KEYS, memberName, type MemberStatus, type TeamMember, type TeamRole } from "./types";

/**
 * Las piezas chicas del módulo de equipo: la sucursal activa, el avatar, el
 * rol y el estado de una persona, y la tarjeta con la que se arman las
 * pestañas de la ficha en modo lectura.
 */

/**
 * El marco de las siluetas de abajo: suelta, anuncia «cargando» con su `LoadingRegion`;
 * dentro de una silueta mayor (`region={false}`) es solo la caja, para no anunciarlo dos veces.
 */
function SkeletonFrame({ region, className, children }: { region: boolean; className: string; children: React.ReactNode }) {
  return region ? <LoadingRegion className={className}>{children}</LoadingRegion> : <div className={className}>{children}</div>;
}

/**
 * La fila ordenable (orden de barberos, fila de turnos) mientras llega: el
 * agarre, el número, el avatar, nombre y detalle y, si la fila lo lleva, el
 * interruptor. El mismo marco que `Sortable`, para que nada salte al llegar.
 */
export function SortableRowsSkeleton({ rows = 6, withSwitch = false }: { rows?: number; withSwitch?: boolean }) {
  return (
    <LoadingRegion className="flex flex-col gap-2">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2">
          <Skeleton className="size-4 shrink-0" />
          <Skeleton className="mx-1 h-4 w-4 shrink-0" />
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Skeleton className={cn("h-3.5", index % 2 === 0 ? "w-40" : "w-32")} />
            <Skeleton className="h-3 w-24" />
          </div>
          {withSwitch && <Skeleton className="h-5 w-9 shrink-0 rounded-full" />}
        </div>
      ))}
    </LoadingRegion>
  );
}

/**
 * Un `ListItemGroup` mientras llega: filas sueltas con su borde (no una lista
 * con divisores), con avatar redondo o icono cuadrado y un dato al final.
 */
export function ListGroupSkeleton({ rows = 4, avatar = true, leading = true, trailing = "meta", region = true }: { rows?: number; avatar?: boolean; leading?: boolean; trailing?: "meta" | "switch" | "button"; region?: boolean }) {
  return (
    <SkeletonFrame region={region} className="flex flex-col gap-2">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-3 rounded-xl border border-border/60 bg-surface px-4 py-3">
          {leading && <Skeleton className={cn("size-9 shrink-0", avatar ? "rounded-full" : "rounded-lg")} />}
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Skeleton className={cn("h-3.5", index % 2 === 0 ? "w-40" : "w-32")} />
            <Skeleton className="h-3 w-56 max-w-full" />
          </div>
          {trailing === "switch" && <Skeleton className="h-5 w-9 shrink-0 rounded-full" />}
          {trailing === "meta" && <Skeleton className="h-5 w-16 shrink-0 rounded-full" />}
          {trailing === "button" && <Skeleton className="h-8 w-24 shrink-0 rounded-lg" />}
        </div>
      ))}
    </SkeletonFrame>
  );
}

/**
 * Una lista con divisores (festivos, cierres, historial) mientras llega:
 * nombre y detalle en dos líneas y, si la fila lo lleva, lo de la derecha.
 */
export function DividedRowsSkeleton({ rows = 4, trailing = "none", region = true }: { rows?: number; trailing?: "none" | "switch" | "button"; region?: boolean }) {
  return (
    <SkeletonFrame region={region} className="flex flex-col divide-y divide-border">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center justify-between gap-3 py-2.5">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Skeleton className={cn("h-3.5 max-w-full", index % 2 === 0 ? "w-48" : "w-36")} />
            <Skeleton className="h-3 w-56 max-w-full" />
          </div>
          {trailing === "switch" && <Skeleton className="h-5 w-20 shrink-0 rounded-full" />}
          {trailing === "button" && <Skeleton className="size-8 shrink-0 rounded-lg" />}
        </div>
      ))}
    </SkeletonFrame>
  );
}

export function MemberAvatar({ member, size = "default" }: { member: Pick<TeamMember, "firstName" | "lastName" | "avatarUrl">; size?: "sm" | "default" | "lg" }) {
  return (
    <Avatar size={size}>
      {member.avatarUrl && <AvatarImage src={member.avatarUrl} alt="" />}
      <AvatarFallback>{initialsOf(memberName(member))}</AvatarFallback>
    </Avatar>
  );
}

/** Lo mismo con el nombre ya armado («Andrés Beltrán»), para las listas que no traen nombre y apellido por separado. */
export function TeamPersonAvatar({ name, avatarUrl, size = "default" }: { name: string; avatarUrl: string | null | undefined; size?: "sm" | "default" | "lg" }) {
  return (
    <Avatar size={size}>
      {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
      <AvatarFallback>{initialsOf(name)}</AvatarFallback>
    </Avatar>
  );
}

const STATUS_BADGE: Record<MemberStatus, React.ComponentProps<typeof StatusBadge>["status"]> = { active: "active", invited: "pending", inactive: "inactive" };

export function MemberStatusBadge({ status }: { status: MemberStatus }) {
  const t = useAppT();
  return <StatusBadge status={STATUS_BADGE[status]} label={t(MEMBER_STATUS_KEYS[status])} />;
}

export function RoleBadge({ role }: { role: TeamRole }) {
  const t = useAppT();
  return <Badge variant="neutral">{t(TEAM_ROLE_KEYS[role])}</Badge>;
}

/** Una tarjeta de la ficha en modo lectura: título, línea de ayuda y su contenido. */
export function InfoCard({ title, description, actions, children, className }: { title: string; description?: string; actions?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-border/60 bg-surface p-card shadow-card", className)}>
      <SectionHeader title={title} description={description} actions={actions} />
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Una `InfoCard` cuyo título sale de los datos, mientras llegan: el mismo marco, título y detalle en silueta. */
export function InfoCardSkeleton({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <LoadingRegion className={cn("rounded-2xl border border-border/60 bg-surface p-card shadow-card", className)}>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-3 w-64 max-w-full" />
      </div>
      <div className="mt-4">{children}</div>
    </LoadingRegion>
  );
}

/** Una fila «etiqueta · valor» con icono opcional, para las fichas. */
export function InfoRow({ icon, label, children }: { icon?: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 border-b border-border/60 py-3 last:border-b-0">
      {icon && <span className="mt-0.5 shrink-0 text-text-muted [&>svg]:size-4">{icon}</span>}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-text-primary">{label}</p>
        <div className="text-sm text-text-secondary">{children}</div>
      </div>
    </div>
  );
}

/** Un dato con etiqueta pequeña encima, para rejillas de dos o tres columnas. */
export function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg bg-surface-subtle p-3">
      <p className="text-xs text-text-muted">{label}</p>
      <p className="text-sm font-semibold tabular-nums text-text-primary">{children}</p>
    </div>
  );
}

