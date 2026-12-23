import { router } from "expo-router";

import type { Access } from "@/features/access/access";

/** La ficha se abre en la pestaña de quien mira: «Mi cartera» para el barbero, «Clientes» para el resto. */
export function openCustomer(access: Access, id: string): void {
  if (access.isBarber) router.push({ pathname: "/cartera/[id]", params: { id } });
  else router.push({ pathname: "/clientes/[id]", params: { id } });
}

export const newCustomer = (): void => router.push("/cliente/nuevo");
export const editCustomer = (id: string): void => router.push({ pathname: "/cliente/[id]/editar", params: { id } });
export const noteCustomer = (id: string): void => router.push({ pathname: "/cliente/[id]/nota", params: { id } });
