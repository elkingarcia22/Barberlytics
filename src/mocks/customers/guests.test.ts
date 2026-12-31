import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { db } from "../db";
import { appointmentsOn } from "../calendar/handlers";

/** Los invitados de un cliente en el servidor: corregirlos, volverlos clientes y que la cita sea para uno. */

const ADMIN = "mock-acc_admin-guests";
const RECEPTION = "mock-acc_reception-guests";
const HOLDER = "cli_001";
const DAY = "2026-09-25";

const api = async (path: string, method = "GET", body?: unknown, token = ADMIN) => {
  const response = await fetch(`http://localhost/api${path}`, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: response.status, body: await response.json() };
};
const addGuest = async (name: string) => {
  const { body } = await api(`/customers/${HOLDER}/guests`, "POST", { name, relation: "Hijo" });
  return body.guests.find((guest: { name: string }) => guest.name === name) as { id: string; visits: number };
};
const book = (guestId: string | null, start = `${DAY}T15:00`) => api("/appointments", "POST", { clientId: HOLDER, guestId, barberId: "team-04", serviceIds: [db.services.items[0].id], start, walkIn: false, repeat: "none" });
const guestsOf = async (token = ADMIN) => (await api(`/customers/${HOLDER}`, "GET", undefined, token)).body.guests as { id: string; name: string; visits: number; appointments: { id: string; status: string }[] }[];

describe("invitados", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(`${DAY}T08:00:00-04:00`));
    db.reset();
    db.sessions.set(ADMIN, "acc_admin");
    db.sessions.set(RECEPTION, "acc_reception");
    appointmentsOn("ma", DAY);
    db.calendar.appointments = [];
    db.calendar.blocks = [];
  });
  afterEach(() => vi.useRealTimers());

  test("la cita queda para el invitado y cuenta como visita suya al cobrarla", async () => {
    const guest = await addGuest("Tomás");
    const { status, body } = await book(guest.id);
    expect(status).toBe(201);
    expect(body).toMatchObject({ clientId: HOLDER, guestId: guest.id, guestName: "Tomás" });
    expect((await guestsOf()).find((item) => item.id === guest.id)).toMatchObject({ visits: 0, appointments: [{ id: body.id, status: "scheduled" }] });
    db.calendar.appointments = db.calendar.appointments.map((item) => ({ ...item, status: "paid" }));
    expect((await guestsOf()).find((item) => item.id === guest.id)?.visits).toBe(1);
  });

  test("un invitado de otro cliente no sirve", async () => {
    const { status, body } = await book("gst_de_otro");
    expect(status).toBe(422);
    expect(body.fields.guestId).toBeTruthy();
  });

  test("cambiar para quién es queda en el historial; cambiar de cliente lo quita", async () => {
    const guest = await addGuest("Tomás");
    const { body: created } = await book(null);
    const { body: changed } = await api(`/appointments/${created.id}`, "PATCH", { guestId: guest.id });
    expect(changed.guestName).toBe("Tomás");
    expect(changed.history.at(-1)).toMatchObject({ event: "guest:Tomás", change: { to: "Tomás" } });
    // Elegir el mismo no deja otra línea.
    const { body: same } = await api(`/appointments/${created.id}`, "PATCH", { guestId: guest.id });
    expect(same.history).toHaveLength(changed.history.length);
    const { body: moved } = await api(`/appointments/${created.id}`, "PATCH", { clientId: "cli_002" });
    expect(moved).toMatchObject({ clientId: "cli_002", guestId: null, guestName: null });
  });

  test("corregir el nombre también cambia el de sus citas; borrarlo lo conserva", async () => {
    const guest = await addGuest("Tomas");
    await book(guest.id);
    expect((await api(`/customers/${HOLDER}/guests/${guest.id}`, "PATCH", { name: "Tomás Gómez", relation: "Sobrino" })).status).toBe(200);
    expect(db.calendar.appointments[0].guestName).toBe("Tomás Gómez");
    expect((await api(`/customers/${HOLDER}/guests/${guest.id}`, "PATCH", { name: "a".repeat(121), relation: "" })).body.fields.name).toBeTruthy();
    await api(`/customers/${HOLDER}/guests/${guest.id}`, "DELETE");
    expect(db.calendar.appointments[0].guestName).toBe("Tomás Gómez");
  });

  test("al volverlo cliente se crea su ficha con sus citas", async () => {
    const guest = await addGuest("Tomás");
    await book(guest.id);
    const { status, body } = await api(`/customers/${HOLDER}/guests/${guest.id}/convert`, "POST", { phone: "+573119998877", lastName: "Gómez" });
    expect(status).toBe(201);
    expect(body).toMatchObject({ merged: false, moved: 1, convertedTo: { name: "Tomás Gómez" } });
    expect(body.customer.guests.some((item: { id: string }) => item.id === guest.id)).toBe(false);
    expect(db.calendar.appointments[0]).toMatchObject({ clientId: body.convertedTo.id, guestId: null, guestName: null });
  });

  test("si el celular ya es de un cliente se une a su ficha; con el del titular no se puede", async () => {
    const guest = await addGuest("Tomás");
    await book(guest.id);
    const before = db.calendar.clients.length;
    const phoneOf = (id: string) => db.calendar.clients.find((client) => client.id === id)?.phone;
    const own = await api(`/customers/${HOLDER}/guests/${guest.id}/convert`, "POST", { phone: phoneOf(HOLDER) });
    expect(own.status).toBe(422);
    expect(own.body.fields.phone).toBeTruthy();
    const { body } = await api(`/customers/${HOLDER}/guests/${guest.id}/convert`, "POST", { phone: phoneOf("cli_002") });
    expect(body).toMatchObject({ merged: true, moved: 1, convertedTo: { id: "cli_002" } });
    expect(db.calendar.clients).toHaveLength(before);
    expect(db.calendar.appointments[0].clientId).toBe("cli_002");
  });

  test("sin permiso, ni invitados ni notas se ven o se cambian", async () => {
    const guest = await addGuest("Tomás");
    const memberId = "team-03";
    const setRow = (row: string) => {
      db.team.members = db.team.members.map((member) => (member.id === memberId ? { ...member, permissions: { ...member.permissions, [row]: { view: false, create: false, edit: false, delete: false } } } : member));
    };
    expect((await guestsOf(RECEPTION)).length).toBeGreaterThan(0);
    setRow("client-guests");
    setRow("client-notes");
    const seen = (await api(`/customers/${HOLDER}`, "GET", undefined, RECEPTION)).body;
    expect(seen).toMatchObject({ guests: [], notes: [] });
    expect((await api(`/customers/${HOLDER}/guests/${guest.id}`, "DELETE", undefined, RECEPTION)).status).toBe(403);
    expect((await api(`/clients/${HOLDER}/notes`, "POST", { kind: "note", text: "Le gusta el café" }, RECEPTION)).status).toBe(403);
    const { body: catalog } = await api("/calendar/catalog?branchId=ma", "GET", undefined, RECEPTION);
    expect(catalog.clients.find((client: { id: string }) => client.id === HOLDER).guests).toBeUndefined();
  });
});
