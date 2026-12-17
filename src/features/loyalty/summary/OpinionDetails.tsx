import * as React from "react";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { DistributionBar } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Rating } from "@/components/forms";
import { PanelCard, PanelCardHead } from "@/components/panel";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { useBookQuery } from "@/features/customers2/queries";
import { RatingDots } from "@/features/customers2/satisfaction/SatisfactionClients";
import { HeroFigure, RatingRows } from "@/features/customers2/satisfaction/RatingPieces";
import { SatisfactionThemes } from "@/features/customers2/satisfaction/SatisfactionOverview";
import { TrendBadge } from "@/features/customers2/satisfaction/TrendBadge";
import { TREND_KEYS } from "@/features/customers2/satisfaction/clientLabels";
import { GROUP_TREND_STEP, breakdownOf, byService, clientRowsOf, groupTrendOf, npsDroppedOf, sortClientRows, weightedAverageOf, type ClientSatisfaction, type ClientTrend } from "@/features/customers2/satisfaction/clientSatisfaction";
import { barberRowsOf, deltaOf, npsGroupOf, sentimentCountsOf, sentimentOf, summaryOf, themeCountsOf, topThemes, type Sentiment } from "@/features/customers2/satisfaction/satisfactionModel";
import { SENTIMENT_KEYS } from "@/features/customers2/satisfaction/satisfactionLabels";
import type { RecoveryStatus, SatisfactionResponse, SatisfactionTheme } from "@/features/customers2/satisfaction/satisfactionTypes";
import { pct } from "@/features/marketing/campaignsModel";
import { cn } from "@/lib/utils";
import { SentimentBar } from "./SatisfactionHealth";
import { recoveryOf } from "./summaryModel";

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
/** Cuántas filas se listan antes de pedir las demás. */
const LISTED = 8;
const newest = (a: SatisfactionResponse, b: SatisfactionResponse) => Date.parse(b.answeredAt) - Date.parse(a.answeredAt);
const worstFirst = (a: SatisfactionResponse, b: SatisfactionResponse) => a.rating - b.rating || newest(a, b);

export interface OpenInside {
  onResponse: (item: SatisfactionResponse) => void;
  onClient: (clientId: string) => void;
}

/** Una lista del detalle con su título encima. */
export function ListBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2" aria-label={title}>
      <Text as="h3" size="sm" weight="semibold">
        {title}
      </Text>
      <ListItemGroup>{children}</ListItemGroup>
    </section>
  );
}

/** La pestaña del detalle: la guarda el cajón, para volver a ella al regresar de un cliente o una respuesta. */
export interface DetailTabState {
  tab: string | null;
  onTab: (tab: string) => void;
}

export interface DetailTab {
  id: string;
  label: string;
  /** Cuántas filas trae; una pestaña en cero no sale. */
  count: number;
  showCount?: boolean;
  body: React.ReactNode;
}

/** Cada lista del detalle en su pestaña, con cuántas trae, en vez de una debajo de otra. Con una sola no hay pestañas. */
export function DetailTabs({ tabs, tab, onTab, empty }: { tabs: readonly DetailTab[]; empty?: string } & DetailTabState) {
  const shown = tabs.filter((item) => item.count > 0);
  const current = shown.find((item) => item.id === tab) ?? shown[0];
  if (!current) {
    return empty ? (
      <Text size="sm" tone="muted">
        {empty}
      </Text>
    ) : null;
  }
  return (
    <div className="flex flex-col gap-stack">
      {/* El conteo, apagado junto al nombre: es una cantidad, no un aviso. */}
      <Tabs value={current.id} onValueChange={onTab} className="overflow-x-auto [scrollbar-width:none]">
        <TabsList variant="view" className="w-full min-w-max">
          {shown.map((item) => (
            <TabsTrigger key={item.id} value={item.id} className="flex-1 gap-1.5 px-2 sm:px-3">
              {item.label}
              {item.showCount !== false && <span className="text-xs font-normal tabular-nums text-text-muted">{item.count}</span>}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <div key={current.id} data-testid={`loyalty-detail-tab-${current.id}`}>{current.body}</div>
    </div>
  );
}

/**
 * Lo que se abrió en una tarjeta, como la de arriba del cliente en Satisfacción: el ponderado en estrellas (o el NPS en
 * grande), hacia dónde va y, en una línea, lo demás. Con `previous`, el cambio es frente al mes de antes.
 */
function OpinionHero({ items, previous, lead = "rating", children }: { items: readonly SatisfactionResponse[]; previous?: readonly SatisfactionResponse[]; lead?: "rating" | "nps"; children?: React.ReactNode }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const now = React.useMemo(() => new Date(), []);
  const summary = summaryOf(items, 0);
  const weighted = weightedAverageOf(items, now);
  const delta = previous ? deltaOf(summary.average, summaryOf(previous, 0).average) : null;
  const trend = previous ? (delta === null ? null : { trend: groupTrendFor(delta), delta }) : groupTrendOf(items);
  const one = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const nps = summary.nps === null ? "—" : `${summary.nps > 0 ? "+" : ""}${formatNumber(summary.nps)}`;
  const csat = summary.csat === null ? "—" : `${formatNumber(summary.csat)} %`;
  const average = summary.average === null ? "—" : `${one(summary.average)} ★`;
  return (
    <PanelCard testId="loyalty-detail-figures">
      <PanelCardHead
        eyebrow={lead === "nps" ? t("loyalty.detail.heroNps", { count: summary.npsCount }) : t("loyalty.detail.heroRating", { count: summary.count })}
        title={
          lead === "nps" ? (
            <span className="font-display text-2xl font-semibold tabular-nums">{nps}</span>
          ) : weighted === null ? (
            "—"
          ) : (
            <span className="flex items-center gap-3">
              <Rating value={Math.round(weighted)} readOnly size="lg" label={t("book.sat.clients.weightedAria", { value: one(weighted) })} />
              <span className="font-display text-2xl font-semibold tabular-nums text-text-primary">{one(weighted)}</span>
            </span>
          )
        }
        aside={
          lead === "rating" && trend && trend.trend !== "single" ? (
            <span className="flex flex-col items-end gap-1">
              <Text as="span" size="xs" tone="muted">
                {previous ? t("loyalty.detail.vsPrevious") : t("book.sat.clients.column.trend")}
              </Text>
              <TrendBadge {...trend} level={weighted} />
            </span>
          ) : undefined
        }
      />
      {children}
      <dl className={cn("grid divide-x divide-border/60 border-t border-border/60 pt-3 text-center", lead === "nps" ? "grid-cols-3" : "grid-cols-4")}>
        <HeroFigure label={t("loyalty.dash.average")}>{average}</HeroFigure>
        <HeroFigure label={t("loyalty.trend.csat")}>{csat}</HeroFigure>
        {lead === "rating" && <HeroFigure label="NPS">{nps}</HeroFigure>}
        <HeroFigure label={t("loyalty.detail.low")} tone={summary.low > 0 ? "negative" : undefined}>
          {formatNumber(summary.low)}
        </HeroFigure>
      </dl>
    </PanelCard>
  );
}

const groupTrendFor = (delta: number): ClientTrend => (delta >= GROUP_TREND_STEP ? "up" : delta <= -GROUP_TREND_STEP ? "down" : "steady");

/** Una respuesta: quién, cuántas estrellas y lo que escribió. Tocarla la abre en el mismo cajón. */
function ResponseRow({ item, plain = false, onOpen }: { item: SatisfactionResponse; /** Sin la insignia de detractor: donde casi todas la llevarían se repetiría y le quita espacio al comentario. */ plain?: boolean; onOpen: () => void }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  return (
    <ListItem
      onClick={onOpen}
      data-testid="loyalty-detail-response"
      leading={<CustomerAvatar name={item.clientName} avatarUrl={item.avatarUrl} size="sm" />}
      title={item.clientName}
      description={item.comment || `${item.barberName} · ${item.service}`}
      meta={
        <span className="flex items-center gap-3">
          <span className="flex flex-col items-end gap-1">
            <Rating value={item.rating} readOnly size="sm" label={t("loyalty.detail.starsAria", { count: item.rating })} />
            <span className="flex items-center gap-2">
              {!plain && npsGroupOf(item.nps) === "detractor" && <Badge variant="negative">{t("loyalty.dash.detractors")}</Badge>}
              {formatDate(new Date(item.answeredAt), DAY)}
            </span>
          </span>
          <ChevronRight className="size-4" aria-hidden />
        </span>
      }
    />
  );
}

/** Un cliente con su historial en barritas, su ponderado y hacia dónde va. Tocarlo abre todas sus calificaciones. */
function ClientRow({ row, onOpen }: { row: ClientSatisfaction; onOpen: () => void }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return (
    <ListItem
      onClick={onOpen}
      data-testid="loyalty-detail-client"
      leading={<CustomerAvatar name={row.clientName} avatarUrl={row.avatarUrl} size="sm" />}
      title={row.clientName}
      description={t("book.sat.clients.rowSummary", { count: row.count, value: formatNumber(row.weighted, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) })}
      meta={
        <span className="flex items-center gap-3">
          <RatingDots responses={row.responses} />
          <TrendBadge trend={row.trend} delta={row.delta} level={row.weighted} compact />
          <ChevronRight className="size-4" aria-hidden />
        </span>
      }
    />
  );
}

/** Las primeras filas de una lista y, si hay más, un botón que las muestra todas aquí mismo. */
export function Rows<T>({ items, children }: { items: readonly T[]; children: (item: T) => React.ReactNode }) {
  const t = useAppT();
  const [all, setAll] = React.useState(false);
  return (
    <div className="flex flex-col gap-2">
      <ListItemGroup>{(all ? items : items.slice(0, LISTED)).map(children)}</ListItemGroup>
      {!all && items.length > LISTED && (
        <Button variant="ghost" size="sm" className="self-center" onClick={() => setAll(true)} data-testid="loyalty-detail-more-rows">
          {t("loyalty.detail.more", { count: items.length - LISTED })}
        </Button>
      )}
    </div>
  );
}

const responsesTab = (id: string, label: string, items: readonly SatisfactionResponse[], onResponse: OpenInside["onResponse"], plain = false): DetailTab => ({
  id,
  label,
  count: items.length,
  body: <Rows items={items}>{(item) => <ResponseRow key={item.id} item={item} plain={plain} onOpen={() => onResponse(item)} />}</Rows>,
});

const clientsTab = (id: string, label: string, rows: readonly ClientSatisfaction[], onClient: OpenInside["onClient"]): DetailTab => ({
  id,
  label,
  count: rows.length,
  body: <Rows items={rows}>{(row) => <ClientRow key={row.clientId} row={row} onOpen={() => onClient(row.clientId)} />}</Rows>,
});

interface OpenGroups {
  onBarber: (barberId: string) => void;
  onService: (service: string) => void;
}

/** Cómo califican a cada barbero, con hacia dónde va, del peor al mejor. Tocarlo abre sus clientes en Satisfacción. */
function BarberRows({ items, onBarber }: { items: readonly SatisfactionResponse[] } & Pick<OpenGroups, "onBarber">) {
  const book = useBookQuery();
  const avatars = new Map((book.data?.barbers ?? []).map((barber) => [barber.id, barber.avatarUrl] as const));
  const rows = barberRowsOf(items)
    .map((row) => ({ id: row.barberId ?? "", label: row.name, count: row.count, average: row.average ?? 0, open: row.open, trend: groupTrendOf(items.filter((item) => item.barberId === row.barberId)) }))
    .sort((a, b) => a.average - b.average);
  return <RatingRows rows={rows} onPick={onBarber} rowTestId="loyalty-detail-barber" leading={(row) => <CustomerAvatar name={row.label} avatarUrl={avatars.get(row.id) ?? null} size="sm" />} />;
}

/** Las pestañas de «a quién y qué califican», que comparten el detalle de las estrellas y el de un mes. */
function useGroupTabs(items: readonly SatisfactionResponse[], { onBarber, onService }: OpenGroups): DetailTab[] {
  const t = useAppT();
  const services = breakdownOf(items, byService).sort((a, b) => a.average - b.average);
  return [
    { id: "barbers", label: t("loyalty.detail.tab.barbers"), count: barberRowsOf(items).length, body: <BarberRows items={items} onBarber={onBarber} /> },
    { id: "services", label: t("loyalty.detail.tab.services"), count: services.length, body: <RatingRows rows={services} onPick={onService} /> },
  ];
}

/** Un mes: sus cifras frente al mes de antes, cómo suenan los comentarios y, en pestañas, las respuestas, los barberos y los servicios. */
export function OpinionMonthDetail({ items, previous, onResponse, tab, onTab, ...groups }: { items: readonly SatisfactionResponse[]; previous: readonly SatisfactionResponse[] } & Pick<OpenInside, "onResponse"> & OpenGroups & DetailTabState) {
  const t = useAppT();
  const groupTabs = useGroupTabs(items, groups);
  return (
    <>
      <OpinionHero items={items} previous={previous}>
        <SentimentBar items={items} />
      </OpinionHero>
      <DetailTabs tab={tab} onTab={onTab} tabs={[responsesTab("responses", t("loyalty.detail.tab.responses"), [...items].sort(worstFirst), onResponse), ...groupTabs]} />
    </>
  );
}

/** Cómo califican: a cada barbero (con hacia dónde va), a cada servicio y las que pidieron atención, cada cosa en su pestaña. */
export function StarsDetail({ items, onResponse, tab, onTab, ...groups }: { items: readonly SatisfactionResponse[] } & Pick<OpenInside, "onResponse"> & OpenGroups & DetailTabState) {
  const t = useAppT();
  const groupTabs = useGroupTabs(items, groups);
  return (
    <>
      <OpinionHero items={items} />
      <DetailTabs tab={tab} onTab={onTab} tabs={[...groupTabs, responsesTab("low", t("loyalty.detail.low"), items.filter((item) => item.recovery !== null).sort(worstFirst), onResponse)]} />
    </>
  );
}

/** El NPS por dentro: los tres grupos, cada uno con sus respuestas, y quién recomienda menos que antes. */
export function NpsDetail({ items, onResponse, onClient, tab, onTab }: { items: readonly SatisfactionResponse[] } & OpenInside & DetailTabState) {
  const t = useAppT();
  const now = React.useMemo(() => new Date(), []);
  const summary = summaryOf(items, 0);
  const of = (group: ReturnType<typeof npsGroupOf>) => items.filter((item) => npsGroupOf(item.nps) === group).sort(newest);
  return (
    <>
      <OpinionHero items={items} lead="nps">
        <DistributionBar
          legend="row"
          segments={[
            { id: "promoters", label: t("loyalty.dash.promoters"), value: summary.promoters, tone: "brand" },
            { id: "passives", label: t("loyalty.dash.passives"), value: summary.passives },
            { id: "detractors", label: t("loyalty.dash.detractors"), value: summary.detractors, tone: "negative" },
          ]}
          emptyLabel={t("book.sat.card.noAnswers")}
        />
      </OpinionHero>
      <DetailTabs
        tab={tab}
        onTab={onTab}
        empty={t("loyalty.detail.noDetractors")}
        tabs={[
          responsesTab("detractors", t("loyalty.dash.detractors"), of("detractor"), onResponse, true),
          responsesTab("passives", t("loyalty.dash.passives"), of("passive"), onResponse),
          responsesTab("promoters", t("loyalty.dash.promoters"), of("promoter"), onResponse),
          clientsTab("dropped", t("loyalty.detail.tab.dropped"), npsDroppedOf(clientRowsOf(items, now)), onClient),
        ]}
      />
    </>
  );
}

/** Los comentarios por dentro: lo que escribieron, separado por cómo suena (lo negativo primero), y de qué hablan. */
export function SentimentDetail({ items, onResponse, onTheme, tab, onTab }: { items: readonly SatisfactionResponse[]; onTheme: (theme: SatisfactionTheme) => void } & Pick<OpenInside, "onResponse"> & DetailTabState) {
  const t = useAppT();
  const counts = sentimentCountsOf(items);
  const of = (sentiment: Sentiment) => items.filter((item) => sentimentOf(item) === sentiment).sort(newest);
  const themes = topThemes(items, 5);
  return (
    <>
      <PanelCard testId="loyalty-detail-figures">
        <PanelCardHead eyebrow={t("loyalty.detail.heroComments", { count: counts.total })} title={<span className="font-display text-2xl font-semibold tabular-nums">{t("loyalty.detail.heroPositive", { pct: pct(counts.positive, counts.total) })}</span>} />
        <SentimentBar items={items} />
      </PanelCard>
      <DetailTabs
        tab={tab}
        onTab={onTab}
        tabs={[
          ...(["negative", "mixed", "positive"] as const).map((id) => responsesTab(id, t(SENTIMENT_KEYS[id]), of(id), onResponse, true)),
          { id: "themes", label: t("loyalty.detail.tab.themes"), count: themeCountsOf(items).length, showCount: false, body: <SatisfactionThemes {...themes} active={null} onPick={(theme) => theme && onTheme(theme)} /> },
        ]}
      />
    </>
  );
}

/** Un tema: cuántos lo nombran para bien y para mal, y lo que escribieron, primero lo que molesta. */
export function ThemeDetail({ items, theme, onResponse, tab, onTab }: { items: readonly SatisfactionResponse[]; theme: SatisfactionTheme } & Pick<OpenInside, "onResponse"> & DetailTabState) {
  const t = useAppT();
  const of = (tone: "good" | "bad") => items.filter((item) => item.themes.some((entry) => entry.id === theme && entry.tone === tone)).sort(newest);
  const good = of("good");
  const bad = of("bad");
  const total = good.length + bad.length;
  return (
    <>
      <PanelCard testId="loyalty-detail-figures">
        <PanelCardHead eyebrow={t("loyalty.detail.heroMentions", { count: total })} title={<span className="font-display text-2xl font-semibold tabular-nums">{t("loyalty.detail.heroLiked", { pct: pct(good.length, total) })}</span>} />
        <DistributionBar
          legend="row"
          segments={[
            { id: "good", label: t("loyalty.themes.good"), value: good.length, tone: "brand" },
            { id: "bad", label: t("loyalty.themes.bad"), value: bad.length, tone: "negative" },
          ]}
        />
      </PanelCard>
      <DetailTabs tab={tab} onTab={onTab} empty={t("book.sat.themes.none")} tabs={[responsesTab("bad", t("loyalty.themes.bad"), bad, onResponse, true), responsesTab("good", t("loyalty.themes.good"), good, onResponse, true)]} />
    </>
  );
}

/** Las malas y qué se hizo con ellas: primero las que nadie ha contactado. De cada una se entra a atenderla. */
export function RecoveryDetail({ items, onResponse, tab, onTab }: { items: readonly SatisfactionResponse[] } & Pick<OpenInside, "onResponse"> & DetailTabState) {
  const t = useAppT();
  const split = recoveryOf(items);
  const of = (status: RecoveryStatus) => items.filter((item) => item.recovery?.status === status).sort(worstFirst);
  return (
    <>
      <PanelCard testId="loyalty-detail-figures">
        <PanelCardHead eyebrow={t("loyalty.detail.heroAttention", { count: split.total })} title={<span className="font-display text-2xl font-semibold tabular-nums">{t("loyalty.detail.heroResolved", { pct: pct(split.resolved, split.total) })}</span>} />
        <DistributionBar
          legend="row"
          segments={[
            { id: "resolved", label: t("loyalty.dash.recoveryResolved"), value: split.resolved, tone: "brand" },
            { id: "contacted", label: t("loyalty.dash.recoveryContacted"), value: split.contacted },
            { id: "open", label: t("loyalty.dash.recoveryOpen"), value: split.open, tone: "negative" },
          ]}
          emptyLabel={t("loyalty.dash.recoveryNone")}
        />
      </PanelCard>
      <DetailTabs
        tab={tab}
        onTab={onTab}
        tabs={[
          responsesTab("open", t("loyalty.dash.recoveryOpen"), of("open"), onResponse, true),
          responsesTab("contacted", t("loyalty.dash.recoveryContacted"), of("contacted"), onResponse, true),
          responsesTab("resolved", t("loyalty.dash.recoveryResolved"), of("resolved"), onResponse, true),
        ]}
      />
    </>
  );
}

/** La clientela por dentro: los que van a peor, a mejor y los que se mantienen, cada uno con su historial. */
export function ClientsDetail({ rows, samePoint = false, onClient, tab, onTab }: { rows: readonly ClientSatisfaction[]; /** Los que comparten un punto del mapa: se listan juntos, sin pestañas. */ samePoint?: boolean } & Pick<OpenInside, "onClient"> & DetailTabState) {
  const t = useAppT();
  const of = (trend: ClientTrend) => rows.filter((row) => row.trend === trend);
  const hero = <OpinionHero items={rows.flatMap((row) => row.responses)} />;
  if (samePoint) {
    return (
      <>
        {hero}
        <ListBlock title={t("loyalty.detail.samePoint")}>
          {rows.map((row) => (
            <ClientRow key={row.clientId} row={row} onOpen={() => onClient(row.clientId)} />
          ))}
        </ListBlock>
      </>
    );
  }
  return (
    <>
      {hero}
      <DetailTabs
        tab={tab}
        onTab={onTab}
        empty={t("loyalty.detail.noChanges")}
        tabs={[
          clientsTab("down", t(TREND_KEYS.down), sortClientRows(of("down"), { key: "trend", dir: "asc" }), onClient),
          clientsTab("up", t(TREND_KEYS.up), sortClientRows(of("up"), { key: "trend", dir: "desc" }), onClient),
          clientsTab("steady", t(TREND_KEYS.steady), sortClientRows(of("steady"), { key: "weighted", dir: "asc" }), onClient),
        ]}
      />
    </>
  );
}
