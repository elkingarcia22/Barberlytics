import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";
import type { ClientState } from "@/features/customers/engine";

const OWNER = "mock-acc_admin-test";
const BARBER = "mock-acc_barber-test";
const call = (token: string, path: string) => fetch(`http://localhost/api${path}`, { headers: { "content-type": "application/json", authorization: `Bearer ${token}` } });

interface Row {
  id: string;
  ltv: number;
  state: ClientState;
}

async function listAs(token: string): Promise<{ items: Row[]; shop: Record<string, number>; barbers: { id: string }[] }> {
  return (await call(token, "/customers-v2")).json();
}

describe("Clientes 2: el directorio con el estado del motor", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
    db.sessions.set(BARBER, "acc_barber");
  });

  test("la demo trae clientes de cada etapa, condición y relación", async () => {
    // Act
    const { items } = await listAs(OWNER);
    // Assert
    const stages = new Set(items.map((item) => item.state.stage));
    const conditions = new Set(items.map((item) => item.state.condition?.kind).filter(Boolean));
    expect([...stages].sort()).toEqual(["new", "repeat", "retained", "vip"]);
    for (const kind of ["learning", "onRhythm", "late", "slipping", "lost"]) expect(conditions).toContain(kind);
    expect(items.some((item) => item.state.relationship.kind === "barber")).toBe(true);
    expect(items.some((item) => item.state.relationship.kind === "shop" && item.state.completedVisits >= 3)).toBe(true);
    expect(items.some((item) => item.state.wonBackAt !== null)).toBe(true);
    expect(items.some((item) => item.state.nextAppointment !== null)).toBe(true);
  });

  test("el ritmo sale de su frecuencia, no de la agenda de la demo", async () => {
    const { items } = await listAs(OWNER);
    const rhythms = items.map((item) => item.state.rhythmDays).filter((days): days is number => days !== null);
    expect(rhythms.length).toBeGreaterThan(10);
    expect(Math.min(...rhythms)).toBeGreaterThanOrEqual(5);
  });

  test("las cifras de la barbería salen de toda la clientela", async () => {
    const { items, shop } = await listAs(OWNER);
    expect(shop.visited).toBe(items.filter((item) => item.state.completedVisits > 0).length);
    expect(shop.returned).toBeLessThanOrEqual(shop.matureNew);
    expect(shop.steady).toBeLessThanOrEqual(shop.withRhythm);
  });

  test("el barbero solo recibe sus clientes y no abre los de otros", async () => {
    // Arrange
    const everyone = await listAs(OWNER);
    // Act
    const mine = await listAs(BARBER);
    // Assert
    expect(mine.items.length).toBeGreaterThan(0);
    expect(mine.items.length).toBeLessThan(everyone.items.length);
    const foreign = everyone.items.find((item) => !mine.items.some((own) => own.id === item.id))!;
    expect((await call(BARBER, `/customers-v2/${foreign.id}`)).status).toBe(403);
  });

  test("la ficha trae sus visitas de la más nueva a la más vieja", async () => {
    const { items } = await listAs(OWNER);
    const vip = items.find((item) => item.state.stage === "vip")!;
    const detail = await (await call(OWNER, `/customers-v2/${vip.id}`)).json();
    expect(detail.item.id).toBe(vip.id);
    const starts = detail.visits.map((item: { start: string }) => new Date(item.start).getTime());
    expect(starts).toEqual([...starts].sort((a, b) => b - a));
  });
});
