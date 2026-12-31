import { addDays } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { buildSearchIndex, searchAppointments } from "@/features/calendar/searchModel";
import { useCalendarRange } from "~/data/agendaViews";
import { dayKey } from "~/data/calendar";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { DATE_FNS, shortDate } from "~/vaho/date/dateText";
import { OfflineBanner } from "~/vaho/device";
import { EmptyState } from "~/vaho/feedback";
import { ListSection } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { SearchField, useAnnounceCount, useScreenSearch } from "~/vaho/search";

import { AgendaError } from "./AgendaError";
import { AgendaListSkeleton } from "./AgendaListSkeleton";
import { AppointmentRow } from "./AppointmentRow";
import { countText } from "./agendaText";
import { useAgendaDay } from "./useAgendaDay";

/** Lo que abarca la búsqueda, igual que en la web: un mes hacia atrás y mes y medio hacia delante. */
const DAYS_BACK = 30;
const DAYS_AHEAD = 45;

/** Buscar una cita por quién, con quién, qué o cuándo. Primero las que vienen. */
export function AgendaSearchScreen() {
  const { status } = useSession();
  const [query, setQuery] = React.useState("");
  const deferred = React.useDeferredValue(query);
  const [today] = React.useState(() => new Date());
  const { ctx, now, can, error: contextError, refetch } = useAgendaDay(dayKey(today));
  const from = addDays(today, -DAYS_BACK);
  const to = addDays(today, DAYS_AHEAD);
  const range = useCalendarRange(dayKey(from), dayKey(to));

  const index = React.useMemo(() => (ctx && range.data ? buildSearchIndex({ appointments: range.data, ctx, t, dateLocale: DATE_FNS.locale }) : null), [ctx, range.data]);
  const { items, total } = React.useMemo(() => (index ? searchAppointments(index, deferred, now) : { items: [], total: 0 }), [index, deferred, now]);
  const hasQuery = deferred.trim().length > 0;
  const error = index ? null : (range.error ?? contextError);

  const placeholder = can.canContact ? t("calendar.search.placeholder") : "Nombre, barbero, servicio, estado…";
  const { isNative } = useScreenSearch({ onChangeText: setQuery, placeholder });
  useAnnounceCount(index ? deferred : "", total, "cita", "citas");

  const span = t("calendar.search.range", { from: shortDate(from), to: shortDate(to) });
  const count = total > items.length ? t("calendar.search.countMore", { shown: items.length, total }) : countText(total);
  return (
    <ModuleScreen title={t("calendar.search.label")}>
      <View className="gap-4">
        {isNative ? null : <SearchField value={query} onChangeText={setQuery} placeholder={placeholder} autoFocus />}
        <OfflineBanner lastSync={range.dataUpdatedAt ? new Date(range.dataUpdatedAt) : undefined} />
        {error ? (
          <AgendaError error={error} onRetry={() => Promise.all([range.refetch(), refetch()])} />
        ) : !hasQuery ? (
          <EmptyState icon="search" title="Busca una cita" description={`${can.canContact ? t("calendar.search.hint") : "Busca por nombre, barbero, servicio, estado, día u hora."} ${span}.`} />
        ) : !index && status !== "demo" ? (
          <AgendaListSkeleton rows={4} />
        ) : !ctx || items.length === 0 ? (
          <EmptyState icon="search" title={t("calendar.search.empty", { query: deferred.trim() })} description={can.canContact ? t("calendar.search.emptyHint") : "Prueba con el barbero, el servicio o el estado."} />
        ) : (
          <ListSection records title={`${count} · ${span}`}>
            {items.map((item) => (
              <AppointmentRow key={item.id} appointment={item} ctx={ctx} showDay />
            ))}
          </ListSection>
        )}
      </View>
    </ModuleScreen>
  );
}
