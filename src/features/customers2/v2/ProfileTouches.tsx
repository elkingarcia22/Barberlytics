import * as React from "react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { InfoCard } from "@/features/team/teamShared";
import { REASON_KEYS } from "../bookModel";
import { FOLLOW_UP_ACTION_KEYS } from "../followUpModel";
import { useClientTouchesQuery } from "../queries";
import { promoAnswerOf, touchLogOf, type PromoResponse, type TouchKind, type TouchLogRow, type TouchOutcome, type AttributableVisit } from "../touches";
import { PROMO_ANSWER_KEYS } from "../touchesLabels";

/** Cuántas filas se ven antes de «Ver todo». */
const FIRST_ROWS = 6;
const KINDS: readonly TouchKind[] = ["campaign", "moment", "followUp"];
const KIND_KEYS: Readonly<Record<TouchKind, AppMessageKey>> = { campaign: "book.touches.kind.campaign", moment: "book.touches.kind.moment", followUp: "book.touches.kind.followUp" };
const OUTCOME_VARIANT: Readonly<Record<TouchOutcome, "positive" | "neutral" | "outline">> = { brought: "positive", pending: "neutral", none: "outline" };

export interface ProfileTouchesProps {
  clientId: string;
  visits: readonly (AttributableVisit & { start: string })[];
  promo: PromoResponse | null;
  now: Date;
  /** Abre el detalle de la visita que trajo un toque. */
  onOpenVisit: (visitId: string) => void;
}

/**
 * «Lo que le mandamos y lo que hizo» (docs/FIDELIZACION.md): cada campaña, momento y seguimiento que le llegó en el
 * último año y si lo trajo, con la misma regla que la marca de Visitas. Arriba, si responde a las promociones.
 */
export function ProfileTouches({ clientId, visits, promo, now, onOpenVisit }: ProfileTouchesProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const touches = useClientTouchesQuery(clientId);
  const [all, setAll] = React.useState(false);
  const log = React.useMemo(() => (touches.data ? touchLogOf(visits, touches.data.touches, now) : null), [touches.data, visits, now]);
  const answer = promoAnswerOf(promo);

  if (!log) return <Skeleton className="h-48 w-full rounded-2xl" />;
  const rows = all ? log.rows : log.rows.slice(0, FIRST_ROWS);
  return (
    <InfoCard
      title={t("book.touches.title")}
      description={log.rows.length === 0 ? t("book.touches.none") : t("book.touches.summary", { brought: formatNumber(log.brought), decided: formatNumber(log.decided) })}
      actions={answer ? <Badge variant={answer === "responds" ? "positive" : "warning"}>{t(PROMO_ANSWER_KEYS[answer])}</Badge> : undefined}
    >
      {log.rows.length > 0 && (
        <div className="flex flex-col gap-4" data-testid="profile-touches">
          <dl className="grid grid-cols-3 gap-2">
            {KINDS.map((kind) => (
              <div key={kind} className="rounded-xl bg-muted/40 px-3 py-2">
                <dt>
                  <Text as="span" size="xs" tone="muted">
                    {t(KIND_KEYS[kind])}
                  </Text>
                </dt>
                <dd className="tabular-nums">
                  <Text as="span" weight="semibold">
                    {formatNumber(log.byKind[kind].brought)}
                  </Text>
                  <Text as="span" size="xs" tone="muted">
                    {" "}
                    {t("book.touches.ofSent", { count: formatNumber(log.byKind[kind].sent) })}
                  </Text>
                </dd>
              </div>
            ))}
          </dl>
          <ul className="flex flex-col">
            {rows.map((row) => (
              <TouchRow key={row.touch.id} row={row} onOpenVisit={onOpenVisit} visits={visits} />
            ))}
          </ul>
          {log.rows.length > FIRST_ROWS && (
            <Button variant="ghost" size="sm" className="self-start" onClick={() => setAll((value) => !value)}>
              {all ? t("book.touches.less") : t("book.touches.all", { count: log.rows.length })}
            </Button>
          )}
        </div>
      )}
    </InfoCard>
  );
}

function TouchRow({ row, visits, onOpenVisit }: { row: TouchLogRow; visits: ProfileTouchesProps["visits"]; onOpenVisit: (visitId: string) => void }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const { touch } = row;
  const short = (iso: string) => formatDate(new Date(iso), { day: "numeric", month: "short" });
  const what = touch.kind === "campaign" ? t("book.touches.campaign", { name: touch.campaignName ?? "—" }) : touch.reason ? t(REASON_KEYS[touch.reason]) : t(KIND_KEYS[touch.kind]);
  const extra = touch.couponCode ? t("book.brought.coupon", { code: touch.couponCode }) : touch.action ? t(FOLLOW_UP_ACTION_KEYS[touch.action]) : null;
  const visit = row.visitId ? visits.find((item) => item.id === row.visitId) : undefined;
  const outcome = row.outcome === "brought" && visit ? t("book.touches.came", { date: short(visit.start) }) : t(row.outcome === "pending" ? "book.touches.pending" : "book.touches.noVisit");
  return (
    <li className="flex items-center gap-3 border-b border-border/60 py-2.5 last:border-b-0" data-testid="profile-touch">
      <Text as="span" size="xs" tone="muted" className="w-14 shrink-0 tabular-nums">
        {short(touch.at)}
      </Text>
      <span className="flex min-w-0 flex-1 flex-col">
        <Text as="span" size="sm" weight="medium" className="truncate">
          {what}
        </Text>
        <Text as="span" size="xs" tone="muted" className="truncate">
          {[t(KIND_KEYS[touch.kind]), extra, touch.auto ? t("book.touches.auto") : null].filter(Boolean).join(" · ")}
        </Text>
      </span>
      {visit ? (
        <button type="button" onClick={() => onOpenVisit(visit.id)} className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Badge variant={OUTCOME_VARIANT[row.outcome]}>{outcome}</Badge>
        </button>
      ) : (
        <Badge variant={OUTCOME_VARIANT[row.outcome]} className="shrink-0">
          {outcome}
        </Badge>
      )}
    </li>
  );
}
