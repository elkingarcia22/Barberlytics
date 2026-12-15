import * as React from "react";
import { ChevronRight } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { DistributionBar } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Rating } from "@/components/forms";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { useBookQuery } from "@/features/customers2/queries";
import { RatingDots } from "@/features/customers2/satisfaction/SatisfactionClients";
import { SatisfactionThemes } from "@/features/customers2/satisfaction/SatisfactionOverview";
import { TrendBadge } from "@/features/customers2/satisfaction/TrendBadge";
import { breakdownOf, byService, clientRowsOf, groupTrendOf, npsDroppedOf, sortClientRows, weightedAverageOf, type ClientSatisfaction } from "@/features/customers2/satisfaction/clientSatisfaction";
import { barberRowsOf, deltaOf, npsGroupOf, sentimentOf, summaryOf, topThemes } from "@/features/customers2/satisfaction/satisfactionModel";
import type { SatisfactionResponse, SatisfactionTheme } from "@/features/customers2/satisfaction/satisfactionTypes";
import { ClientTrendBar, SentimentBar } from "./SatisfactionHealth";

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
/** Cuántas filas se listan antes de mandar a Satisfacción. */
const LISTED = 8;
const newest = (a: SatisfactionResponse, b: SatisfactionResponse) => Date.parse(b.answeredAt) - Date.parse(a.answeredAt);
const worstFirst = (a: SatisfactionResponse, b: SatisfactionResponse) => a.rating - b.rating || newest(a, b);

export interface OpenInside {
  onResponse: (item: SatisfactionResponse) => void;
  onClient: (clientId: string) => void;
}

/** Una lista del detalle con su título encima; con más filas de las que caben, dice cuántas quedan. */
export function ListBlock({ title, total, children }: { title: string; total?: number; children: React.ReactNode }) {
  const t = useAppT();
  return (
    <section className="flex flex-col gap-2" aria-label={title}>
      <Text as="h3" size="sm" weight="semibold">
        {title}
      </Text>
      <ListItemGroup>{children}</ListItemGroup>
      {total !== undefined && total > LISTED && (
        <Text size="xs" tone="muted">
          {t("loyalty.detail.more", { count: total - LISTED })}
        </Text>
      )}
    </section>
  );
}

/** Las cifras de lo que se abrió; con `previous`, cuánto cambió el promedio frente al mes de antes. */
function Figures({ items, previous }: { items: readonly SatisfactionResponse[]; previous?: readonly SatisfactionResponse[] }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const now = React.useMemo(() => new Date(), []);
  const summary = summaryOf(items, 0);
  const weighted = weightedAverageOf(items, now);
  const delta = previous ? deltaOf(summary.average, summaryOf(previous, 0).average) : null;
  const one = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const signed = (value: number, text: string) => `${value > 0 ? "+" : ""}${text}`;
  const cells: { label: string; value: string; note?: string }[] = [
    { label: t("loyalty.dash.answers"), value: formatNumber(summary.count) },
    { label: t("loyalty.dash.average"), value: summary.average === null ? "—" : `${one(summary.average)} ★`, note: delta === null ? undefined : t("loyalty.detail.vsPrevious", { delta: signed(delta, one(delta)) }) },
    { label: t("book.sat.clients.column.weighted"), value: weighted === null ? "—" : `${one(weighted)} ★` },
    { label: t("loyalty.trend.csat"), value: summary.csat === null ? "—" : `${formatNumber(summary.csat)} %` },
    { label: "NPS", value: summary.nps === null ? "—" : signed(summary.nps, formatNumber(summary.nps)) },
    { label: t("loyalty.detail.low"), value: formatNumber(summary.low) },
  ];
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3" data-testid="loyalty-detail-figures">
      {cells.map((cell) => (
        <div key={cell.label} className="flex flex-col gap-0.5 rounded-xl bg-muted/50 px-3 py-2.5">
          <Text as="dt" size="xs" tone="muted">
            {cell.label}
          </Text>
          <Text as="dd" size="lg" weight="semibold" className="tabular-nums">
            {cell.value}
            {cell.note && <span className="block text-xs font-normal text-text-muted">{cell.note}</span>}
          </Text>
        </div>
      ))}
    </dl>
  );
}

/** Una respuesta: quién, cuántas estrellas y lo que escribió. Tocarla la abre en el mismo cajón. */
function ResponseRow({ item, onOpen }: { item: SatisfactionResponse; onOpen: () => void }) {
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
              {npsGroupOf(item.nps) === "detractor" && <Badge variant="negative">{t("loyalty.dash.detractors")}</Badge>}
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
          <TrendBadge trend={row.trend} delta={row.delta} />
          <ChevronRight className="size-4" aria-hidden />
        </span>
      }
    />
  );
}

function Responses({ title, items, onResponse }: { title: string; items: readonly SatisfactionResponse[]; onResponse: OpenInside["onResponse"] }) {
  if (items.length === 0) return null;
  return (
    <ListBlock title={title} total={items.length}>
      {items.slice(0, LISTED).map((item) => (
        <ResponseRow key={item.id} item={item} onOpen={() => onResponse(item)} />
      ))}
    </ListBlock>
  );
}

function Clients({ title, rows, onClient }: { title: string; rows: readonly ClientSatisfaction[]; onClient: OpenInside["onClient"] }) {
  if (rows.length === 0) return null;
  return (
    <ListBlock title={title} total={rows.length}>
      {rows.slice(0, LISTED).map((row) => (
        <ClientRow key={row.clientId} row={row} onOpen={() => onClient(row.clientId)} />
      ))}
    </ListBlock>
  );
}

/** Un mes: sus cifras frente al mes de antes, cómo suenan los comentarios y las respuestas, las malas primero. */
export function OpinionMonthDetail({ items, previous, onResponse }: { items: readonly SatisfactionResponse[]; previous: readonly SatisfactionResponse[] } & Pick<OpenInside, "onResponse">) {
  const t = useAppT();
  return (
    <>
      <Figures items={items} previous={previous} />
      <SentimentBar items={items} />
      <Responses title={t("loyalty.detail.responses")} items={[...items].sort(worstFirst)} onResponse={onResponse} />
    </>
  );
}

/** Cómo califican: a cada barbero (con hacia dónde va) y a cada servicio, y las más bajas. */
export function StarsDetail({ items, onResponse, onBarber, onService }: { items: readonly SatisfactionResponse[]; onBarber: (barberId: string) => void; onService: (service: string) => void } & Pick<OpenInside, "onResponse">) {
  const t = useAppT();
  const book = useBookQuery();
  const avatars = new Map((book.data?.barbers ?? []).map((barber) => [barber.id, barber.avatarUrl] as const));
  const { formatNumber } = useLocale();
  const one = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const rows = barberRowsOf(items).sort((a, b) => (a.average ?? 0) - (b.average ?? 0));
  const services = breakdownOf(items, byService).sort((a, b) => a.average - b.average);
  return (
    <>
      <Figures items={items} />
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
              <span className="flex items-center gap-3">
                <TrendBadgeOf items={items.filter((item) => item.barberId === row.barberId)} />
                <Text as="span" weight="semibold" className="tabular-nums">
                  {row.average === null ? "—" : `${one(row.average)} ★`}
                </Text>
              </span>
            }
          />
        ))}
      </ListBlock>
      {services.length > 1 && (
        <ListBlock title={t("book.sat.client.byService")}>
          {services.map((row) => (
            <ListItem
              key={row.id}
              size="sm"
              title={row.label}
              description={t("book.sat.clients.count", { count: row.count })}
              onClick={() => onService(row.id)}
              meta={
                <Text as="span" weight="semibold" className="tabular-nums">
                  {`${one(row.average)} ★`}
                </Text>
              }
            />
          ))}
        </ListBlock>
      )}
      <Responses title={t("loyalty.detail.lowest")} items={items.filter((item) => item.recovery !== null).sort(worstFirst)} onResponse={onResponse} />
    </>
  );
}

/** La tendencia de un grupo, solo si hay respuestas bastantes para decirla. */
function TrendBadgeOf({ items }: { items: readonly SatisfactionResponse[] }) {
  const trend = groupTrendOf(items);
  return trend.trend === "single" ? null : <TrendBadge {...trend} />;
}

/** El NPS por dentro: los tres grupos, quién dejó de recomendar y lo último de los detractores. */
export function NpsDetail({ items, onResponse, onClient }: { items: readonly SatisfactionResponse[] } & OpenInside) {
  const t = useAppT();
  const now = React.useMemo(() => new Date(), []);
  const summary = summaryOf(items, 0);
  const detractors = items.filter((item) => npsGroupOf(item.nps) === "detractor").sort(newest);
  return (
    <>
      <Figures items={items} />
      <DistributionBar
        legend="row"
        segments={[
          { id: "promoters", label: t("loyalty.dash.promoters"), value: summary.promoters, tone: "brand" },
          { id: "passives", label: t("loyalty.dash.passives"), value: summary.passives },
          { id: "detractors", label: t("loyalty.dash.detractors"), value: summary.detractors, tone: "negative" },
        ]}
        emptyLabel={t("book.sat.card.noAnswers")}
      />
      <Clients title={t("loyalty.detail.npsDropped")} rows={npsDroppedOf(clientRowsOf(items, now))} onClient={onClient} />
      <Responses title={t("loyalty.detail.lastDetractors")} items={detractors} onResponse={onResponse} />
      {detractors.length === 0 && (
        <Text size="sm" tone="muted">
          {t("loyalty.detail.noDetractors")}
        </Text>
      )}
    </>
  );
}

/** Los comentarios por dentro: de qué hablan bien y mal, y lo que escribieron, lo negativo primero. */
export function SentimentDetail({ items, onResponse, onTheme }: { items: readonly SatisfactionResponse[]; onTheme: (theme: SatisfactionTheme) => void } & Pick<OpenInside, "onResponse">) {
  const t = useAppT();
  const of = (sentiment: ReturnType<typeof sentimentOf>) => items.filter((item) => sentimentOf(item) === sentiment).sort(newest);
  return (
    <>
      <SentimentBar items={items} />
      <SatisfactionThemes {...topThemes(items, 5)} active={null} onPick={(theme) => theme && onTheme(theme)} />
      <Responses title={t("loyalty.detail.negativeComments")} items={of("negative")} onResponse={onResponse} />
      <Responses title={t("loyalty.detail.mixedComments")} items={of("mixed")} onResponse={onResponse} />
      <Responses title={t("loyalty.detail.positiveComments")} items={of("positive")} onResponse={onResponse} />
    </>
  );
}

/** La clientela por dentro: los que van a peor y a mejor, cada uno con su historial. */
export function ClientsDetail({ rows, samePoint = false, onClient }: { rows: readonly ClientSatisfaction[]; /** Los que comparten un punto del mapa: se listan todos, también los que no cambiaron. */ samePoint?: boolean } & Pick<OpenInside, "onClient">) {
  const t = useAppT();
  const of = (trend: ClientSatisfaction["trend"]) => rows.filter((row) => row.trend === trend);
  const byChange = { key: "trend", dir: "asc" } as const;
  if (samePoint) {
    return (
      <>
        <Figures items={rows.flatMap((row) => row.responses)} />
        <Clients title={t("loyalty.detail.samePoint")} rows={rows} onClient={onClient} />
      </>
    );
  }
  return (
    <>
      <Figures items={rows.flatMap((row) => row.responses)} />
      <ClientTrendBar rows={rows} />
      <Clients title={t("book.sat.clients.view.declining")} rows={sortClientRows(of("down"), byChange)} onClient={onClient} />
      <Clients title={t("book.sat.clients.view.improving")} rows={sortClientRows(of("up"), { ...byChange, dir: "desc" })} onClient={onClient} />
      {of("down").length + of("up").length === 0 && (
        <Text size="sm" tone="muted">
          {t("loyalty.detail.noChanges")}
        </Text>
      )}
    </>
  );
}
