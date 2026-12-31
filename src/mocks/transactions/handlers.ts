import { ALL_BRANCHES, branchesOf } from "../metrics";
import { branchCurrency, branchNow } from "../settings/branchRules";
import { delay, http, HttpResponse } from "msw";
import { accountById, db } from "../db";
import { isBarber, sessionOf } from "../session";
import { appointmentAccount } from "../calendar/account";
import { barberServicePrice, productPriceIn } from "../catalogPrices";
import { appointmentsOn } from "../calendar/handlers";
import { dateKey, isClosedStatus, type MockAppointment, type MockSale } from "../calendar/seed";
import { hashOf } from "../customers/seed";
import { walletOfPaymentTotal } from "../calendar/checkoutWallet";
import { memberName } from "../team/seed";
import { countByStatus, summarize } from "@/features/transactions/accountSummary";
import type { AccountStatus } from "@/features/transactions/types";
import { cardMoneyOf, cardMoneyOfSale } from "./cardMoney";
import type { MockImportedSale } from "./importedSales";
import { paymentsOf, paymentsOfSale, stepsOf } from "./payments";
import { mockLatency } from "../latency";

/**
 * Las transacciones del backend simulado. No hay tabla propia: una «cuenta»
 * es lo que se le cobra a alguien, y sale de lo que ya existe —cada cita es
 * una cuenta (por cobrar, cobrada o anulada) y cada venta de mostrador es
 * otra—. Reproduce docs/API_CONTRACT.md (sección «Transacciones»).
 */

const BASE = "*/api";
const LATENCY_MS = mockLatency(200);
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;
/** Lo más que abarca una consulta: dos meses largos. */
const MAX_RANGE_DAYS = 62;

function error(status: number, code: string, message: string, extra?: Record<string, unknown>) {
  return HttpResponse.json({ code, message, ...extra }, { status });
}

function requireAuth(request: Request) {
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  const accountId = token ? db.sessions.get(token) : undefined;
  return accountById(accountId) ?? null;
}

const barberName = (id: string): string | null => {
  const member = db.team.members.find((item) => item.id === id);
  return member ? memberName(member) : null;
};

const reference = (id: string): string => {
  const hex = (salt: number, length: number) => hashOf(id, salt).toString(16).padStart(8, "0").slice(0, length);
  return `${hex(1, 8)}-${hex(2, 4)}-${hex(3, 4)}-${hex(4, 4)}-${hex(5, 8)}${hex(6, 4)}`;
};

/** El número de la cuenta: el mismo en Transacciones y en el recibo del cliente. */
export const invoiceOf = (id: string): string => String(hashOf(id, 9) % 100_000_000).padStart(8, "0");

function linesOf(serviceIds: readonly string[], products: readonly { productId: string; qty: number }[], branchId: string, barberId: string | null = null, prices: Pick<MockAppointment, "servicePrices" | "productPrices"> = {}, seller: string | null = null) {
  const services = serviceIds.map((id, index) => {
    const service = db.services.items.find((item) => item.id === id);
    // Al precio que se puso en la caja o, si no se cambió, al del barbero que lo hizo.
    return { kind: "service" as const, name: service?.name ?? id, qty: 1, amount: prices.servicePrices?.[index] ?? (barberId ? barberServicePrice(barberId, id, branchId) : (service?.price ?? 0)) };
  });
  const goods = products.map((row) => {
    const product = db.products.items.find((item) => item.id === row.productId);
    return { kind: "product" as const, name: product?.name ?? row.productId, qty: row.qty, amount: (prices.productPrices?.[row.productId] ?? productPriceIn(row.productId, branchId)) * row.qty, seller };
  });
  return [...services, ...goods];
}

export function fromAppointment(appointment: MockAppointment) {
  const client = db.calendar.clients.find((item) => item.id === appointment.clientId);
  const lines = linesOf(appointment.serviceIds, appointment.products, appointment.branchId, appointment.barberId, appointment, barberName(appointment.barberId));
  const payments = paymentsOf(appointment);
  const payment = appointment.payment;
  // Lo que vale la cuenta con el impuesto de su sucursal y lo que ya se pagó al reservar en línea.
  const account = appointmentAccount(appointment);
  const tax = account.tax;
  const paidNow = appointment.status === "paid" && payment !== null;
  // El recargo por tarjeta es una línea más de la cuenta: el total es lo que pasó por el datáfono (sin propina).
  const surcharge = paidNow ? (payment?.surcharge ?? 0) : 0;
  const total = Math.round((account.total + surcharge) * 100) / 100;
  const isVoid = isClosedStatus(appointment.status);
  const paid = appointment.status === "paid" && payment !== null;
  // Devuelta solo si de verdad se devolvió algo: desde la caja o al cancelar la reserva en línea.
  const walletBack = (appointment.refunds ?? []).find((item) => item.wallet)?.wallet;
  const refunded = account.refunded > 0 || walletBack !== undefined;
  const status: AccountStatus = refunded ? "refunded" : isVoid ? "void" : paid ? "paid" : "open";
  // Lo que se quedó la barbería: lo cobrado (o lo pagado en línea de una cita anulada) menos lo devuelto.
  const kept = paid ? total : isVoid ? account.prepaid : 0;
  const charged = [...appointment.history].reverse().find((item) => item.event === "status:paid" || item.event.startsWith("paid:"));
  const barber = barberName(appointment.barberId);
  return {
    id: appointment.id,
    branchId: appointment.branchId,
    kind: "appointment" as const,
    date: appointment.start,
    invoice: paid ? invoiceOf(appointment.id) : null,
    client: client ? { id: client.id, name: client.name, phone: client.phone } : null,
    barber,
    barberId: appointment.barberId,
    openedBy: appointment.createdBy,
    chargedBy: paid ? (charged?.actor ?? barber) : null,
    status,
    appointmentStatus: appointment.status,
    source: appointment.source,
    lines,
    subtotal: account.subtotal,
    discount: account.discount,
    tax,
    ...(surcharge > 0 ? { surcharge, surchargeName: payment?.surchargeName ?? null } : {}),
    tip: paid ? (payment?.tip ?? 0) : status === "open" ? account.prepaidTip : 0,
    total,
    // Lo pagado en línea cuenta como cobrado desde que se reservó: la caja solo cobra el resto.
    prepaid: account.prepaid,
    onlineMethod: appointment.online?.method ?? null,
    collected: status === "open" ? account.prepaid : Math.max(0, Math.round((kept - account.refunded - walletOfPaymentTotal(walletBack)) * 100) / 100),
    refunded: account.refunded,
    ...cardMoneyOf(appointment),
    failedAttempts: payments.filter((item) => item.status === "declined").length,
    payments,
    steps: stepsOf(appointment),
    // Lo que pagó con lo suyo (saldo, paquete, cortesía): no se devuelve en dinero, sino a lo suyo, y una sola vez.
    covered: paid ? walletOfPaymentTotal(payment?.wallet) : 0,
    coveredReturned: walletBack !== undefined,
    balance: status === "open" ? account.due : 0,
    method: paid ? (payment?.method ?? null) : null,
    split: paid ? (payment?.split ?? null) : null,
    refunds: (appointment.refunds ?? []).map(({ amount, to, reason, reasonId, at, by, givenBy, reference: number }) => ({ amount, to, reason, reasonId, at, by, givenBy, reference: number })),
    paidAt: paid ? (payment?.paidAt ?? null) : null,
    reference: reference(appointment.id),
    appointmentId: appointment.id,
    durationMin: appointment.durationMin,
  };
}

function fromSale(sale: MockSale) {
  const lines = linesOf([], sale.items, sale.branchId, null, {}, sale.sellerId ? barberName(sale.sellerId) : null);
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  return {
    id: sale.id,
    branchId: sale.branchId,
    kind: "sale" as const,
    date: sale.paidAt,
    invoice: invoiceOf(sale.id),
    client: null,
    barber: null,
    barberId: null,
    openedBy: null,
    chargedBy: sale.by ?? null,
    status: "paid" as const,
    appointmentStatus: null,
    source: null,
    lines,
    subtotal,
    discount: 0,
    tax: sale.tax ?? 0,
    tip: 0,
    total: sale.total,
    prepaid: 0,
    onlineMethod: null,
    collected: sale.total,
    refunded: 0,
    ...cardMoneyOfSale(sale),
    failedAttempts: 0,
    payments: paymentsOfSale(sale),
    steps: [],
    balance: 0,
    method: sale.method,
    paidAt: sale.paidAt,
    reference: reference(sale.id),
    appointmentId: null,
    durationMin: null,
  };
}

/** Una venta traída de otro sistema: siempre cobrada, sin cita, recibo ni devolución aquí. */
export function fromImported(sale: MockImportedSale) {
  const client = sale.clientId ? db.calendar.clients.find((item) => item.id === sale.clientId) : undefined;
  const service = db.services.items.find((item) => item.id === sale.serviceId)?.name ?? sale.serviceId;
  return {
    id: sale.id,
    branchId: sale.branchId,
    kind: "sale" as const,
    date: sale.date,
    invoice: sale.externalId,
    client: client ? { id: client.id, name: client.name, phone: client.phone } : null,
    barber: barberName(sale.barberId),
    barberId: sale.barberId,
    openedBy: null,
    chargedBy: null,
    status: "paid" as const,
    appointmentStatus: null,
    source: null,
    lines: [{ kind: "service" as const, name: service, qty: 1, amount: sale.total }],
    subtotal: sale.total,
    discount: 0,
    tax: 0,
    tip: sale.tip,
    total: sale.total,
    prepaid: 0,
    onlineMethod: null,
    collected: sale.total,
    refunded: 0,
    cardFee: 0,
    cardDeposit: null,
    failedAttempts: 0,
    payments: [],
    steps: [],
    balance: 0,
    method: sale.method,
    paidAt: sale.date,
    reference: reference(sale.id),
    appointmentId: null,
    durationMin: null,
    imported: { dayOnly: sale.dayOnly, barberEarning: sale.barberEarning, barberInFile: sale.fileBarber, serviceInFile: sale.fileService, methodInFile: sale.fileMethod },
  };
}

/** Hasta cuántos días atrás se buscan cuentas sin cobrar. */
const UNPAID_DAYS = 30;
const OPEN_STATUSES = new Set(["scheduled", "arrived", "seated"]);

/**
 * Las cuentas de días anteriores que nadie cobró: citas de antes de hoy que no están cobradas, canceladas ni marcadas
 * como inasistencia (atendidas sin cobrar, o que nadie cerró). Es la fuga de dinero más común.
 */
export function unpaidBefore(branchId: string, today: string, days = UNPAID_DAYS, own: string | null = null) {
  const start = new Date(`${today}T12:00:00`);
  const items = Array.from({ length: days }, (_, index) => appointmentsOn(branchId, dateKey(new Date(start.getTime() - (index + 1) * DAY_MS))))
    .flat()
    .filter((item) => OPEN_STATUSES.has(item.status) && (own === null || item.barberId === own))
    .map(fromAppointment)
    .sort((a, b) => b.date.localeCompare(a.date));
  return { days, items, total: Math.round(items.reduce((sum, item) => sum + item.balance, 0) * 100) / 100 };
}

/** «Todas las sucursales»: solo del dueño y si cobran en la misma moneda (no se suman pesos con dólares). */
export function allBranchesProblem(branchId: string, role: string | null | undefined) {
  if (branchId !== ALL_BRANCHES) return null;
  if (role !== "owner") return error(403, "forbidden", "«Todas las sucursales» es del dueño.");
  const currencies = new Set(branchesOf(ALL_BRANCHES).map(branchCurrency));
  return currencies.size > 1 ? error(409, "mixed_currency", "Las sucursales cobran en monedas distintas: mira cada una por separado.") : null;
}

export const transactionsHandlers = [
  http.get(`${BASE}/transactions/unpaid`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    const params = new URL(request.url).searchParams;
    const branchId = params.get("branchId") ?? "ma";
    const session = sessionOf(request);
    const problem = allBranchesProblem(branchId, session?.teamRole);
    if (problem) return problem;
    const own = session && isBarber(session) ? session.memberId : null;
    const days = Math.min(UNPAID_DAYS, Math.max(1, Number(params.get("days")) || UNPAID_DAYS));
    const views = branchesOf(branchId).map((id) => unpaidBefore(id, branchNow(id).slice(0, 10), days, own));
    return HttpResponse.json({ days, items: views.flatMap((view) => view.items).sort((a, b) => b.date.localeCompare(a.date)), total: Math.round(views.reduce((sum, view) => sum + view.total, 0) * 100) / 100 });
  }),

  http.get(`${BASE}/transactions`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    const params = new URL(request.url).searchParams;
    const branchId = params.get("branchId") ?? "ma";
    const problem = allBranchesProblem(branchId, sessionOf(request)?.teamRole);
    if (problem) return problem;
    const branchIds = branchesOf(branchId);
    const from = params.get("from") ?? "";
    const to = params.get("to") ?? "";
    if (!DAY_KEY.test(from) || !DAY_KEY.test(to) || to < from) return error(422, "validation", "El rango de fechas no es válido.", { fields: { from: ["Elige un rango de fechas válido."] } });
    const start = new Date(`${from}T00:00:00`);
    const days = Math.round((new Date(`${to}T00:00:00`).getTime() - start.getTime()) / DAY_MS) + 1;
    if (days > MAX_RANGE_DAYS) return error(422, "validation", `El rango no puede pasar de ${MAX_RANGE_DAYS} días.`, { fields: { to: [`Elige un rango de hasta ${MAX_RANGE_DAYS} días.`] } });

    const appointments = branchIds.flatMap((id) => Array.from({ length: days }, (_, index) => appointmentsOn(id, dateKey(new Date(start.getTime() + index * DAY_MS)))).flat());
    const sales = db.calendar.sales.filter((sale) => {
      const day = dateKey(new Date(sale.paidAt));
      return branchIds.includes(sale.branchId) && day >= from && day <= to;
    });
    // Un barbero ve solo sus cuentas; las ventas de mostrador no son de nadie en particular.
    const session = sessionOf(request);
    const own = session && isBarber(session) ? session.memberId : null;
    const imported = db.salesImport.sales.filter((sale) => {
      const day = dateKey(new Date(sale.date));
      return branchIds.includes(sale.branchId) && day >= from && day <= to && (own === null || sale.barberId === own);
    });
    const items = [...appointments.filter((item) => own === null || item.barberId === own).map(fromAppointment), ...(own === null ? sales.map(fromSale) : []), ...imported.map(fromImported)].sort((a, b) => b.date.localeCompare(a.date));
    // Con `limit`, las más recientes; las cifras siguen siendo de todo el periodo.
    const limit = Math.max(0, Math.floor(Number(params.get("limit")) || 0));
    // El origen se filtra antes de cortar: las importadas suelen ser las más viejas y quedarían por fuera.
    const origin = params.get("origin");
    const matching = origin === "imported" || origin === "app" ? items.filter((item) => "imported" in item === (origin === "imported")) : items;
    const isCut = limit > 0 && matching.length > limit;
    return HttpResponse.json({ from, to, total: items.length, matching: matching.length, imported: imported.length, items: isCut ? matching.slice(0, limit) : matching, ...(isCut || matching.length < items.length ? { summary: { ...summarize(items), byStatus: countByStatus(items) } } : {}) });
  }),
];
