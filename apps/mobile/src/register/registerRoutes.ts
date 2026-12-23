import { router } from "expo-router";

import type { Access } from "@/features/access/access";
import { hasOwnTab } from "@/features/access/mobileTabs";

/** Recepción tiene la Caja de pestaña; al dueño y a administración les queda dentro de «Más». */
export const registerHref = (role: Access["role"]): "/caja" | "/mas/caja" => (hasOwnTab(role, "caja") ? "/caja" : "/mas/caja");
/** `withAnchor`: al llegar desde otra pestaña, «Atrás» lleva a la primera pantalla de la suya. */
export const openRegister = (role: Access["role"]): void => router.navigate(registerHref(role), { withAnchor: true });
/** La cuenta viaja con su día: el contrato las pide por fecha. */
export const openAccount = (role: Access["role"], id: string, date: string): void => router.push({ pathname: `${registerHref(role)}/[id]`, params: { id, fecha: date } });
export const refundAccount = (id: string, date: string): void => router.push({ pathname: "/cobros/[id]/devolver", params: { id, fecha: date } });
export const newSale = (): void => router.push("/cobros/vender");
export const newMovement = (date: string): void => router.push({ pathname: "/cobros/movimiento", params: { fecha: date } });
export const closeRegister = (date: string): void => router.push({ pathname: "/cobros/cierre", params: { fecha: date } });
