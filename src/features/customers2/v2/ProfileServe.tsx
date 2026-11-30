import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PanelField } from "@/components/panel";
import { InfoCard } from "@/features/team/teamShared";
import { barberStatsOf } from "../historyModel";
import type { BookDetail } from "../types";
import { DAY_SLOTS, favoriteSlotOf, serviceStatsOf } from "../visitStats";
import { EmptyLine, FieldAction } from "./profileActions";
import { useProfileActions } from "./profileActionsModel";

const WEEKDAY: Intl.DateTimeFormatOptions = { weekday: "long" };
/** Un lunes cualquiera: de él salen los nombres de los días, en el idioma de quien mira. */
const A_MONDAY = new Date(2024, 0, 1, 12);

/**
 * «Sus gustos» del Perfil, sacados de sus visitas: con quién se corta más, qué pide y cuándo suele venir. La actitud y
 * su último corte no van aquí: los trae «Para atenderlo» en el Resumen (y la actitud entera, su historial, más abajo).
 */
export function ProfileServe({ detail, nameOf, now }: { detail: BookDetail; nameOf: (id: string | null) => string | null; now: Date }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const completed = React.useMemo(() => detail.visits.filter((visit) => visit.status === "completed" && new Date(visit.start) <= now), [detail.visits, now]);
  const topBarber = React.useMemo(() => barberStatsOf(detail.visits).filter((row) => row.completed > 0).sort((a, b) => b.completed - a.completed)[0], [detail.visits]);
  const topService = React.useMemo(() => serviceStatsOf(completed)[0], [completed]);
  const favorite = favoriteSlotOf(completed);
  const avatarOf = (id: string | null) => detail.barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;
  const weekday = (index: number) => formatDate(new Date(A_MONDAY.getTime() + index * 86_400_000), WEEKDAY);
  const share = (part: number) => `${formatNumber(Math.round((part / Math.max(1, completed.length)) * 100))}%`;
  const act = useProfileActions();
  if (completed.length === 0) {
    return (
      <InfoCard title={t("book.v2.person.likes")} description={t("book.v2.person.likesHint")}>
        <EmptyLine text={t("book.act.noVisits")} action={<FieldAction kind="add" label={t("book.act.book")} onClick={act.book} testId="profile-likes-book" />} />
      </InfoCard>
    );
  }

  return (
    <InfoCard title={t("book.v2.person.likes")} description={t("book.v2.person.likesHint")}>
      <div className="flex flex-col gap-2" data-testid="profile-person-serve">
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
      </div>
    </InfoCard>
  );
}
