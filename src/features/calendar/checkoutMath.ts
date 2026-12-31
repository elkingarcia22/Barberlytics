import { cartTotals } from "@/features/branches/tax";
import type { CalendarCatalog, OnlineSettlement, PaymentMethod, ProductLine } from "./types";

/**
 * Las cuentas del cobro, sin interfaz: cuánto es una propina sugerida, cuánto
 * recarga la tarjeta y cuánto se devuelve cuando el cliente paga en efectivo.
 * Las propinas y el recargo salen de Configuración; aquí solo se aplican.
 */

export interface TipChoice {
  id: string;
  type: "percent" | "amount";
  value: number;
}

export interface CardSurcharge {
  enabled: boolean;
  name: string;
  rate: number;
  type: "percent" | "amount";
}

/** Las propinas que se ofrecen mientras Configuración no responde. */
export const FALLBACK_TIPS: readonly TipChoice[] = [
  { id: "fallback_10", type: "percent", value: 10 },
  { id: "fallback_15", type: "percent", value: 15 },
  { id: "fallback_20", type: "percent", value: 20 },
];

export type TipKind = TipChoice["type"];

/** Qué ve el cajero al preguntar la propina (Configuración › Propinas). */
export interface TipRules {
  defaultId: string | null;
  checkout: "unset" | TipKind | "both";
  /** Con las dos pestañas, la que abre primero; sin elegir, la del tipo de la opción marcada. */
  firstTab?: TipKind | null;
}

export interface TipView {
  /** Las pestañas a la vista; con una sola no hay nada que elegir. */
  tabs: readonly TipKind[];
  firstTab: TipKind;
  /** La opción que sale marcada: solo si se ve en su pestaña, para no cobrar una propina que no está en pantalla. */
  selected: string | null;
}

/** Qué pestañas se enseñan, cuál abre y qué sale marcado. Una pestaña sin opciones no se enseña. */
export function tipView(options: readonly TipChoice[], rules: TipRules | undefined): TipView {
  const checkout = rules?.checkout ?? "unset";
  const wanted: readonly TipKind[] = checkout === "percent" || checkout === "amount" ? [checkout] : ["percent", "amount"];
  const tabs = wanted.filter((kind) => options.some((option) => option.type === kind));
  const marked = options.find((option) => option.id === rules?.defaultId && tabs.includes(option.type));
  const preferred = checkout === "both" ? rules?.firstTab : null;
  const firstTab = preferred && tabs.includes(preferred) ? preferred : (marked?.type ?? tabs[0] ?? wanted[0]);
  return { tabs, firstTab, selected: marked && marked.type === firstTab ? marked.id : null };
}

const cents = (value: number): number => Math.round(value * 100) / 100;

export const tipAmount = (choice: TipChoice, subtotal: number): number => cents(choice.type === "percent" ? subtotal * (choice.value / 100) : choice.value);

/** El recargo solo aplica al pagar con tarjeta y si está encendido en Configuración. */
export function surchargeAmount(fee: CardSurcharge | undefined, method: PaymentMethod, base: number): number {
  if (!fee?.enabled || method !== "card" || base <= 0) return 0;
  return cents(fee.type === "percent" ? base * (fee.rate / 100) : fee.rate);
}

/** Lo que se devuelve; negativo es lo que todavía falta. `null` si no se escribió cuánto entregó. */
export const changeDue = (received: number | null, total: number): number | null => (received === null ? null : cents(received - total));

export interface AppointmentBill {
  /** Servicios y productos a precio de lista. */
  subtotal: number;
  /** Lo descontado al reservar en línea. */
  discount: number;
  tax: number;
  /** Lo que vale la cuenta, con el impuesto de la sucursal. */
  total: number;
  /** Lo que ya se pagó al reservar en línea (sin la propina). */
  prepaid: number;
  /** Lo que queda por cobrar en caja, sin propina ni recargo. */
  due: number;
}

/**
 * La cuenta de una cita en la caja, igual que la calcula el servidor: cada
 * línea con la tasa de la sucursal (o la suya), menos lo ya resuelto en la
 * reserva en línea. Una reserva pagada no se vuelve a cobrar.
 */
/** Precios cambiados en la caja: por servicio (en el orden de la cuenta; `null` = el de lista) y por producto (unitario). */
export interface PriceOverrides {
  servicePrices?: readonly (number | null)[];
  productPrices?: Readonly<Record<string, number>>;
  /** Lo descontado en la caja (en dinero, antes de impuestos). */
  checkoutDiscount?: number;
}

/** Un descuento de la caja en dinero: porcentaje o monto sobre `base`, sin pasarse de ella. */
export function discountAmount(discount: { type: "percent" | "amount"; value: number } | null, base: number): number {
  if (!discount || !(discount.value > 0) || base <= 0) return 0;
  const amount = discount.type === "percent" ? (base * Math.min(100, discount.value)) / 100 : discount.value;
  return cents(Math.min(base, amount));
}

/** Reparte `total` en `count` partes iguales; la última se lleva los centavos que sobren. */
export function equalParts(total: number, count: number): number[] {
  if (count <= 0) return [];
  const each = Math.floor((total / count) * 100) / 100;
  return Array.from({ length: count }, (_, index) => (index === count - 1 ? cents(total - each * (count - 1)) : each));
}

/** Los precios acordados cuando cambian los servicios: cada uno sigue al suyo; los nuevos van a precio de lista. */
export function alignPrices(from: readonly string[], prices: readonly (number | null)[] | undefined, to: readonly string[]): (number | null)[] | undefined {
  if (!prices?.some((price) => price != null)) return undefined;
  const left = from.map((id, index) => ({ id, price: prices[index] ?? null }));
  const next = to.map((id) => {
    const index = left.findIndex((item) => item.id === id);
    return index < 0 ? null : left.splice(index, 1)[0].price;
  });
  return next.some((price) => price !== null) ? next : undefined;
}

export function appointmentBill(catalog: Pick<CalendarCatalog, "barbers" | "services" | "products" | "taxInclusive">, serviceIds: readonly string[], products: readonly ProductLine[], online?: OnlineSettlement | null, barberId?: string, prices: PriceOverrides = {}): AppointmentBill {
  const lines = [
    ...serviceIds.flatMap((id, index) => {
      const service = catalog.services.find((item) => item.id === id);
      // Cada servicio al precio del barbero que lo hace, como en la reserva en línea; o al que se puso en la caja.
      const price = prices.servicePrices?.[index] ?? (service && barberId ? catalog.barbers.find((barber) => barber.id === barberId)?.prices?.[service.id] : undefined);
      return service ? [{ amount: price ?? service.price, percent: service.taxPercent ?? 0 }] : [];
    }),
    ...products.flatMap((line) => {
      const product = catalog.products.find((item) => item.id === line.productId);
      return product ? [{ amount: (prices.productPrices?.[line.productId] ?? product.price) * line.qty, percent: product.taxPercent ?? 0 }] : [];
    }),
  ];
  const { subtotal, discount, tax, total } = cartTotals(lines, (online?.discount ?? 0) + (prices.checkoutDiscount ?? 0), catalog.taxInclusive === true);
  const prepaid = cents(Math.min(total, online?.paid ?? 0));
  return { subtotal, discount, tax, total, prepaid, due: cents(total - prepaid) };
}

/** Suma las cuentas de varias citas cobradas juntas (una visita). */
export const sumBills = (bills: readonly AppointmentBill[]): AppointmentBill =>
  bills.reduce<AppointmentBill>(
    (sum, bill) => ({ subtotal: cents(sum.subtotal + bill.subtotal), discount: cents(sum.discount + bill.discount), tax: cents(sum.tax + bill.tax), total: cents(sum.total + bill.total), prepaid: cents(sum.prepaid + bill.prepaid), due: cents(sum.due + bill.due) }),
    { subtotal: 0, discount: 0, tax: 0, total: 0, prepaid: 0, due: 0 }
  );

/**
 * Un pago mixto repartido entre las citas que se cobran juntas: el efectivo cubre primero la cita
 * abierta y luego las demás; el resto de cada una va con tarjeta. Cada cita cuadra por separado.
 */
export function splitAcross(cash: number, dues: readonly number[]): { cash: number; card: number }[] {
  let left = Math.max(0, cash);
  return dues.map((due) => {
    const part = cents(Math.min(left, due));
    left = cents(left - part);
    return { cash: part, card: cents(due - part) };
  });
}

/** Lo pagado por adelantado que sigue sin decidirse: ni devuelto ni dejado en la barbería. En una cita cobrada, nada. */
export function pendingPrepaid(appointment: PrepaidCarrier): number {
  if (appointment.status === "paid" || appointment.prepaidKept || (appointment.refunds ?? []).length > 0) return 0;
  return Math.round(((appointment.online?.paid ?? 0) + (appointment.online?.tip ?? 0)) * 100) / 100;
}

interface PrepaidCarrier {
  status: string;
  online?: { paid: number; tip: number } | null;
  refunds?: readonly unknown[];
  prepaidKept?: unknown;
}

/** A dónde vuelve lo pagado en línea: el saldo y la tarjeta de regalo, al saldo; lo demás, a su medio de pago. */
export const prepaidRefundTo = (method: string | undefined): "credit" | "card" => (method === "credit" || method === "gift" ? "credit" : "card");
