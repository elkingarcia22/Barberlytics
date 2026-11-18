import * as React from "react";
import { Link, useNavigate } from "react-router";
import { Megaphone, TriangleAlert, Users } from "lucide-react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { ShellHeaderSlot } from "@/components/app-shell";
import { DataListBlock } from "@/components/blocks";
import { BarList, DistributionBar, MetricCard } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { EmptyState } from "@/components/feedback";
import { Breadcrumbs } from "@/components/navigation";
import { SidePanelShell } from "@/components/overlays";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/utility";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { InfoCard, InfoRow } from "@/features/team/teamShared";
import { CONDITION_KEYS, STAGE_KEYS, shareOf } from "./bookModel";
import type { BookBucket, RetentionReport, ReturnedToId } from "./retentionTypes";
import { useRetentionQuery } from "./queries";

type Tone = "brand" | "positive" | "warning" | "negative" | "neutral";

const RETURNED_TO: readonly { id: ReturnedToId; key: AppMessageKey; tone: Tone }[] = [
  { id: "sameRequested", key: "book.ret.returnedTo.sameRequested", tone: "positive" },
  { id: "sameUnrequested", key: "book.ret.returnedTo.sameUnrequested", tone: "brand" },
  { id: "other", key: "book.ret.returnedTo.other", tone: "neutral" },
  { id: "none", key: "book.ret.returnedTo.none", tone: "negative" },
];
const BOOK: readonly { id: BookBucket; key: AppMessageKey; tone: Tone }[] = [
  { id: "onRhythm", key: CONDITION_KEYS.onRhythm, tone: "positive" },
  { id: "due", key: CONDITION_KEYS.due, tone: "brand" },
  { id: "learning", key: CONDITION_KEYS.learning, tone: "neutral" },
  { id: "late", key: CONDITION_KEYS.late, tone: "warning" },
  { id: "slipping", key: CONDITION_KEYS.slipping, tone: "warning" },
  { id: "lost", key: CONDITION_KEYS.lost, tone: "negative" },
  { id: "none", key: "book.ret.book.none", tone: "neutral" },
];
/** Una cohorte de menos de esto se lee como señal, no como conclusión. */
const SMALL_COHORT = 20;
const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

interface Drill {
  label: string;
  ids: readonly string[];
}

/**
 * Retención de «Clientes 2» (docs/CLIENTES_REDISENO.md §4.3), solo dueño y administrador. Lo que Gilbert
 * contó en la llamada: de los nuevos de una cohorte fija, cuántos volvieron, a quién, y lo que se fue con
 * los que no; el camino visita a visita, toda la clientela por condición —el 100 % del libro— y cómo le va
 * a cada barbero con los que llegan. Cada cifra abre a sus personas.
 */
export function RetentionPage() {
  const t = useAppT();
  const navigate = useNavigate();
  const perms = useCustomerPermissions();
  const allowed = perms.scope === "all" && perms.showMoney;
  const query = useRetentionQuery(allowed);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ShellHeaderSlot>
        <Breadcrumbs items={[{ label: t("nav.home"), onClick: () => navigate("/metricas") }, { label: t("book.title"), onClick: () => navigate("/clientes-2") }, t("book.ret.title")]} />
      </ShellHeaderSlot>
      <PageHeader title={t("book.ret.title")} description={t("book.ret.description")} />
      {!allowed ? (
        <EmptyState icon="lock" title={t("book.ret.forbidden")} />
      ) : (
        <QueryBoundary
          query={query}
          loading={
            <div className="space-y-section" data-testid="retention-loading">
              <Skeleton className="h-24 w-full rounded-2xl" />
              <Skeleton className="h-72 w-full rounded-2xl" />
            </div>
          }
        >
          {(data) => <RetentionHome report={data} />}
        </QueryBoundary>
      )}
    </div>
  );
}

function RetentionHome({ report }: { report: RetentionReport }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const { formatDate, formatNumber } = useLocale();
  const [drill, setDrill] = React.useState<Drill | null>(null);
  const { cohort } = report;
  const notReturned = cohort.buckets.none.length;
  const returnedShare = shareOf(cohort.returned, cohort.size);
  const leak = Math.round(shareOf(notReturned, cohort.size));
  const open = (label: string, ids: readonly string[]) => setDrill({ label, ids });
  const percent = (value: number) => `${formatNumber(value, { maximumFractionDigits: 1 })} %`;

  const peopleButtons = (items: readonly { id: string; key: AppMessageKey; ids: readonly string[] }[]) => (
    <div className="mt-stack flex flex-wrap gap-1.5">
      {items
        .filter((item) => item.ids.length > 0)
        .map((item) => (
          <Button key={item.id} size="xs" variant="outline" onClick={() => open(t(item.key), item.ids)}>
            <Users /> {t(item.key)} <span className="tabular-nums opacity-70">{formatNumber(item.ids.length)}</span>
          </Button>
        ))}
    </div>
  );

  const barberColumns: TableColumnSpec[] = [
    { id: "barber", label: t("book.ret.barbers.barber") },
    { id: "earned", label: t("book.ret.barbers.earned") },
    { id: "firstTimers", label: t("book.ret.barbers.firstTimers") },
    { id: "kept", label: t("book.ret.barbers.kept") },
    { id: "shopServed", label: t("book.ret.barbers.shopServed") },
  ];
  type BarberRow = RetentionReport["barbers"][number];
  const barberCells: TableColumnCells<BarberRow> = {
    barber: {
      head: t("book.ret.barbers.barber"),
      cell: (row) => (
        <span className="flex items-center gap-3">
          <CustomerAvatar name={row.name} avatarUrl={row.avatarUrl} size="sm" />
          <span className="font-medium text-text-primary">{row.name}</span>
        </span>
      ),
    },
    earned: { head: t("book.ret.barbers.earned"), headClassName: "text-right", cell: (row) => formatNumber(row.earned), cellClassName: "text-right tabular-nums" },
    firstTimers: { head: t("book.ret.barbers.firstTimers"), headClassName: "text-right", cell: (row) => formatNumber(row.firstTimers), cellClassName: "text-right tabular-nums" },
    kept: {
      head: t("book.ret.barbers.kept"),
      headClassName: "text-right",
      cell: (row) => (row.firstTimers === 0 ? "—" : `${formatNumber(row.keptFirstTimers)} · ${percent(shareOf(row.keptFirstTimers, row.firstTimers))}`),
      cellClassName: "text-right tabular-nums",
    },
    shopServed: { head: t("book.ret.barbers.shopServed"), headClassName: "text-right", cell: (row) => formatNumber(row.shopServed), cellClassName: "text-right tabular-nums" },
  };

  return (
    <div className="flex min-w-0 flex-col gap-section" data-testid="retention">
      <InfoCard title={t("book.ret.meta.title")}>
        <div className="grid gap-x-6 sm:grid-cols-3">
          <InfoRow label={t("book.ret.meta.cohort")}>{t("book.ret.meta.cohortValue", { from: formatDate(new Date(cohort.from), DATE), to: formatDate(new Date(cohort.to), DATE) })}</InfoRow>
          <InfoRow label={t("book.ret.meta.observe")}>{t("book.ret.meta.observeValue", { count: cohort.observeDays })}</InfoRow>
          <InfoRow label={t("book.ret.meta.asOf")}>{formatDate(new Date(report.asOf), DATE)}</InfoRow>
        </div>
      </InfoCard>

      {cohort.size < SMALL_COHORT && (
        <Alert variant="info">
          <TriangleAlert />
          <AlertDescription>{t("book.ret.small", { count: cohort.size })}</AlertDescription>
        </Alert>
      )}

      <section aria-label={t("book.ret.returned")}>
        <div className="grid gap-stack sm:grid-cols-2 xl:grid-cols-4" data-testid="retention-cohort">
          <MetricCard label={t("book.ret.new")} value={formatNumber(cohort.size)} caption={t("book.ret.newCaption")} tone="brand" icon="users" />
          <MetricCard label={t("book.ret.returned")} value={percent(returnedShare)} caption={t("book.ret.returnedCaption", { returned: formatNumber(cohort.returned), total: formatNumber(cohort.size) })} tone="positive" icon="check" />
          <MetricCard label={t("book.ret.notReturned")} value={formatNumber(notReturned)} caption={t("book.ret.notReturnedCaption")} tone="negative" icon="users" />
          <MetricCard
            label={t("book.ret.lost")}
            value={formatMoney(cohort.lostValue)}
            caption={t("book.ret.lostCaption", { count: formatNumber(notReturned), ticket: formatMoney(cohort.avgTicket) })}
            hint={t("book.ret.lostHint")}
            tone="warning"
            icon="chart"
          />
        </div>
        {notReturned > 0 && (
          <Alert className="mt-stack">
            <Megaphone />
            <AlertDescription>{t("book.ret.leak", { count: leak })}</AlertDescription>
          </Alert>
        )}
      </section>

      <div>
        <DistributionBar
          title={t("book.ret.returnedTo.title")}
          description={t("book.ret.returnedTo.description")}
          segments={RETURNED_TO.map((item) => ({ id: item.id, label: t(item.key), value: cohort.buckets[item.id].length, tone: item.tone }))}
        />
        {peopleButtons(RETURNED_TO.map((item) => ({ id: item.id, key: item.key, ids: cohort.buckets[item.id] })))}
      </div>

      <BarList
        title={t("book.ret.journey.title")}
        description={t("book.ret.journey.description")}
        sorted={false}
        items={report.journey.map((step) => ({ id: String(step.visits), label: step.visits >= 6 ? t("book.ret.journey.vip") : t("book.ret.journey.step", { count: step.visits }), value: step.clients }))}
        formatValue={(value) => formatNumber(value)}
      />

      <div>
        <DistributionBar title={t("book.ret.book.title")} description={t("book.ret.book.description")} segments={BOOK.filter((item) => report.book[item.id].length > 0).map((item) => ({ id: item.id, label: t(item.key), value: report.book[item.id].length, tone: item.tone }))} />
        {peopleButtons(BOOK.map((item) => ({ id: item.id, key: item.key, ids: report.book[item.id] })))}
      </div>

      <section aria-label={t("book.ret.barbers.title")}>
        <DataListBlock
          tableId="clientes-2-retencion-barberos"
          title={t("book.ret.barbers.title")}
          noun={t("book.ret.barbers.barber").toLowerCase()}
          rows={report.barbers}
          columns={barberColumns}
          cells={barberCells}
          getRowId={(row) => row.id}
          getRowLabel={(row) => row.name}
          pageSize={20}
        />
        <p className="mt-2 text-xs text-text-muted">{t("book.ret.barbers.description")}</p>
      </section>

      <SidePanelShell open={drill !== null} onOpenChange={(value) => !value && setDrill(null)} title={drill ? t("book.ret.peopleTitle", { label: drill.label, count: drill.ids.length }) : ""}>
        {drill && (
          <ListItemGroup data-testid="retention-people">
            {drill.ids.map((id) => {
              const person = report.people[id];
              if (!person) return null;
              return (
                <ListItem
                  key={id}
                  leading={<CustomerAvatar name={person.name} avatarUrl={person.avatarUrl} size="sm" />}
                  title={
                    <Link to={`/clientes-2/${id}`} className="font-semibold hover:underline">
                      {person.name}
                    </Link>
                  }
                  description={t(STAGE_KEYS[person.stage])}
                />
              );
            })}
          </ListItemGroup>
        )}
      </SidePanelShell>
    </div>
  );
}
