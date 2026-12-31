import { router } from "expo-router";

import type { Access } from "@/features/access/access";
import type { BookConditionKind } from "@/features/customers2/types";

/** La ficha se abre en la pestaña de quien mira: «Mi cartera» para el barbero, «Clientes» para el resto. `withAnchor`: «Atrás» lleva a la lista. */
export function openCustomer(access: Access, id: string, options?: { withAnchor?: boolean }): void {
  if (access.isBarber) router.push({ pathname: "/cartera/[id]", params: { id } }, options);
  else router.push({ pathname: "/clientes/[id]", params: { id } }, options);
}

export const newCustomer = (): void => router.push("/cliente/nuevo");
export const editCustomer = (id: string): void => router.push({ pathname: "/cliente/[id]/editar", params: { id } });
export const noteCustomer = (id: string): void => router.push({ pathname: "/cliente/[id]/nota", params: { id } });
export const blockCustomer = (id: string): void => router.push({ pathname: "/cliente/[id]/bloquear", params: { id } });

/** La lista ya filtrada por su condición. `pedido` cambia cada vez: volver a pedir lo mismo también filtra. */
export const openCustomersIn = (condition: BookConditionKind | null): void => router.navigate({ pathname: "/clientes", params: { condicion: condition ?? "", pedido: String(Date.now()) } });
