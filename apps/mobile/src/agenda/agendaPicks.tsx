import { View } from "react-native";

import { scheduleColorHex } from "@/components/scheduling/scheduleColors";
import type { ScheduleColor } from "@/components/scheduling/scheduleTypes";
import { appointmentClientType, appointmentGroups, CLIENT_TYPE_ORDER, isActive, matchesFilters, serviceCategories, serviceColor, type ModelContext } from "@/features/calendar/calendarModel";
import { resourceDay, type AgendaResource } from "@/features/calendar/resourceModel";
import { CLIENT_TYPE_KEYS, type Appointment, type ClientType } from "@/features/calendar/types";
import { t } from "~/i18n";
import type { SelectOption } from "~/vaho/selection";
import { useVahoTheme } from "~/vaho/theme";

import { countText } from "./agendaText";

/** Qué citas se miran, además del momento: de qué servicio, con qué equipo, de qué clientes y si van enlazadas. */
export interface AgendaPicks {
  serviceIds: readonly string[];
  resourceIds: readonly string[];
  clientTypes: readonly ClientType[];
  linked: boolean;
  /** Una ausencia o un bloqueo, sola en la rejilla: se llega desde su ficha. */
  timeOff: TimeOffFocus | null;
}

export interface TimeOffFocus {
  type: "absence" | "block";
  id: string;
}

export const NO_PICKS: AgendaPicks = { serviceIds: [], resourceIds: [], clientTypes: [], linked: false, timeOff: null };

/** Mientras no llegan, se sigue sin ellos: si una hora choca, el servidor lo dice al guardar. */
export const NO_RESOURCES: readonly AgendaResource[] = [];

export const hasPicks = ({ serviceIds, resourceIds, clientTypes, linked, timeOff }: AgendaPicks): boolean => serviceIds.length + resourceIds.length + clientTypes.length > 0 || linked || timeOff !== null;

/** Lo que hace falta para decidir si una cita entra: las del día, el catálogo y los recursos del local. */
interface PickContext {
  ctx: ModelContext;
  appointments: readonly Appointment[];
  resources: readonly AgendaResource[];
}

/** Si una cita entra en lo elegido. Como en la web, un recurso son los servicios que lo usan. */
export function pickMatcher(picks: AgendaPicks, { ctx, appointments, resources }: PickContext): (appointment: Appointment) => boolean {
  if (!hasPicks(picks)) return () => true;
  if (picks.timeOff) return () => false;
  const usedBy = resources.filter(({ id }) => picks.resourceIds.includes(id)).flatMap(({ serviceIds }) => serviceIds);
  const filters = { stages: [], serviceIds: [...picks.serviceIds, ...usedBy], clientTypes: picks.clientTypes };
  const groups = picks.linked ? appointmentGroups(appointments) : null;
  return (item) => (!groups || groups.has(item.id)) && matchesFilters(item, filters, ctx.now, ctx.catalog);
}

function ServiceDot({ color }: { color: ScheduleColor }) {
  const { theme } = useVahoTheme();
  return <View className="h-3 w-3 rounded-full" style={{ backgroundColor: scheduleColorHex(color, theme.schedule.chroma) }} />;
}

export interface PickOptions {
  services: readonly SelectOption[];
  resources: readonly SelectOption[];
  clientTypes: readonly SelectOption<ClientType>[];
  linkedCount: number;
}

/** Lo que se puede elegir, con cuántas citas tiene cada cosa ese día. El punto de un servicio es el color de sus tarjetas. */
export function pickOptions({ ctx, appointments, resources }: PickContext): PickOptions {
  const { catalog } = ctx;
  const active = appointments.filter(isActive);
  const order = serviceCategories(catalog);
  const count = (matches: (item: Appointment) => boolean) => countText(active.filter(matches).length);
  return {
    services: [...catalog.services]
      .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category) || a.name.localeCompare(b.name))
      .map(({ id, name, category }) => ({ value: id, label: name, section: category || undefined, detail: count((item) => item.serviceIds.includes(id)), leading: <ServiceDot color={serviceColor(catalog, id) ?? 1} /> })),
    resources: resources.map((resource) => {
      const { uses, clashes } = resourceDay(resource, appointments, catalog);
      const used = countText(new Set(uses.map(({ appointment }) => appointment.id)).size);
      return { value: resource.id, label: resource.name, detail: clashes.length ? `${used} · ${t("calendar.filters.resourceClashes", { count: clashes.length })}` : used };
    }),
    clientTypes: CLIENT_TYPE_ORDER.map((type) => ({ value: type, label: t(CLIENT_TYPE_KEYS[type]), detail: count((item) => appointmentClientType(catalog, item) === type) })),
    linkedCount: appointmentGroups(appointments).size,
  };
}
