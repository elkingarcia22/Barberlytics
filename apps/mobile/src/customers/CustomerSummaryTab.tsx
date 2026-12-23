import * as React from "react";
import { View } from "react-native";

import { formulaLine } from "@/features/customers/loyaltyModel";
import { daysToBirthday } from "@/features/customers/groupFilter";
import type { CustomerDetail } from "@/features/customers/types";
import { NEXT_ACTION_KEYS, nextActionOf, type NextActionId } from "@/features/customers2/nextAction";
import type { BookDetail } from "@/features/customers2/types";
import { t } from "~/i18n";
import { StatusBadge } from "~/vaho/data-display";
import { Alert } from "~/vaho/feedback";
import { InfoCard, Stat } from "~/vaho/layout";
import { PanelCard, PanelCardHead, PanelField, type PanelCardTone } from "~/vaho/panel";
import { Heading } from "~/vaho/typography";

import { CONDITION_VOCABULARY, dayAndTime, moneyText, NOTE_KIND_LABEL, rhythmText, shortDay, STAGE_VOCABULARY } from "./customerText";

const NEXT_TONE: Readonly<Record<NextActionId, PanelCardTone>> = {
  blocked: "danger",
  firstVisit: "primary",
  confirm: "warning",
  booked: "success",
  birthday: "primary",
  remind: "warning",
  second: "warning",
  winBack: "danger",
  soon: "info",
  none: "success",
  wait: "info",
};

interface SummaryProps {
  book: BookDetail;
  file: CustomerDetail | undefined;
  nameOf: (id: string | null) => string | null;
  /** Lo que ha pagado, según a quién le toca verlo; `null` si a nadie. */
  paid: { total: number; hint: string } | null;
  /** Las alergias y los medicamentos son parte de los datos de contacto: mismo permiso que en la web. */
  showHealth: boolean;
  currency: string | undefined;
}

/** Lo primero que hace falta saber: si hay algo que cuidar, qué toca ahora y cómo viene. */
export function CustomerSummaryTab({ book: { item, visits }, file, nameOf, paid, showHealth, currency }: SummaryProps) {
  const { state } = item;
  const next = nextActionOf({ row: item, visits, birthdayInDays: file?.birthDate ? daysToBirthday(file.birthDate, new Date()) : null, now: new Date() });
  const health = showHealth ? (file?.notes.filter((note) => note.kind !== "note") ?? []) : [];
  const { nextAppointment } = state;
  const lastCut = file?.lastCut;

  return (
    <View className="gap-4">
      {health.length > 0 ? (
        <Alert tone="warning" title={t("customers.overview.medicalTitle")}>
          {health.map((note) => `${NOTE_KIND_LABEL[note.kind]}: ${note.text}`).join("\n")}
        </Alert>
      ) : null}

      <PanelCard tone={NEXT_TONE[next.id]} testID="siguiente-accion">
        <PanelCardHead eyebrow={t("book.next.title")} title={t(NEXT_ACTION_KEYS[next.id].title)} lead={t(NEXT_ACTION_KEYS[next.id].hint)} />
      </PanelCard>

      <View className="flex-row flex-wrap gap-2">
        {state.stage !== "none" ? <StatusBadge status="neutral" vocabulary={{ neutral: STAGE_VOCABULARY[state.stage] }} /> : null}
        {state.condition ? <StatusBadge status="neutral" vocabulary={{ neutral: CONDITION_VOCABULARY[state.condition.kind] }} /> : null}
      </View>

      <InfoCard title="Cómo viene">
        <View className="flex-row flex-wrap gap-4">
          <Stat icon="calendar" label={t("book.profile.visits")} value={String(state.completedVisits)} hint={state.lastVisitAt ? `La última, el ${shortDay(state.lastVisitAt)}` : "Aún no viene"} />
          <Stat icon="refresh" label={t("customers.overview.frequency")} value={rhythmText(state.rhythmDays)} />
          <Stat icon="warning" label="Faltas" value={String(state.cancellations + state.noShows)} hint={`Canceló ${state.cancellations} · No vino ${state.noShows}`} />
          {paid ? <Stat icon="wallet" label={t("customers.overview.ltv")} value={moneyText(paid.total, currency)} hint={paid.hint} /> : null}
        </View>
      </InfoCard>

      <View className="gap-3">
        <Heading level={3}>Para atenderle</Heading>
        <PanelField
          eyebrow={t("customers.overview.nextAppointment")}
          icon="calendar"
          value={nextAppointment ? dayAndTime(nextAppointment.start) : ""}
          placeholder="Sin cita"
          detail={(nextAppointment && nameOf(nextAppointment.barberId)) ?? undefined}
        />
        <PanelField eyebrow="Su barbero" icon="barberChair" value={nameOf(state.relationship.barberId ?? item.preferredBarberId) ?? ""} placeholder={t("book.act.anyBarber")} />
        <PanelField
          eyebrow={t("book.v2.person.lastCut")}
          icon="scissors"
          value={lastCut ? formulaLine(lastCut.formula) : ""}
          placeholder={t("book.v2.person.noCut")}
          detail={lastCut ? shortDay(lastCut.date) : undefined}
          imageUrl={lastCut?.photos[0]}
        />
      </View>
    </View>
  );
}
