import { delay, http, HttpResponse } from "msw";
import { db } from "../db";
import { forbidden, isBarber, sessionOf, unauthorized } from "../session";
import { mockLatency } from "../latency";
import { appointmentAccount } from "../calendar/account";
import type { MockAppointment, MockPayment, MockSale } from "../calendar/seed";
import { walletOfPaymentTotal } from "../calendar/checkoutWallet";
import { barberServicePrice, productPriceIn } from "../catalogPrices";
import { branchCurrency, branchOf, taxInclusive } from "../settings/branchRules";
import { memberName } from "../team/seed";
import { invoiceOf } from "./handlers";
import { findPastAppointment, findPastByReceipt, savePastAppointment } from "../customers/pastAccounts";

/**
 * El recibo público de una cuenta cobrada (docs/API_CONTRACT.md, «Transacciones › Recibo»): el equipo pide su
 * enlace y el cliente lo abre sin sesión. Trae lo que pagó y su nombre; nunca su celular ni su correo, porque
 * el enlace se puede reenviar.
 */

const BASE = "*/api";
const LATENCY_MS = mockLatency(200);
/** Recibos ya emitidos, para que el enlace abra en otra pestaña: la base de la demo vive en una sola. */
const ISSUED_KEY = "thema-mock-receipts";
const MAX_ISSUED = 20;

const round2 = (value: number): number => Math.round(value * 100) / 100;
const error = (status: number, code: string, message: string) => HttpResponse.json({ code, message }, { status });

type ReceiptLine = { kind: "service" | "product" | "giftCard"; name: string; by: string | null; qty: number; amount: number };
type PaidWith = { kind: "online" | "gift" | "credit" | "package" | "courtesy" | "cash" | "card" | "link" | "transfer" | "mixed"; name: string | null; amount: number };

const productLines = (items: readonly { productId: string; qty: number }[], branchId: string, prices: MockAppointment["productPrices"] = {}): ReceiptLine[] =>
  items.map((row) => ({ kind: "product", name: db.products.items.find((item) => item.id === row.productId)?.name ?? row.productId, by: null, qty: row.qty, amount: round2((prices?.[row.productId] ?? productPriceIn(row.productId, branchId)) * row.qty) }));

/** Con qué se pagó: primero lo de antes y lo suyo, y lo que quedó, con la forma elegida en la caja. */
function paidWithOf(payment: MockPayment, prepaid: number, total: number): PaidWith[] {
  const before: PaidWith[] = [
    { kind: "online", name: null, amount: prepaid },
    { kind: "courtesy", name: payment.wallet?.courtesy?.name ?? null, amount: payment.wallet?.courtesy?.amount ?? 0 },
    { kind: "package", name: payment.wallet?.package?.name ?? null, amount: payment.wallet?.package?.amount ?? 0 },
    { kind: "credit", name: null, amount: payment.wallet?.credit ?? 0 },
    { kind: "gift", name: null, amount: payment.gift?.amount ?? 0 },
  ];
  const rest = round2(total - before.reduce((sum, item) => sum + item.amount, 0));
  const atShop: PaidWith[] = payment.parts?.length
    ? payment.parts.map((part) => ({ kind: part.method, name: null, amount: part.amount }))
    : payment.split
      ? [
          { kind: "cash", name: null, amount: payment.split.cash },
          { kind: "card", name: null, amount: payment.split.card },
        ]
      : [{ kind: payment.method, name: null, amount: rest }];
  return [...before, ...atShop].filter((item) => item.amount > 0);
}

function branchView(branchId: string) {
  const branch = branchOf(branchId);
  const field = (key: string) => String(branch?.[key] ?? "");
  return { name: field("name"), legalName: field("legalName"), taxId: field("taxId"), phone: field("phone"), address: [field("address"), field("city"), field("state"), field("zipcode")].filter(Boolean).join(", ") };
}

function appointmentReceipt(appointment: MockAppointment, payment: MockPayment) {
  const account = appointmentAccount(appointment);
  const member = db.team.members.find((item) => item.id === appointment.barberId);
  const giftSale = payment.giftSale?.amount ?? 0;
  const surcharge = payment.surcharge ?? 0;
  // Se suma línea por línea, para que lo que se lee en el recibo siempre cuadre con su total.
  const total = round2(account.total + surcharge + payment.tip + giftSale);
  const services: ReceiptLine[] = appointment.serviceIds.map((id, index) => ({
    kind: "service",
    name: db.services.items.find((item) => item.id === id)?.name ?? id,
    by: member ? memberName(member) : null,
    qty: 1,
    amount: appointment.servicePrices?.[index] ?? barberServicePrice(appointment.barberId, id, appointment.branchId),
  }));
  const walletBack = (appointment.refunds ?? []).find((item) => item.wallet)?.wallet;
  return {
    number: invoiceOf(appointment.id),
    paidAt: payment.paidAt,
    visitAt: appointment.start,
    currency: branchCurrency(appointment.branchId),
    branch: branchView(appointment.branchId),
    client: db.calendar.clients.find((item) => item.id === appointment.clientId)?.name ?? null,
    lines: [...services, ...productLines(appointment.products, appointment.branchId, appointment.productPrices), ...(giftSale > 0 ? [{ kind: "giftCard" as const, name: "", by: null, qty: 1, amount: giftSale }] : [])],
    discount: account.discount,
    subtotal: round2(account.subtotal - account.discount + giftSale),
    tax: account.tax,
    taxIncluded: taxInclusive(appointment.branchId),
    tip: payment.tip,
    surcharge,
    surchargeName: payment.surchargeName ?? null,
    total,
    paidWith: paidWithOf(payment, payment.prepaid ?? round2(account.prepaid + account.prepaidTip), total),
    refunded: round2(account.refunded + walletOfPaymentTotal(walletBack)),
  };
}

function saleReceipt(sale: MockSale) {
  const lines = productLines(sale.items, sale.branchId);
  return {
    number: invoiceOf(sale.id),
    paidAt: sale.paidAt,
    visitAt: null,
    currency: branchCurrency(sale.branchId),
    branch: branchView(sale.branchId),
    client: null,
    lines,
    discount: 0,
    subtotal: round2(lines.reduce((sum, line) => sum + line.amount, 0)),
    tax: sale.tax ?? 0,
    taxIncluded: taxInclusive(sale.branchId),
    tip: 0,
    surcharge: 0,
    surchargeName: null,
    total: sale.total,
    paidWith: [{ kind: sale.method, name: null, amount: sale.total }],
    refunded: 0,
  };
}

type Receipt = ReturnType<typeof appointmentReceipt> | ReturnType<typeof saleReceipt>;

/** El recibo de una cita, si está cobrada. */
const paidReceipt = (appointment: MockAppointment | undefined): Receipt | null => (appointment?.status === "paid" && appointment.payment ? appointmentReceipt(appointment, appointment.payment) : null);

function receiptOf(matches: (item: MockAppointment | MockSale) => boolean): Receipt | null {
  const appointment = db.calendar.appointments.find(matches);
  if (appointment) return paidReceipt(appointment);
  const sale = db.calendar.sales.find(matches);
  return sale ? saleReceipt(sale) : null;
}

function issued(): Record<string, Receipt> {
  try {
    return JSON.parse(window.localStorage.getItem(ISSUED_KEY) ?? "{}") as Record<string, Receipt>;
  } catch {
    return {};
  }
}

function remember(token: string, receipt: Receipt): void {
  const others = Object.entries(issued()).filter(([key]) => key !== token);
  try {
    window.localStorage.setItem(ISSUED_KEY, JSON.stringify(Object.fromEntries([...others.slice(1 - MAX_ISSUED), [token, receipt]])));
  } catch {
    /* almacenamiento bloqueado: en la demo el enlace solo abre en esta pestaña */
  }
}

export const receiptHandlers = [
  // El enlace del recibo de una cuenta (una cita cobrada o una venta de mostrador). Pedirlo otra vez da el mismo.
  http.post(`${BASE}/transactions/:id/receipt-link`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const booked = db.calendar.appointments.find((item) => item.id === params.id);
    // Las visitas de antes que enseña la ficha no están en la agenda.
    const past = booked ? undefined : findPastAppointment(String(params.id));
    const appointment = booked ?? past;
    const sale = db.calendar.sales.find((item) => item.id === params.id);
    const record = appointment ?? sale;
    if (!record) return error(404, "not_found", "Esa cuenta no existe.");
    if (isBarber(session) && appointment?.barberId !== session.memberId) return forbidden("Solo ves los recibos de tus citas.");
    const receipt = past ? paidReceipt(past) : receiptOf((item) => item.id === record.id);
    if (!receipt) return error(409, "conflict", "Esta cuenta aún no está cobrada.");
    const token = record.receiptToken ?? crypto.randomUUID().replace(/-/g, "");
    if (past && !past.receiptToken) savePastAppointment({ ...past, receiptToken: token });
    else if (!record.receiptToken) {
      db.calendar.appointments = db.calendar.appointments.map((item) => (item.id === record.id ? { ...item, receiptToken: token } : item));
      db.calendar.sales = db.calendar.sales.map((item) => (item.id === record.id ? { ...item, receiptToken: token } : item));
      db.persist();
    }
    remember(token, receipt);
    return HttpResponse.json({ url: `${new URL(request.url).origin}/recibo/${token}`, total: receipt.total }, { status: record.receiptToken ? 200 : 201 });
  }),

  // Lo que abre el cliente, sin sesión. Si la venta se borró, el enlace deja de servir.
  http.get(`${BASE}/receipts/:token`, async ({ params }) => {
    await delay(LATENCY_MS);
    const token = String(params.token);
    const known = [...db.calendar.appointments, ...db.calendar.sales].some((item) => item.receiptToken === token);
    const receipt = known ? receiptOf((item) => item.receiptToken === token) : (paidReceipt(findPastByReceipt(token)) ?? issued()[token] ?? null);
    return receipt ? HttpResponse.json(receipt) : error(404, "not_found", "Ese recibo no existe o ya no es válido.");
  }),
];
