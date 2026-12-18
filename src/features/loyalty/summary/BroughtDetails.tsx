import * as React from "react";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { DistributionBar } from "@/components/charts";
import { ListItem } from "@/components/data-display/ListItem";
import { PanelCard, PanelCardHead } from "@/components/panel";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { useMoney } from "@/features/calendar/calendarFormat";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { REASON_KEYS, STAGES, STAGE_KEYS } from "@/features/customers2/bookModel";
import type { TouchSummary, TouchedClient } from "@/features/customers2/touches";
import { pct } from "@/features/marketing/campaignsModel";
import { DetailTabs, type DetailTab } from "@/components/blocks";
import { Rows, type DetailTabState } from "./OpinionDetails";
import { KIND_TAB_KEYS } from "./summaryKinds";
import { TOUCH_KINDS, broughtByKindOf, broughtVisitsOf, promoPeopleOf, stagePeopleOf, type BroughtVisit } from "./summaryModel";

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

interface OpenClient {
  /** A la ficha del cliente: aquí no todos han calificado, y la ficha es donde está su historial. */
  onProfile: (clientId: string) => void;
}

function Hero({ eyebrow, title, aside, children }: { eyebrow: string; title: string; aside?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <PanelCard testId="loyalty-detail-figures">
      <PanelCardHead eyebrow={eyebrow} title={<span className="font-heading text-2xl font-semibold tabular-nums">{title}</span>} aside={aside} />
      {children}
    </PanelCard>
  );
}

/** Una lista con lo que significa en una línea encima. */
function Explained({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-stack">
      <Text size="sm" tone="muted">
        {text}
      </Text>
      {children}
    </div>
  );
}

/** Lo que trajimos (en el año o en un mes): cuánto fue de cada cosa y, en su pestaña, quién vino y por qué. */
export function BroughtDetail({ touches, month, onProfile, tab, onTab }: { touches: TouchSummary; month: string | null } & OpenClient & DetailTabState) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const formatMoney = useMoney();
  const rows = broughtByKindOf(touches, month);
  const total = rows.reduce((sum, row) => sum + row.brought, 0);
  const visits = broughtVisitsOf(touches, month);
  const reasonOf = (visit: BroughtVisit) => (visit.kind === "campaign" ? visit.campaignName : visit.reason && t(REASON_KEYS[visit.reason])) ?? t(KIND_TAB_KEYS[visit.kind]);
  const tabs: DetailTab[] = TOUCH_KINDS.map((kind) => {
    const of = visits.filter((visit) => visit.kind === kind);
    const row = rows.find((item) => item.kind === kind);
    const list = (
      <Rows items={of}>
        {(visit) => (
          <ListItem
            key={visit.id}
            leading={<CustomerAvatar name={visit.name} avatarUrl={visit.avatarUrl} size="sm" />}
            title={visit.name}
            description={`${reasonOf(visit)} · ${formatDate(new Date(visit.start), DAY)}`}
            meta={
              <span className="flex items-center gap-3 tabular-nums">
                {formatMoney(visit.total)}
                <ChevronRight className="size-4" aria-hidden />
              </span>
            }
            onClick={() => onProfile(visit.clientId)}
            data-testid="loyalty-detail-visit"
          />
        )}
      </Rows>
    );
    return {
      id: kind,
      label: t(KIND_TAB_KEYS[kind]),
      count: of.length,
      body: row && row.touches !== null ? <Explained text={t("loyalty.detail.kindYear", { touches: formatNumber(row.touches), pct: pct(row.brought, row.touches), revenue: formatMoney(row.revenue ?? 0) })}>{list}</Explained> : list,
    };
  });
  return (
    <>
      <Hero
        eyebrow={t("loyalty.detail.visits")}
        title={formatNumber(total)}
        aside={
          <span className="flex flex-col items-end gap-1">
            <Text as="span" size="xs" tone="muted">
              {t("loyalty.detail.revenue")}
            </Text>
            <Text as="span" weight="semibold" className="tabular-nums">
              {formatMoney(visits.reduce((sum, visit) => sum + visit.total, 0))}
            </Text>
          </span>
        }
      >
        <DistributionBar legend="row" segments={rows.map((row) => ({ id: row.kind, label: t(KIND_TAB_KEYS[row.kind]), value: row.brought }))} emptyLabel={t("loyalty.dash.nothingBrought")} />
      </Hero>
      <DetailTabs tab={tab} onTab={onTab} tabs={tabs} />
    </>
  );
}

/** Cada etapa con sus clientes a los que les llegó algo: primero los que no han venido por eso. */
export function StagesDetail({ touches, onProfile, tab, onTab }: { touches: TouchSummary } & OpenClient & DetailTabState) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const came = touches.people.filter((person) => person.visits.length > 0).length;
  return (
    <>
      <Hero eyebrow={t("loyalty.detail.heroStages")} title={t("loyalty.detail.heroCame", { brought: formatNumber(came), touched: formatNumber(touches.people.length), pct: pct(came, touches.people.length) })} />
      <DetailTabs
        tab={tab}
        onTab={onTab}
        empty={t("loyalty.dash.nothingBrought")}
        tabs={STAGES.map((stage) => {
          const people = stagePeopleOf(touches, stage);
          const brought = people.filter((person) => person.visits.length > 0).length;
          return {
            id: stage,
            label: t(STAGE_KEYS[stage]),
            count: people.length,
            body: (
              <Explained text={t("loyalty.detail.stageCame", { brought: formatNumber(brought), touched: formatNumber(people.length), pct: pct(brought, people.length) })}>
                <Rows items={people}>{(person) => <PersonRow key={person.clientId} person={person} times={person.visits.length} onProfile={onProfile} />}</Rows>
              </Explained>
            ),
          };
        })}
      />
    </>
  );
}

/** Quién responde a las promociones y quién no, con cuántas le llegaron y cuántas lo trajeron. */
export function PromoDetail({ touches, onProfile, tab, onTab }: { touches: TouchSummary } & OpenClient & DetailTabState) {
  const t = useAppT();
  const tabs = (["responds", "ignores"] as const).map((answer): DetailTab => {
    const people = promoPeopleOf(touches, answer);
    return {
      id: answer,
      label: t(answer === "responds" ? "loyalty.detail.tab.responds" : "loyalty.detail.tab.ignores"),
      count: people.length,
      body: (
        <Explained text={t(answer === "responds" ? "loyalty.dash.promoCaption" : "loyalty.dash.ignoreCaption")}>
          <Rows items={people}>
            {(person) => <PersonRow key={person.clientId} person={person} times={person.promo?.brought ?? 0} sent={person.promo?.sent ?? 0} onProfile={onProfile} />}
          </Rows>
        </Explained>
      ),
    };
  });
  return (
    <>
      <Hero eyebrow={t("loyalty.detail.heroPromo", { count: touches.responds + touches.ignores })} title={t("loyalty.detail.heroResponds", { pct: pct(touches.responds, touches.responds + touches.ignores) })}>
        <DistributionBar
          legend="row"
          segments={[
            { id: "responds", label: t("loyalty.detail.tab.responds"), value: touches.responds, tone: "brand" },
            { id: "ignores", label: t("loyalty.detail.tab.ignores"), value: touches.ignores },
          ]}
        />
      </Hero>
      <DetailTabs tab={tab} onTab={onTab} tabs={tabs} />
    </>
  );
}

function PersonRow({ person, times, sent, onProfile }: { person: TouchedClient; /** Cuántas veces vino por lo que le mandamos. */ times: number; /** Cuántas promociones le llegaron. */ sent?: number } & OpenClient) {
  const t = useAppT();
  return (
    <ListItem
      leading={<CustomerAvatar name={person.name} avatarUrl={person.avatarUrl} size="sm" />}
      title={person.name}
      description={sent === undefined ? undefined : `${t(STAGE_KEYS[person.stage])} · ${t("loyalty.detail.promosSent", { count: sent })}`}
      meta={
        <span className="flex items-center gap-3">
          <Badge variant={times > 0 ? "secondary" : "outline"}>{times > 0 ? t("loyalty.detail.cameTimes", { count: times }) : t("loyalty.detail.didNotCome")}</Badge>
          <ChevronRight className="size-4" aria-hidden />
        </span>
      }
      onClick={() => onProfile(person.clientId)}
      data-testid="loyalty-detail-person"
    />
  );
}
