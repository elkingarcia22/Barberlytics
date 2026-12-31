import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import type { NavEntry, SettingsGroup } from "@/components/app-shell";
import type { SearchEngine } from "@/components/search";
import { canOpen, type Access } from "@/features/access";
import { useMoney } from "@/features/calendar/calendarFormat";
import { bookApi } from "@/features/customers2/api";
import { bookKeys } from "@/features/customers2/queries";
import { productsApi } from "@/features/products/api";
import { productKeys } from "@/features/products/queries";
import { servicesApi } from "@/features/services/api";
import { serviceKeys } from "@/features/services/queries";
import { teamApi } from "@/features/team/api";
import { teamKeys } from "@/features/team/queries";
import { helpPath, useHelpSearchDocs } from "@/help/content";
import { useLocale } from "@/i18n";
import { ThemaIcon } from "@/icons";
import type { HelpRole } from "@/lib/help/types";
import { useAppT } from "../i18n";
import { useAppointmentSearch } from "./useAppointmentSearch";
import { createAppSearch, type AppSearchHelp } from "./appSearch";
import { customerDocs, productDocs, screenDocs, serviceDocs, settingDocs, teamDocs, type SearchContext } from "./appSearchDocs";

const WHEN: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" };

interface AppSearchOptions {
  access: Access;
  branchId: string;
  branches: readonly { id: string; name: string }[];
  navigation: readonly NavEntry[];
  settings: readonly SettingsGroup[];
  go: (path: string) => void;
  openPersonalization: () => void;
}

const helpRoleOf = (access: Access): HelpRole => (access.isBarber ? "barbero" : access.role === "owner" || access.role === "admin" ? access.role : "recepcion");

/**
 * El buscador de la cabecera. Las pantallas y los ajustes están desde el principio; los clientes, las citas, el equipo, el
 * catálogo y la ayuda se piden la primera vez que se abre, y solo lo que el rol puede abrir. Son las mismas
 * consultas de cada pantalla: un cliente recién creado ya se encuentra.
 */
export function useAppSearch({ access, branchId, branches, navigation, settings, go, openPersonalization }: AppSearchOptions): SearchEngine {
  const t = useAppT();
  const formatMoney = useMoney();
  const { formatDate } = useLocale();
  const [isWanted, setIsWanted] = React.useState(false);

  const customers = useQuery({ queryKey: bookKeys.list(), queryFn: ({ signal }) => bookApi.list(signal), enabled: isWanted && canOpen(access, "customers") });
  const team = useQuery({ queryKey: teamKeys.members(branchId, false), queryFn: ({ signal }) => teamApi.members(branchId, false, signal), enabled: isWanted && canOpen(access, "team") });
  const services = useQuery({ queryKey: serviceKeys.catalog(branchId), queryFn: ({ signal }) => servicesApi.catalog(branchId, signal), enabled: isWanted && canOpen(access, "services") });
  const products = useQuery({ queryKey: productKeys.catalog(branchId), queryFn: ({ signal }) => productsApi.catalog(branchId, signal), enabled: isWanted && canOpen(access, "products") });
  const upcoming = useQuery({ queryKey: bookKeys.upcoming(), queryFn: ({ signal }) => bookApi.upcoming(signal), enabled: isWanted && canOpen(access, "customers") });
  const helpDocs = useHelpSearchDocs(isWanted);

  const context = React.useMemo<SearchContext>(
    () => ({ t, access, go, formatMoney, formatWhen: (iso) => formatDate(new Date(iso), WHEN), branchName: (id) => branches.find((branch) => branch.id === id)?.name }),
    [t, access, go, formatMoney, formatDate, branches]
  );
  const appointments = useAppointmentSearch({ access, branchId, isWanted, go, formatMoney, formatWhen: context.formatWhen });
  const docs = React.useMemo(
    () => [
      ...screenDocs(navigation, context, helpPath()),
      ...(customers.data ? customerDocs(customers.data.items, context, upcoming.data) : []),
      ...(team.data ? teamDocs(team.data.items, context, team.data.levels) : []),
      ...(services.data ? serviceDocs(services.data, context) : []),
      ...(products.data ? productDocs(products.data, context) : []),
      ...settingDocs(settings, context, openPersonalization),
    ],
    [navigation, settings, context, customers.data, upcoming.data, team.data, services.data, products.data, openPersonalization]
  );
  const help = React.useMemo<AppSearchHelp | undefined>(
    () =>
      helpDocs.data && {
        docs: helpDocs.data,
        role: helpRoleOf(access),
        toHit: (doc) => ({ id: `help-${doc.id}`, title: doc.title, path: [doc.sectionTitle ?? t("help.title")], icon: <ThemaIcon name="book" />, onSelect: () => go(helpPath(doc.id)) }),
      },
    [helpDocs.data, access, go, t]
  );
  const search = React.useMemo(
    () =>
      createAppSearch({
        docs,
        help,
        appointments: appointments.search,
        labels: { screens: t("search.group.screens"), customers: t("nav.clients"), team: t("nav.team"), services: t("nav.services"), products: t("nav.products"), appointments: t("search.group.appointments"), settings: t("settings.title"), help: t("help.title") },
      }),
    [docs, help, appointments.search, t]
  );

  // La ayuda vive fuera: si no llega, la búsqueda sigue entera y no hay nada que avisar.
  const records = [customers, team, services, products, appointments];
  const isPending = records.some((query) => query.isLoading);
  const notice = records.some((query) => query.isError) ? t("search.recordsFailed") : undefined;

  return React.useMemo<SearchEngine>(
    () => ({
      search: (query) => ({ ...search.search(query), isPending, notice }),
      find: search.find,
      // Abrir la búsqueda por primera vez es lo que pide los registros.
      load: isWanted ? undefined : () => Promise.resolve(setIsWanted(true)),
    }),
    [search, isPending, notice, isWanted]
  );
}
