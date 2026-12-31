import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { customerPermissions } from "@/features/customers/customerPermissions";
import type { BookRow } from "@/features/customers2/types";
import { describeError } from "@/lib/api/errors";
import { useCustomers } from "~/data/customers";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { Avatar, StatusBadge } from "~/vaho/data-display";
import { OfflineBanner } from "~/vaho/device";
import { EmptyState } from "~/vaho/feedback";
import { DataList, type DataListAction, type ListItemSpec } from "~/vaho/lists";
import { Button } from "~/vaho/primitives";

import { callCustomer, writeCustomer } from "./contactCustomer";
import { CustomerFilters, CustomerFilterSheet } from "./CustomerFilters";
import { newCustomer, openCustomer } from "./customerRoutes";
import { BLOCKED_LABEL, CONDITION_VOCABULARY, rowText } from "./customerText";
import { setListOrder } from "./listOrder";
import { conditionRequest, useCustomerList } from "./useCustomerList";

function statusOf(row: BookRow): React.ReactNode {
  if (row.restrictions.includes("blocked")) return <StatusBadge status="error" label={BLOCKED_LABEL} />;
  const kind = row.state.condition?.kind;
  // «Aprendiendo su ritmo» no pide nada: en la fila solo quitaría sitio al nombre.
  if (!kind || kind === "learning") return undefined;
  // Sin la explicación al tocar: en una fila, el toque es para abrir la ficha.
  return <StatusBadge status="neutral" vocabulary={{ neutral: { ...CONDITION_VOCABULARY[kind], hint: undefined } }} />;
}

const customerItem = (row: BookRow): ListItemSpec => ({
  title: row.name,
  description: rowText(row),
  leading: <Avatar name={row.name} src={row.avatarUrl} />,
  badge: statusOf(row),
});

const CONTACT_ACTIONS: readonly DataListAction<BookRow>[] = [
  { id: "write", label: "Escribir", icon: "chat", tone: "positive", swipe: "trailing", onPress: ([row]) => row && writeCustomer(row.phone) },
  { id: "call", label: "Llamar", icon: "phone", swipe: "trailing", onPress: ([row]) => row && callCustomer(row.phone) },
];

const EMPTY: readonly never[] = [];

/** Los clientes de quien mira: por condición, con filtros y orden, y su ficha al tocar. La usan «Clientes» y «Mi cartera». */
export function CustomersScreen({ title }: { title: string }) {
  const { status, access } = useSession();
  const { data, error, isPending, refetch, dataUpdatedAt } = useCustomers();
  const { canCreate, showContact, showMoney } = customerPermissions(access);
  const rows = data?.items ?? EMPTY;
  const { condicion, pedido } = useLocalSearchParams<{ condicion?: string; pedido?: string }>();
  const list = useCustomerList(rows, conditionRequest(condicion, pedido));
  const isFiltered = list.visible.length < rows.length;
  // En la doc no hay servidor: la lista se enseña vacía.
  const loading = isPending && status !== "demo";

  const filterProps = { rows, barbers: data?.barbers ?? EMPTY, list, showMoney };

  return (
    <DataList
      title={title}
      rows={list.visible}
      getRowId={(row) => row.id}
      item={customerItem}
      noun="cliente"
      onRowPress={(row) => {
        setListOrder(list.visible.map(({ id }) => id));
        openCustomer(access, row.id);
      }}
      // El celular es un permiso aparte: sin él no se enseña, ni se busca, ni se llama.
      actions={showContact ? CONTACT_ACTIONS : undefined}
      screenActions={canCreate ? [{ id: "create", label: t("customers.action.create"), icon: "userAdd", scope: ["screen"], primary: true, create: true, onSelect: newCustomer }] : undefined}
      // Sin «Crear cliente» no hay fila que cerrar: los filtros se quedan en la tira de condiciones.
      filters={canCreate && rows.length > 0 ? <CustomerFilterSheet {...filterProps} iconOnly /> : undefined}
      searchBy={(row) => [row.name, ...(showContact ? [row.phone, row.email] : [])].join(" ")}
      searchPlaceholder={showContact ? "Buscar por nombre o celular" : "Buscar por nombre"}
      loading={loading}
      error={error && !data ? describeError(error).title : null}
      onRetry={() => void refetch()}
      onRefresh={() => refetch({ throwOnError: true })}
      summary={rows.length ? `${isFiltered ? `${list.visible.length} de ` : ""}${rows.length} ${rows.length === 1 ? "cliente" : "clientes"}` : undefined}
      noMatch={isFiltered ? { onClear: list.clearAll } : undefined}
      header={
        <>
          <OfflineBanner lastSync={dataUpdatedAt ? new Date(dataUpdatedAt) : undefined} />
          {loading || rows.length > 0 ? <CustomerFilters {...filterProps} hasSheet={!canCreate} loading={loading} /> : null}
        </>
      }
      emptyState={
        <EmptyState
          icon="users"
          title="Todavía no hay clientes"
          description="Aparecen aquí con su primera reserva."
          action={canCreate ? <Button onPress={newCustomer}>{t("customers.action.create")}</Button> : undefined}
        />
      }
    />
  );
}
