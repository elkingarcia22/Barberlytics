import { delay, http, HttpResponse } from "msw";
import type { SmsPackage } from "@/features/messaging/messagingApi";
import { matchesPerson } from "@/lib/search/personSearch";
import { hasPreview } from "@/features/messaging/clientMessages";
import type { MockOutboxMessage } from "../booking/state";
import { bookClients } from "../customers/book";
import { branchOf, messageView, messagesOfClient } from "../customers/messageLog";
import { DEFAULT_BRANCH_ID } from "@/features/branches/branches";
import { branchNow } from "../settings/branchRules";
import { db } from "../db";
import { mockLatency } from "../latency";
import { allows, forbidden, isManager, sessionOf, unauthorized } from "../session";

/** El saldo de SMS, el historial de todo el negocio y las pruebas (docs/API_CONTRACT.md, «Mensajes»). */

const BASE = "*/api";
const LATENCY_MS = mockLatency(150);
const PAGE_SIZE = 50;
const TEST_WAIT_MS = 30_000;
/** Los que trae el plan cada mes y los que la demo ya llevaba gastados. */
const INCLUDED = 500;
const DEMO_USED = 410;

export const SMS_PACKAGES: readonly SmsPackage[] = [
  { id: "sms_500", messages: 500, price: 15 },
  { id: "sms_1000", messages: 1000, price: 25 },
  { id: "sms_2500", messages: 2500, price: 50 },
];

/** La confirmación de una cita no descuenta: solo el resto de los SMS que sí salieron. */
const countsAsSms = (message: MockOutboxMessage): boolean => message.channel === "sms" && message.status === "sent" && message.kind !== "confirmation";

export function smsBalance(now: Date = new Date()) {
  const month = now.toISOString().slice(0, 7);
  const sent = (db.booking.outbox ?? []).filter((message) => message.status === "sent" && (message.sentAt ?? message.sendAt).startsWith(month));
  const purchased = db.settings.messaging?.purchased ?? 0;
  const used = DEMO_USED + (db.settings.messaging?.tests ?? 0) + sent.filter(countsAsSms).length;
  return {
    unlimited: false,
    included: INCLUDED,
    purchased,
    used,
    available: Math.max(0, INCLUDED + purchased - used),
    emailsSent: sent.filter((message) => message.channel === "email").length,
    renewsAt: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString().slice(0, 10),
    packages: SMS_PACKAGES,
  };
}

export const hasSmsBalance = (): boolean => {
  const balance = smsBalance();
  return balance.unlimited || balance.available > 0;
};
export const NO_SMS_BALANCE = "No quedan SMS este mes. Compra un paquete en Configuración › Mensajes o mándalo por correo.";

export function addSmsPackage(messages: number): void {
  db.settings = { ...db.settings, messaging: { ...db.settings.messaging, purchased: (db.settings.messaging?.purchased ?? 0) + messages } };
  db.persist();
}

/** Quién puede pedir pruebas otra vez, por cuenta. */
const lastTests = new Map<string, number>();

/** El saldo, el historial y las pruebas son de quien gestiona la barbería. */
function denied(request: Request) {
  const session = sessionOf(request);
  if (!session) return { response: unauthorized() };
  if (!isManager(session)) return { response: forbidden("Los mensajes de la barbería los ve quien la gestiona.") };
  return { session };
}

export const messagingHandlers = [
  http.get(`${BASE}/messages/balance`, async ({ request }) => {
    await delay(LATENCY_MS);
    return denied(request).response ?? HttpResponse.json(smsBalance());
  }),

  http.get(`${BASE}/messages`, async ({ request }) => {
    await delay(LATENCY_MS);
    const { session, response } = denied(request);
    if (!session) return response;
    const query = new URL(request.url).searchParams;
    const [channel, kind, from, to] = ["channel", "kind", "from", "to"].map((name) => query.get(name));
    const text = (query.get("q") ?? "").trim();
    const page = Math.max(1, Number(query.get("page")) || 1);
    // A dónde se mandó es un dato de contacto: sin ese permiso ni viaja ni se busca por él.
    const showContact = allows(session, "client-info", "active");
    const rows = bookClients()
      .flatMap((client) => messagesOfClient(client).map((message) => ({ ...messageView(message), to: showContact ? message.to || null : null, branchId: branchOf(message, client), localAt: branchNow(branchOf(message, client) ?? DEFAULT_BRANCH_ID, new Date(messageView(message).at)), client: { id: client.id, name: client.name } })))
      .filter((row) => (!channel || row.channel === channel) && (!kind || row.kind === kind) && (!from || row.localAt.slice(0, 10) >= from) && (!to || row.localAt.slice(0, 10) <= to))
      .filter((row) => !text || matchesPerson({ name: row.client.name, phone: row.channel === "email" ? "" : (row.to ?? ""), email: row.channel === "email" ? (row.to ?? "") : "" }, text))
      .sort((a, b) => b.at.localeCompare(a.at));
    return HttpResponse.json({ items: rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: rows.length, page, pageSize: PAGE_SIZE });
  }),

  http.post(`${BASE}/messages/test`, async ({ request }) => {
    await delay(LATENCY_MS);
    const { session, response } = denied(request);
    if (!session) return response;
    const input = (await request.json().catch(() => ({}))) as { event?: unknown; channel?: unknown };
    if (typeof input.event !== "string" || !hasPreview(input.event) || (input.channel !== "sms" && input.channel !== "email")) return HttpResponse.json({ code: "validation", message: "Elige qué mensaje probar y por dónde." }, { status: 422 });
    const { account } = session;
    const wait = (lastTests.get(account.id) ?? 0) + TEST_WAIT_MS - Date.now();
    if (wait > 0) return HttpResponse.json({ code: "rate_limited", message: `Espera ${Math.ceil(wait / 1000)} segundos para mandar otra prueba.` }, { status: 429 });
    if (input.channel === "sms" && !hasSmsBalance()) return HttpResponse.json({ code: "sms_balance", message: NO_SMS_BALANCE }, { status: 409 });
    lastTests.set(account.id, Date.now());
    if (input.channel === "sms") {
      db.settings = { ...db.settings, messaging: { ...db.settings.messaging, purchased: db.settings.messaging?.purchased ?? 0, tests: (db.settings.messaging?.tests ?? 0) + 1 } };
      db.persist();
    }
    return HttpResponse.json({ to: input.channel === "sms" ? account.phone : account.email }, { status: 201 });
  }),
];

/** Para las pruebas: sin esperas pendientes. */
export const resetTestWait = (): void => lastTests.clear();
