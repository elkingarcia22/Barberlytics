import * as React from "react";
import { useNavigate } from "react-router";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { useLocale } from "@/i18n";
import { DataListBlock } from "@/components/blocks";
import { ListItem } from "@/components/data-display/ListItem";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { Badge } from "@/components/ui/badge";
import { useMoney } from "@/features/calendar/calendarFormat";
import { STAGE_KEYS } from "@/features/customers2/bookModel";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { PERSON_KEYS, PERSON_RESULTS, PERSON_VARIANT, countByResult, personResultOf, type PersonResult } from "./campaignsModel";
import type { CampaignDetail, CampaignRecipient } from "./campaigns";
import { StatusBadge } from "@/components/data-display";

const SHORT: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
const PAGE_SIZE = 25;
export type PeopleView = "all" | PersonResult;

/**
 * Las personas de una campaña en su tabla: qué pasó con cada una (pagó, reservó, respondió, no contestó, falló…),
 * lo que respondió, cuándo reservó, lo que dejó y si ya le tocaba volver. Una vista por resultado; el nombre abre su ficha.
 */
export function CampaignPeopleTable({ data, view, onViewChange }: { data: CampaignDetail; view: PeopleView; onViewChange: (view: PeopleView) => void }) {
  const compact = useCompactViewport();
  const t = useAppT();
  const counts = countByResult(data.people);
  const rows = React.useMemo(
    () => data.people.filter((person) => view === "all" || personResultOf(person) === view).sort((a, b) => PERSON_RESULTS.indexOf(personResultOf(a)) - PERSON_RESULTS.indexOf(personResultOf(b)) || a.name.localeCompare(b.name)),
    [data.people, view],
  );
  const views = [{ id: "all", label: t("campaigns.people.all"), count: data.people.length }, ...PERSON_RESULTS.filter((result) => (counts.get(result) ?? 0) > 0).map((result) => ({ id: result, label: t(PERSON_KEYS[result]), count: counts.get(result) ?? 0 }))];
  const { columns, cells } = usePeopleColumns();

  return (
    <section aria-label={t("campaigns.people.title")} data-testid="campaign-people-section">
      <DataListBlock
        tableId="fidelizacion-campana-personas"
        title={t("campaigns.people.title")}
        description={compact ? undefined : t("campaigns.people.hint")}
        views={views}
        view={view}
        onViewChange={(id) => onViewChange(id as PeopleView)}
        viewsLabel={t("campaigns.people.filter")}
        viewsVariant="select"
        noun={t("campaigns.people.noun")}
        gender="f"
        rows={rows}
        columns={columns}
        cells={cells}
        getRowId={(person) => person.clientId}
        getRowLabel={(person) => person.name}
        searchBy={(person) => `${person.name} · ${person.reply ?? ""}`}
        searchPlaceholder={t("campaigns.people.search")}
        pageSize={PAGE_SIZE}
        fit
        emptyState={<p className="py-6 text-center text-sm text-text-muted">{t("campaigns.people.none")}</p>}
        renderListItem={(person) => <CampaignPersonItem person={person} />}
      />
    </section>
  );
}

/** Una persona en una lista (la vista de celular y los cajones de las gráficas): qué pasó, lo que dijo y su ficha al tocarla. */
export function CampaignPersonItem({ person }: { person: CampaignRecipient }) {
  const t = useAppT();
  const { detailOf, openProfile } = usePeopleColumns();
  const result = personResultOf(person);
  return (
    <ListItem
      leading={<CustomerAvatar name={person.name} avatarUrl={person.avatarUrl} />}
      title={person.name}
      description={detailOf(person) ?? t(STAGE_KEYS[person.stage])}
      badge={<StatusBadge vocabulary={PERSON_VARIANT} status={result} label={t(PERSON_KEYS[result])} />}
      onClick={() => openProfile(person)}
    />
  );
}

function usePeopleColumns() {
  const t = useAppT();
  const navigate = useNavigate();
  const formatMoney = useMoney();
  const { formatDate } = useLocale();
  const dash = <span className="text-text-muted">—</span>;
  const openProfile = (person: CampaignRecipient) => navigate(`/clientes/${person.clientId}`);

  /** La línea de la vista lista: lo que respondió, cuándo reservó y lo que dejó. */
  const detailOf = (person: CampaignRecipient): string | null => {
    if (personResultOf(person) === "failed") return person.failReason;
    const parts = [
      person.reply ? `«${person.reply}»` : null,
      person.bookedAt ? t("campaigns.person.bookedOn", { date: formatDate(new Date(person.bookedAt), SHORT) }) : null,
      person.paid && person.revenue > 0 ? formatMoney(person.revenue) : null,
      person.couponUsed ? t("campaigns.person.coupon") : null,
      person.bookedAt ? (person.due ? t("campaigns.person.wasDue") : t("campaigns.person.extra")) : null,
    ];
    return parts.filter(Boolean).join(" · ") || null;
  };

  const columns: TableColumnSpec[] = [
    { id: "person", label: t("campaigns.people.col.person") },
    { id: "result", label: t("campaigns.people.col.result") },
    { id: "reply", label: t("campaigns.people.col.reply") },
    { id: "booked", label: t("campaigns.people.col.booked") },
    { id: "revenue", label: t("campaigns.people.col.revenue") },
    { id: "rhythm", label: t("campaigns.people.col.rhythm") },
  ];

  const cells: TableColumnCells<CampaignRecipient> = {
    person: {
      head: t("campaigns.people.col.person"),
      headClassName: "w-[30%]",
      cell: (person) => (
        <span className="flex min-w-0 items-center gap-3">
          <CustomerAvatar name={person.name} avatarUrl={person.avatarUrl} />
          <span className="flex min-w-0 flex-col">
            <button type="button" onClick={() => openProfile(person)} className="truncate text-left font-semibold text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50" data-testid="campaign-person">
              {person.name}
            </button>
            <span className="truncate text-ui text-text-muted">{t(STAGE_KEYS[person.stage])}</span>
          </span>
        </span>
      ),
    },
    result: {
      head: t("campaigns.people.col.result"),
      cell: (person) => {
        const result = personResultOf(person);
        return (
          <span className="flex min-w-0 flex-col items-start gap-1">
            <StatusBadge vocabulary={PERSON_VARIANT} status={result} label={t(PERSON_KEYS[result])} />
            {result === "failed" && person.failReason && <span className="truncate text-ui text-text-muted">{person.failReason}</span>}
          </span>
        );
      },
    },
    reply: { head: t("campaigns.people.col.reply"), cell: (person) => (person.reply ? <span className="truncate text-text-secondary">«{person.reply}»</span> : dash) },
    booked: {
      head: t("campaigns.people.col.booked"),
      cell: (person) =>
        person.bookedAt ? (
          <span className="flex flex-col">
            <span>{formatDate(new Date(person.bookedAt), SHORT)}</span>
            {person.couponUsed && <span className="text-ui text-text-muted">{t("campaigns.person.coupon")}</span>}
          </span>
        ) : (
          dash
        ),
    },
    revenue: { head: t("campaigns.people.col.revenue"), headClassName: "text-right", cellClassName: "text-right tabular-nums", cell: (person) => (person.paid && person.revenue > 0 ? formatMoney(person.revenue) : dash) },
    rhythm: {
      head: t("campaigns.people.col.rhythm"),
      cell: (person) => (person.bookedAt ? <Badge variant={person.due ? "outline" : "positive"}>{person.due ? t("campaigns.person.wasDue") : t("campaigns.person.extra")}</Badge> : dash),
    },
  };

  return { columns, cells, detailOf, openProfile };
}
