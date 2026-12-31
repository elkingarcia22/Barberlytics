import { beforeEach, describe, expect, test } from "vitest";
import { customerMessageSchema, relationshipSchema } from "@/features/customers/relationship";
import type { MockOutboxMessage } from "../booking/state";
import { ROLE_PERMISSION_DEFAULTS } from "../team/seed";
import { accountById, db } from "../db";
import { bookClients } from "./book";
import { isOwnClient } from "./handlers";

const TOKEN = "mock-acc_admin-avisos";
const get = async (path: string, token: string | null = TOKEN) => {
  const response = await fetch(`http://localhost/api${path}`, { headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: response.status, json: await response.json() };
};
const AT = "2026-12-01T10:00:00.000Z";
const message = (patch: Partial<MockOutboxMessage>): MockOutboxMessage => ({ id: "m1", appointmentId: "", clientId: "cli_001", to: "+57 3001234567", channel: "whatsapp", kind: "confirmation", sendAt: AT, sentAt: AT, status: "sent", ...patch });

describe("historial de avisos del cliente", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });

  test("trae todo lo que salió o se intentó, del más nuevo al más viejo, sin lo programado ni lo anulado", async () => {
    const many = Array.from({ length: 15 }, (_, index) => message({ id: `n${index}`, sentAt: `2026-11-${String(index + 1).padStart(2, "0")}T10:00:00.000Z` }));
    db.booking.outbox = [...many, message({ id: "later", status: "scheduled" }), message({ id: "off", status: "cancelled" }), message({ id: "other", clientId: "cli_002" })];
    const { json } = await get("/customers/cli_001/messages");
    expect(json.items.map((item: { id: string }) => item.id)).toEqual(many.map((item) => item.id).reverse());
  });

  test("dice el canal, a dónde se mandó y si llegó", async () => {
    db.booking.outbox = [message({ channel: "email", kind: "receipt", to: "ana@correo.com", status: "failed", delivery: "undelivered", error: "El buzón está lleno." })];
    const { json } = await get("/customers/cli_001/messages");
    expect(customerMessageSchema.parse(json.items[0])).toMatchObject({ channel: "email", to: "ana@correo.com", status: "failed", delivery: "undelivered", error: "El buzón está lleno.", branchId: expect.any(String) });
  });

  test("un aviso por correo no impide leer la relación del cliente", async () => {
    db.booking.outbox = [message({ channel: "email", kind: "receipt", to: "ana@correo.com" })];
    const { json } = await get("/customers/cli_001/relationship");
    expect(relationshipSchema.parse(json).messages[0].channel).toBe("email");
  });

  test("el barbero sin permiso de contacto ve sus avisos, no a dónde se mandaron; los de otros clientes, no", async () => {
    db.sessions.set("mock-barber", "acc_barber");
    const memberId = accountById("acc_barber")!.user.memberId;
    const own = db.calendar.clients.find((client) => isOwnClient(client, memberId))!;
    const stranger = bookClients().find((client) => !isOwnClient(client, memberId))!;
    db.booking.outbox = [message({ clientId: own.id })];
    const grant = (active: boolean) => {
      db.team.members = db.team.members.map((member) => (member.id === memberId ? { ...member, permissions: { ...ROLE_PERMISSION_DEFAULTS["barbero-comision"], "client-info": { active } } } : member));
    };
    grant(false);
    expect((await get(`/customers/${own.id}/messages`, "mock-barber")).json.items).toEqual([expect.objectContaining({ kind: "confirmation", to: null })]);
    grant(true);
    expect((await get(`/customers/${own.id}/messages`, "mock-barber")).json.items[0].to).toBe("+57 3001234567");
    expect((await get(`/customers/${stranger.id}/messages`, "mock-barber")).status).toBe(403);
  });

  test("pide sesión y un cliente que exista", async () => {
    expect((await get("/customers/cli_001/messages", null)).status).toBe(401);
    expect((await get("/customers/nadie/messages")).status).toBe(404);
  });
});
