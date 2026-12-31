import { useNavigate } from "react-router";
import { ArrowRightLeft } from "@/icons/glyphs/ArrowRightLeft";
import { Send } from "@/icons/glyphs/Send";
import { UserMinus } from "@/icons/glyphs/UserMinus";
import { UserX } from "@/icons/glyphs/UserX";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { useLocale } from "@/i18n";
import { MetricSummary } from "@/components/blocks";
import { MetricRing } from "@/components/charts";
import { AttentionCenter } from "@/components/feedback";
import { useMoney } from "@/features/calendar/calendarFormat";
import { CustomerAvatar } from "@/features/customers/customersShared";
import type { BarberRow } from "./retentionModel";
import { usePercent } from "./retentionFormat";


export interface BarberOverviewProps {
  rows: readonly BarberRow[];
  /** De los nuevos de toda la barbería, qué parte volvió con el mismo barbero (0–100); `null` sin nuevos. */
  shopKeep: number | null;
  onBarber: (id: string) => void;
  /** Filtra la tabla: los que tienen clientes alejándose, o los que retienen menos nuevos que la barbería. */
  onFilter: (filter: "atRisk" | "keep") => void;
}

const shareOf = (part: number, total: number): number => (total === 0 ? 0 : Math.round((part / total) * 1000) / 10);

/**
 * Lo de arriba de «Por barbero», como en la Lista: tres cifras de la barbería (los nuevos que vuelven con su barbero,
 * la cartera que sigue viniendo y cuántos se cambian de barbero) y «Por atender», con los barberos que piden una
 * mirada: a quien se le van con otro, a quien le vuelven menos nuevos y a quien se le alejan clientes.
 */
export function BarberOverview({ rows, shopKeep, onBarber, onFilter }: BarberOverviewProps) {
  const compact = useCompactViewport();
  return (
    <>
      {!compact && <BarberNumbers rows={rows} shopKeep={shopKeep} />}
      <BarberAttention rows={rows} shopKeep={shopKeep} onBarber={onBarber} onFilter={onFilter} />
      {compact && <BarberNumbers rows={rows} shopKeep={shopKeep} />}
    </>
  );
}

function BarberNumbers({ rows, shopKeep }: Pick<BarberOverviewProps, "rows" | "shopKeep">) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const percent = usePercent();
  const firstTimers = rows.reduce((sum, row) => sum + row.firstTimers, 0);
  const kept = rows.reduce((sum, row) => sum + row.keptFirstTimers, 0);
  const earned = rows.reduce((sum, row) => sum + row.earned.length, 0);
  const steady = rows.reduce((sum, row) => sum + row.earned.length - row.atRisk.length - row.lost.length, 0);
  const left = rows.reduce((sum, row) => sum + row.left, 0);
  const keep = shopKeep ?? 0;
  return (
    <MetricSummary
      phone="none"
      label={t("book.ret.barbers.ov.aria")}
      testId="barber-numbers"
      items={[
        {
          label: t("book.ret.barbers.ov.keep"),
          value: percent(shopKeep),
          caption: t("book.ret.barbers.ov.keepCaption", { kept: formatNumber(kept), total: formatNumber(firstTimers) }),
          hint: t("book.ret.barbers.ov.keepHint"),
          tone: "brand",
          icon: "users",
          chart: <MetricRing value={keep} ariaLabel={`${t("book.ret.barbers.ov.keep")}: ${percent(shopKeep)}`} />,
        },
        {
          label: t("book.ret.barbers.ov.steady"),
          value: percent(shareOf(steady, earned)),
          caption: t("book.ret.barbers.ov.steadyCaption", { steady: formatNumber(steady), total: formatNumber(earned) }),
          hint: t("book.ret.barbers.ov.steadyHint"),
          tone: "positive",
          icon: "calendar",
        },
        {
          label: t("book.ret.barbers.ov.switched"),
          value: formatNumber(left),
          caption: t("book.ret.barbers.ov.switchedCaption", { share: percent(shareOf(left, left + earned)) }),
          hint: t("book.ret.barbers.ov.switchedHint"),
          tone: "warning",
          icon: "refresh",
        },
      ]}
    />
  );
}

function BarberAttention({ rows, shopKeep, onBarber, onFilter }: BarberOverviewProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const formatMoney = useMoney();
  const percent = usePercent();
  const { formatNumber } = useLocale();
  const avatar = (row: BarberRow) => <CustomerAvatar name={row.name} avatarUrl={row.avatarUrl} size="sm" />;
  const switching = rows.filter((row) => row.switchWarn);
  const keepLow = shopKeep === null ? [] : rows.filter((row) => row.keepRate !== null && row.keepRate < shopKeep);
  const drifting = rows.filter((row) => row.atRisk.length > 0);
  return (
    <AttentionCenter
      className="shrink-0 max-sm:order-first"
      label={t("book.ret.barbers.ov.attention")}
      calmTitle={t("book.ret.barbers.ov.calmTitle")}
      calmDetail={t("book.ret.barbers.ov.calmDetail")}
      topics={[
        {
          id: "switching",
          icon: ArrowRightLeft,
          label: t("book.ret.barbers.ov.switching"),
          hint: t("book.ret.barbers.ov.switchingHint"),
          count: switching.length,
          tone: "negative",
          cases: switching.map((row) => ({
            id: row.id,
            title: row.name,
            leading: avatar(row),
            description: t("book.ret.barbers.ov.switchingCase", { count: formatNumber(row.left), share: percent(row.leftShare) }),
            onView: () => onBarber(row.id),
          })),
        },
        {
          id: "keepLow",
          icon: UserX,
          label: t("book.ret.barbers.ov.keepLow"),
          hint: t("book.ret.barbers.ov.keepLowHint"),
          count: keepLow.length,
          tone: "warning",
          action: { label: t("book.ret.barbers.ov.seeInTable"), onSelect: () => onFilter("keep") },
          cases: keepLow.map((row) => ({
            id: row.id,
            title: row.name,
            leading: avatar(row),
            description: t("book.ret.barbers.ov.keepLowCase", { keep: percent(row.keepRate), shop: percent(shopKeep) }),
            onView: () => onBarber(row.id),
          })),
        },
        {
          id: "drifting",
          icon: UserMinus,
          label: t("book.ret.barbers.ov.drifting"),
          hint: t("book.ret.barbers.ov.driftingHint"),
          count: drifting.length,
          tone: "warning",
          action: { label: t("book.ret.barbers.ov.seeInTable"), onSelect: () => onFilter("atRisk") },
          cases: drifting.map((row) => ({
            id: row.id,
            title: row.name,
            leading: avatar(row),
            description: t("book.ret.barbers.ov.driftingCase", { count: formatNumber(row.atRisk.length), amount: formatMoney(row.atRiskValue) }),
            action: { label: t("book.ret.barbers.ov.followUp"), icon: <Send />, onSelect: () => navigate(`/clientes/seguimiento?responsable=${row.id}`) },
            onView: () => onBarber(row.id),
          })),
        },
      ]}
      data-testid="barber-attention"
    />
  );
}
