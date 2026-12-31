import { canOpen } from "@/features/access/access";
import { customerPermissions } from "@/features/customers/customerPermissions";
import type { BookRow } from "@/features/customers2/types";
import { describeError } from "@/lib/api/errors";
import { openCustomer } from "~/customers/customerRoutes";
import { BLOCKED_LABEL, rowText } from "~/customers/customerText";
import { setListOrder } from "~/customers/listOrder";
import { useCustomers } from "~/data/customers";
import { useSession } from "~/session/SessionProvider";
import { Avatar } from "~/vaho/data-display";
import { OfflineBanner } from "~/vaho/device";
import { GlobalSearch, type SearchObjectItem } from "~/vaho/search";

import { openFromSearch } from "./openFromSearch";
import { useSearchScreens } from "./useSearchScreens";

/**
 * La búsqueda con la sesión abierta: los clientes que puede ver quien mira, con los mismos datos que su lista, y las
 * pantallas que puede abrir. El celular es un permiso aparte: sin él no se enseña ni se busca.
 */
export function AppSearch() {
  const { access, user } = useSession();
  const { showContact } = customerPermissions(access);
  const seesCustomers = canOpen(access, "customers") || canOpen(access, "myPortfolio");
  const { data, error, isPending, refetch, dataUpdatedAt } = useCustomers(seesCustomers);
  const screens = useSearchScreens();

  const toItem = (row: BookRow): SearchObjectItem => ({
    id: row.id,
    title: row.name,
    detail: [row.restrictions.includes("blocked") ? BLOCKED_LABEL : null, rowText(row)].filter(Boolean).join(" · "),
    keywords: showContact ? [row.phone, row.email] : undefined,
    kind: "Cliente",
    group: "Clientes",
    leading: <Avatar name={row.name} src={row.avatarUrl} />,
    onSelect: () =>
      openFromSearch(() => {
        setListOrder([row.id]);
        openCustomer(access, row.id, { withAnchor: true });
      }),
  });

  return (
    <GlobalSearch
      objects={data?.items.map(toItem)}
      navigate={screens}
      // De cada persona: en un teléfono compartido no se ve a quién buscó la otra.
      recentsKey={`vaho.search.recents.${user.id}`}
      byPhone={showContact}
      loading={seesCustomers && isPending}
      error={error && !data ? describeError(error).title : null}
      onRetry={() => void refetch()}
      header={<OfflineBanner lastSync={dataUpdatedAt ? new Date(dataUpdatedAt) : undefined} />}
    />
  );
}
