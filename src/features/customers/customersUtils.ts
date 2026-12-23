import type * as React from "react";
import type { GlyphIcon } from "@/icons/glyphs";
import { Ban } from "@/icons/glyphs/Ban";
import { Crown } from "@/icons/glyphs/Crown";
import { Flame } from "@/icons/glyphs/Flame";
import { Hourglass } from "@/icons/glyphs/Hourglass";
import { Repeat } from "@/icons/glyphs/Repeat";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import { Undo2 } from "@/icons/glyphs/Undo2";
import { UserX } from "@/icons/glyphs/UserX";
import type { Badge } from "@/components/ui/badge";
import type { StatusBadge } from "@/components/data-display/StatusBadge";
import { BRANCHES } from "@/features/branches";
import { toCsv } from "@/features/payroll/payrollUtils";
import type { CustomerAppointmentStatus, CustomerSegment } from "./types";

/** Las ayudas sin JSX del módulo de clientes: estilos por segmento, fechas y teléfono. */

type BadgeVariant = React.ComponentProps<typeof Badge>["variant"];

/** Un color por momento de la relación: del más valioso al que ya no está. */
export const SEGMENT_STYLE: Readonly<Record<CustomerSegment, { icon: GlyphIcon; badge: BadgeVariant }>> = {
  new: { icon: Sparkles, badge: "neutral" },
  retained: { icon: Repeat, badge: "info" },
  frequent: { icon: Flame, badge: "positive" },
  vip: { icon: Crown, badge: "default" },
  atRisk: { icon: Hourglass, badge: "warning" },
  lost: { icon: UserX, badge: "negative" },
  recovered: { icon: Undo2, badge: "positive" },
  blocked: { icon: Ban, badge: "destructive" },
};

type BadgeStatus = React.ComponentProps<typeof StatusBadge>["status"];

export const APPOINTMENT_STATUS_BADGE: Readonly<Record<CustomerAppointmentStatus, BadgeStatus>> = { scheduled: "pending", completed: "completed", cancelled: "inactive", no_show: "error" };

export const branchName = (id: string): string => BRANCHES.find((branch) => branch.id === id)?.name ?? id;

const DAY_MS = 86_400_000;

export const daysSince = (iso: string, now = new Date()): number => Math.floor((now.getTime() - new Date(iso).getTime()) / DAY_MS);

export { SOURCE_KEYS, maskPhone } from "./customerLabels";

/** Cuántos días faltan para el próximo cumpleaños; `null` sin fecha. */
/** Días que faltan para su cumpleaños; la regla vive con los filtros de grupo (`groupFilter.ts`). */
export { daysToBirthday } from "./groupFilter";

type RelativeFormatter = (value: number, unit: Intl.RelativeTimeFormatUnit) => string;

/** «hace 3 días», «hace 2 meses»: la unidad sube sola para que el número se lea. */
export function formatAgo(iso: string, formatRelativeTime: RelativeFormatter, now = new Date()): string {
  const days = Math.max(0, daysSince(iso, now));
  if (days < 14) return formatRelativeTime(-days, "day");
  if (days < 60) return formatRelativeTime(-Math.round(days / 7), "week");
  return formatRelativeTime(-Math.round(days / 30), "month");
}

/** Marca de orden de bytes: sin ella Excel abre el CSV con las tildes rotas. */
const BOM = String.fromCharCode(0xfeff);

/** Baja un CSV al equipo de quien lo pide. */
export function downloadCsv(filename: string, header: readonly string[], rows: readonly (readonly (string | number)[])[]): void {
  const url = URL.createObjectURL(new Blob([`${BOM}${toCsv(header, rows)}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
