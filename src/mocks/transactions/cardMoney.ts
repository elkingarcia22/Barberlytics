import type { MockAppointment } from "../calendar/seed";
import { counterCharges } from "./payments";

/**
 * Lo que pasó por el procesador de tarjetas en una cuenta: cuánto se cobró, cuánto se quedó él y cuánto
 * llega al banco. El efectivo, las transferencias y lo pagado con saldo no pasan por ahí.
 */

/** Lo que cobra el procesador, sobre todo lo que pasa por él (con propina y recargo). El mismo de Métricas. */
export const CARD_FEE_RATE = 0.029;
/** Lo pagado al reservar que entró por tarjeta; `shop` es el anticipo. */
const ONLINE_BY_CARD: ReadonlySet<string> = new Set(["card", "wallet", "shop"]);
const BY_CARD: ReadonlySet<string> = new Set(["card", "link"]);

const round = (value: number): number => Math.round(value * 100) / 100;
const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);

export interface CardMoney {
  /** Lo que se quedó el procesador. */
  cardFee: number;
  /** Lo que llega al banco: lo cobrado con tarjeta menos lo devuelto a ella y el costo. `null` si nada pasó por ahí. */
  cardDeposit: number | null;
}

function cardMoney(charged: number, returned = 0): CardMoney {
  if (charged <= 0) return { cardFee: 0, cardDeposit: null };
  // Al devolver, el procesador no regresa lo suyo.
  const cardFee = round(charged * CARD_FEE_RATE);
  return { cardFee, cardDeposit: round(charged - returned - cardFee) };
}

const chargedAtCounter = (item: MockAppointment): number => sum(counterCharges(item).filter((charge) => BY_CARD.has(charge.method)).map((charge) => charge.amount));

export function cardMoneyOf(item: MockAppointment): CardMoney {
  const online = item.online && ONLINE_BY_CARD.has(item.online.method) ? item.online.paid + (item.online.tip ?? 0) : 0;
  const returned = sum((item.refunds ?? []).filter((refund) => refund.to === "card").map((refund) => refund.amount));
  return cardMoney(round(online + chargedAtCounter(item)), returned);
}

export const cardMoneyOfSale = (sale: { method: string; total: number }): CardMoney => cardMoney(BY_CARD.has(sale.method) ? sale.total : 0);
