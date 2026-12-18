import * as React from "react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { MetricCard, MetricRing } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { DetailDrawer, type DetailSubpage } from "@/components/blocks";
import { Badge } from "@/components/ui/badge";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon, type IconName } from "@/icons";
import { REASON_KEYS } from "../bookModel";
import { FOLLOW_UP_ACTION_KEYS } from "../followUpModel";
import { useClientTouchesQuery } from "../queries";
import { promoAnswerOf, touchLogOf, type PromoResponse, type TouchKind, type TouchLog, type TouchLogRow, type TouchOutcome, type AttributableVisit } from "../touches";
import { PROMO_ANSWER_KEYS } from "../touchesLabels";
import { OpenTile } from "./profileActions";
import { StatusBadge } from "@/components/data-display";

const KINDS: readonly TouchKind[] = ["campaign", "moment", "followUp"];
const KIND_KEYS: Readonly<Record<TouchKind, AppMessageKey>> = { campaign: "book.touches.kind.campaign", moment: "book.touches.kind.moment", followUp: "book.touches.kind.followUp" };
const KIND_ICONS: Readonly<Record<TouchKind, IconName>> = { campaign: "target", moment: "star", followUp: "phone" };
const OUTCOME_VARIANT: Readonly<Record<TouchOutcome, "positive" | "neutral" | "outline">> = { brought: "positive", pending: "neutral", none: "outline" };
const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

/** Qué muestra el cajón: todo lo que le llegó o solo una clase. */
type TouchFilter = TouchKind | "all";
type TouchVisits = readonly (AttributableVisit & { start: string })[];

export interface ProfileTouchesProps {
  clientId: string;
  visits: TouchVisits;
  now: Date;
  /** El detalle de la visita que trajo un toque: una página del mismo cajón. */
  visitPageOf: (visitId: string, onBack: () => void) => DetailSubpage | null;
}

/**
 * «Lo que le mandamos y lo que hizo» (docs/FIDELIZACION.md): una tarjeta por clase —campañas, momentos y
 * seguimiento— con cuántas veces lo trajo en el último año, con la misma regla que la marca de Visitas. Tocar una abre
 * el cajón con cada toque y lo que hizo, como el resto de cifras de Métricas.
 */
export function ProfileTouches({ clientId, visits, now, visitPageOf }: ProfileTouchesProps) {
  const t = useAppT();
  const touches = useClientTouchesQuery(clientId);
  const [open, setOpen] = React.useState<TouchFilter | null>(null);
  const log = React.useMemo(() => (touches.data ? touchLogOf(visits, touches.data.touches, now) : null), [touches.data, visits, now]);

  if (!log)
    return (
      <div className="grid grid-cols-1 gap-stack sm:grid-cols-3" data-testid="profile-touches-loading">
        {KINDS.map((kind) => (
          <MetricCard key={kind} loading label={t(KIND_KEYS[kind])} value="" icon={KIND_ICONS[kind]} />
        ))}
      </div>
    );
  return (
    <>
      <div className="grid grid-cols-1 gap-stack sm:grid-cols-3" data-testid="profile-touches">
        {KINDS.map((kind) => (
          <TouchKindCard key={kind} kind={kind} log={log} onOpen={() => setOpen(kind)} />
        ))}
      </div>
      <TouchesDrawer log={log} filter={open} onFilter={setOpen} visits={visits} visitPageOf={visitPageOf} />
    </>
  );
}

/** Si responde a las promociones, junto al título de la sección. */
export function PromoAnswerBadge({ promo }: { promo: PromoResponse | null }) {
  const t = useAppT();
  const answer = promoAnswerOf(promo);
  if (!answer) return null;
  return <Badge variant={answer === "responds" ? "positive" : "warning"}>{t(PROMO_ANSWER_KEYS[answer])}</Badge>;
}

/** Una clase de toque: cuántos lo trajeron de los que le llegaron, en número y en anillo, y cuándo fue el último. */
function TouchKindCard({ kind, log, onOpen }: { kind: TouchKind; log: TouchLog; onOpen: () => void }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const { sent, brought } = log.byKind[kind];
  const rows = log.rows.filter((row) => row.touch.kind === kind);
  const decided = rows.filter((row) => row.outcome !== "pending").length;
  const rate = decided > 0 ? Math.round((brought / decided) * 100) : null;
  const latest = rows[0];
  const label = t(KIND_KEYS[kind]);
  const date = latest ? formatDate(new Date(latest.touch.at), SHORT) : "";
  const card = (
    <MetricCard
      label={label}
      value={sent === 0 ? "—" : `${formatNumber(brought)} ${t("book.touches.ofSent", { count: formatNumber(sent) })}`}
      caption={!latest ? t("book.touches.cardNone") : latest.outcome === "pending" ? t("book.touches.cardPending", { date }) : t("book.touches.cardCaption", { date })}
      hint={t("book.touches.cardHint")}
      icon={KIND_ICONS[kind]}
      chart={rate === null ? undefined : <MetricRing value={rate} label={`${formatNumber(rate)}%`} ariaLabel={t("book.touches.cardAria", { label, rate: formatNumber(rate) })} />}
    />
  );
  /* Sin nada que mostrar, la tarjeta no abre un cajón vacío. */
  if (sent === 0) return <div data-testid={`profile-touches-${kind}`}>{card}</div>;
  return (
    <OpenTile label={`${t("book.act.seeDetail")}: ${label}`} onOpen={onOpen} testId={`profile-touches-${kind}`}>
      {card}
    </OpenTile>
  );
}

/** El detalle: cada toque del último año, del más nuevo al más viejo, con lo que hizo; filtra por clase. */
function TouchesDrawer({ log, filter, onFilter, visits, visitPageOf }: { log: TouchLog; filter: TouchFilter | null; onFilter: (filter: TouchFilter | null) => void; visits: TouchVisits; visitPageOf: ProfileTouchesProps["visitPageOf"] }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const [visitId, setVisitId] = React.useState<string | null>(null);
  const tabOf = (id: TouchFilter, label: string, rows: readonly TouchLogRow[]) => ({
    id,
    label,
    count: rows.length,
    body: (
      <ListItemGroup>
        {rows.map((row) => (
          <TouchRow key={row.touch.id} row={row} visits={visits} onOpenVisit={setVisitId} />
        ))}
      </ListItemGroup>
    ),
  });
  return (
    <DetailDrawer
      open={filter !== null}
      onClose={() => {
        setVisitId(null);
        onFilter(null);
      }}
      title={t("book.touches.section")}
      description={t("book.touches.summary", { brought: formatNumber(log.brought), decided: formatNumber(log.decided) })}
      tabs={[tabOf("all", t("book.stage.all"), log.rows), ...KINDS.map((kind) => tabOf(kind, t(KIND_KEYS[kind]), log.rows.filter((row) => row.touch.kind === kind)))]}
      tab={filter}
      onTabChange={(next) => onFilter(next as TouchFilter)}
      empty={t("book.touches.none")}
      subpage={visitId ? visitPageOf(visitId, () => setVisitId(null)) : null}
      testId="profile-touches-detail"
    />
  );
}

/** Un toque: qué fue, con qué (cupón o acción) y si lo trajo; si lo trajo, tocarlo abre esa visita. */
export function TouchRow({ row, visits, onOpenVisit }: { row: TouchLogRow; visits: TouchVisits; onOpenVisit?: (visitId: string) => void }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const { touch } = row;
  const short = (iso: string) => formatDate(new Date(iso), SHORT);
  const what = touch.kind === "campaign" ? t("book.touches.campaign", { name: touch.campaignName ?? "—" }) : touch.reason ? t(REASON_KEYS[touch.reason]) : t(KIND_KEYS[touch.kind]);
  const extra = touch.couponCode ? t("book.brought.coupon", { code: touch.couponCode }) : touch.action ? t(FOLLOW_UP_ACTION_KEYS[touch.action]) : null;
  const visit = row.visitId ? visits.find((item) => item.id === row.visitId) : undefined;
  const outcome = row.outcome === "brought" && visit ? t("book.touches.came", { date: short(visit.start) }) : t(row.outcome === "pending" ? "book.touches.pending" : "book.touches.noVisit");
  return (
    <ListItem
      data-testid="profile-touch"
      leading={<IconTile size="md" tone={row.outcome === "brought" ? "positive" : "neutral"} icon={<ThemaIcon name={KIND_ICONS[touch.kind]} />} />}
      title={what}
      description={[short(touch.at), t(KIND_KEYS[touch.kind]), extra, touch.auto ? t("book.touches.auto") : null].filter(Boolean).join(" · ")}
      actions={<StatusBadge vocabulary={OUTCOME_VARIANT} status={row.outcome} label={outcome} />}
      onClick={visit && onOpenVisit ? () => onOpenVisit(visit.id) : undefined}
    />
  );
}
