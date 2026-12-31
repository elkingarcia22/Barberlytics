import { beforeEach, describe, expect, test } from "vitest";
import { withSurge } from "@/features/booking/pricing";
import { appointmentsOn } from "../calendar/handlers";
import { openDayFrom } from "../calendar/openDay";
import { db } from "../db";
import { availability, bookableBarbers, catalog, lastBookableDay, onlinePrice } from "./logic";
import { offerFreedSlot, openOfferOf, passExpiredOffers } from "./reminders";

const SERVICE = "svc_corte";
const setBooking = (change: Record<string, unknown>) => {
  db.settings = { ...db.settings, sections: { ...db.settings.sections, booking: { ...db.settings.sections.booking, ...change } } };
};
const dayAfter = (day: string) => {
  const date = new Date(`${day}T12:00:00`);
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
};

beforeEach(() => db.reset());

describe("hasta cuándo se reserva", () => {
  test("pasado el último día no hay horas, y al alargar el plazo vuelven", () => {
    setBooking({ windowDays: 7 });
    const beyond = openDayFrom(9);
    expect(beyond > lastBookableDay("ma")).toBe(true);
    expect(availability("ma", beyond, [SERVICE], null)).toHaveLength(0);
    setBooking({ windowDays: 30 });
    expect(dayAfter(beyond) <= lastBookableDay("ma")).toBe(true);
  });
});

describe("alta demanda", () => {
  test("sube el precio por porcentaje o por valor, en centavos exactos", () => {
    expect(withSurge(35, { type: "percent", increase: 15 })).toBe(40.25);
    expect(withSurge(35, { type: "amount", increase: 5 })).toBe(40);
    expect(withSurge(35, null)).toBe(35);
    expect(withSurge(0, { type: "amount", increase: 5 })).toBe(0);
  });

  test("solo los días que llegaron al tope, y nada si está apagado", () => {
    const [barber] = bookableBarbers("ma");
    const day = openDayFrom(1);
    const service = Object.keys(catalog("ma").barbers.find((item) => item.id === barber.id)?.prices ?? {})[0];
    setBooking({ surge: { enabled: false, occupancy: 1, increase: 10, increaseType: "amount" } });
    const base = onlinePrice(barber.id, service, "ma", day);
    expect(catalog("ma").surge).toBeNull();
    setBooking({ surge: { enabled: true, occupancy: 1, increase: 10, increaseType: "amount" } });
    const surge = catalog("ma").surge;
    expect(onlinePrice(barber.id, service, "ma", day)).toBe(surge?.days.includes(day) ? base + 10 : base);
    expect(surge?.days.length).toBeGreaterThan(0);
  });
});

describe("plazo de la lista de espera", () => {
  test("se le avisa a uno, vence su plazo y pasa al siguiente sin repetir", () => {
    const freed = appointmentsOn("ma", openDayFrom(3)).find((item) => item.status === "scheduled")!;
    const others = db.calendar.clients.filter((client) => client.id !== freed.clientId && client.phone).slice(0, 5);
    const service = freed.serviceIds[0];
    db.booking.outbox = [];
    db.calendar.waitlist = others.map((client, index) => ({ id: `wl_${index}`, branchId: "ma", clientId: client.id, serviceId: service, barberId: null, slots: [{ date: freed.start.slice(0, 10), window: "any" as const }], createdAt: new Date(Date.now() - (10 - index) * 60_000).toISOString() }));
    if (!db.calendar.appointments.some((item) => item.id === freed.id)) db.calendar.appointments = [...db.calendar.appointments, freed];
    const now = new Date();
    offerFreedSlot(freed, now);
    const told = () => (db.booking.outbox ?? []).filter((message) => message.kind === "slotFreed").map((message) => message.clientId);
    const first = told();
    expect(first.length).toBeGreaterThan(0);
    expect(openOfferOf({ clientId: first[0], branchId: "ma" }, now)).not.toBeNull();
    passExpiredOffers(() => true, now);
    expect(told()).toEqual(first);
    passExpiredOffers(() => true, new Date(now.getTime() + 24 * 3_600_000));
    expect(told().length).toBeGreaterThan(first.length);
    expect(new Set(told()).size).toBe(told().length);
  });
});
