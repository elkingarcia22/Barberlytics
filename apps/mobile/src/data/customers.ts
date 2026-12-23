import { useQuery } from "@tanstack/react-query";

import { bookResponseSchema, type BookResponse, type BookRow } from "@/features/customers2/types";
import { useSession } from "~/session/SessionProvider";

import { api } from "./api";

/** Los clientes de quien mira. El servidor ya recorta al barbero a los suyos. */
export function useCustomers() {
  const { status, access, scopeKey } = useSession();
  // «Ver como» un barbero no cambia lo que manda el servidor (la sesión es de quien mira): se recorta aquí.
  const mustTrim = access.previewing && access.isBarber;
  const memberId = access.member?.id;
  return useQuery({
    queryKey: ["customers", scopeKey],
    enabled: status === "authenticated",
    queryFn: ({ signal }) => api.get<BookResponse>("/customers-v2", { schema: bookResponseSchema, signal }),
    select: ({ items }): readonly BookRow[] => (mustTrim ? items.filter((row) => Boolean(memberId) && (row.preferredBarberId === memberId || row.state.relationship.barberId === memberId)) : items),
  });
}
