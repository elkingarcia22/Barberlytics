import { beforeEach, describe, expect, test, vi } from "vitest";
import { db } from "../db";
import type { MockOutboxMessage } from "./state";
import { appointmentsOn } from "../calendar/handlers";
import { dateKey, type MockAppointment } from "../calendar/seed";
import { openDayFrom } from "../calendar/openDay";
import { payloadOf, syncOutbox, type Queue, type QueueRequest, type QueueView } from "./dispatch";
import type { InboxEvent } from "./replies";
import { profileOf } from "../customers/handlers";
import { newConfirmToken, scheduleMessages } from "./reminders";

const TOKEN = "mock-acc_admin-test";
const inDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return dateKey(date);
};

/** Cuánto antes de ahora una cita ya empezada sigue contando como «su próxima» (`LATE_HOURS` de replies.ts). */
const LATE_MS = 2 * 3_600_000;

/** Si es la cita más próxima de su cliente: a esa va una respuesta que no dice a qué mensaje contesta. */
const isNextOfClient = (appointment: MockAppointment) =>
  !db.calendar.appointments.some((other) => other.id !== appointment.id && other.clientId === appointment.clientId && other.status === "scheduled" && other.start < appointment.start && new Date(other.start).getTime() >= Date.now() - LATE_MS);

/**
 * Una cita por venir de un cliente de verdad, con su token (en un día que abre: la demo cierra los domingos). Es la
 * próxima de su cliente, para que lo que diga sin contexto le llegue a ella sea cual sea el día y la hora.
 */
function upcoming(): MockAppointment {
  const day = openDayFrom(3);
  const candidates = appointmentsOn("ma", day).filter((item) => item.status === "scheduled" && !item.walkIn);
  const appointment = candidates.find(isNextOfClient);
  if (!appointment) throw new Error("La semilla no trae una cita que sea la próxima de su cliente");
  const withToken = { ...appointment, confirmToken: newConfirmToken() };
  db.calendar.appointments = db.calendar.appointments.map((item) => (item.id === withToken.id ? withToken : item));
  return withToken;
}

const api = (path: string, init: RequestInit = {}) => fetch(`http://localhost/api${path}`, { ...init, headers: { "content-type": "application/json", authorization: `Bearer ${TOKEN}`, ...(init.headers ?? {}) } });

describe("mensajes de WhatsApp", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });

  /** Una cola de mentira con la misma forma que la del servidor: guarda, anula y «envía» con `deliver`. */
  function fakeQueue() {
    const items = new Map<string, QueueRequest & { status: QueueView["status"] }>();
    const inboxEvents: InboxEvent[] = [];
    const view = (id: string): QueueView => ({ id, status: items.get(id)!.status, providerId: items.get(id)!.status === "sent" ? `wamid.${id}` : null, error: null, sentAt: null });
    const queue: Queue = {
      enqueue: vi.fn(async (batch: QueueRequest[]) => {
        batch.forEach((item) => items.set(item.id, { ...item, status: "scheduled" }));
        return { items: batch.map((item) => view(item.id)), rejected: [] };
      }),
      cancel: vi.fn(async (ids: string[]) => {
        ids.forEach((id) => items.set(id, { ...items.get(id)!, status: "cancelled" }));
        return ids.map(view);
      }),
      status: vi.fn(async (ids: string[]) => ids.filter((id) => items.has(id)).map(view)),
      inbox: vi.fn(async (after: number) => ({ events: inboxEvents.filter((_, index) => index + 1 > after), cursor: inboxEvents.length })),
    };
    const deliver = (now: Date) => items.forEach((item, id) => item.status === "scheduled" && Date.parse(item.sendAt) <= now.getTime() && items.set(id, { ...item, status: "sent" }));
    const reply = (event: Omit<InboxEvent, "at" | "wamid"> & { wamid?: string }) => inboxEvents.push({ at: new Date().toISOString(), wamid: event.wamid ?? `wamid.in${inboxEvents.length}`, ...event });
    return { queue, items, deliver, reply };
  }

  test("la app encola todo lo programado y refleja lo que el servidor ya envió", async () => {
    const appointment = upcoming();
    const phone = db.calendar.clients.find((item) => item.id === appointment.clientId)!.phone;
    scheduleMessages(appointment, phone);
    const { queue, items, deliver } = fakeQueue();
    const now = new Date();
    await syncOutbox(now, queue);
    const mine = () => db.booking.outbox!.filter((item) => item.appointmentId === appointment.id);
    expect(mine().every((item) => item.queued === true && item.status === "scheduled")).toBe(true);
    expect([...items.values()].find((item) => item.kind === "confirmation")).toMatchObject({ to: phone, buttonParam: appointment.confirmToken });
    deliver(now);
    expect(await syncOutbox(now, queue)).toEqual({ sent: 1, simulated: 0, failed: 0, replies: 0 });
    expect(mine().find((item) => item.kind === "confirmation")).toMatchObject({ status: "sent", providerId: expect.stringMatching(/^wamid\./) });
    expect(mine().filter((item) => item.kind !== "confirmation").every((item) => item.status === "scheduled")).toBe(true);
  });

  test("lo que ya salió se marca entregado o no entregado cuando la operadora responde", async () => {
    const now = new Date();
    const sent = (id: string, sentAt = now.toISOString()): MockOutboxMessage => ({ id, appointmentId: "", clientId: "cli_001", to: "+573001112233", channel: "whatsapp", kind: "confirmation", sendAt: sentAt, sentAt, status: "sent", providerId: `wamid.${id}` });
    db.booking.outbox = [sent("ok"), sent("bad"), sent("wait"), sent("old", new Date(now.getTime() - 10 * 86_400_000).toISOString())];
    const { queue } = fakeQueue();
    const view = (id: string, patch: Partial<QueueView>): QueueView => ({ id, status: "sent", providerId: `wamid.${id}`, error: null, sentAt: null, ...patch });
    queue.status = vi.fn(async () => [view("ok", { delivery: "read" }), view("bad", { status: "failed", error: "Número inválido" }), view("wait", { delivery: null })]);
    await syncOutbox(now, queue);
    expect(queue.status).toHaveBeenCalledWith(["ok", "bad", "wait"]);
    const byId = Object.fromEntries(db.booking.outbox.map((item) => [item.id, item]));
    expect(byId.ok).toMatchObject({ status: "sent", delivery: "delivered" });
    expect(byId.bad).toMatchObject({ status: "failed", delivery: "undelivered", error: "Número inválido" });
    expect(byId.wait.delivery).toBeUndefined();
  });

  test("lo que se cancela en la app se anula en la cola", async () => {
    const appointment = upcoming();
    scheduleMessages(appointment, "+573001112233");
    const { queue, items } = fakeQueue();
    await syncOutbox(new Date(), queue);
    db.booking.outbox = db.booking.outbox!.map((item) => (item.appointmentId === appointment.id ? { ...item, status: "cancelled" as const } : item));
    await syncOutbox(new Date(), queue);
    expect([...items.values()].every((item) => item.status === "cancelled")).toBe(true);
    expect(db.booking.outbox!.filter((item) => item.appointmentId === appointment.id).every((item) => !item.queued)).toBe(true);
  });

  test("sin cola en el servidor, lo que ya toca queda simulado y lo demás espera", async () => {
    const appointment = upcoming();
    scheduleMessages(appointment, "+573001112233");
    const none: Queue = { enqueue: async () => null, cancel: async () => null, status: async () => null, inbox: async () => null };
    expect(await syncOutbox(new Date(), none)).toMatchObject({ simulated: 1, replies: 0 });
    const mine = db.booking.outbox!.filter((item) => item.appointmentId === appointment.id);
    expect(mine.find((item) => item.kind === "confirmation")).toMatchObject({ status: "sent", simulated: true });
    expect(mine.filter((item) => item.kind !== "confirmation").every((item) => item.status === "scheduled" && !item.queued)).toBe(true);
  });

  test("las respuestas del cliente llegan a su cita: confirma, pide otra hora o no puede venir", async () => {
    const appointment = upcoming();
    const phone = db.calendar.clients.find((item) => item.id === appointment.clientId)!.phone;
    scheduleMessages(appointment, phone);
    const { queue, reply } = fakeQueue();
    await syncOutbox(new Date(), queue);
    const confirmation = db.booking.outbox!.find((item) => item.appointmentId === appointment.id && item.kind === "confirmation")!;
    const current = () => db.calendar.appointments.find((item) => item.id === appointment.id)!;

    reply({ from: phone.replace(/\D/g, ""), intent: "reschedule", text: "¿Me la pasan a otra hora?", messageId: confirmation.id });
    expect(await syncOutbox(new Date(), queue)).toMatchObject({ replies: 1 });
    expect(current().confirmation).toMatchObject({ status: "reschedule_requested", via: "whatsapp" });
    expect(current().status).toBe("scheduled");

    // Sin decir a qué mensaje responde: va a su próxima cita por el celular.
    reply({ from: phone.replace(/\D/g, ""), intent: "confirm", text: "Confirmo", messageId: null });
    await syncOutbox(new Date(), queue);
    expect(current().confirmation).toMatchObject({ status: "confirmed", via: "whatsapp" });
    expect(current().history.at(-1)).toMatchObject({ event: "confirmed", actor: "Cliente (respondió el mensaje)" });

    // «Cancelar» no tumba la cita sola: queda dicho para que recepción decida.
    reply({ from: phone.replace(/\D/g, ""), intent: "cancel", text: "No puedo ir", messageId: confirmation.id });
    await syncOutbox(new Date(), queue);
    expect(current()).toMatchObject({ status: "scheduled", confirmation: { status: "declined" } });
    expect(db.booking.inbound!.filter((item) => item.appointmentId === appointment.id)).toHaveLength(3);
  });

  test("BAJA retira el permiso de promociones del cliente y una respuesta no se aplica dos veces", async () => {
    const appointment = upcoming();
    const client = db.calendar.clients.find((item) => item.id === appointment.clientId)!;
    const { queue, reply } = fakeQueue();
    reply({ wamid: "wamid.baja", from: client.phone.replace(/\D/g, ""), intent: "stop", text: "BAJA", messageId: null });
    expect(await syncOutbox(new Date(), queue)).toMatchObject({ replies: 1 });
    expect(profileOf(client).marketingConsent).toMatchObject({ accepted: false, source: "whatsapp" });
    db.booking.inboxCursor = 0;
    expect(await syncOutbox(new Date(), queue)).toMatchObject({ replies: 0 });
  });

  test("STOP por SMS corta los SMS del cliente (también los de su cita) y queda en el registro; ALTA los devuelve", async () => {
    const appointment = { ...upcoming(), status: "paid" as const };
    db.calendar.appointments = db.calendar.appointments.map((item) => (item.id === appointment.id ? appointment : item));
    const client = db.calendar.clients.find((item) => item.id === appointment.clientId)!;
    const { queue, reply } = fakeQueue();
    const sendSms = () => api(`/appointments/${appointment.id}/messages`, { method: "POST", body: JSON.stringify({ kind: "receipt", channel: "sms", to: client.phone, body: "Tu recibo" }) });

    // Antes de STOP, el SMS sale con el pie que dice cómo darse de baja.
    expect((await sendSms()).status).toBe(201);
    expect(db.booking.outbox?.at(-1)?.body).toMatch(/Tu recibo\n\nResponde STOP o BAJA/);

    reply({ wamid: "sms:SM1", from: client.phone.replace(/\D/g, ""), intent: "stop", text: "STOP", messageId: null, channel: "sms" });
    await syncOutbox(new Date(), queue);
    expect(profileOf(client)).toMatchObject({ smsStop: { at: expect.any(String) }, marketingConsent: { accepted: false, source: "sms" } });
    expect(db.customers.privacyRequests?.[0]).toMatchObject({ clientId: client.id, type: "revoke", channel: "sms", status: "done" });
    const stopped = await sendSms();
    expect(stopped.status).toBe(409);
    expect((await stopped.json()).code).toBe("sms_stopped");
    // El correo sí sale.
    expect((await api(`/appointments/${appointment.id}/messages`, { method: "POST", body: JSON.stringify({ kind: "receipt", channel: "email", to: "cliente@correo.com", body: "Tu recibo" }) })).status).toBe(201);

    reply({ wamid: "sms:SM2", from: client.phone.replace(/\D/g, ""), intent: "start", text: "ALTA", messageId: null, channel: "sms" });
    await syncOutbox(new Date(), queue);
    expect(profileOf(client).smsStop).toBeNull();
    expect((await sendSms()).status).toBe(201);
  });

  test("la cola recibe la sede de cada mensaje para la franja legal de las promociones", async () => {
    const appointment = upcoming();
    const { queue, items } = fakeQueue();
    const phone = db.calendar.clients.find((item) => item.id === appointment.clientId)!.phone;
    scheduleMessages(appointment, phone);
    await syncOutbox(new Date(), queue);
    const sent = [...items.values()];
    expect(sent.length).toBeGreaterThan(0);
    expect(sent[0].place).toMatchObject({ country: "US", state: "Massachusetts", timeZone: "America/New_York" });
  });

  test("la plantilla lleva nombre, servicio, cuándo y la sucursal", () => {
    const appointment = upcoming();
    scheduleMessages(appointment, "+573001112233");
    const message = db.booking.outbox!.find((item) => item.appointmentId === appointment.id && item.kind === "confirmation")!;
    const payload = payloadOf(message)!;
    expect(payload.params).toHaveLength(4);
    expect(payload.params[3]).toBe("Massachusetts");
  });

  test("el enlace del mensaje confirma la cita; un token inventado no", async () => {
    const appointment = upcoming();
    const ok = await api("/booking/confirm", { method: "POST", body: JSON.stringify({ token: appointment.confirmToken }) });
    expect(ok.status).toBe(200);
    expect(db.calendar.appointments.find((item) => item.id === appointment.id)?.confirmation).toMatchObject({ status: "confirmed", via: "link" });
    expect((await api("/booking/confirm", { method: "POST", body: JSON.stringify({ token: "cf_inventado" }) })).status).toBe(404);
  });

  test("una cita de recepción programa sus mensajes y cancelarla los anula", async () => {
    const seed = upcoming();
    const created = await (await api("/appointments", { method: "POST", body: JSON.stringify({ clientId: seed.clientId, barberId: seed.barberId, serviceIds: seed.serviceIds, start: `${inDays(5)}T07:00`, walkIn: false, repeat: "none", force: true }) })).json();
    expect(created.confirmToken).toBeTruthy();
    expect(db.booking.outbox!.filter((item) => item.appointmentId === created.id).length).toBeGreaterThan(1);
    await api(`/appointments/${created.id}`, { method: "PATCH", body: JSON.stringify({ status: "cancelled" }) });
    expect(db.booking.outbox!.filter((item) => item.appointmentId === created.id && item.status === "scheduled")).toEqual([]);
  });
});
