import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { CompositionDonut, MetricCard } from "@/components/charts";
import { JourneyLoop, type JourneyLoopStep } from "@/components/data-display/JourneyLoop";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { EmptyState, LoadingRegion, SkeletonChartArea, SkeletonList } from "@/components/feedback";
import { DrawerShell } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/utility";
import { useAccess } from "@/features/access";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { STAGE_KEYS } from "@/features/customers2/bookModel";
import { ConditionBadge } from "@/features/customers2/bookShared";
import { activeShareOf, pathOf, scorecardOf } from "./portfolioModel";
import type { Portfolio } from "./portfolioTypes";
import { usePortfolioQuery } from "./queries";

const RETURNED_KEYS = {
  sameRequested: "book.ret.returnedTo.sameRequested",
  sameUnrequested: "book.ret.returnedTo.sameUnrequested",
  other: "book.ret.returnedTo.other",
  none: "book.ret.returnedTo.none",
} as const;
/** Pidiéndolo, en el dorado de la marca; sin pedirlo, el siguiente dorado; con otro, neutro; no volvió, en rojo. */
const RETURNED_TONES: Partial<Record<keyof typeof RETURNED_KEYS, "brand" | "neutral" | "negative">> = { sameRequested: "brand", other: "neutral", none: "negative" };
const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
/** `?barbero=`: quien gestiona ve la cartera de ese barbero («Ver como lo ve él»). */
const BARBER_PARAM = "barbero";

interface PeopleList {
  title: string;
  ids: readonly string[];
}

/**
 * «Mi cartera» (docs/BARBERO_VISTA.md, fase 1): el barbero ve sus clientes como un ciclo —cuántos llegan a cada etapa
 * con él, dónde se le quedan y cuántos se le alejan, se pierden y vuelven— y su scorecard de fidelidad: a dónde
 * volvieron sus nuevos, contra la barbería. El dueño y el administrador la abren para cualquier barbero desde
 * Retención, con la misma vista. Sin dinero por ahora (decisión 2 de Gilbert).
 */
export function MyPortfolioPage() {
  const t = useAppT();
  const access = useAccess();
  const [params] = useSearchParams();
  const viewing = access.isBarber ? null : params.get(BARBER_PARAM);
  const query = usePortfolioQuery(viewing);
  if (!access.isBarber && !viewing) return <EmptyState icon="users" title={t("barber.portfolio.pickBarber")} description={t("barber.portfolio.pickBarberHint")} />;
  return (
    <QueryBoundary
      query={query}
      loading={<PortfolioLoading />}
    >
      {(data) => <PortfolioHome data={data} viewing={viewing !== null} />}
    </QueryBoundary>
  );
}

/**
 * La cartera mientras llega: la cabecera, las cuatro cifras con su título, el ciclo con sus etapas y el
 * scorecard con su anillo y sus filas — la misma página, sin datos.
 */
function PortfolioLoading() {
  const t = useAppT();
  return (
    <LoadingRegion className="flex min-w-0 flex-col gap-section" data-testid="portfolio-loading">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-3.5 w-96 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-stack sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label={t("barber.portfolio.earned")} value={null} icon="users" loading />
        <MetricCard label={t("book.ret.pulse.active")} value={null} icon="refresh" tone="positive" loading />
        <MetricCard label={t("book.ret.barbers.left")} value={null} icon="trendDown" loading />
        <MetricCard label={t("book.ret.barbers.came")} value={null} icon="userAdd" loading />
      </div>
      <SectionSkeleton title={t("barber.portfolio.loopTitle")}>
        <div className="flex flex-wrap items-center gap-stack">
          {[0, 1, 2, 3, 4].map((index) => (
            <div key={index} className="flex min-w-24 flex-1 flex-col items-center gap-2 rounded-xl border border-border/60 p-3">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-6 w-10" />
              <Skeleton className="h-3 w-14" />
            </div>
          ))}
        </div>
      </SectionSkeleton>
      <SectionSkeleton title={t("barber.portfolio.scoreTitle")}>
        <div className="grid grid-cols-1 items-center gap-stack lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <SkeletonChartArea shape="donut" height={150} />
          <SkeletonList rows={4} avatar={false} />
        </div>
      </SectionSkeleton>
    </LoadingRegion>
  );
}

/** El marco de `Section` con su título real y el detalle en silueta. */
function SectionSkeleton({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-surface p-card shadow-card">
      <div className="flex flex-col gap-1">
        <p className="flex items-center gap-inline text-sm font-semibold text-text-primary">
          <span aria-hidden className="h-4 w-[3px] shrink-0 rounded-full bg-primary" />
          {title}
        </p>
        <Skeleton className="h-3.5 w-80 max-w-full" />
      </div>
      {children}
    </div>
  );
}

function PortfolioHome({ data, viewing }: { data: Portfolio; viewing: boolean }) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatNumber } = useLocale();
  const [list, setList] = React.useState<PeopleList | null>(null);
  const compact = useCompactViewport();
  const active = activeShareOf(data);
  const percent = (value: number | null) => (value === null ? "—" : `${formatNumber(value)} %`);

  const figure = (value: string) => <span className="text-lg font-semibold text-text-primary">{value}</span>;

  return (
    <div className="flex min-w-0 flex-col gap-section" data-testid="my-portfolio">
      <PageHeader
        title={viewing ? t("barber.portfolio.titleOf", { name: data.barber.name }) : t("barber.portfolio.title")}
        description={compact ? undefined : viewing ? t("barber.portfolio.descriptionOf") : t("barber.portfolio.description")}
        actions={
          viewing ? (
            <Button variant="outline" onClick={() => navigate("/clientes/metricas?seccion=hoy")}>
              <ArrowLeft /> {t("barber.portfolio.backToRetention")}
            </Button>
          ) : undefined
        }
      />

      {compact ? (
        // Cada cifra es una fila y tocarla abre a esas personas: cuatro tarjetas llenaban la primera pantalla.
        <ListItemGroup data-testid="portfolio-kpis">
          <ListItem title={t("barber.portfolio.earned")} description={t("barber.portfolio.earnedCaption", { count: formatNumber(data.clients.length) })} meta={figure(formatNumber(data.earned.length))} onClick={() => setList({ title: t("barber.portfolio.earned"), ids: data.earned })} />
          <ListItem title={t("book.ret.pulse.active")} description={t("barber.portfolio.activeCaption")} meta={figure(percent(active))} />
          <ListItem title={t("book.ret.barbers.left")} description={t("barber.portfolio.leftCaption")} meta={figure(formatNumber(data.left.length))} onClick={() => setList({ title: t("book.ret.barbers.left"), ids: data.left })} />
          <ListItem title={t("book.ret.barbers.came")} description={t("barber.portfolio.cameCaption")} meta={figure(formatNumber(data.came.length))} onClick={() => setList({ title: t("book.ret.barbers.came"), ids: data.came })} />
        </ListItemGroup>
      ) : (
      <div className="grid grid-cols-1 gap-stack sm:grid-cols-2 lg:grid-cols-4" data-testid="portfolio-kpis">
        <Tile label={t("barber.portfolio.earned")} onOpen={() => setList({ title: t("barber.portfolio.earned"), ids: data.earned })}>
          <MetricCard label={t("barber.portfolio.earned")} value={formatNumber(data.earned.length)} caption={t("barber.portfolio.earnedCaption", { count: formatNumber(data.clients.length) })} icon="users" />
        </Tile>
        <MetricCard label={t("book.ret.pulse.active")} value={percent(active)} caption={t("barber.portfolio.activeCaption")} icon="refresh" tone="positive" />
        <Tile label={t("book.ret.barbers.left")} onOpen={() => setList({ title: t("book.ret.barbers.left"), ids: data.left })}>
          <MetricCard label={t("book.ret.barbers.left")} value={formatNumber(data.left.length)} caption={t("barber.portfolio.leftCaption")} icon="trendDown" tone={data.left.length > 0 ? "warning" : "brand"} />
        </Tile>
        <Tile label={t("book.ret.barbers.came")} onOpen={() => setList({ title: t("book.ret.barbers.came"), ids: data.came })}>
          <MetricCard label={t("book.ret.barbers.came")} value={formatNumber(data.came.length)} caption={t("barber.portfolio.cameCaption")} icon="userAdd" />
        </Tile>
      </div>
      )}

      <PortfolioLoop data={data} onOpen={setList} />
      <Scorecard data={data} onOpen={setList} />

      <PeopleDrawer list={list} data={data} onClose={() => setList(null)} />
    </div>
  );
}

/** Una cifra que se abre a sus personas; sin personas, solo la cifra. */
function Tile({ label, onOpen, children }: { label: string; onOpen: () => void; children: React.ReactNode }) {
  const t = useAppT();
  return (
    <div className="relative h-full rounded-2xl has-[>button:focus-visible]:ring-2 has-[>button:focus-visible]:ring-ring">
      <button type="button" onClick={onOpen} aria-label={t("book.ret.pulse.openTile", { label })} className="absolute inset-0 rounded-2xl focus-visible:outline-none" />
      <div className="pointer-events-none relative h-full [&_[data-slot=tooltip-trigger]]:pointer-events-auto [&>*]:h-full">{children}</div>
    </div>
  );
}

function Section({ title, description, children, testId }: { title: string; description: string; children: React.ReactNode; testId: string }) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-surface p-card shadow-card" aria-label={title} data-testid={testId}>
      <div className="flex flex-col gap-1">
        <h2 className="flex items-center gap-inline text-sm font-semibold text-text-primary">
          <span aria-hidden className="h-4 w-[3px] shrink-0 rounded-full bg-primary" />
          {title}
        </h2>
        <p className="text-sm text-text-secondary lg:line-clamp-1">{description}</p>
      </div>
      {children}
    </section>
  );
}

/** Su ciclo: sus clientes por etapa con él y, abajo, los suyos que se alejan, se pierden y vuelven. */
function PortfolioLoop({ data, onOpen }: { data: Portfolio; onOpen: (list: PeopleList) => void }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const { steps, leak } = pathOf(data.funnel);
  const { conditions, wonBack } = data.book;
  const atRisk = [...conditions.late, ...conditions.slipping];
  const leakIndex = steps.findIndex((step) => step.stage === leak);
  const path: JourneyLoopStep[] = steps.map((step) => ({
    id: step.stage,
    label: t(STAGE_KEYS[step.stage]),
    value: formatNumber(step.reached),
    caption: step.stage === leak ? t("barber.portfolio.leak") : t("book.ret.loop.reached"),
    highlight: step.stage === leak,
    onSelect: step.stuck.length > 0 ? () => onOpen({ title: t("book.ret.funnel.drill", { stage: t(STAGE_KEYS[step.stage]) }), ids: step.stuck }) : undefined,
  }));
  const loop: JourneyLoopStep[] = [
    { id: "atRisk", label: t("book.ret.pulse.atRisk"), value: formatNumber(atRisk.length), tone: "warning", onSelect: () => onOpen({ title: t("book.ret.pulse.atRisk"), ids: atRisk }) },
    { id: "lost", label: t("book.ret.pulse.lost"), value: formatNumber(conditions.lost.length), tone: "negative", onSelect: () => onOpen({ title: t("book.ret.pulse.lost"), ids: conditions.lost }) },
    { id: "wonBack", label: t("book.ret.pulse.wonBack"), value: formatNumber(wonBack.length), tone: "brand", onSelect: () => onOpen({ title: t("book.ret.pulse.wonBack"), ids: wonBack }) },
  ];
  return (
    <Section title={t("barber.portfolio.loopTitle")} description={t("barber.portfolio.loopDescription")} testId="portfolio-loop">
      {data.clients.length === 0 ? (
        <p className="text-sm text-text-secondary">{t("barber.portfolio.empty")}</p>
      ) : (
        <JourneyLoop
          path={path}
          transitions={steps.slice(0, -1).map((step) => (step.conversion === null ? null : t("book.ret.loop.passes", { percent: `${formatNumber(step.conversion)} %` })))}
          weakTransition={leakIndex >= 0 && leakIndex < steps.length - 1 ? leakIndex : null}
          loop={loop}
          outLabel={t("book.ret.loop.driftOut")}
          backLabel={t("book.ret.loop.backIn")}
          ariaLabel={t("barber.portfolio.loopTitle")}
        />
      )}
    </Section>
  );
}

/** El scorecard: a dónde volvieron sus nuevos en sus primeros 90 días, y lo mismo en la barbería para comparar. */
function Scorecard({ data, onOpen }: { data: Portfolio; onOpen: (list: PeopleList) => void }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const { rows, total } = scorecardOf(data.scorecard);
  const percent = (value: number | null) => (value === null ? "—" : `${formatNumber(value)} %`);
  const kept = rows.find((row) => row.id === "sameRequested");
  return (
    <Section
      title={t("barber.portfolio.scoreTitle")}
      description={t("book.ret.returnedTo.window", { from: formatDate(new Date(data.scorecard.from), DATE), to: formatDate(new Date(data.scorecard.to), DATE), days: data.scorecard.observeDays })}
      testId="portfolio-scorecard"
    >
      {total === 0 ? (
        <p className="text-sm text-text-secondary">{t("barber.portfolio.scoreEmpty")}</p>
      ) : (
        <div className="grid grid-cols-1 items-center gap-stack lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <CompositionDonut
            title={t("barber.portfolio.scoreDonut")}
            slices={rows.filter((row) => row.ids.length > 0).map((row) => ({ id: row.id, label: t(RETURNED_KEYS[row.id]), value: row.ids.length, ...(RETURNED_TONES[row.id] ? { tone: RETURNED_TONES[row.id] } : {}) }))}
            center={{ value: percent(kept?.share ?? null), label: t("barber.portfolio.keptShort") }}
            showShare
            size={150}
            onSliceClick={(id) => {
              const row = rows.find((item) => item.id === id);
              if (row) onOpen({ title: t(RETURNED_KEYS[row.id]), ids: row.ids });
            }}
          />
          <ul className="flex flex-col gap-3" data-testid="portfolio-score-rows">
            {rows.map((row) => (
              <li key={row.id} className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-text-secondary">{t(RETURNED_KEYS[row.id])}</span>
                  <span className="text-right tabular-nums text-text-secondary">
                    <span className="font-semibold text-text-primary">{percent(row.share)}</span> · {t("barber.portfolio.vsShop", { value: percent(row.shopShare) })}
                  </span>
                </div>
                <div className="relative h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
                  <div className="h-full rounded-full bg-primary" style={{ width: `${row.share ?? 0}%` }} />
                  {row.shopShare !== null && <span className="absolute inset-y-0 w-0.5 bg-text-primary/70" style={{ left: `${row.shopShare}%` }} />}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-ui text-text-muted">{t("barber.portfolio.scoreHint", { total: formatNumber(total) })}</p>
    </Section>
  );
}

/** Las personas detrás de una cifra, con su condición. */
function PeopleDrawer({ list, data, onClose }: { list: PeopleList | null; data: Portfolio; onClose: () => void }) {
  const t = useAppT();
  const navigate = useNavigate();
  const people = (list?.ids ?? []).map((id) => ({ id, person: data.people[id] })).filter((entry) => entry.person);
  return (
    <DrawerShell compactAs="page" open={list !== null} onOpenChange={(open) => !open && onClose()} title={list?.title} description={t("barber.portfolio.peopleCount", { count: people.length })}>
      {people.length === 0 ? (
        <p className="text-sm text-text-secondary">{t("barber.portfolio.peopleEmpty")}</p>
      ) : (
        <ListItemGroup data-testid="portfolio-people">
          {people.map(({ id, person }) => (
            <ListItem
              key={id}
              leading={<CustomerAvatar name={person.name} avatarUrl={person.avatarUrl} size="sm" />}
              title={
                <button type="button" className="truncate text-left hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50" onClick={() => navigate(`/clientes/${id}`)}>
                  {person.name}
                </button>
              }
              description={t(STAGE_KEYS[person.stage])}
              badge={person.condition ? <ConditionBadge kind={person.condition} /> : undefined}
            />
          ))}
        </ListItemGroup>
      )}
    </DrawerShell>
  );
}

