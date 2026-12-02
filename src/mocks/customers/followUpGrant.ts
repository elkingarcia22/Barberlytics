import { db } from "../db";
import type { FollowUpPlay } from "@/features/customers/engine";
import { ledgerOf } from "./book";
import { issuePersonalCoupon } from "../marketing/coupons";

/**
 * Lo que el seguimiento le deja al cliente al escribirle, para que la caja lo cobre sola: el servicio de regalo como
 * una sesión de regalo (la caja ya sabe pagar con la sesión de un paquete si el servicio va en la cuenta); el
 * producto de regalo y el saldo a favor, en su saldo; el descuento, como un cupón suyo de un solo uso que la caja le
 * ofrece. Vence a los `GIFT_DAYS` días. El recordatorio y la pregunta no dejan nada.
 */

export const GIFT_DAYS = 60;
const DAY = 86_400_000;

export interface FollowUpGrant {
  kind: "service" | "product" | "credit" | "coupon";
  name: string;
  /** Lo que vale en dinero: el precio del servicio o del producto, o el saldo. */
  amount: number;
  /** El servicio y el cupón: hasta cuándo se pueden usar. */
  expiresAt?: string;
  /** El cupón: su código y el porcentaje. */
  code?: string;
  pct?: number;
}

/** Seis letras y números estables para un id: el mismo mensaje da el mismo código y dos mensajes, dos códigos. */
function shortCodeOf(id: string): string {
  let hash = 2166136261;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return hash.toString(36).toUpperCase().padStart(6, "0").slice(-6);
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
  if (play.action === "discount") return { kind: "coupon", name: "", amount: 0, pct: play.discountPct, expiresAt: new Date(now.getTime() + GIFT_DAYS * DAY).toISOString() };
  return null;
}

/** Se lo deja en su billetera: la sesión de regalo entre sus paquetes, o el dinero sumado a su saldo. */
export function applyGrant(clientId: string, grant: FollowUpGrant, id: string): FollowUpGrant {
  if (grant.kind === "coupon") {
    // Un código corto y único por mensaje; la caja lo ofrece sola y en línea también vale.
    const code = `VUELVE${shortCodeOf(id)}`;
    issuePersonalCoupon({ code, clientId, pct: grant.pct ?? 10, validTo: (grant.expiresAt ?? new Date().toISOString()).slice(0, 10), source: "followUp" });
    return { ...grant, code, name: code };
  }
  if (grant.kind === "service") {
    const service = db.services.items.find((item) => item.name === grant.name);
    if (!service || !grant.expiresAt) return grant;
    const owned = db.booking.ownedPackages?.[clientId] ?? [];
    db.booking.ownedPackages = { ...(db.booking.ownedPackages ?? {}), [clientId]: [...owned, { id: `gift_${id}`, packageId: `gift_${id}`, name: `Regalo: ${service.name}`, serviceId: service.id, remaining: 1, total: 1, expiresAt: grant.expiresAt }] };
    return grant;
  }
  db.booking.credits = { ...db.booking.credits, [clientId]: round2((db.booking.credits[clientId] ?? 0) + grant.amount) };
  return grant;
}
