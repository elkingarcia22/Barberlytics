import type * as React from "react";
import { useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { DrawerShell } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon } from "@/icons";
import { useMoney } from "@/features/calendar/calendarFormat";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { useBookQuery } from "@/features/customers2/queries";
import { SATISFACTION_PARAM, barberRowsOf, npsGroupOf, summaryOf, type SatisfactionSummary } from "@/features/customers2/satisfaction/satisfactionModel";
import type { SatisfactionReport, SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import type { TouchSummary } from "@/features/customers2/touches";
import { pct } from "@/features/marketing/campaignsModel";
import { LOYALTY_PATH } from "../loyaltyRoutes";
import { KIND_ICON, KIND_KEYS, KIND_PATH } from "./summaryKinds";
import { broughtByKindOf, monthDate, monthKeyOf } from "./summaryModel";

const MONTH_YEAR: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };
const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
/** Cuántas respuestas se listan antes de mandar a Satisfacción. */
const LISTED = 12;
/** Satisfacción, mirando todo lo guardado. */
const WIDE_PERIOD = "180";

/** Lo que abre cada gráfica o cifra del Resumen. */
export type LoyaltyDetail = { kind: "opinionMonth"; month: string } | { kind: "stars" } | { kind: "nps" } | { kind: "brought"; month: string | null };

interface LoyaltyDetailDrawerProps {
  detail: LoyaltyDetail | null;
  report: SatisfactionReport;
  touches: TouchSummary;
  onClose: () => void;
}

/**
 * El detalle de una gráfica del Resumen, como el de Métricas en la ficha: las cifras de lo tocado arriba, lo que hay
 * detrás debajo y, al pie, el camino a la pestaña donde vive todo.
 */
export function LoyaltyDetailDrawer({ detail, report, touches, onClose }: LoyaltyDetailDrawerProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatDate } = useLocale();
  const go = (path: string) => {
    onClose();
    navigate(path);
  };
  const satisfaction = (params: Record<string, string> = {}) => `${LOYALTY_PATH.satisfaction}?${new URLSearchParams({ [SATISFACTION_PARAM.period]: WIDE_PERIOD, ...params })}`;
  const head = !detail
    ? null
    : detail.kind === "opinionMonth"
      ? { title: t("loyalty.detail.opinionMonth", { month: formatDate(monthDate(detail.month), MONTH_YEAR) }), more: t("loyalty.summary.toSatisfaction"), path: satisfaction() }
      : detail.kind === "stars"
        ? { title: t("loyalty.detail.stars"), more: t("loyalty.summary.toSatisfaction"), path: satisfaction() }
        : detail.kind === "nps"
          ? { title: t("loyalty.detail.nps"), more: t("loyalty.detail.seeDetractors"), path: satisfaction({ [SATISFACTION_PARAM.view]: "detractors" }) }
          : { title: detail.month ? t("loyalty.detail.broughtMonth", { month: formatDate(monthDate(detail.month), MONTH_YEAR) }) : t("loyalty.detail.brought"), more: null, path: null };

  return (
    <DrawerShell open={detail !== null} onOpenChange={(open) => !open && onClose()} size="lg" title={head?.title}>
      {detail && head && (
        <div className="flex flex-col gap-stack" data-testid={`loyalty-detail-${detail.kind}`}>
          {detail.kind === "opinionMonth" && <OpinionMonthDetail items={report.items.filter((item) => monthKeyOf(new Date(item.answeredAt)) === detail.month)} />}
          {detail.kind === "stars" && <StarsDetail items={report.items} onBarber={(barberId) => go(satisfaction({ [SATISFACTION_PARAM.barber]: barberId }))} />}
          {detail.kind === "nps" && <NpsDetail items={report.items} />}
          {detail.kind === "brought" && <BroughtDetail touches={touches} month={detail.month} onKind={(kind) => go(KIND_PATH[kind])} />}
          {head.more && head.path && (
            <div className="flex justify-end border-t border-border/60 pt-stack">
              <Button variant="outline" onClick={() => go(head.path as string)} data-testid="loyalty-detail-more">
                {head.more} <ArrowRight />
              </Button>
            </div>
          )}
        </div>
      )}
    </DrawerShell>
  );
}

/** Una lista del detalle con su título encima. */
function ListBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2" aria-label={title}>
      <Text as="h3" size="sm" weight="semibold">
        {title}
      </Text>
      <ListItemGroup>{children}</ListItemGroup>
    </section>
  );
}

/** Las cifras de lo que se abrió, en una fila de casillas. */
function Figures({ summary }: { summary: SatisfactionSummary }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const one = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const cells = [
    { label: t("loyalty.dash.answers"), value: formatNumber(summary.count) },
    { label: t("loyalty.dash.average"), value: summary.average === null ? "—" : `${one(summary.average)} ★` },
    { label: "NPS", value: summary.nps === null ? "—" : `${summary.nps > 0 ? "+" : ""}${formatNumber(summary.nps)}` },
    { label: t("loyalty.detail.low"), value: formatNumber(summary.low) },
  ];
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4" data-testid="loyalty-detail-figures">
      {cells.map((cell) => (
        <div key={cell.label} className="flex flex-col gap-0.5 rounded-xl bg-muted/50 px-3 py-2.5">
          <Text as="dt" size="xs" tone="muted">
            {cell.label}
          </Text>
          <Text as="dd" size="lg" weight="semibold" className="tabular-nums">
            {cell.value}
          </Text>
        </div>
      ))}
    </dl>
  );
}

/** Una respuesta: quién, cuántas estrellas, con quién y lo que escribió. */
function ResponseRow({ item }: { item: SatisfactionResponse }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const group = npsGroupOf(item.nps);
  return (
    <ListItem
      leading={<CustomerAvatar name={item.clientName} avatarUrl={item.avatarUrl} size="sm" />}
      title={
        <span className="flex items-center gap-2">
          <span className="truncate">{item.clientName}</span>
          <span className="shrink-0 text-brand" aria-label={t("loyalty.detail.starsAria", { count: item.rating })}>
            {"★".repeat(item.rating)}
          </span>
        </span>
      }
      description={item.comment || `${item.barberName} · ${item.service}`}
      meta={
        <span className="flex flex-col items-end gap-1">
          {formatDate(new Date(item.answeredAt), DAY)}
          {group === "detractor" && <Badge variant="negative">{t("loyalty.dash.detractors")}</Badge>}
        </span>
      }
    />
  );
}

function OpinionMonthDetail({ items }: { items: readonly SatisfactionResponse[] }) {
  const t = useAppT();
  // Las malas primero: es lo que se viene a mirar.
  const sorted = [...items].sort((a, b) => a.rating - b.rating || Date.parse(b.answeredAt) - Date.parse(a.answeredAt));
  return (
    <>
      <Figures summary={summaryOf(items, 0)} />
      <ListBlock title={t("loyalty.detail.responses")}>
        {sorted.slice(0, LISTED).map((item) => (
          <ResponseRow key={item.id} item={item} />
        ))}
      </ListBlock>
      {sorted.length > LISTED && (
        <Text size="xs" tone="muted">
          {t("loyalty.detail.more", { count: sorted.length - LISTED })}
        </Text>
      )}
    </>
  );
}

/** Cómo califica cada barbero, del mejor promedio al peor; tocar uno abre sus respuestas en Satisfacción. */
function StarsDetail({ items, onBarber }: { items: readonly SatisfactionResponse[]; onBarber: (barberId: string) => void }) {
  const t = useAppT();
  const book = useBookQuery();
  const avatars = new Map((book.data?.barbers ?? []).map((barber) => [barber.id, barber.avatarUrl] as const));
  const { formatNumber } = useLocale();
  const one = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const rows = barberRowsOf(items).sort((a, b) => (b.average ?? 0) - (a.average ?? 0));
  return (
    <>
      <Figures summary={summaryOf(items, 0)} />
      <ListBlock title={t("loyalty.detail.byBarber")}>
        {rows.map((row) => (
          <ListItem
            key={row.barberId ?? row.name}
            leading={<CustomerAvatar name={row.name} avatarUrl={avatars.get(row.barberId ?? "") ?? null} size="sm" />}
            title={row.name}
            description={t("loyalty.detail.barberLine", { count: formatNumber(row.count), open: formatNumber(row.open) })}
            onClick={row.barberId ? () => onBarber(row.barberId as string) : undefined}
            data-testid={`loyalty-detail-barber-${row.barberId ?? "none"}`}
            meta={
              <Text as="span" weight="semibold" className="tabular-nums">
                {row.average === null ? "—" : `${one(row.average)} ★`}
              </Text>
            }
          />
        ))}
      </ListBlock>
    </>
  );
}

/** Los tres grupos del NPS y lo último que escribieron los detractores. */
function NpsDetail({ items }: { items: readonly SatisfactionResponse[] }) {
  const t = useAppT();
  const detractors = items.filter((item) => npsGroupOf(item.nps) === "detractor").sort((a, b) => Date.parse(b.answeredAt) - Date.parse(a.answeredAt));
  return (
    <>
      <Figures summary={summaryOf(items, 0)} />
      <ListBlock title={t("loyalty.detail.lastDetractors")}>
        {detractors.slice(0, LISTED).map((item) => (
          <ResponseRow key={item.id} item={item} />
        ))}
      </ListBlock>
      {detractors.length === 0 && (
        <Text size="sm" tone="muted">
          {t("loyalty.detail.noDetractors")}
        </Text>
      )}
    </>
  );
}

/** Lo que trajo cada cosa (en el año o en un mes): cuántas visitas, qué parte y, en el año, cuánto convierte y deja. */
function BroughtDetail({ touches, month, onKind }: { touches: TouchSummary; month: string | null; onKind: (kind: keyof typeof KIND_PATH) => void }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const formatMoney = useMoney();
  const rows = broughtByKindOf(touches, month);
  const total = rows.reduce((sum, row) => sum + row.brought, 0);
  const revenue = month === null ? rows.reduce((sum, row) => sum + (row.revenue ?? 0), 0) : touches.monthly.find((row) => row.month === month)?.revenue ?? 0;
  return (
    <>
      <dl className="grid grid-cols-2 gap-2" data-testid="loyalty-detail-figures">
        <div className="flex flex-col gap-0.5 rounded-xl bg-muted/50 px-3 py-2.5">
          <Text as="dt" size="xs" tone="muted">
            {t("loyalty.detail.visits")}
          </Text>
          <Text as="dd" size="lg" weight="semibold" className="tabular-nums">
            {formatNumber(total)}
          </Text>
        </div>
        <div className="flex flex-col gap-0.5 rounded-xl bg-muted/50 px-3 py-2.5">
          <Text as="dt" size="xs" tone="muted">
            {t("loyalty.detail.revenue")}
          </Text>
          <Text as="dd" size="lg" weight="semibold" className="tabular-nums">
            {formatMoney(revenue)}
          </Text>
        </div>
      </dl>
      <ListBlock title={t("loyalty.detail.byKind")}>
        {rows.map((row) => (
          <ListItem
            key={row.kind}
            leading={<IconTile icon={<ThemaIcon name={KIND_ICON[row.kind]} />} />}
            title={t(KIND_KEYS[row.kind])}
            description={
              row.touches === null
                ? t("loyalty.detail.kindMonth", { count: formatNumber(row.brought) })
                : t("loyalty.detail.kindYear", { count: formatNumber(row.brought), touches: formatNumber(row.touches), pct: pct(row.brought, row.touches), revenue: formatMoney(row.revenue ?? 0) })
            }
            meta={`${pct(row.brought, total)}%`}
            onClick={() => onKind(row.kind)}
            data-testid={`loyalty-detail-kind-${row.kind}`}
          />
        ))}
      </ListBlock>
    </>
  );
}
