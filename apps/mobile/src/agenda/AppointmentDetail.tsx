import { format, parseISO } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { appointmentInsights } from "@/features/calendar/appointmentInsights";
import { confirmationOf } from "@/features/calendar/appointmentPanel/confirmation";
import { appointmentStage } from "@/features/calendar/appointmentPlaybook";
import { appointmentRange, appointmentStart, appointmentTotal, attendeeName, clientTypeTone, durationLabel, findBarber, findClient, historyLabel, isFirstVisit, linkedOf, servicesOf, type ModelContext } from "@/features/calendar/calendarModel";
import { CLIENT_TYPE_KEYS, STATUS_KEYS, type Appointment } from "@/features/calendar/types";
import { NOTE_KIND_LABEL } from "~/customers/customerText";
import { openCustomer } from "~/customers/customerRoutes";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { Badge, Collapsible, Timeline, TimelineItem, type BadgeVariant } from "~/vaho/data-display";
import { DATE_FNS, DATE_LOCALE, DATE_PATTERNS } from "~/vaho/date/dateText";
import { Alert } from "~/vaho/feedback";
import { InfoCard, Stat } from "~/vaho/layout";
import { ListItem, ListSection, NavRow } from "~/vaho/lists";
import { ImageGrid } from "~/vaho/media";
import { PanelCard, PanelCardHead, PanelField } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { Heading } from "~/vaho/typography";

import { editAppointment, openAppointment, showInAgenda } from "./agendaRoutes";
import { clock, CONFIRMATION_BADGE, dayText, momentOf, STAGE_CARD } from "./agendaText";
import { BillLines } from "./BillLines";

const TYPE_BADGE: Partial<Record<ReturnType<typeof clientTypeTone>, BadgeVariant>> = { info: "info", positive: "positive", primary: "default" };
/** De las sugerencias, las que avisan. Vender otro servicio o agendar la próxima ya tienen su botón. */
const WARNINGS = new Set(["noShowRisk", "notRequested", "firstVisit", "vip"]);

interface AppointmentDetailProps {
  appointment: Appointment;
  ctx: ModelContext;
  dayAppointments: readonly Appointment[];
}

/** El cuerpo de la cita, en el orden en que hace falta: lo que cuida la salud, qué toca, qué se hace y la cuenta. */
export function AppointmentDetail({ appointment, ctx, dayAppointments }: AppointmentDetailProps) {
  const { access } = useSession();
  const { catalog, now = new Date(), access: can } = ctx;
  const client = findClient(catalog, appointment.clientId);
  const known = client && client.type !== "walkin" ? client : undefined;
  const barber = findBarber(catalog, appointment.barberId);
  const stage = appointmentStage(appointment, now);
  const moment = momentOf(appointment, stage, ctx);
  const confirmation = confirmationOf(appointment);
  const services = servicesOf(catalog, appointment);
  const date = appointment.start.slice(0, 10);
  const health = known?.notes.filter((note) => note.kind !== "note") ?? [];
  const personal = known?.notes.filter((note) => note.kind === "note") ?? [];
  const insights = appointmentInsights(appointment, client, catalog).filter(({ id }) => WARNINGS.has(id) && (id !== "firstVisit" || isFirstVisit(client)));
  const linked = linkedOf(dayAppointments, appointment);
  const linkedTotal = linked.reduce((sum, item) => sum + appointmentTotal(catalog, item), 0);

  const isOpen = stage !== "paid" && stage !== "cancelled" && stage !== "noShow" && stage !== "missed";
  const edit = isOpen ? () => editAppointment(appointment.id, date) : undefined;
  // El barbero por comisión no cambia con quién ni a qué hora cuando el cliente ya llegó.
  const locked = isOpen && Boolean(can?.locksAfterCheckIn) && appointment.status !== "scheduled";
  const lock = locked ? { locked, lockedHint: t("calendar.panel.fields.locked") } : { onOpen: edit };

  return (
    <View className="gap-4">
      {health.length > 0 ? (
        <Alert tone="warning" title={t("customers.overview.medicalTitle")}>
          {health.map((note) => `${NOTE_KIND_LABEL[note.kind]}: ${note.text}`).join("\n")}
        </Alert>
      ) : null}

      <PanelCard tone={STAGE_CARD[stage]} testID="cita-momento">
        <PanelCardHead eyebrow={t(STATUS_KEYS[appointment.status])} title={moment.title} lead={moment.lead} />
      </PanelCard>

      <View className="flex-row flex-wrap gap-2">
        {appointment.status === "scheduled" ? <Badge variant={CONFIRMATION_BADGE[confirmation.kind]}>{t(confirmation.label)}</Badge> : null}
        {client ? <Badge variant={TYPE_BADGE[clientTypeTone(client.type)] ?? "neutral"}>{t(CLIENT_TYPE_KEYS[client.type])}</Badge> : null}
        {appointment.guestName ? <Badge variant="info">{t("calendar.guest.of", { name: client?.name ?? "" })}</Badge> : null}
        {linked.length > 0 ? <Badge variant="info">{t("calendar.panel.tag.linked")}</Badge> : null}
        {appointment.walkIn ? <Badge variant="neutral">{t("calendar.marker.walkIn")}</Badge> : null}
        {appointment.source === "online" ? <Badge variant="neutral">{t("calendar.marker.online")}</Badge> : null}
        {appointment.barberReady && stage === "waiting" ? <Badge variant="positive">{t("calendar.history.barberReady")}</Badge> : null}
      </View>

      {insights.length > 0 ? (
        <Alert tone={insights.some(({ tone }) => tone === "negative" || tone === "warning") ? "warning" : "info"} title="Antes de atender">
          {insights.map(({ textKey, params }) => t(textKey, params)).join("\n")}
        </Alert>
      ) : null}

      <View className="gap-3">
        <PanelField eyebrow={t("calendar.panel.fields.services")} icon="scissors" value={services.map(({ name }) => name).join(" + ")} detail={durationLabel(appointment.durationMin)} onOpen={edit} testID="cita-servicios" />
        <PanelField
          eyebrow={t("calendar.panel.fields.barber")}
          round
          imageUrl={barber?.avatarUrl}
          value={barber?.name ?? ""}
          placeholder="Sin barbero"
          detail={appointment.requestedBarberId === appointment.barberId ? t("calendar.panel.fields.requested") : t("calendar.panel.fields.assigned")}
          {...lock}
        />
        <PanelField eyebrow={t("calendar.panel.fields.when")} icon="calendar" value={dayText(appointmentStart(appointment), now)} detail={appointmentRange(appointment, DATE_LOCALE)} {...lock} />
        <PanelField eyebrow={t("calendar.create.notes")} icon="edit" value={appointment.notes ?? ""} placeholder="Sin nota" onOpen={edit} />
      </View>

      {appointment.referencePhotos?.length ? (
        <View className="gap-2">
          <Heading level={3}>{t("calendar.detail.referencePhoto")}</Heading>
          <ImageGrid items={appointment.referencePhotos.map((src, index) => ({ id: String(index), src, alt: `Foto ${index + 1} del corte que pidió` }))} />
        </View>
      ) : null}

      <InfoCard title="La cuenta">
        <BillLines appointment={appointment} ctx={ctx} />
      </InfoCard>

      {linked.length > 0 ? (
        <View className="gap-2">
          <ListSection title={t("calendar.link.title", { count: linked.length })} footer={`${t("calendar.link.total")}: ${ctx.formatMoney(linkedTotal)}`}>
            {linked.map((item) => {
              const row = {
                title: attendeeName(catalog, item) ?? t("calendar.clientType.walkin"),
                description: [
                  clock(appointmentStart(item)),
                  servicesOf(catalog, item)
                    .map(({ name }) => name)
                    .join(" + "),
                  findBarber(catalog, item.barberId)?.name.split(" ")[0],
                ]
                  .filter(Boolean)
                  .join(" · "),
                descriptionLines: 2,
                meta: ctx.formatMoney(appointmentTotal(catalog, item)),
              };
              return item.id === appointment.id ? <ListItem key={item.id} {...row} selected /> : <NavRow key={item.id} {...row} onPress={() => openAppointment(item.id, date)} />;
            })}
          </ListSection>
          <Button variant="ghost" onPress={() => showInAgenda(date, { barberId: appointment.barberId, linked: true })}>
            {t("calendar.link.show")}
          </Button>
        </View>
      ) : null}

      {known ? (
        <InfoCard title={t("calendar.panel.fields.client")}>
          <View className="flex-row flex-wrap gap-4">
            <Stat icon="calendar" label={t("book.profile.visits")} value={String(known.visits)} hint={known.lastVisitAt ? `La última, el ${format(parseISO(known.lastVisitAt), DATE_PATTERNS.day, DATE_FNS)}` : "Aún no viene"} />
            <Stat icon="warning" label="Faltas" value={String(known.cancellations + known.noShows)} hint={known.cancellations + known.noShows > 0 ? `Canceló ${known.cancellations} · No vino ${known.noShows}` : "Nunca ha faltado"} />
          </View>
          {personal.length > 0 ? <Alert title="Sus notas">{personal.map(({ text }) => text).join("\n")}</Alert> : null}
          <Button variant="outline" onPress={() => openCustomer(access, known.id)}>
            Ver su ficha
          </Button>
        </InfoCard>
      ) : null}

      {appointment.history.length > 0 ? (
        <Collapsible title={t("calendar.history.title")} summary={String(appointment.history.length)}>
          <Timeline aria-label={t("calendar.history.title")}>
            {[...appointment.history].reverse().map((entry) => (
              <TimelineItem key={entry.id} title={historyLabel(entry.event, ctx)} time={format(new Date(entry.at), DATE_PATTERNS.dayTime, DATE_FNS)} description={entry.actor} />
            ))}
          </Timeline>
        </Collapsible>
      ) : null}
    </View>
  );
}
