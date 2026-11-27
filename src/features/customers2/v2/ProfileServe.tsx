import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PanelField, PanelQuestion } from "@/components/panel";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon } from "@/icons";
import { CONDUCT_REASON_KEYS } from "@/features/calendar/types";
import { formulaLine } from "@/features/customers/loyalty";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";
import { barberStatsOf } from "../historyModel";
import type { BookDetail } from "../types";
import { DAY_SLOTS, favoriteSlotOf, serviceStatsOf } from "../visitStats";

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };
const WEEKDAY: Intl.DateTimeFormatOptions = { weekday: "long" };
/** Un lunes cualquiera: de él salen los nombres de los días, en el idioma de quien mira. */
const A_MONDAY = new Date(2024, 0, 1, 12);

/**
 * «Cómo atenderlo»: lo que cambia el trato en la silla. Primero la actitud que reportó el equipo; luego sus gustos,
 * sacados de sus visitas —con quién se corta más, qué pide, cuándo suele venir— y su último corte con la fórmula, para
 * repetirlo. Cada dato es un campo del panel, como en la cita.
 */
export function ProfileServe({ detail, customer, nameOf, now }: { detail: BookDetail; customer: CustomerDetail | undefined; nameOf: (id: string | null) => string | null; now: Date }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const completed = React.useMemo(() => detail.visits.filter((visit) => visit.status === "completed" && new Date(visit.start) <= now), [detail.visits, now]);
  const topBarber = React.useMemo(() => barberStatsOf(detail.visits).filter((row) => row.completed > 0).sort((a, b) => b.completed - a.completed)[0], [detail.visits]);
  const topService = React.useMemo(() => serviceStatsOf(completed)[0], [completed]);
  const favorite = favoriteSlotOf(completed);
  const conduct = customer?.conduct[0];
  const lastCut = customer?.lastCut ?? null;
  const avatarOf = (id: string | null) => detail.barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;
  const weekday = (index: number) => formatDate(new Date(A_MONDAY.getTime() + index * 86_400_000), WEEKDAY);
  const share = (part: number) => `${formatNumber(Math.round((part / Math.max(1, completed.length)) * 100))}%`;

  return (
    <InfoCard title={t("book.v2.person.serveTitle")} description={t("book.v2.person.serveHint")}>
      <div className="flex flex-col gap-4" data-testid="profile-person-serve">
        <PanelQuestion title={t("book.v2.client.toServe")}>
          <PanelField
            eyebrow={t("customers.overview.conduct")}
            value={conduct ? conduct.reasons.map((reason) => t(CONDUCT_REASON_KEYS[reason])).join(" · ") : ""}
            placeholder={t("customers.overview.conductNone")}
            detail={conduct ? [conduct.text, t("calendar.conduct.meta", { by: conduct.by, date: formatDate(new Date(conduct.createdAt), DATE) })].filter(Boolean).join(" — ") : undefined}
            leading={<IconTile size="md" tone={conduct ? "negative" : "neutral"} icon={<ThemaIcon name="flag" />} />}
            testId={conduct ? "customer-conduct" : undefined}
          />
        </PanelQuestion>

        <PanelQuestion title={t("book.v2.person.likes")}>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <PanelField
              eyebrow={t("book.v2.person.usualBarber")}
              value={topBarber ? (nameOf(topBarber.barberId) ?? "") : ""}
              placeholder={t("customers.overview.notSet")}
              detail={topBarber ? t("book.v2.person.ofVisits", { share: share(topBarber.completed) }) : undefined}
              imageUrl={topBarber ? avatarOf(topBarber.barberId) : undefined}
              round
              icon="users"
            />
            <PanelField
              eyebrow={t("book.v2.person.usualService")}
              value={topService?.service ?? ""}
              placeholder={t("customers.overview.notSet")}
              detail={topService ? t("book.v2.person.ofVisits", { share: share(topService.count) }) : undefined}
              icon="scissors"
            />
            <PanelField
              eyebrow={t("book.v2.visits.kpiFavorite")}
              value={favorite ? weekday(favorite.weekday) : ""}
              placeholder={t("customers.overview.notSet")}
              detail={favorite ? t(`book.v2.visits.slot.${DAY_SLOTS[DAY_SLOTS.indexOf(favorite.slot)]}`) : undefined}
              icon="clock"
            />
            <PanelField
              eyebrow={t("book.v2.person.lastCut")}
              value={lastCut ? formulaLine(lastCut.formula) : ""}
              placeholder={t("book.v2.person.noCut")}
              detail={lastCut ? [formatDate(new Date(lastCut.date), DATE), lastCut.barber ?? nameOf(lastCut.barberId)].filter(Boolean).join(" · ") : undefined}
              imageUrl={lastCut?.photos[0]}
              icon="scissors"
            />
          </div>
        </PanelQuestion>
      </div>
    </InfoCard>
  );
}
