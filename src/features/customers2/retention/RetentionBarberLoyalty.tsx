import * as React from "react";
import { useNavigate } from "react-router";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { DrawerSection } from "@/components/overlays";
import { LoadingRegion, SkeletonList } from "@/components/feedback";
import { useAccess } from "@/features/access";
import { useMoney } from "@/features/calendar/calendarFormat";
import { LOYALTY_PATH } from "@/features/loyalty/loyaltyRoutes";
import { useOpenMomentsQuery, useTouchSummaryQuery } from "../queries";
import { useSatisfactionQuery } from "../satisfaction/satisfactionQueries";
import { isOpen } from "../satisfaction/satisfactionModel";
import { NO_TOUCH_FILTERS } from "../touches";
import type { BarberRow } from "./retentionModel";
import type { Drill } from "./retentionFormat";

const RATING: Intl.NumberFormatOptions = { minimumFractionDigits: 1, maximumFractionDigits: 1 };

const average = (values: readonly number[]): number | null => (values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length);

interface Line {
  key: string;
  label: string;
  value: string;
  hint?: string;
  tone?: "negative" | "brand";
  onClick?: () => void;
}

/**
 * Lo de Fidelización en la cartera del barbero, para que la cartera no se le vaya: cómo lo califican sus clientes
 * frente a la barbería, las malas que esperan atención (la calificación mala es la antesala de irse), cuántos de los
 * suyos tienen hoy un momento abierto —un gracias o un cumpleaños que sirve de excusa para escribirles— y cuántas
 * visitas le trajo Fidelización en el último año.
 */
export function BarberLoyalty({ row, onOpen }: { row: BarberRow; onOpen: (drill: Drill) => void }) {
  const t = useAppT();
  const navigate = useNavigate();
  const formatMoney = useMoney();
  const { formatNumber } = useLocale();
  const access = useAccess();
  const manager = access.role === "owner" || access.role === "admin";
  const satisfaction = useSatisfactionQuery();
  const moments = useOpenMomentsQuery(manager);
  const filters = React.useMemo(() => ({ ...NO_TOUCH_FILTERS, barberId: row.id }), [row.id]);
  const touches = useTouchSummaryQuery(filters);

  const title = t("book.ret.barberPanel.loyalty");
  const hint = t("book.ret.barberPanel.loyaltyHint");
  if (!satisfaction.data || !touches.data) {
    return (
      <DrawerSection icon={Sparkles} tone="brand" title={title} hint={hint}>
        <LoadingRegion>
          <SkeletonList rows={3} avatar={false} />
        </LoadingRegion>
      </DrawerSection>
    );
  }

  const mine = satisfaction.data.items.filter((item) => item.barberId === row.id);
  const rating = average(mine.map((item) => item.rating));
  const shopRating = average(satisfaction.data.items.map((item) => item.rating));
  const pending = mine.filter(isOpen).length;
  const earned = new Set(row.earned);
  const withMoment = (moments.data?.items ?? []).filter((item) => earned.has(item.clientId)).map((item) => item.clientId);
  const brought = touches.data.kinds.reduce((sum, kind) => sum + kind.brought, 0);
  const revenue = touches.data.kinds.reduce((sum, kind) => sum + kind.revenue, 0);

  const lines: Line[] = [
    {
      key: "rating",
      label: t("book.ret.barberPanel.rating"),
      value: rating === null ? "—" : `${formatNumber(rating, RATING)} ★`,
      hint: shopRating === null ? undefined : t("book.ret.barberPanel.shop", { value: formatNumber(shopRating, RATING) }),
      onClick: mine.length > 0 ? () => navigate(`${LOYALTY_PATH.satisfaction}?barbero=${encodeURIComponent(row.id)}`) : undefined,
    },
    {
      key: "pending",
      label: t("book.ret.barberPanel.ratingsPending"),
      value: formatNumber(pending),
      tone: pending > 0 ? "negative" : undefined,
      onClick: pending > 0 ? () => navigate(`${LOYALTY_PATH.satisfaction}?vista=attention&barbero=${encodeURIComponent(row.id)}`) : undefined,
    },
    ...(manager
      ? [
          {
            key: "moments",
            label: t("book.ret.barberPanel.withMoment"),
            value: formatNumber(withMoment.length),
            tone: withMoment.length > 0 ? ("brand" as const) : undefined,
            onClick: withMoment.length > 0 ? () => onOpen({ title: `${t("book.ret.barberPanel.withMoment")} · ${row.name}`, groups: [{ label: t("book.ret.barberPanel.withMoment"), ids: withMoment }] }) : undefined,
          },
        ]
      : []),
    {
      key: "brought",
      label: t("book.ret.barberPanel.brought"),
      value: formatNumber(brought),
      hint: brought > 0 ? formatMoney(revenue) : undefined,
    },
  ];

  return (
    <DrawerSection icon={Sparkles} tone={pending > 0 ? "warning" : "brand"} title={title} hint={hint}>
      <ul className="-mx-2 flex flex-col" data-testid="retention-barber-loyalty">
        {lines.map((line) => {
          const body = (
            <>
              <span className={cn("min-w-0 flex-1 truncate", line.tone === "negative" ? "text-status-negative" : "text-text-secondary")}>{line.label}</span>
              {line.hint && <span className="text-xs tabular-nums text-text-muted">{line.hint}</span>}
              <span className={cn("font-semibold tabular-nums", line.tone === "brand" ? "text-primary" : "text-text-primary")}>{line.value}</span>
            </>
          );
          return (
            <li key={line.key}>
              {line.onClick ? (
                <button
                  type="button"
                  onClick={line.onClick}
                  data-testid={`retention-barber-loyalty-${line.key}`}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {body}
                </button>
              ) : (
                <div className="flex w-full items-center gap-3 px-2 py-2 text-sm">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </DrawerSection>
  );
}
