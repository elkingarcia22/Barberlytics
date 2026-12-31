import * as React from "react";
import { addDays, format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { calendarLocale } from "@/components/date/calendarLocale";
import type { SearchHit } from "@/components/search";
import { canOpen, type Access } from "@/features/access";
import { calendarAccess } from "@/features/calendar/calendarAccess";
import { calendarApi } from "@/features/calendar/api";
import { attendeeName, findBarber, findClient, servicesOf } from "@/features/calendar/calendarModel";
import { calendarKeys } from "@/features/calendar/queries";
import { buildSearchIndex, searchAppointments, type SearchIndexEntry } from "@/features/calendar/searchModel";
import { STATUS_KEYS, type Appointment } from "@/features/calendar/types";
import { useLocale } from "@/i18n";
import { useAppT } from "../i18n";
import { PersonPhoto } from "./PersonPhoto";

/** Lo que abarca: un mes hacia atrás y mes y medio hacia delante. */
const DAYS_BACK = 30;
const DAYS_AHEAD = 45;
const DAY_FORMAT = "yyyy-MM-dd";
const CATALOG_STALE_MS = 5 * 60_000;
const RANGE_STALE_MS = 30_000;
/** Con menos letras, un trozo suelto está en casi cualquier cita. */
const MIN_QUERY = 3;

interface AppointmentSearchOptions {
  access: Access;
  branchId: string;
  isWanted: boolean;
  go: (path: string) => void;
  formatMoney: (value: number) => string;
  formatWhen: (iso: string) => string;
}

export interface AppointmentSearch {
  search: (query: string) => SearchHit[];
  isLoading: boolean;
  isError: boolean;
}

const pathOf = ({ id, start }: Appointment): string => `/calendario?fecha=${start.slice(0, DAY_FORMAT.length)}&cita=${encodeURIComponent(id)}`;

/**
 * Las citas en el buscador de la cabecera, con el mismo motor de la agenda: por cliente, celular, barbero,
 * servicio, estado, día u hora. Elegir una abre su día con ella abierta. Quien solo ve su columna busca solo en ella.
 */
export function useAppointmentSearch({ access, branchId, isWanted, go, formatMoney, formatWhen }: AppointmentSearchOptions): AppointmentSearch {
  const t = useAppT();
  const { locale, current } = useLocale();
  const { ownBarberId, canViewAppointments } = React.useMemo(() => calendarAccess(access), [access]);
  const enabled = isWanted && canOpen(access, "calendar") && canViewAppointments;
  const today = new Date();
  const from = format(addDays(today, -DAYS_BACK), DAY_FORMAT);
  const to = format(addDays(today, DAYS_AHEAD), DAY_FORMAT);
  const catalog = useQuery({ queryKey: calendarKeys.catalog(branchId), queryFn: ({ signal }) => calendarApi.catalog(branchId, signal), staleTime: CATALOG_STALE_MS, enabled });
  const range = useQuery({ queryKey: calendarKeys.range(branchId, from, to), queryFn: ({ signal }) => calendarApi.range(branchId, from, to, signal), staleTime: RANGE_STALE_MS, enabled });

  const search = React.useMemo(() => {
    const known = catalog.data;
    const items = range.data?.items;
    if (!enabled || !known || !items) return () => [];
    // Se arma con la primera búsqueda: abrir la ventana no espera por él.
    let index: SearchIndexEntry[] | undefined;
    const indexed = () =>
      (index ??= buildSearchIndex({
        appointments: items.filter((item) => !ownBarberId || item.barberId === ownBarberId),
        ctx: { catalog: known, intl: current.intl, formatMoney, now: new Date() },
        t,
        dateLocale: calendarLocale(locale),
      }));
    const toHit = (appointment: Appointment): SearchHit => {
      const name = attendeeName(known, appointment) ?? t("calendar.clientType.walkin");
      const photo = appointment.guestName ? null : (findClient(known, appointment.clientId)?.avatarUrl ?? null);
      const services = servicesOf(known, appointment).map((service) => service.name).join(" + ");
      const barber = findBarber(known, appointment.barberId)?.name.split(" ")[0];
      return {
        id: `appointment-${appointment.id}`,
        title: name,
        path: [[formatWhen(appointment.start), services, barber, t(STATUS_KEYS[appointment.status])].filter(Boolean).join(" · ")],
        media: <PersonPhoto name={name} src={photo} />,
        onSelect: () => go(pathOf(appointment)),
      };
    };
    return (query: string) => (query.trim().length < MIN_QUERY ? [] : searchAppointments(indexed(), query, new Date()).items.map(toHit));
  }, [enabled, catalog.data, range.data, ownBarberId, current.intl, locale, formatMoney, formatWhen, go, t]);

  return { search, isLoading: catalog.isLoading || range.isLoading, isError: catalog.isError || range.isError };
}
