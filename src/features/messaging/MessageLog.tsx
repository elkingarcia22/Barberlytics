import * as React from "react";
import { useNavigate } from "react-router";
import { useAppT } from "@/app/i18n";
import { ListItem, ListItemGroup } from "@/components/data-display";
import { DateRangePicker } from "@/components/date";
import { EmptyState } from "@/components/feedback";
import { FilterBar, FilterPanel, type ActiveFilter } from "@/components/filters";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { InfoCard } from "@/components/layout";
import { PaginationShell } from "@/components/navigation";
import { Badge } from "@/components/ui/badge";
import { IconTile } from "@/components/utility";
import { MESSAGE_CHANNEL_KEYS, MESSAGE_KIND_KEYS, messageStatusKey, type MessageChannel, type MessageKind } from "@/features/calendar/messages";
import { dayKeyOf } from "@/features/calendar/waitlistModel";
import { branchName, maskPhone } from "@/features/customers/customersUtils";
import { FilterField } from "@/features/customers2/FilterSheetRow";
import { useLocale } from "@/i18n";
import type { GlyphIcon } from "@/icons/glyphs";
import { Mail } from "@/icons/glyphs/Mail";
import { MessageCircle } from "@/icons/glyphs/MessageCircle";
import { MessageSquareText } from "@/icons/glyphs/MessageSquareText";
import { QueryBoundary } from "@/lib/query";
import { useCompactViewport } from "@/lib/viewport";
import { useMessageLog, type LoggedMessage, type MessageLogFilters } from "./messagingApi";

const ALL = "__all";
const NO_FILTERS: MessageLogFilters = { channel: null, kind: null, from: null, to: null, q: "", page: 1 };
const DAY_TIME: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" };
const ICONS: Readonly<Record<MessageChannel, GlyphIcon>> = { whatsapp: MessageCircle, sms: MessageSquareText, email: Mail };
const isChannel = (value: string): value is MessageChannel => value in MESSAGE_CHANNEL_KEYS;
const isKind = (value: string): value is MessageKind => value in MESSAGE_KIND_KEYS;
const CHANNELS = Object.keys(MESSAGE_CHANNEL_KEYS).filter(isChannel);
const KINDS = Object.keys(MESSAGE_KIND_KEYS).filter(isKind);
const dateOf = (day: string | null): Date | undefined => (day ? new Date(`${day}T12:00:00`) : undefined);

/** Todo lo que se les envió a los clientes, con filtros de canal, tipo y fechas, y de a 50. */
export function MessageLog() {
  const t = useAppT();
  const [filters, setFilters] = React.useState<MessageLogFilters>(NO_FILTERS);
  const query = useMessageLog({ ...filters, q: React.useDeferredValue(filters.q) });
  const change = (next: Partial<MessageLogFilters>) => setFilters((current) => ({ ...current, page: 1, ...next }));
  const isFiltered = Boolean(filters.channel || filters.kind || filters.from || filters.q.trim());
  return (
    <InfoCard title={t("messaging.log.title")} description={t("messaging.log.hint")} testId="message-log">
      <div className="space-y-4">
        <LogFilters filters={filters} onChange={change} />
        <QueryBoundary query={query} skeleton="list">
          {({ items, total, page, pageSize }) =>
            items.length === 0 ? (
              isFiltered ? (
                <EmptyState variant="filtered" title={t("book.emptyFiltered")} />
              ) : (
                <EmptyState title={t("messaging.log.empty")} description={t("messaging.log.emptyHint")} />
              )
            ) : (
              <>
                <ListItemGroup>
                  {items.map((message) => (
                    <LogRow key={message.id} message={message} />
                  ))}
                </ListItemGroup>
                {total > pageSize && <PaginationShell page={page} pageCount={Math.ceil(total / pageSize)} totalItems={total} pageSize={pageSize} onPageChange={(next) => change({ page: next })} />}
              </>
            )
          }
        </QueryBoundary>
      </div>
    </InfoCard>
  );
}

function LogRow({ message }: { message: LoggedMessage }) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatDate } = useLocale();
  const compact = useCompactViewport();
  const Icon = ICONS[message.channel];
  const hasFailed = message.status === "failed" || message.delivery === "undelivered";
  const to = message.to && (message.channel === "email" ? message.to : maskPhone(message.to));
  const when = formatDate(new Date(message.localAt), DAY_TIME);
  const detail = [t(MESSAGE_KIND_KEYS[message.kind]), hasFailed && message.error?.replace(/\.$/, ""), t(MESSAGE_CHANNEL_KEYS[message.channel]), to, message.branchId && branchName(message.branchId)].filter(Boolean).join(" · ");
  return (
    <ListItem
      data-testid="log-message"
      onClick={() => navigate(`/clientes/${message.client.id}?pestana=relacion`)}
      leading={<IconTile size="md" tone={hasFailed ? "negative" : "neutral"} icon={<Icon />} />}
      title={message.client.name}
      description={compact ? <span className="whitespace-normal break-words">{`${detail} · ${when}`}</span> : detail}
      badge={<Badge variant={hasFailed ? "negative" : message.delivery === "delivered" ? "positive" : "neutral"}>{t(messageStatusKey(message))}</Badge>}
      meta={compact ? undefined : when}
    />
  );
}

function LogFilters({ filters, onChange }: { filters: MessageLogFilters; onChange: (next: Partial<MessageLogFilters>) => void }) {
  const t = useAppT();
  const compact = useCompactViewport();
  // El rango a medio elegir vive aparte: la lista cambia cuando está completo.
  const [draft, setDraft] = React.useState<{ from?: Date; to?: Date } | null>(null);
  const { channel, kind, from, to } = filters;
  const pickRange = (range: { from?: Date; to?: Date } | undefined) => {
    if (range?.from && !range.to) return setDraft(range);
    setDraft(null);
    onChange({ from: range?.from ? dayKeyOf(range.from) : null, to: range?.to ? dayKeyOf(range.to) : null });
  };
  const clear = () => {
    setDraft(null);
    onChange(NO_FILTERS);
  };
  const period = <DateRangePicker className="w-full lg:w-60" placeholder={t("book.v2.visits.range.all")} value={draft ?? { from: dateOf(from), to: dateOf(to) }} onChange={pickRange} />;
  const chips: ActiveFilter[] = [
    ...(channel ? [{ id: "channel", label: t("book.v2.contacts.channel"), value: t(MESSAGE_CHANNEL_KEYS[channel]), onRemove: () => onChange({ channel: null }) }] : []),
    ...(kind ? [{ id: "kind", label: t("book.v2.contacts.type"), value: t(MESSAGE_KIND_KEYS[kind]), onRemove: () => onChange({ kind: null }) }] : []),
  ];
  return (
    <FilterBar
      variant="inset"
      searchValue={filters.q}
      onSearchChange={(q) => onChange({ q })}
      searchPlaceholder={t("messaging.log.search")}
      activeFilters={chips}
      onClearFilters={clear}
      filters={
        <>
          {!compact && period}
          <FilterPanel count={chips.length + (compact && from ? 1 : 0)} onClear={clear} label={t("calendar.filters.button")} ariaLabel={t("book.v2.contacts.filters")} clearLabel={t("calendar.filters.clear")} testId="log-filters" triggerClassName="h-10 max-lg:h-11">
            {compact && <FilterField label={t("book.ret.scope.dates")}>{period}</FilterField>}
            <FilterField label={t("book.v2.contacts.channel")}>
              <SingleSelect options={[{ value: ALL, label: t("book.v2.contacts.allChannels") }, ...CHANNELS.map((value) => ({ value, label: t(MESSAGE_CHANNEL_KEYS[value]) }))]} value={channel ?? ALL} onValueChange={(value) => onChange({ channel: isChannel(value) ? value : null })} data-testid="log-filter-channel" />
            </FilterField>
            <FilterField label={t("book.v2.contacts.type")}>
              <SingleSelect options={[{ value: ALL, label: t("book.v2.contacts.allTypes") }, ...KINDS.map((value) => ({ value, label: t(MESSAGE_KIND_KEYS[value]) }))]} value={kind ?? ALL} onValueChange={(value) => onChange({ kind: isKind(value) ? value : null })} data-testid="log-filter-kind" />
            </FilterField>
          </FilterPanel>
        </>
      }
    />
  );
}
