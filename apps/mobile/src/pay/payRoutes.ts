import { router } from "expo-router";

export const openStatement = (): void => router.push("/pago/estado");
/** Contar qué no cuadra del pago de esos días. */
export const reportPay = (from: string, to: string): void => router.push({ pathname: "/reclamo", params: { desde: from, hasta: to } });
