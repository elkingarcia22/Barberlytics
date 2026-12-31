import { delay, http, HttpResponse } from "msw";
import { planTotal, type Plan, type PlanPayment } from "@/features/plans/plansTypes";
import type { BillingSettings } from "@/features/settings/settingsTypes";
import { db } from "../db";
import { mockLatency } from "../latency";
import { SMS_PACKAGES, addSmsPackage } from "../messages/messaging";
import { chosenCompany } from "../auth/companies";
import { forbidden, sessionOf } from "../session";

/**
 * El plan de la barbería con Barberlytics. La pasarela es de mentira: `resolve` hace de su respuesta, y nunca se piden
 * ni se guardan datos de una tarjeta (solo la marca y los cuatro últimos, como los devolvería la pasarela).
 */

const BASE = "*/api";
const LATENCY_MS = mockLatency(200);
const DAY_MS = 86_400_000;
const TRIAL_DAYS = 30;
const EXTRA_BRANCH_PRICE = 100;

const PLANS: readonly Plan[] = [
  { id: "grow_monthly", name: "Grow", cycle: "monthly", pricePerMonth: 50, months: 1, discount: 0 },
  { id: "grow_annual", name: "Grow", cycle: "annual", pricePerMonth: 50, months: 12, discount: 20 },
];

/** Las tarjetas que «devuelve» la pasarela de la demo, en orden. */
const DEMO_CARDS = [
  { brand: "mastercard", last4: "4444" },
  { brand: "amex", last4: "0005" },
  { brand: "visa", last4: "1881" },
] as const;

const problem = (status: number, code: string, message: string) => HttpResponse.json({ code, message }, { status });
const day = (at: number): string => new Date(at).toISOString().slice(0, 10);
const billing = (): BillingSettings => withMethods(db.settings.sections.billing) as BillingSettings;

/** Lo guardado antes de poder tener varias tarjetas: la única que había queda como la predeterminada. */
export function withMethods(section: Record<string, unknown>): Record<string, unknown> {
  if (Array.isArray(section.methods)) return section;
  return { ...section, methods: [{ id: "card_1", ...(section.method as object), isDefault: true }] };
}

function save(next: BillingSettings): BillingSettings {
  const main = next.methods.find((card) => card.isDefault);
  const synced = main ? { ...next, method: { brand: main.brand, last4: main.last4 } } : next;
  db.settings = { ...db.settings, sections: { ...db.settings.sections, billing: synced } };
  db.persist();
  return synced;
}

function setPayment(payment: PlanPayment): PlanPayment {
  db.settings = { ...db.settings, planPayments: { ...db.settings.planPayments, [payment.id]: payment } };
  db.persist();
  return payment;
}

const activeBranches = (): number => db.settings.lists.branches.filter((branch) => branch.status !== "inactive").length;

function newCard(cards: BillingSettings["methods"]): BillingSettings["methods"][number] {
  const card = DEMO_CARDS[cards.length % DEMO_CARDS.length];
  return { id: `card_${Date.now().toString(36)}`, ...card, isDefault: cards.length === 0 };
}

/** Lo que deja un registro con plan: en prueba 30 días, o sin pagar hasta que la pasarela apruebe. */
export function startPlan(planId: unknown, isTrial: boolean, now = Date.now()): void {
  const plan = PLANS.find((item) => item.id === planId);
  if (!plan) return;
  const { total } = planTotal(plan, 1, EXTRA_BRANCH_PRICE);
  save({ ...billing(), plan: { name: plan.name, cycle: plan.cycle, price: total, nextInvoiceAt: day(now + (isTrial ? TRIAL_DAYS * DAY_MS : 0)), status: isTrial ? "trial" : "unpaid" } });
}

function approve(payment: PlanPayment, now: number): PlanPayment {
  const current = billing();
  const card = payment.kind === "card" ? newCard(current.methods) : (current.methods.find((item) => item.isDefault) ?? newCard(current.methods));
  const methods = current.methods.some((item) => item.id === card.id) ? current.methods : [...current.methods, card];
  const { plan, sms } = payment;
  if (sms) {
    addSmsPackage(sms.messages);
    save({ ...current, methods, invoices: [{ id: `inv_${now.toString(36)}`, concept: `${sms.messages} SMS`, total: payment.amount, date: day(now) }, ...current.invoices] });
    return { ...payment, status: "approved", card: { brand: card.brand, last4: card.last4 } };
  }
  save(
    plan
      ? {
          ...current,
          methods,
          plan: { name: plan.name, cycle: plan.cycle, price: payment.amount, nextInvoiceAt: nextInvoice(plan, now), status: "active" },
          invoices: [{ id: `inv_${now.toString(36)}`, concept: plan.name, total: payment.amount, date: day(now) }, ...current.invoices],
        }
      : { ...current, methods }
  );
  return { ...payment, status: "approved", card: { brand: card.brand, last4: card.last4 } };
}

function nextInvoice(plan: Plan, now: number): string {
  const date = new Date(now);
  return day(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + plan.months, date.getUTCDate()));
}

/** El plan es de quien paga: el dueño. `null` si puede seguir. */
function notOwner(request: Request) {
  const session = sessionOf(request);
  if (!session) return problem(401, "unauthorized", "Tu sesión expiró.");
  return session.teamRole === "owner" ? null : forbidden("El plan lo maneja el dueño.");
}

export const planHandlers = [
  http.get(`${BASE}/plans`, async () => {
    await delay(LATENCY_MS);
    return HttpResponse.json({ items: PLANS, extraBranchPrice: EXTRA_BRANCH_PRICE, trialDays: TRIAL_DAYS });
  }),

  /* Público, como la página de la pasarela: el id no se adivina. */
  http.get(`${BASE}/plans/payments/:id`, async ({ params }) => {
    await delay(LATENCY_MS);
    const payment = db.settings.planPayments?.[String(params.id)];
    return payment ? HttpResponse.json(payment) : problem(404, "not_found", "Ese pago no existe o ya venció.");
  }),

  http.post(`${BASE}/plans/payments/:id/resolve`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const payment = db.settings.planPayments?.[String(params.id)];
    if (!payment) return problem(404, "not_found", "Ese pago no existe o ya venció.");
    // Volver a tocar no cobra dos veces.
    if (payment.status !== "pending") return HttpResponse.json(payment);
    const { approved } = (await request.json().catch(() => ({}))) as { approved?: unknown };
    return HttpResponse.json(setPayment(approved === true ? approve(payment, Date.now()) : { ...payment, status: "declined" }));
  }),

  http.get(`${BASE}/plan/state`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return problem(401, "unauthorized", "Tu sesión expiró.");
    const { plan } = billing();
    // Entró a otra de sus empresas: manda el plan de esa.
    const company = chosenCompany(session.account.id, session.teamRole);
    if (company && company.status !== "active") return HttpResponse.json({ status: company.status === "none" ? "unpaid" : "expired", name: plan.name, endsAt: day(Date.now() - DAY_MS) });
    return HttpResponse.json({ status: plan.status ?? "active", name: plan.name, endsAt: plan.nextInvoiceAt });
  }),

  http.post(`${BASE}/plan/payments`, async ({ request }) => {
    await delay(LATENCY_MS);
    const denied = notOwner(request);
    if (denied) return denied;
    const body = (await request.json().catch(() => ({}))) as { kind?: unknown; planId?: unknown; packageId?: unknown };
    const plan = PLANS.find((item) => item.id === body.planId) ?? null;
    const kind = body.kind === "card" || body.kind === "purchase" || body.kind === "sms" ? body.kind : "change";
    const smsPackage = kind === "sms" ? (SMS_PACKAGES.find((item) => item.id === body.packageId) ?? null) : null;
    if (kind === "sms" && !smsPackage) return problem(422, "validation", "Elige un paquete.");
    if (kind !== "card" && kind !== "sms" && !plan) return problem(422, "validation", "Elige un plan.");
    // Quien compra por primera vez paga por la sucursal que acaba de crear.
    const branches = kind === "purchase" ? 1 : activeBranches();
    const now = Date.now();
    const payment: PlanPayment = {
      id: `pay_${now.toString(36)}${Math.random().toString(36).slice(2, 10)}`,
      kind,
      plan: kind === "card" || kind === "sms" ? null : plan,
      sms: smsPackage ? { packageId: smsPackage.id, messages: smsPackage.messages } : null,
      branches,
      amount: smsPackage ? smsPackage.price : kind === "card" || !plan ? 0 : planTotal(plan, branches, EXTRA_BRANCH_PRICE).total,
      status: "pending",
      card: null,
      createdAt: new Date(now).toISOString(),
    };
    return HttpResponse.json(setPayment(payment), { status: 201 });
  }),

  http.post(`${BASE}/plan/cards/:id/default`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const denied = notOwner(request);
    if (denied) return denied;
    const current = billing();
    if (!current.methods.some((card) => card.id === params.id)) return problem(404, "not_found", "Esa tarjeta ya no está.");
    return HttpResponse.json(save({ ...current, methods: current.methods.map((card) => ({ ...card, isDefault: card.id === params.id })) }));
  }),

  http.delete(`${BASE}/plan/cards/:id`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const denied = notOwner(request);
    if (denied) return denied;
    const current = billing();
    const card = current.methods.find((item) => item.id === params.id);
    if (!card) return problem(404, "not_found", "Esa tarjeta ya no está.");
    if (card.isDefault) return problem(409, "conflict", "Con esta tarjeta se cobra el plan: elige otra como principal antes de borrarla.");
    return HttpResponse.json(save({ ...current, methods: current.methods.filter((item) => item.id !== card.id) }));
  }),
];
