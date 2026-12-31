import { db } from "../db";
import type { MockAppointment } from "../calendar/seed";
import { profileOf } from "../customers/handlers";
import { serverFetch } from "@/lib/api/serverSession";
import type { SendPlace } from "@/features/legal/sendWindow";
import { smsBalance } from "../messages/messaging";
import { branchSendPlace } from "../settings/branchRules";
import { parseClock } from "../calendar/seed";
import { barberFree } from "./logic";
import { passExpiredOffers } from "./reminders";
import { applyReply, type InboxEvent } from "./replies";
import type { MockOutboxMessage } from "./state";

/**
 * El outbox de la app y la cola de WhatsApp del servidor (`/api/whatsapp/queue`, ver
 * server/whatsapp/queue). La app ya no envía: **encola** cada mensaje programado con su hora, anula
 * en la cola los que se cancelan aquí y refleja lo que el cron del servidor envió (o no pudo).
 *
 * Sin cola (501 sin almacén configurado, 404 sin funciones, sin red) la demo sigue como antes: lo que
 * ya toca queda como enviado **simulado**.
 */

export interface WhatsAppPayload {
  to: string;
  kind: MockOutboxMessage["kind"];
  params: string[];
  buttonParam?: string;
}

/** Un mensaje para la cola: la plantilla, cuándo sale y, si es promoción, el permiso del cliente. */
export interface QueueRequest extends WhatsAppPayload {
  id: string;
  sendAt: string;
  consent: { version: string; at: string } | null;
  /** La sede (país, estado, zona): la cola solo manda promociones en su franja legal. */
  place: SendPlace | null;
}

/** Lo que la cola dice de cada mensaje. */
export interface QueueView {
  id: string;
  status: "scheduled" | "sent" | "simulated" | "failed" | "cancelled";
  providerId: string | null;
  error: string | null;
  sentAt: string | null;
  /** Lo que WhatsApp dice después de aceptarlo: entregado o leído. */
  delivery?: "delivered" | "read" | null;
}

/** Lo que responde la cola al encolar: lo aceptado y, con su motivo, lo que no. */
export interface EnqueueResult {
  items: QueueView[];
  rejected: { id: string | null; message: string }[];
}

/** La cola del servidor. `null`: no hay cola (y los mensajes se simulan aquí). */
export interface Queue {
  enqueue(items: QueueRequest[]): Promise<EnqueueResult | null>;
  cancel(ids: string[]): Promise<QueueView[] | null>;
  status(ids: string[]): Promise<QueueView[] | null>;
  /** Las respuestas de los clientes que llegaron después de `after`. */
  inbox(after: number): Promise<{ events: InboxEvent[]; cursor: number } | null>;
}

/** Mensajes por petición: el tope de la cola del servidor. */
const BATCH = 50;
const QUEUE_ENDPOINT = "/api/whatsapp/queue";

async function viewsOf(response: Response): Promise<QueueView[] | null> {
  if (!response.ok) return null;
  const body = (await response.json().catch(() => null)) as { items?: QueueView[] } | null;
  return Array.isArray(body?.items) ? body.items : null;
}

const call = async (init: RequestInit, ids?: string[]): Promise<QueueView[] | null> => {
  try {
    const url = ids ? `${QUEUE_ENDPOINT}?ids=${encodeURIComponent(ids.join(","))}` : QUEUE_ENDPOINT;
    return await viewsOf(await serverFetch(url, init));
  } catch {
    return null;
  }
};

async function enqueueHttp(items: QueueRequest[]): Promise<EnqueueResult | null> {
  try {
    const response = await serverFetch(QUEUE_ENDPOINT, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items }) });
    if (!response.ok) return null;
    const body = (await response.json().catch(() => null)) as Partial<EnqueueResult> | null;
    return Array.isArray(body?.items) ? { items: body.items, rejected: Array.isArray(body.rejected) ? body.rejected : [] } : null;
  } catch {
    return null;
  }
}

async function inboxHttp(after: number): Promise<{ events: InboxEvent[]; cursor: number } | null> {
  try {
    const response = await serverFetch(`/api/whatsapp/inbox?after=${after}`, { method: "GET" });
    if (!response.ok) return null;
    const body = (await response.json().catch(() => null)) as { events?: InboxEvent[]; cursor?: number } | null;
    return Array.isArray(body?.events) && typeof body.cursor === "number" ? { events: body.events, cursor: body.cursor } : null;
  } catch {
    return null;
  }
}

/** La cola de verdad, con la sesión firmada del equipo. */
export const httpQueue: Queue = {
  enqueue: enqueueHttp,
  cancel: (ids) => call({ method: "DELETE" }, ids),
  status: (ids) => call({ method: "GET" }, ids),
  inbox: inboxHttp,
};

const WHEN: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" };

const firstName = (name: string) => name.split(" ")[0] || name;

/** Los valores de la plantilla: a quién, qué, cuándo y con quién (en el orden de {{1}}, {{2}}…). */
export function payloadOf(message: MockOutboxMessage): WhatsAppPayload | null {
  // Lo que no es de una cita (la fila sin cita) ya trae sus valores.
  if (message.params) return message.to ? { to: message.to, kind: message.kind, params: message.params } : null;
  const client = db.calendar.clients.find((item) => item.id === message.clientId);
  if (!client || !message.to) return null;
  const appointment = db.calendar.appointments.find((item) => item.id === message.appointmentId);
  const start = message.offer?.start ?? appointment?.start;
  if (!start) return null;
  const when = new Intl.DateTimeFormat("es-CO", WHEN).format(new Date(start));
  const barberId = message.offer?.barberId ?? appointment?.barberId;
  const barber = db.team.members.find((member) => member.id === barberId);
  const branchId = message.offer?.branchId ?? appointment?.branchId ?? "";
  const branch = (db.settings.lists.branches.find((item) => item.id === branchId)?.name as string | undefined) ?? branchId;
  const services = (appointment?.serviceIds ?? []).map((id) => db.services.items.find((service) => service.id === id)?.name ?? id).join(" + ");
  const params =
    message.kind === "confirmation" || message.kind === "rescheduled"
      ? [firstName(client.name), services || "tu cita", when, branch]
      : message.kind === "reminder"
        ? [firstName(client.name), when, barber ? barber.firstName : branch, String(message.hoursBefore ?? "")]
        : [firstName(client.name), when, barber ? barber.firstName : branch];
  // El botón de la plantilla: confirmar la cita o, si se liberó una hora, reservarla.
  const buttonParam = message.kind === "slotFreed" || message.kind === "reactivation" ? `${branchId}?hora=${encodeURIComponent(start)}` : appointment?.confirmToken;
  return { to: message.to, kind: message.kind, params, buttonParam };
}

const chunks = <T,>(items: T[]): T[][] => Array.from({ length: Math.ceil(items.length / BATCH) }, (_, index) => items.slice(index * BATCH, (index + 1) * BATCH));

/** El permiso del cliente para promociones, como prueba para la cola (versión del texto y cuándo). */
function consentOf(message: MockOutboxMessage): QueueRequest["consent"] {
  const client = db.calendar.clients.find((item) => item.id === message.clientId);
  const consent = client ? profileOf(client).marketingConsent : undefined;
  return consent?.accepted ? { version: consent.version ?? "sin-version", at: consent.at } : null;
}

/** La sede del mensaje: la de la oferta, la de la cita o, si no, la del cliente. */
function placeOf(message: MockOutboxMessage): SendPlace | null {
  const appointment = db.calendar.appointments.find((item) => item.id === message.appointmentId);
  const client = db.calendar.clients.find((item) => item.id === message.clientId);
  const branchId = message.offer?.branchId ?? appointment?.branchId ?? (client ? profileOf(client).branchId : null);
  return branchId ? branchSendPlace(branchId) : null;
}

const MIRRORED: Partial<Record<QueueView["status"], MockOutboxMessage["status"]>> = { sent: "sent", simulated: "sent", failed: "failed" };

/** Si la hora que se liberó sigue sin tomarse. */
const slotIsFree = (freed: MockAppointment): boolean => barberFree(freed.branchId, freed.barberId, freed.start.slice(0, 10), parseClock(freed.start.slice(11, 16)), freed.durationMin, freed.id);

/** Cuánto se espera la confirmación de entrega: pasado ese tiempo ya no llega. */
const RECEIPT_WINDOW_MS = 3 * 86_400_000;
const awaitsReceipt = (message: MockOutboxMessage, now: Date): boolean =>
  message.status === "sent" && !message.simulated && Boolean(message.providerId) && !message.delivery && now.getTime() - Date.parse(message.sentAt ?? message.sendAt) < RECEIPT_WINDOW_MS;

export interface SyncCounts {
  sent: number;
  simulated: number;
  failed: number;
  /** Respuestas de clientes aplicadas en esta vuelta. */
  replies: number;
}

/**
 * Pone el outbox al día con la cola: encola lo programado que aún no está, anula en la cola lo que se
 * canceló aquí y refleja lo que ya salió. Sin cola, simula lo que ya toca. Devuelve lo que cambió.
 */
export async function syncOutbox(now: Date = new Date(), queue: Queue = httpQueue): Promise<SyncCounts> {
  const counts: SyncCounts = { sent: 0, simulated: 0, failed: 0, replies: 0 };
  const changes = new Map<string, Partial<MockOutboxMessage>>();
  passExpiredOffers(slotIsFree, now);
  const all = (db.booking.outbox ?? []).filter((message) => message.kind !== "manual");
  // La cola del servidor es la de WhatsApp: los SMS y los correos se dan por enviados aquí.
  const outbox = all.filter((message) => message.channel === "whatsapp");
  const at = now.toISOString();
  let smsLeft = smsBalance(now).available;
  for (const message of all.filter((item) => item.channel !== "whatsapp" && item.status === "scheduled" && Date.parse(item.sendAt) <= now.getTime())) {
    const isBlocked = message.channel === "sms" && smsLeft <= 0;
    if (message.channel === "sms") smsLeft -= 1;
    counts[isBlocked ? "failed" : "simulated"] += 1;
    changes.set(message.id, isBlocked ? { status: "failed", error: "No quedaban SMS este mes.", sentAt: at } : { status: "sent", simulated: true, sentAt: at });
  }
  const mirror = (view: QueueView) => {
    const status = MIRRORED[view.status];
    if (!status) return;
    counts[view.status === "failed" ? "failed" : view.status === "simulated" ? "simulated" : "sent"] += 1;
    changes.set(view.id, { status, simulated: view.status === "simulated", providerId: view.providerId, error: view.error ?? undefined, sentAt: view.sentAt ?? at, queued: false, ...(view.delivery ? { delivery: "delivered" as const } : {}) });
  };

  // 1. Lo programado que la cola aún no tiene.
  const pending = outbox.filter((message) => message.status === "scheduled" && !message.queued);
  const requests: QueueRequest[] = [];
  for (const message of pending) {
    const payload = payloadOf(message);
    if (!payload) {
      counts.failed += 1;
      changes.set(message.id, { status: "failed", error: "Falta el número o la cita.", sentAt: at });
      continue;
    }
    requests.push({ ...payload, id: message.id, sendAt: message.sendAt, consent: consentOf(message), place: placeOf(message) });
  }
  let hasQueue = true;
  for (const batch of chunks(requests)) {
    const result = await queue.enqueue(batch);
    if (!result) {
      hasQueue = false;
      break;
    }
    const accepted = new Set(result.items.map((view) => view.id));
    const reasons = new Map(result.rejected.map((item) => [item.id, item.message]));
    for (const view of result.items) {
      if (view.status === "scheduled") changes.set(view.id, { queued: true });
      else mirror(view);
    }
    // Lo que la cola rechazó (p. ej. una promoción sin permiso) queda fallido con su motivo.
    for (const request of batch.filter((item) => !accepted.has(item.id))) {
      counts.failed += 1;
      changes.set(request.id, { status: "failed", error: reasons.get(request.id) ?? "La cola de WhatsApp no aceptó el mensaje.", sentAt: at });
    }
  }

  if (!hasQueue) {
    // Sin cola: la demo sigue, lo que ya toca queda como enviado simulado.
    for (const request of requests.filter((item) => !changes.has(item.id) && Date.parse(item.sendAt) <= now.getTime())) {
      counts.simulated += 1;
      changes.set(request.id, { status: "sent", simulated: true, providerId: null, sentAt: at });
    }
  } else {
    // 2. Lo que se canceló aquí y seguía en la cola. 3. Lo que la cola ya envió.
    const cancelled = outbox.filter((message) => message.status === "cancelled" && message.queued).map((message) => message.id);
    for (const batch of chunks(cancelled)) if (await queue.cancel(batch)) batch.forEach((id) => changes.set(id, { queued: false }));
    const waiting = outbox.filter((message) => message.status === "scheduled" && message.queued && Date.parse(message.sendAt) <= now.getTime()).map((message) => message.id);
    for (const batch of chunks(waiting)) (await queue.status(batch))?.forEach(mirror);
    // Lo que ya salió y aún no se sabe si llegó: la operadora lo confirma o lo rechaza después.
    const unconfirmed = outbox.filter((message) => awaitsReceipt(message, now)).map((message) => message.id);
    for (const batch of chunks(unconfirmed)) {
      for (const view of (await queue.status(batch)) ?? []) {
        if (view.status === "failed") changes.set(view.id, { status: "failed", delivery: "undelivered", error: view.error ?? undefined });
        else if (view.delivery) changes.set(view.id, { delivery: "delivered" });
      }
    }
  }

  if (changes.size > 0) {
    db.booking.outbox = (db.booking.outbox ?? []).map((message) => (changes.has(message.id) ? { ...message, ...changes.get(message.id) } : message));
    db.persist();
  }
  // 4. Lo que respondieron los clientes: a la cita y a su ficha.
  if (hasQueue) {
    const inbox = await queue.inbox(db.booking.inboxCursor ?? 0);
    if (inbox) {
      for (const event of inbox.events) if (applyReply(event, now)) counts.replies += 1;
      db.booking.inboxCursor = inbox.cursor;
      db.persist();
    }
  }
  return counts;
}

/** Los mensajes de una cita, del más reciente al más antiguo: lo que se ve en su panel. */
export const messagesOf = (appointment: Pick<MockAppointment, "id">): MockOutboxMessage[] =>
  (db.booking.outbox ?? []).filter((message) => message.appointmentId === appointment.id).sort((a, b) => b.sendAt.localeCompare(a.sendAt));
