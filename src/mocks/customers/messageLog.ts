import { delay, http, HttpResponse } from "msw";
import { db } from "../db";
import type { MockOutboxMessage } from "../booking/state";
import type { MockClient } from "../calendar/seed";
import { mockLatency } from "../latency";
import { allows, forbidden, isBarber, sessionOf, unauthorized } from "../session";
import { bookClients } from "./book";
import { isOwnClient, profileOf } from "./handlers";
import { DEMO_CLIENT, demoOutboxOf } from "./messageDemo";

/** El historial de avisos de un cliente (docs/API_CONTRACT.md, «Clientes»): todo lo que salió o se intentó. */

const BASE = "*/api";
const LATENCY_MS = mockLatency(150);

type LoggedMessage = MockOutboxMessage & { status: "sent" | "failed" };
const wentOut = (message: MockOutboxMessage): message is LoggedMessage => message.status === "sent" || message.status === "failed";
const sentAtOf = (message: MockOutboxMessage): string => message.sentAt ?? message.sendAt;

/** Lo que salió o se intentó, del más nuevo al más viejo. Lo programado y lo anulado no le ha llegado a nadie. */
export function messagesOfClient(client: MockClient, now: Date = new Date()): LoggedMessage[] {
  const own = (db.booking.outbox ?? []).filter((message) => message.clientId === client.id).filter(wentOut);
  const items = own.length === 0 && client.id === DEMO_CLIENT ? demoOutboxOf(client, now).filter(wentOut) : own;
  return [...items].sort((a, b) => sentAtOf(b).localeCompare(sentAtOf(a)));
}

export const messageView = (message: LoggedMessage) => ({
  id: message.id,
  appointmentId: message.appointmentId,
  kind: message.kind,
  channel: message.channel,
  status: message.status,
  delivery: message.delivery ?? null,
  at: sentAtOf(message),
  simulated: message.simulated === true,
  error: message.error ?? null,
  body: message.body ?? null,
  by: message.by ?? null,
});

export const branchOf = (message: MockOutboxMessage, client: MockClient): string | null =>
  message.offer?.branchId ?? db.calendar.appointments.find((item) => item.id === message.appointmentId)?.branchId ?? profileOf(client).branchId ?? null;

export const messageLogHandlers = [
  http.get(`${BASE}/customers/:id/messages`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const client = bookClients().find((item) => item.id === params.id);
    if (!client) return HttpResponse.json({ code: "not_found", message: "Ese cliente no existe." }, { status: 404 });
    if (isBarber(session) && !isOwnClient(client, session.memberId)) return forbidden("Ese cliente no es tuyo.");
    // A dónde se mandó es un dato de contacto: sin ese permiso, no viaja.
    const showContact = allows(session, "client-info", "active");
    return HttpResponse.json({ items: messagesOfClient(client).map((message) => ({ ...messageView(message), to: showContact ? message.to || null : null, branchId: branchOf(message, client) })) });
  }),
];
