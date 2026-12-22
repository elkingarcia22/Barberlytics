import { format, isThisYear } from "date-fns";
import { es } from "date-fns/locale";

import type { BookRow } from "@/features/customers2/types";
import { describeError } from "@/lib/api/errors";
import { useCustomers } from "~/data/customers";
import { useSession } from "~/session/SessionProvider";
import { Avatar, StatusBadge } from "~/vaho/data-display";
import { OfflineBanner } from "~/vaho/device";
import { EmptyState } from "~/vaho/feedback";
import { DataList, type ListItemSpec } from "~/vaho/lists";

function visitsText({ state }: BookRow): string {
  if (!state.lastVisitAt) return "Aún no viene";
  const last = new Date(state.lastVisitAt);
  const day = format(last, isThisYear(last) ? "d MMM" : "d MMM yyyy", { locale: es });
  return `${state.completedVisits} ${state.completedVisits === 1 ? "visita" : "visitas"} · última el ${day}`;
}

const customerItem = (row: BookRow): ListItemSpec => ({
  title: row.name,
  description: visitsText(row),
  leading: <Avatar name={row.name} src={row.avatarUrl} />,
  badge: row.restrictions.includes("blocked") ? <StatusBadge status="error" label="Bloqueado" /> : undefined,
});

/**
 * Los clientes de quien mira, con datos: la primera lista de la app que carga, falla, reintenta y se actualiza.
 * Es la base de la pantalla de Clientes; filtros y ficha llegan con ella. La usan «Clientes» y «Mi cartera».
 */
export function CustomersScreen({ title }: { title: string }) {
  const { status, access } = useSession();
  const { data, error, isPending, refetch, dataUpdatedAt } = useCustomers();
  // El celular es un permiso aparte: sin él no se enseña ni se busca.
  const canSeePhone = access.can("client-info", "active");
  return (
    <DataList
      title={title}
      rows={data ?? []}
      getRowId={(row) => row.id}
      item={customerItem}
      noun="cliente"
      searchBy={(row) => [row.name, ...(canSeePhone ? [row.phone, row.email] : [])].join(" ")}
      searchPlaceholder={canSeePhone ? "Buscar por nombre o celular" : "Buscar por nombre"}
      // En la doc no hay servidor: la lista se enseña vacía.
      loading={isPending && status !== "demo"}
      error={error && !data ? describeError(error).title : null}
      onRetry={() => void refetch()}
      onRefresh={() => refetch({ throwOnError: true })}
      summary={data?.length ? `${data.length} ${data.length === 1 ? "cliente" : "clientes"}` : undefined}
      header={<OfflineBanner lastSync={dataUpdatedAt ? new Date(dataUpdatedAt) : undefined} />}
      emptyState={<EmptyState icon="users" title="Todavía no hay clientes" description="Aparecen aquí con su primera reserva." />}
    />
  );
}
