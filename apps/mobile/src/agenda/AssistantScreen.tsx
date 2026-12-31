import { format, isSameDay } from "date-fns";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { parseBookingText, type ParsedBooking } from "@/features/calendar/bookingText";
import { findClient } from "@/features/calendar/calendarModel";
import { dayBrief, waitlistMatch, type BriefLine, type WaitlistMatch } from "@/features/calendar/dayBrief";
import type { WaitlistEntry } from "@/features/calendar/types";
import { describeError } from "@/lib/api/errors";
import { useWaitlist } from "~/data/agendaViews";
import { dayKey } from "~/data/calendar";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import type { RailAction } from "~/vaho/actions";
import { AIButton, AIInsightCard, AIPanel, type AIInsightType } from "~/vaho/ai";
import { OfflineBanner } from "~/vaho/device";
import { useOfflineBlock } from "~/vaho/device/network";
import { EmptyState } from "~/vaho/feedback";
import { Field, Textarea } from "~/vaho/forms";
import { ModuleScreen } from "~/vaho/navigation";

import type { AgendaFocus } from "./agendaGrid";
import { newAppointment, showInAgenda } from "./agendaRoutes";
import { clock, dateOfRoute, dayText } from "./agendaText";
import { useAgendaDay } from "./useAgendaDay";

const TYPE: Readonly<Record<BriefLine["id"], AIInsightType>> = { late: "risk", toCollect: "recommendation", allergy: "risk", idle: "opportunity", full: "insight", vip: "insight", new: "insight" };
const FOCUS: Partial<Record<BriefLine["id"], AgendaFocus>> = { late: "late", toCollect: "toCollect" };
/** Con menos letras no hay nada que entender. */
const MIN_TEXT = 4;

const understoodOf = ({ client, service, barber, when }: ParsedBooking, now: Date): string => [client, service, barber, when ? `${dayText(when, now)}, ${clock(when)}` : null].filter(Boolean).join(" · ");

/** El asistente del día: agendar escribiendo la cita como se dice y lo que conviene mirar. Las mismas reglas que la web. */
export function AssistantScreen() {
  const { fecha } = useLocalSearchParams<{ fecha?: string }>();
  const { status } = useSession();
  const dateKey = dateOfRoute(fecha);
  const { ctx, day, date, now, error: dayError, updatedAt, refetch } = useAgendaDay(dateKey);
  const waitlist = useWaitlist();
  const offline = useOfflineBlock("Crear una cita");
  const [text, setText] = React.useState("");

  const parsed = ctx && text.trim().length >= MIN_TEXT ? parseBookingText(text, ctx.catalog, now) : null;
  const understood = parsed ? understoodOf(parsed, now) : "";
  const book = () => {
    if (!parsed) return;
    const { clientId, serviceId, barberId, start } = parsed.initial;
    newAppointment({ clientId, barberId, serviceIds: serviceId ? [serviceId] : undefined, date: start ? dayKey(start) : dateKey, time: start ? format(start, "HH:mm") : undefined });
  };

  const isReady = Boolean(ctx && day && waitlist.data);
  const error = isReady ? null : (dayError ?? waitlist.error);
  const lines = ctx && day ? dayBrief(day, ctx.catalog, date, now) : [];
  const offers = (waitlist.data ?? [])
    .map((entry) => ({ entry, match: ctx && day ? waitlistMatch(entry, day, ctx.catalog, date, now) : null }))
    .filter((item): item is { entry: WaitlistEntry; match: WaitlistMatch } => item.match !== null);
  const reload = () => void Promise.all([refetch(), waitlist.refetch()]);
  const actions: RailAction[] = [{ id: "refresh", label: "Actualizar", icon: "refresh", scope: ["screen"], group: "view", onSelect: reload }];

  /** Las que tienen a dónde ir llevan su acción; las demás solo se leen. */
  const actionOf = ({ id, barberId }: BriefLine): { label: string; run: () => void } | null => {
    const focus = FOCUS[id];
    if (focus) return { label: t("calendar.assistant.seeThem"), run: () => showInAgenda(dateKey, { focus }) };
    return barberId ? { label: t("calendar.assistant.seeAgenda"), run: () => showInAgenda(dateKey, { barberId }) } : null;
  };

  return (
    <ModuleScreen title={t("calendar.assistant.title")} actions={actions}>
      <View className="gap-4">
        <OfflineBanner lastSync={updatedAt} />
        <AIPanel title={t("calendar.assistant.bookTitle")} description={t("calendar.assistant.bookHint")}>
          <Field label={t("calendar.assistant.bookLabel")} description={understood ? t("calendar.assistant.understood", { parts: understood }) : t("calendar.assistant.example")}>
            <Textarea value={text} onChangeText={setText} placeholder={t("calendar.assistant.placeholder")} testID="asistente-texto" />
          </Field>
          <AIButton fullWidth disabled={!understood || Boolean(offline)} helperText={offline ?? undefined} onPress={book}>
            {t("calendar.assistant.book")}
          </AIButton>
        </AIPanel>
        <AIPanel
          title={isSameDay(date, now) ? t("calendar.assistant.dayTitle") : `Conviene mirar: ${dayText(date, now)}`}
          description={t("calendar.assistant.dayHint")}
          loading={!isReady && !error && status !== "demo"}
          error={error ? describeError(error).title : undefined}
          onRetry={reload}
          empty={lines.length + offers.length === 0}
          emptyState={<EmptyState title={t("calendar.assistant.calm")} />}
        >
          {offers.map(({ entry, match }) => (
            <AIInsightCard
              key={entry.id}
              type="opportunity"
              title={t("calendar.assistant.offerTitle", { name: (ctx && findClient(ctx.catalog, entry.clientId)?.name) ?? "Un cliente" })}
              description={t("calendar.assistant.offerHint", { time: clock(match.start), barber: match.barber.name })}
              actionLabel={t("calendar.waitlist.offer")}
              onAction={() => newAppointment({ clientId: entry.clientId, serviceIds: [entry.serviceId], barberId: match.barber.id, date: dateKey, time: format(match.start, "HH:mm") })}
            />
          ))}
          {lines.map((line) => {
            const action = actionOf(line);
            return <AIInsightCard key={line.id} type={TYPE[line.id]} title={t(line.textKey, line.params)} description={t(`calendar.assistant.why.${line.id}`)} actionLabel={action?.label} onAction={action?.run} />;
          })}
        </AIPanel>
      </View>
    </ModuleScreen>
  );
}
