import * as React from "react";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { ChartCard, useChartClick } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display";
import { Rating } from "@/components/forms";
import { PanelField } from "@/components/panel";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon } from "@/icons";
import { HeroFigure } from "../satisfaction/RatingPieces";
import { useRatingTimeline } from "../satisfaction/ratingTimeline";
import { SatisfactionDrawer, type SatisfactionDrawerPage } from "../satisfaction/SatisfactionDrawer";
import { RECOVERY_KEYS, RECOVERY_VARIANT, THEME_KEYS } from "../satisfaction/satisfactionLabels";
import type { SatisfactionResponse, SatisfactionTheme } from "../satisfaction/satisfactionTypes";
import { TrendBadge } from "../satisfaction/TrendBadge";
import { mentionsOf, useClientSatisfaction, type ClientSatisfactionView } from "../satisfaction/useClientSatisfaction";
import { useSatisfactionLine } from "../satisfaction/useSatisfactionLine";
import { EmptyLine, FieldAction } from "./profileActions";

const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const LONG: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const CHART_HEIGHT = 200;
const CARD = "flex min-w-0 flex-col gap-4 rounded-2xl border border-border/60 bg-surface p-card shadow-card";

function useOne() {
  const { formatNumber } = useLocale();
  return (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/**
 * «Cómo vive sus visitas» en el Resumen › «Para atenderlo»: su ponderado y hacia dónde va, la última calificación y, en
 * rojo, si tiene una mala sin atender. Es lo que hay que saber antes de sentarlo; el detalle está en Métricas.
 */
export function SatisfactionChairField({ clientId, onSee }: { clientId: string; onSee: () => void }) {
  const t = useAppT();
  const line = useSatisfactionLine(clientId);
  if (line.pending) return <Skeleton className="h-14 w-full rounded-xl" data-testid="profile-summary-sat-loading" />;
  return (
    <PanelField
      eyebrow={t("book.sat.profile.section")}
      value={line.none ? "" : line.value}
      placeholder={t("book.sat.profile.none")}
      detail={line.detail}
      leading={<IconTile size="md" tone={line.none ? "neutral" : line.tone === "negative" ? "negative" : line.tone ? "warning" : "primary"} icon={<ThemaIcon name="star" />} />}
      action={line.none ? undefined : <FieldAction label={t("book.sat.profile.seeDetail")} onClick={onSee} testId="profile-summary-sat-see" />}
      testId="profile-summary-sat"
    />
  );
}

/**
 * «Cómo vive sus visitas» en Métricas: lo que calificó en sus visitas, sobre todo lo que guarda la encuesta (no sobre el
 * filtro de arriba). Su satisfacción en grande con tres cifras, la línea de sus calificaciones y lo que menciona. Cada
 * pieza abre el cajón de Satisfacción —el mismo de Fidelización, sin el botón a la ficha—, donde una mala se atiende.
 */
export function ProfileSatisfaction({ clientId }: { clientId: string }) {
  const t = useAppT();
  const view = useClientSatisfaction(clientId);
  const [stack, setStack] = React.useState<SatisfactionDrawerPage[]>([]);
  const [mention, setMention] = React.useState<SatisfactionTheme | null>(null);
  const mentions = React.useMemo(() => mentionsOf(view.items), [view.items]);
  const picked = mentions.find((row) => row.id === mention) ?? null;

  if (view.pending)
    return (
      <div className="grid grid-cols-1 gap-stack lg:grid-cols-12" data-testid="profile-sat-loading">
        <Skeleton className="h-56 rounded-2xl lg:col-span-4" />
        <Skeleton className="h-56 rounded-2xl lg:col-span-8" />
      </div>
    );
  if (view.failed) return <EmptyLine text={t("book.sat.profile.error")} />;
  if (view.row === null) return <EmptyLine text={`${t("book.sat.profile.none")}. ${t("book.sat.profile.noneHint")}`} />;

  const openClient = () => setStack([{ kind: "client", id: clientId }]);
  const openResponse = (item: SatisfactionResponse) => setStack([...stack, { kind: "response", id: item.id }]);

  return (
    <>
      <div className="grid grid-cols-1 gap-stack lg:grid-cols-12" data-testid="profile-sat">
        <SatisfactionHero view={view} onOpen={openClient} className="lg:col-span-4" />
        <SatisfactionTimeline view={view} onPick={(item) => setStack([{ kind: "response", id: item.id }])} className="lg:col-span-8" />
        {mentions.length > 0 && (
          <section className={cn(CARD, "lg:col-span-12")} aria-label={t("book.sat.profile.mentions")} data-testid="profile-sat-mentions">
            <div className="flex flex-col gap-0.5">
              <h3 className="text-base font-semibold text-text-primary">{t("book.sat.profile.mentions")}</h3>
              <Text size="sm" tone="muted">
                {t("book.sat.profile.mentionsHint")}
              </Text>
            </div>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {mentions.map((row) => (
                <li key={row.id}>
                  <button
                    type="button"
                    onClick={() => setMention(row.id)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-border/60 px-3 py-2.5 text-left transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    data-testid={`profile-sat-mention-${row.id}`}
                  >
                    <span className="text-sm font-medium text-text-primary">{t(THEME_KEYS[row.id])}</span>
                    <span className="flex flex-wrap justify-end gap-1.5 text-xs font-medium tabular-nums">
                      {row.good > 0 && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-primary">{t("book.sat.profile.likes", { count: row.good })}</span>}
                      {row.bad > 0 && <span className="rounded-full bg-status-negative/10 px-2 py-0.5 text-status-negative">{t("book.sat.profile.bothers", { count: row.bad })}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <SatisfactionDrawer
        stack={stack}
        items={view.items}
        onNavigate={setStack}
        readOnly={view.readOnly}
        respondHours={view.respondHours}
        fromProfile
        root={picked ? { title: t("book.sat.profile.mentionOf", { theme: t(THEME_KEYS[picked.id]) }), description: t("book.sat.profile.mentionCount", { count: picked.responses.length }), body: <ResponseList items={picked.responses} onOpen={openResponse} /> } : null}
        onClose={() => setMention(null)}
      />
    </>
  );
}

/** Su satisfacción en grande —el ponderado en estrellas y hacia dónde va— y, en una línea, la última, cuántas y lo pendiente. */
function SatisfactionHero({ view, onOpen, className }: { view: ClientSatisfactionView; onOpen: () => void; className?: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const one = useOne();
  const row = view.row;
  if (!row) return null;
  return (
    <section className={cn(CARD, className)} aria-label={t("book.sat.client.hero")} data-testid="profile-sat-hero">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-medium text-text-muted">{t("book.sat.client.hero")}</span>
          <span className="flex items-center gap-3">
            <span className="font-display text-3xl font-semibold tabular-nums text-text-primary">{one(row.weighted)}</span>
            <Rating value={Math.round(row.weighted)} readOnly label={t("book.sat.clients.weightedAria", { value: one(row.weighted) })} />
          </span>
        </div>
        <TrendBadge trend={row.trend} delta={row.delta} level={row.weighted} compact />
      </div>
      <Text size="sm" tone="muted">
        {t("book.sat.client.weightedHint")}
      </Text>
      <dl className="mt-auto grid grid-cols-3 divide-x divide-border/60 border-t border-border/60 pt-3 text-center">
        <HeroFigure label={t("book.sat.client.last")}>{`${formatNumber(row.last.rating)} ★`}</HeroFigure>
        <HeroFigure label={t("book.sat.profile.responses")}>{formatNumber(row.count)}</HeroFigure>
        <HeroFigure label={t("book.sat.clients.column.pending")} tone={row.open > 0 ? "negative" : undefined}>
          {formatNumber(row.open)}
        </HeroFigure>
      </dl>
      <div className="flex justify-end">
        <FieldAction label={t("book.sat.profile.seeDetail")} onClick={onOpen} testId="profile-sat-open" />
      </div>
    </section>
  );
}

/** La línea de sus calificaciones; tocar un punto abre esa respuesta. Con una sola, la respuesta misma. */
function SatisfactionTimeline({ view, onPick, className }: { view: ClientSatisfactionView; onPick: (item: SatisfactionResponse) => void; className?: string }) {
  const t = useAppT();
  const { option, ordered } = useRatingTimeline(view.row);
  const onReady = useChartClick((click) => {
    const item = ordered[click.dataIndex];
    if (item) onPick(item);
  });
  if (!view.row) return null;
  if (view.row.count === 1)
    return (
      <section className={cn(CARD, className)} aria-label={t("book.sat.profile.single")} data-testid="profile-sat-single">
        <h3 className="text-base font-semibold text-text-primary">{t("book.sat.profile.single")}</h3>
        <ResponseList items={view.row.responses} onOpen={onPick} />
      </section>
    );
  return (
    <div className={cn("min-w-0", className)} data-testid="profile-sat-timeline">
      <ChartCard
        className="h-full"
        title={t("book.sat.client.timeline")}
        description={t("book.sat.profile.timelineHint")}
        option={option}
        height={CHART_HEIGHT}
        ariaLabel={t("book.sat.client.timeline")}
        summary={ordered.map((item) => `${item.answeredAt.slice(0, 10)}: ${item.rating} ★`).join(", ")}
        onChartReady={onReady}
      />
    </div>
  );
}

/** Respuestas en filas: estrellas, servicio y barbero, su comentario y la fecha; cada una se abre en el cajón. */
export function ResponseList({ items, onOpen, testId = "profile-sat-responses" }: { items: readonly SatisfactionResponse[]; onOpen: (item: SatisfactionResponse) => void; testId?: string }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  return (
    <ListItemGroup data-testid={testId}>
      {items.map((item) => (
        <ListItem
          key={item.id}
          onClick={() => onOpen(item)}
          leading={<Rating value={item.rating} readOnly size="sm" label={t("book.sat.detail.ratingAria", { rating: formatNumber(item.rating) })} />}
          title={`${item.service} · ${item.barberName}`}
          description={item.comment || formatDate(new Date(item.answeredAt), LONG)}
          meta={
            <span className="flex items-center gap-2">
              {/* Una mala lleva en qué va su recuperación: sin contactar, contactado o resuelta. */}
              {item.recovery && <Badge variant={RECOVERY_VARIANT[item.recovery.status]}>{t(RECOVERY_KEYS[item.recovery.status])}</Badge>}
              {formatDate(new Date(item.answeredAt), SHORT)}
              <ChevronRight className="size-4" aria-hidden />
            </span>
          }
        />
      ))}
    </ListItemGroup>
  );
}
