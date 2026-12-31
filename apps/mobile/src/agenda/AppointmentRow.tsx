import { View } from "react-native";

import { appointmentStart, attendeeName, findBarber, findClient, isActive, servicesOf, stageBadge, type ModelContext } from "@/features/calendar/calendarModel";
import { STATUS_KEYS, type Appointment } from "@/features/calendar/types";
import type { ScheduleEventGroup, ScheduleTone } from "@/components/scheduling/scheduleTypes";
import { t } from "~/i18n";
import { Avatar, Badge, type BadgeVariant } from "~/vaho/data-display";
import { NavRow } from "~/vaho/lists";

import { LinkMark } from "./LinkMark";
import { useRowMenu, type RowMenu } from "./useRowMenu";
import { openAppointment } from "./agendaRoutes";
import { clock, dayText } from "./agendaText";

const BADGE: Readonly<Record<ScheduleTone, BadgeVariant>> = { primary: "info", positive: "positive", warning: "warning", negative: "negative", info: "info", neutral: "neutral", accent: "info" };

export interface AppointmentRowProps {
  appointment: Appointment;
  ctx: ModelContext;
  /** Con citas de varios días a la vez (la búsqueda), el día va delante de la hora. */
  showDay?: boolean;
  /** Su sitio entre las citas enlazadas, si va con otras. */
  group?: ScheduleEventGroup;
  /** Lo que sale al mantenerla pulsada. */
  menu?: RowMenu;
  /** Lo pone `ListSection`. */
  separator?: boolean;
}

/** Qué se lee de una cita en una fila: quién, cuándo, qué se hace y con quién, y en qué va. */
export function appointmentText(appointment: Appointment, ctx: ModelContext, showDay = false) {
  const client = findClient(ctx.catalog, appointment.clientId);
  const start = appointmentStart(appointment);
  return {
    client,
    name: attendeeName(ctx.catalog, appointment) ?? t("calendar.clientType.walkin"),
    badge: isActive(appointment) ? stageBadge(appointment, ctx) : { label: t(STATUS_KEYS[appointment.status]), tone: "neutral" as const },
    description: [
      showDay && ctx.now ? `${dayText(start, ctx.now)}, ${clock(start)}` : clock(start),
      servicesOf(ctx.catalog, appointment)
        .map((service) => service.name)
        .join(" + "),
      // Un barbero solo ve lo suyo: su nombre en cada fila no dice nada.
      ctx.access?.ownBarberId ? null : findBarber(ctx.catalog, appointment.barberId)?.name.split(" ")[0],
    ]
      .filter(Boolean)
      .join(" · "),
  };
}

export const StageBadge = ({ label, tone }: { label: string; tone: ScheduleTone }) => <Badge variant={BADGE[tone]}>{label}</Badge>;

/** Una cita en una lista. Tocarla la abre. */
export function AppointmentRow({ appointment, ctx, showDay = false, group, menu, separator }: AppointmentRowProps) {
  const onHold = useRowMenu(menu);
  const { client, name, badge, description } = appointmentText(appointment, ctx, showDay);
  return (
    <NavRow
      leading={<Avatar name={name} src={client?.avatarUrl} />}
      title={name}
      description={description}
      descriptionLines={2}
      badge={
        badge || group ? (
          <View className="items-end gap-1">
            {badge ? <StageBadge {...badge} /> : null}
            {group ? <LinkMark group={group} /> : null}
          </View>
        ) : undefined
      }
      aria-label={[name, description, badge?.label, group ? `cita ${group.index} de ${group.size} enlazadas` : null].filter(Boolean).join(", ")}
      onPress={() => openAppointment(appointment.id, appointment.start.slice(0, 10))}
      onLongPress={onHold && (() => onHold(name))}
      separator={separator}
    />
  );
}
