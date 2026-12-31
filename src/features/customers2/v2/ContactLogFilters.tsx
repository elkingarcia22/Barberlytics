import * as React from "react";
import { useAppT } from "@/app/i18n";
import { DateRangePicker } from "@/components/date";
import { FilterBar, FilterPanel, type ActiveFilter } from "@/components/filters";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { useCompactViewport } from "@/lib/viewport";
import { CONTACT_CHANNEL_KEYS, CONTACT_TYPE_KEYS, NO_CONTACT_FILTERS, type ContactChannel, type ContactFilters, type ContactType } from "../contactLog";
import { FilterField } from "../FilterSheetRow";
import { ALL_TIME } from "../visitStats";

const ALL = "__all";
const isChannel = (value: string): value is ContactChannel => value in CONTACT_CHANNEL_KEYS;
const isType = (value: string): value is ContactType => value in CONTACT_TYPE_KEYS;
const CHANNELS = Object.keys(CONTACT_CHANNEL_KEYS).filter(isChannel);

interface ContactLogFiltersProps {
  filters: ContactFilters;
  onChange: (filters: ContactFilters) => void;
  types: readonly ContactType[];
  now: Date;
}

/** Canal, tipo y fechas. En pantalla chica el periodo va dentro del panel, como en «Su historial». */
export function ContactLogFilters({ filters, onChange, types, now }: ContactLogFiltersProps) {
  const t = useAppT();
  const compact = useCompactViewport();
  // El rango a medio elegir vive aparte: la lista cambia cuando está completo.
  const [draft, setDraft] = React.useState<{ from?: Date; to?: Date } | null>(null);
  const pickRange = (range: { from?: Date; to?: Date } | undefined) => {
    if (range?.from && !range.to) return setDraft(range);
    setDraft(null);
    onChange({ ...filters, range: range?.from ? { from: range.from, to: range.to ?? null } : ALL_TIME });
  };
  const clear = () => {
    setDraft(null);
    onChange(NO_CONTACT_FILTERS);
  };
  const { channel, type, range } = filters;
  const period = <DateRangePicker className="w-full lg:w-60" placeholder={t("book.v2.visits.range.all")} value={draft ?? { from: range.from ?? undefined, to: range.to ?? (range.from ? now : undefined) }} onChange={pickRange} />;
  const chips: ActiveFilter[] = [
    ...(channel ? [{ id: "channel", label: t("book.v2.contacts.channel"), value: t(CONTACT_CHANNEL_KEYS[channel]), onRemove: () => onChange({ ...filters, channel: null }) }] : []),
    ...(type ? [{ id: "type", label: t("book.v2.contacts.type"), value: t(CONTACT_TYPE_KEYS[type]), onRemove: () => onChange({ ...filters, type: null }) }] : []),
  ];

  return (
    <FilterBar
      variant="inset"
      activeFilters={chips}
      onClearFilters={clear}
      filters={
        <>
          {!compact && period}
          <FilterPanel
            count={chips.length + (compact && range.from ? 1 : 0)}
            onClear={clear}
            label={t("calendar.filters.button")}
            ariaLabel={t("book.v2.contacts.filters")}
            clearLabel={t("calendar.filters.clear")}
            testId="contacts-filters"
            triggerClassName="h-10 max-lg:h-11"
          >
            {compact && <FilterField label={t("book.ret.scope.dates")}>{period}</FilterField>}
            <FilterField label={t("book.v2.contacts.channel")}>
              <SingleSelect
                options={[{ value: ALL, label: t("book.v2.contacts.allChannels") }, ...CHANNELS.map((value) => ({ value, label: t(CONTACT_CHANNEL_KEYS[value]) }))]}
                value={channel ?? ALL}
                onValueChange={(value) => onChange({ ...filters, channel: isChannel(value) ? value : null })}
                data-testid="contacts-filter-channel"
              />
            </FilterField>
            <FilterField label={t("book.v2.contacts.type")}>
              <SingleSelect
                options={[{ value: ALL, label: t("book.v2.contacts.allTypes") }, ...types.map((value) => ({ value, label: t(CONTACT_TYPE_KEYS[value]) }))]}
                value={type ?? ALL}
                onValueChange={(value) => onChange({ ...filters, type: isType(value) ? value : null })}
                data-testid="contacts-filter-type"
              />
            </FilterField>
          </FilterPanel>
        </>
      }
    />
  );
}
