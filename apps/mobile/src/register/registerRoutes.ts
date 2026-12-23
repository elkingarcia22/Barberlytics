import { router } from "expo-router";

/** A dónde lleva cada cosa de la caja. La cuenta viaja con su día: el contrato las pide por fecha. */
export const openAccount = (id: string, date: string): void => router.push({ pathname: "/caja/[id]", params: { id, fecha: date } });
export const refundAccount = (id: string, date: string): void => router.push({ pathname: "/cobros/[id]/devolver", params: { id, fecha: date } });
export const newSale = (): void => router.push("/cobros/vender");
export const newMovement = (date: string): void => router.push({ pathname: "/cobros/movimiento", params: { fecha: date } });
export const closeRegister = (date: string): void => router.push({ pathname: "/cobros/cierre", params: { fecha: date } });
