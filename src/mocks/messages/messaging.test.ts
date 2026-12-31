import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";
import { MAX_REMINDERS } from "@/features/settings/settingsTypes";
import { clientMessage, hasPreview } from "@/features/messaging/clientMessages";
import { resetTestWait, smsBalance } from "./messaging";

const OWNER = "mock-acc_admin-mensajes";
const RECEPTION = "mock-acc_recepcion-mensajes";
const call = (path: string, token: string, init: RequestInit = {}) => fetch(`http://localhost/api${path}`, { ...init, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" } });
const post = (path: string, body: unknown, token = OWNER) => call(path, token, { method: "POST", body: JSON.stringify(body) });

beforeEach(() => {
  db.reset();
  resetTestWait();
  db.sessions.set(OWNER, "acc_admin");
});

describe("saldo de SMS", () => {
  test("comprar un paquete lo suma al saldo y deja su factura", async () => {
    const before = smsBalance().available;
    const payment = await (await post("/plan/payments", { kind: "sms", packageId: "sms_500" })).json();
    expect(payment).toMatchObject({ kind: "sms", amount: 15, sms: { messages: 500 } });
    await post(`/plans/payments/${payment.id}/resolve`, { approved: true });
    expect(smsBalance().available).toBe(before + 500);
  });

  test("la confirmación de una cita no descuenta y el recordatorio sí", () => {
    const now = new Date();
    const before = smsBalance(now).used;
    const base = { appointmentId: "", clientId: "cli_001", to: "+1", channel: "sms" as const, sendAt: now.toISOString(), sentAt: now.toISOString(), status: "sent" as const };
    db.booking.outbox = [{ ...base, id: "a", kind: "confirmation" }, { ...base, id: "b", kind: "reminder" }];
    expect(smsBalance(now).used).toBe(before + 1);
  });

  test("sin saldo no sale una prueba por SMS y por correo sí", async () => {
    db.settings = { ...db.settings, messaging: { purchased: 0, tests: 500 } };
    expect((await post("/messages/test", { event: "bookingConfirmed", channel: "sms" })).status).toBe(409);
    expect((await post("/messages/test", { event: "bookingConfirmed", channel: "email" })).status).toBe(201);
  });

  test("entre una prueba y otra hay que esperar", async () => {
    expect((await post("/messages/test", { event: "bookingConfirmed", channel: "email" })).status).toBe(201);
    expect((await post("/messages/test", { event: "bookingConfirmed", channel: "email" })).status).toBe(429);
  });
});

describe("historial de mensajes", () => {
  const now = new Date().toISOString();
  const seed = (count: number) => {
    db.booking.outbox = Array.from({ length: count }, (_, index) => ({ id: `m${index}`, appointmentId: "", clientId: "cli_001", to: "+16175550199", channel: index % 2 ? ("sms" as const) : ("whatsapp" as const), kind: "reminder" as const, sendAt: now, sentAt: now, status: "sent" as const }));
  };

  test("llega de a 50 y se filtra por canal y por celular", async () => {
    seed(60);
    const first = await (await call("/messages?q=5550199", OWNER)).json();
    expect(first.items).toHaveLength(50);
    expect(first.total).toBe(60);
    expect((await (await call("/messages?q=5550199&channel=sms", OWNER)).json()).total).toBe(30);
  });

  test("quien no gestiona la barbería no lo ve", async () => {
    db.sessions.set(RECEPTION, "acc_reception");
    expect((await call("/messages", RECEPTION)).status).toBe(403);
  });
});

test("el SMS cierra con cómo dejar de recibirlos y el correo no", () => {
  const sample = { client: "Ana", service: "corte", barber: "Mateo", when: "hoy", branch: "Centro" };
  expect(hasPreview("bookingConfirmed")).toBe(true);
  expect(clientMessage("bookingConfirmed", "sms", "en", sample)?.body).toContain("Reply STOP");
  expect(clientMessage("bookingConfirmed", "email", "es", sample)?.body).not.toContain("STOP");
  expect(MAX_REMINDERS).toBe(5);
});
