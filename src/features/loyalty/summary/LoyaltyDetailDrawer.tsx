import * as React from "react";
import { useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ListItem } from "@/components/data-display/ListItem";
import { PanelCard, PanelCardHead } from "@/components/panel";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon } from "@/icons";
import { useMoney } from "@/features/calendar/calendarFormat";
import { SatisfactionDrawer, type SatisfactionDrawerPage } from "@/features/customers2/satisfaction/SatisfactionDrawer";
import type { ClientSatisfaction } from "@/features/customers2/satisfaction/clientSatisfaction";
import { SATISFACTION_PARAM } from "@/features/customers2/satisfaction/satisfactionModel";
import type { SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import type { TouchSummary } from "@/features/customers2/touches";
import { pct } from "@/features/marketing/campaignsModel";
import { ClientsDetail, ListBlock, NpsDetail, OpinionMonthDetail, SentimentDetail, StarsDetail, type OpenInside } from "./OpinionDetails";
import { KIND_ICON, KIND_KEYS, KIND_PATH } from "./summaryKinds";
import { broughtByKindOf, monthDate, monthKeyOf } from "./summaryModel";

const MONTH_YEAR: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };

/** Lo que abre cada gráfica o cifra del Resumen. */
export type LoyaltyDetail = { kind: "opinionMonth"; month: string } | { kind: "stars" } | { kind: "nps" } | { kind: "sentiment" } | { kind: "clients"; ids?: readonly string[] } | { kind: "brought"; month: string | null };

interface LoyaltyDetailDrawerProps {
  detail: LoyaltyDetail | null;
  /** Las respuestas que se ven en el tablero, con sus filtros. */
  items: readonly SatisfactionResponse[];
  /** Los clientes que las dieron, como en la tarjeta de la clientela. */
  clients: readonly ClientSatisfaction[];
  /** Todas las de la sede: al entrar a un cliente se ve su historial completo, sin los filtros del tablero. */
  history: readonly SatisfactionResponse[];
  touches: TouchSummary;
  /** El enlace a Satisfacción con los filtros del tablero y lo que se añada. */
  linkTo: (params?: Record<string, string>) => string;
  readOnly: boolean;
  respondHours: number;
  onClose: () => void;
}

/**
 * El detalle de una gráfica del Resumen: las cifras de lo tocado arriba, lo que hay detrás debajo y, al pie, el camino a
 * la pestaña donde vive todo. Es el cajón de Satisfacción: de una respuesta o un cliente se entra a su página y se
 * vuelve, sin abrir otro encima.
 */
export function LoyaltyDetailDrawer({ detail, items, clients, history, touches, linkTo, readOnly, respondHours, onClose }: LoyaltyDetailDrawerProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatDate } = useLocale();
  const [stack, setStack] = React.useState<SatisfactionDrawerPage[]>([]);
  // Un punto del mapa con un solo cliente abre directo su página; «Volver» lleva a la lista.
  const [seen, setSeen] = React.useState(detail);
  // La pestaña vive aquí y no en el detalle: al volver de un cliente se sigue donde se estaba.
  const [tab, setTab] = React.useState<string | null>(null);
  if (seen !== detail) {
    setSeen(detail);
    setTab(null);
    setStack(detail?.kind === "clients" && detail.ids?.length === 1 ? [{ kind: "client", id: detail.ids[0] }] : []);
  }
  const go = (path: string) => {
    setStack([]);
    onClose();
    navigate(path);
  };
  const inside: OpenInside = { onResponse: (item) => setStack([{ kind: "response", id: item.id }]), onClient: (id) => setStack([{ kind: "client", id }]) };

  const tabs = { tab, onTab: setTab };
  const groups = { onBarber: (id: string) => go(linkTo({ [SATISFACTION_PARAM.barber]: id })), onService: (service: string) => go(linkTo({ [SATISFACTION_PARAM.service]: service })) };

  const pageOf = (shown: LoyaltyDetail): { title: string; body: React.ReactNode; more?: { label: string; path: string } } => {
    const all = { label: t("loyalty.summary.toSatisfaction"), path: linkTo() };
    switch (shown.kind) {
      case "opinionMonth": {
        const start = monthDate(shown.month);
        const before = monthKeyOf(new Date(start.getFullYear(), start.getMonth() - 1, 1));
        const inMonth = (key: string) => items.filter((item) => monthKeyOf(new Date(item.answeredAt)) === key);
        return { title: t("loyalty.detail.opinionMonth", { month: formatDate(start, MONTH_YEAR) }), body: <OpinionMonthDetail items={inMonth(shown.month)} previous={inMonth(before)} {...inside} {...groups} {...tabs} />, more: all };
      }
      case "stars":
        return {
          title: t("loyalty.detail.stars"),
          body: <StarsDetail items={items} {...inside} {...groups} {...tabs} />,
          more: all,
        };
      case "nps":
        return { title: t("loyalty.detail.nps"), body: <NpsDetail items={items} {...inside} {...tabs} />, more: { label: t("loyalty.detail.seeDetractors"), path: linkTo({ [SATISFACTION_PARAM.view]: "detractors" }) } };
      case "sentiment":
        return { title: t("loyalty.health.sentimentTitle"), body: <SentimentDetail items={items} {...inside} {...tabs} onTheme={(theme) => go(linkTo({ [SATISFACTION_PARAM.theme]: theme }))} />, more: all };
      case "clients": {
        // Varios en el mismo punto: solo ellos. Uno solo ya se abrió encima, y detrás queda toda la lista.
        const ids = shown.ids && shown.ids.length > 1 ? new Set(shown.ids) : null;
        return { title: t("loyalty.health.title"), body: <ClientsDetail rows={ids ? clients.filter((row) => ids.has(row.clientId)) : clients} samePoint={ids !== null} {...inside} {...tabs} />, more: all };
      }
      case "brought":
        return {
          title: shown.month ? t("loyalty.detail.broughtMonth", { month: formatDate(monthDate(shown.month), MONTH_YEAR) }) : t("loyalty.detail.brought"),
          body: <BroughtDetail touches={touches} month={shown.month} onKind={(kind) => go(KIND_PATH[kind])} />,
        };
    }
  };
  const page = detail ? pageOf(detail) : null;
  const more = page?.more;

  return (
    <SatisfactionDrawer
      stack={stack}
      items={history}
      onNavigate={setStack}
      readOnly={readOnly}
      respondHours={respondHours}
      onClose={onClose}
      root={
        page && detail
          ? {
              title: page.title,
              body: (
                <div className="flex flex-col gap-section" data-testid={`loyalty-detail-${detail.kind}`}>
                  {page.body}
                </div>
              ),
              // Siempre a la vista, como «Ver ficha» en el cliente, y no al final de la lista.
              actions: more ? (
                <Button variant="outline" onClick={() => go(more.path)} data-testid="loyalty-detail-more">
                  {more.label} <ArrowRight />
                </Button>
              ) : undefined,
            }
          : null
      }
    />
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
      <PanelCard testId="loyalty-detail-figures">
        <PanelCardHead
          eyebrow={t("loyalty.detail.visits")}
          title={<span className="font-display text-2xl font-semibold tabular-nums">{formatNumber(total)}</span>}
          aside={
            <span className="flex flex-col items-end gap-1">
              <Text as="span" size="xs" tone="muted">
                {t("loyalty.detail.revenue")}
              </Text>
              <Text as="span" weight="semibold" className="tabular-nums">
                {formatMoney(revenue)}
              </Text>
            </span>
          }
        />
      </PanelCard>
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
