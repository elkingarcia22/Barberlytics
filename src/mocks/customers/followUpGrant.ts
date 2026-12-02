import { db } from "../db";
import type { FollowUpPlay } from "@/features/customers/engine";
import { ledgerOf } from "./book";

/**
 * Lo que el seguimiento le deja al cliente al escribirle, para que la caja lo cobre sola: el servicio de regalo como
 * una sesión de regalo (la caja ya sabe pagar con la sesión de un paquete si el servicio va en la cuenta); el
 * producto de regalo y el saldo a favor, en su saldo. Vence a los `GIFT_DAYS` días. El recordatorio, el descuento y la
 * pregunta no dejan nada.
 */

export const GIFT_DAYS = 60;
const DAY = 86_400_000;

export interface FollowUpGrant {
  kind: "service" | "product" | "credit";
  name: string;
  /** Lo que vale en dinero: el precio del servicio o del producto, o el saldo. */
  amount: number;
  /** Solo el servicio: hasta cuándo se puede usar la sesión. */
  expiresAt?: string;
}

const round2 = (value: number): number => Math.round(value * 100) / 100;

/** Su corte de siempre: el servicio que más se ha hecho; si no tiene historia, el primero activo del catálogo. */
function usualServiceOf(clientId: string, now: Date) {
  const client = db.calendar.clients.find((item) => item.id === clientId);
  const count = new Map<string, number>();
  for (const visit of client ? ledgerOf(client, now) : []) if (visit.status === "completed") count.set(visit.service, (count.get(visit.service) ?? 0) + 1);
  const favorite = [...count.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  return db.services.items.find((item) => item.name === favorite) ?? db.services.items.find((item) => item.kind === "service") ?? db.services.items[0];
}

/** Qué le deja la regla a este cliente; `null` si la acción no deja nada. */
export function grantOf(clientId: string, play: FollowUpPlay, now: Date): FollowUpGrant | null {
  if (play.action === "gift") {
    const service = db.services.items.find((item) => item.id === play.giftServiceId) ?? usualServiceOf(clientId, now);
    return service ? { kind: "service", name: service.name, amount: service.price, expiresAt: new Date(now.getTime() + GIFT_DAYS * DAY).toISOString() } : null;
  }
  if (play.action === "product") {
    const product = db.products.items.find((item) => item.id === play.giftProductId);
    return product ? { kind: "product", name: product.name, amount: product.price } : null;
  }
  if (play.action === "credit") return { kind: "credit", name: "", amount: play.creditAmount };
  return null;
}

/** Se lo deja en su billetera: la sesión de regalo entre sus paquetes, o el dinero sumado a su saldo. */
export function applyGrant(clientId: string, grant: FollowUpGrant, id: string): void {
  if (grant.kind === "service") {
    const service = db.services.items.find((item) => item.name === grant.name);
    if (!service || !grant.expiresAt) return;
    const owned = db.booking.ownedPackages?.[clientId] ?? [];
    db.booking.ownedPackages = { ...(db.booking.ownedPackages ?? {}), [clientId]: [...owned, { id: `gift_${id}`, packageId: `gift_${id}`, name: `Regalo: ${service.name}`, serviceId: service.id, remaining: 1, total: 1, expiresAt: grant.expiresAt }] };
    return;
  }
  db.booking.credits = { ...db.booking.credits, [clientId]: round2((db.booking.credits[clientId] ?? 0) + grant.amount) };
}
