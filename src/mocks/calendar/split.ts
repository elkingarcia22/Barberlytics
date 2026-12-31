import { appointmentAccount } from "./account";
import type { MockAppointment } from "./seed";

/**
 * Separar la cuenta de una cita en dos: los servicios y productos marcados pasan a otra cita enlazada, que se cobra por
 * su lado. Una cuenta siempre tiene al menos un servicio, así que las dos se quedan con uno. Lo pagado en línea no se
 * reparte: sigue en la cuenta de la reserva.
 */

/** La cuenta como está en la caja, con lo que se haya cambiado antes de separar. */
export interface BillDraft {
  serviceIds: string[];
  servicePrices?: (number | null)[];
  products: { productId: string; qty: number }[];
  productPrices?: Record<string, number>;
}

export interface SplitMove {
  /** Las posiciones de `serviceIds` que se van (el mismo servicio puede ir dos veces). */
  services: number[];
  products: { productId: string; qty: number }[];
}

export type SplitProblem = "service" | "product" | "keepService" | "moveService" | "prepaid";

const MIN_MINUTES = 5;

const pricesOrNone = (prices: (number | null)[]): (number | null)[] | undefined => (prices.some((price) => price !== null) ? prices : undefined);
const pricesOf = (prices: Record<string, number> | undefined, products: BillDraft["products"]): Record<string, number> | undefined => {
  const kept = Object.entries(prices ?? {}).filter(([id]) => products.some((line) => line.productId === id));
  return kept.length > 0 ? Object.fromEntries(kept) : undefined;
};

/** Parte el tiempo de la cita según lo que dura cada lado, sin alargar la agenda. */
function splitMinutes(total: number, kept: number, moved: number): { kept: number; moved: number } {
  const share = kept + moved > 0 ? moved / (kept + moved) : 0.5;
  const minutes = Math.min(Math.max(MIN_MINUTES, Math.round((total * share) / MIN_MINUTES) * MIN_MINUTES), Math.max(MIN_MINUTES, total - MIN_MINUTES));
  return { kept: Math.max(MIN_MINUTES, total - minutes), moved: minutes };
}

export interface SplitOptions {
  newId: string;
  start: (minutesLater: number) => string;
  minutesOf: (serviceId: string) => number;
  /** Con otro barbero, la cita nueva es suya y empieza a la misma hora que la original. */
  barberId?: string;
}

export function splitAppointment(existing: MockAppointment, draft: BillDraft, move: SplitMove, options: SplitOptions): { kept: MockAppointment; created: MockAppointment } | SplitProblem {
  const indexes = [...new Set(move.services)];
  if (indexes.some((index) => !Number.isInteger(index) || index < 0 || index >= draft.serviceIds.length)) return "service";
  const qtyOf = (productId: string): number => move.products.filter((line) => line.productId === productId).reduce((sum, line) => sum + line.qty, 0);
  const badProduct = move.products.some((line) => !Number.isInteger(line.qty) || line.qty < 1 || qtyOf(line.productId) > (draft.products.find((item) => item.productId === line.productId)?.qty ?? 0));
  if (badProduct) return "product";
  if (indexes.length === 0) return "moveService";
  if (indexes.length === draft.serviceIds.length) return "keepService";

  const side = (moved: boolean): BillDraft => {
    const lines = draft.serviceIds.map((id, index) => ({ id, price: draft.servicePrices?.[index] ?? null, moved: indexes.includes(index) })).filter((line) => line.moved === moved);
    const products = draft.products.map((line) => ({ productId: line.productId, qty: moved ? qtyOf(line.productId) : line.qty - qtyOf(line.productId) })).filter((line) => line.qty > 0);
    return { serviceIds: lines.map((line) => line.id), servicePrices: pricesOrNone(lines.map((line) => line.price)), products, productPrices: pricesOf(draft.productPrices, products) };
  };
  const [stay, go] = [side(false), side(true)];
  const minutes = (ids: readonly string[]): number => ids.reduce((sum, id) => sum + options.minutesOf(id), 0);
  const time = splitMinutes(existing.durationMin, minutes(stay.serviceIds), minutes(go.serviceIds));
  const linkId = existing.linkId ?? `lnk_${existing.id}`;

  const kept: MockAppointment = { ...existing, ...stay, durationMin: time.kept, linkId };
  // Lo que ya pagó (o le descontaron) en línea tiene que caber en la cuenta que se queda con la reserva.
  const online = existing.online;
  if (online) {
    const before = appointmentAccount({ ...existing, ...draft });
    const after = appointmentAccount(kept);
    if (after.prepaid < before.prepaid || after.discount < before.discount) return "prepaid";
  }
  const created: MockAppointment = {
    ...existing,
    ...go,
    id: options.newId,
    barberId: options.barberId ?? existing.barberId,
    requestedBarberId: options.barberId ? null : existing.requestedBarberId,
    start: options.start(options.barberId ? 0 : time.kept),
    durationMin: time.moved,
    linkId,
    // Lo de la reserva, la serie, los avisos y las notas se queda en la original.
    online: null,
    utm: null,
    source: existing.source === "online" ? "internal" : existing.source,
    repeat: "none",
    seriesId: null,
    notes: null,
    referencePhotos: undefined,
    depositRequest: null,
    confirmToken: undefined,
    stockTaken: undefined,
    receiptToken: undefined,
    payment: null,
    refunds: undefined,
    voidedPayments: undefined,
    prepaidKept: null,
    createdAt: new Date().toISOString(),
    history: [],
  };
  return { kept, created };
}
