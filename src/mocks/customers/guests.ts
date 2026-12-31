import { delay, http, HttpResponse, type DefaultBodyType } from "msw";
import { isValidCustomerPhone } from "@/features/customers/phoneRule";
import { GUEST_LASTNAME_MAX, GUEST_NAME_MAX, GUEST_NAME_MIN, GUEST_RELATION_MAX } from "@/features/customers/types";
import { cancelMessages, scheduleMessages } from "../booking/reminders";
import type { MockAppointment, MockClient } from "../calendar/seed";
import { db } from "../db";
import { idempotent } from "../idempotency";
import { mockLatency } from "../latency";
import type { MockPermissionColumn } from "../team/seed";
import { allows, forbidden, isBarber, sessionOf } from "../session";
import { detail, detailFor, findByPhone, findClient, isOwnClient, profileOf, saveProfile } from "./handlers";
import type { MockGuest } from "./seed";

/**
 * Los invitados de un cliente (docs/API_CONTRACT.md, «Clientes»): personas sin celular propio a las que se les
 * agenda a nombre del titular. Se agregan, se corrigen, se borran y, cuando ya vienen por su cuenta, pasan a ser
 * clientes: el celular decide si se crea una ficha o se une a la que ya lo tiene.
 */

const BASE = "*/api";
const LATENCY_MS = mockLatency(200);

function error(status: number, code: string, message: string, extra?: Record<string, unknown>) {
  return HttpResponse.json({ code, message, ...extra }, { status });
}
const invalid = (fields: Record<string, string[]>) => error(422, "validation", "Revisa los campos marcados.", { fields });
const asRecord = (body: DefaultBodyType): Record<string, unknown> => (body && typeof body === "object" ? (body as Record<string, unknown>) : {});
const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

/** El cliente, si existe y quien llama puede tocar a sus invitados; si no, la respuesta que lo dice. */
function guestOwner(request: Request, id: string | readonly string[] | undefined, column: MockPermissionColumn): MockClient | Response {
  const session = sessionOf(request);
  if (!session) return error(401, "unauthorized", "Tu sesión expiró.");
  if (!allows(session, "client-guests", column)) return forbidden("Tu rol no cambia los invitados.");
  const client = findClient(id);
  if (!client) return error(404, "not_found", "Ese cliente no existe.");
  if (isBarber(session) && !isOwnClient(client, session.memberId)) return forbidden("Ese cliente no es tuyo.");
  return client;
}

function guestFields(input: Record<string, unknown>): { fields: Record<string, string[]>; name: string; relation: string } {
  const name = text(input.name);
  const relation = text(input.relation);
  return {
    name,
    relation,
    fields: {
      ...(name.length < GUEST_NAME_MIN ? { name: ["Escribe el nombre del invitado."] } : {}),
      ...(name.length > GUEST_NAME_MAX ? { name: [`El nombre tiene un máximo de ${GUEST_NAME_MAX} letras.`] } : {}),
      ...(relation.length > GUEST_RELATION_MAX ? { relation: [`El parentesco tiene un máximo de ${GUEST_RELATION_MAX} letras.`] } : {}),
    },
  };
}

/** Las citas de ese invitado, cambiadas por `change`. */
function changeAppointments(clientId: string, guestId: string, change: (appointment: MockAppointment) => MockAppointment): void {
  db.calendar.appointments = db.calendar.appointments.map((item) => (item.clientId === clientId && item.guestId === guestId ? change(item) : item));
}

/** Una ficha nueva para quien era invitado, con las visitas que ya tenía. */
function createFromGuest(owner: MockClient, name: string, phone: string, visits: number): MockClient {
  const client: MockClient = {
    id: `cli_${Date.now().toString(36)}`,
    name,
    phone,
    type: visits > 0 ? "retained" : "new",
    visits,
    cancellations: 0,
    noShows: 0,
    lastVisitAt: null,
    preferredBarberId: null,
    visitEveryDays: null,
    notes: [],
    avatarUrl: null,
  };
  db.calendar.clients = [...db.calendar.clients, client];
  saveProfile(client.id, { source: null, email: "", branchId: profileOf(owner).branchId, country: "", state: "", city: "", address: "", zipcode: "", birthDate: null, onlineOnly: false, blocked: false, createdAt: new Date().toISOString(), guests: [] });
  return client;
}

export const guestHandlers = [
  http.post(`${BASE}/customers/:id/guests`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const client = guestOwner(request, params.id, "create");
    if (client instanceof Response) return client;
    const { fields, name, relation } = guestFields(asRecord(await request.json().catch(() => ({}))));
    if (Object.keys(fields).length > 0) return invalid(fields);
    const guest: MockGuest = { id: `gst_${Date.now().toString(36)}`, name, relation, visits: 0 };
    const profile = profileOf(client);
    saveProfile(client.id, { ...profile, guests: [...profile.guests, guest] });
    return HttpResponse.json(detailFor(sessionOf(request), client), { status: 201 });
  }),

  http.patch(`${BASE}/customers/:id/guests/:guestId`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const client = guestOwner(request, params.id, "edit");
    if (client instanceof Response) return client;
    const profile = profileOf(client);
    const guest = profile.guests.find((item) => item.id === params.guestId);
    if (!guest) return error(404, "not_found", "Ese invitado no existe.");
    const { fields, name, relation } = guestFields(asRecord(await request.json().catch(() => ({}))));
    if (Object.keys(fields).length > 0) return invalid(fields);
    // Su nombre también se lee en las citas que ya tiene.
    changeAppointments(client.id, guest.id, (item) => ({ ...item, guestName: name }));
    saveProfile(client.id, { ...profile, guests: profile.guests.map((item) => (item.id === guest.id ? { ...item, name, relation } : item)) });
    return HttpResponse.json(detailFor(sessionOf(request), client));
  }),

  // Sale de la lista; sus citas conservan su nombre.
  http.delete(`${BASE}/customers/:id/guests/:guestId`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const client = guestOwner(request, params.id, "delete");
    if (client instanceof Response) return client;
    const profile = profileOf(client);
    if (!profile.guests.some((guest) => guest.id === params.guestId)) return error(404, "not_found", "Ese invitado no existe.");
    saveProfile(client.id, { ...profile, guests: profile.guests.filter((guest) => guest.id !== params.guestId) });
    return HttpResponse.json(detailFor(sessionOf(request), client));
  }),

  // Volverlo cliente: se lleva sus citas y deja de ser invitado. Si el celular ya es de alguien, se une a esa ficha.
  http.post(`${BASE}/customers/:id/guests/:guestId/convert`, idempotent(async ({ request, params }) => {
    await delay(LATENCY_MS);
    const owner = guestOwner(request, params.id, "edit");
    if (owner instanceof Response) return owner;
    const guest = profileOf(owner).guests.find((item) => item.id === params.guestId);
    if (!guest) return error(404, "not_found", "Ese invitado no existe.");
    const input = asRecord(await request.json().catch(() => ({})));
    const phone = text(input.phone);
    const lastName = text(input.lastName);
    const existing = findByPhone(phone);
    const fields: Record<string, string[]> = {
      ...(!isValidCustomerPhone(phone) ? { phone: ["Escribe un celular válido."] } : existing?.id === owner.id ? { phone: [`Ese es el celular de ${owner.name}. Escribe el del invitado.`] } : {}),
      ...(lastName.length > GUEST_LASTNAME_MAX ? { lastName: [`El apellido tiene un máximo de ${GUEST_LASTNAME_MAX} letras.`] } : {}),
    };
    if (Object.keys(fields).length > 0) return invalid(fields);

    const view = detail(owner).guests.find((item) => item.id === guest.id);
    const visits = view?.visits ?? 0;
    const target = existing ? { ...existing, visits: existing.visits + visits } : createFromGuest(owner, [guest.name, lastName].filter(Boolean).join(" "), phone, visits);
    db.calendar.clients = db.calendar.clients.map((item) => (item.id === target.id ? target : item));

    const pending = db.calendar.appointments.filter((item) => item.clientId === owner.id && item.guestId === guest.id && item.status === "scheduled");
    changeAppointments(owner.id, guest.id, (item) => ({ ...item, clientId: target.id, guestId: null, guestName: null }));
    // Los avisos de lo que viene le llegan ahora a su propio celular.
    for (const item of pending) {
      cancelMessages(item.id);
      const moved = db.calendar.appointments.find((appointment) => appointment.id === item.id);
      if (moved && !moved.walkIn) scheduleMessages(moved, target.phone);
    }
    const profile = profileOf(owner);
    saveProfile(owner.id, { ...profile, guests: profile.guests.filter((item) => item.id !== guest.id) });
    return HttpResponse.json({ customer: detailFor(sessionOf(request), owner), convertedTo: { id: target.id, name: target.name }, merged: existing !== undefined, moved: view?.appointments.length ?? 0 }, { status: 201 });
  })),
];
