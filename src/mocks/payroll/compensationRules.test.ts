import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";
import type { MockCompensation } from "../team/seed";

/** Las reglas de pago de la ficha llegan a la nómina: escala, productos y comisión extra. */
const OWNER = "mock-acc_admin-compensation";
const MEMBER = "team-04";
const FROM = "2026-10-01";
const TO = "2026-10-15";

interface Row {
  memberId: string;
  payout: string;
  serviceSales: number;
  productSales: number;
  serviceCommission: number;
  productCommission: number;
  lines: { appointmentId: string; date: string; sale: number; rate: number | null; commission: number; extra: number }[];
}

const call = (path: string, init: RequestInit = {}) => fetch(`http://localhost/api${path}`, { ...init, headers: { "content-type": "application/json", authorization: `Bearer ${OWNER}` } });
const rowOf = async (from = FROM, to = TO, memberId = MEMBER): Promise<Row | undefined> => ((await (await call(`/payroll?branchId=ma&from=${from}&to=${to}`)).json()).members as Row[]).find((item) => item.memberId === memberId);
const pay = (compensation: Partial<MockCompensation>) => {
  db.team.members = db.team.members.map((item) => (item.id === MEMBER ? { ...item, compensation: { ...item.compensation!, ...compensation } } : item));
};
const sumOf = (lines: Row["lines"]) => lines.reduce((sum, line) => sum + line.commission, 0);
const sellAtCounter = (qty: number, paidAt = "2026-10-05T15:00:00.000Z") => {
  const product = db.products.items.find((item) => item.sellable && item.activeBranchIds.includes("ma"))!;
  db.calendar.sales = [...db.calendar.sales, { id: `sale_${qty}_${paidAt}`, branchId: "ma", items: [{ productId: product.id, qty }], method: "cash", total: product.price * qty, paidAt, sellerId: MEMBER }];
};

describe("las reglas de pago en la nómina", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
    db.settings.sections = { ...db.settings.sections, payrollCycle: { cycle: "biweekly", startDay: 1 } };
  });

  test("escala por tramos: cada parte de la venta paga lo suyo, y el día suma lo mismo que la quincena", async () => {
    const sales = (await rowOf())!.serviceSales;
    const cut = Math.round(sales / 2);
    pay({ type: "scale", basic: 40, scale: [{ from: cut, percent: 60 }], scaleMode: "progressive" });
    const row = (await rowOf())!;
    expect(row.serviceCommission).toBeCloseTo(cut * 0.4 + (sales - cut) * 0.6, 0);
    const last = row.lines[0];
    expect(last.rate).toBe(60);
    const day = last.date.slice(0, 10);
    const onDay = (await rowOf(day, day))!;
    expect(onDay.serviceCommission).toBeCloseTo(sumOf(row.lines.filter((line) => line.date.slice(0, 10) === day)), 2);
  });

  test("escala desde cero: sin decir cómo paga, el tramo alcanzado vale para toda la venta", async () => {
    pay({ type: "scale", basic: 40, scale: [{ from: 1, percent: 55 }] });
    const row = (await rowOf())!;
    expect(row.lines.every((line) => line.rate === 55)).toBe(true);
    expect(row.serviceCommission).toBeCloseTo(row.serviceSales * 0.55, 0);
  });

  test("productos: un valor por unidad", async () => {
    pay({ productType: "fixed", productAmount: 3 });
    const before = (await rowOf())!.productCommission;
    sellAtCounter(4);
    expect((await rowOf())!.productCommission).toBeCloseTo(before + 12, 2);
  });

  test("productos: su propia escala, sin nada por debajo del primer tramo", async () => {
    sellAtCounter(3);
    const sales = (await rowOf())!.productSales;
    pay({ productType: "scale", productScale: [{ from: sales + 1, percent: 20 }] });
    expect((await rowOf())!.productCommission).toBe(0);
    pay({ productType: "scale", productScale: [{ from: 1, percent: 20 }] });
    expect((await rowOf())!.productCommission).toBeCloseTo(sales * 0.2, 0);
    pay({ productType: "scale", productScale: [{ from: 10, percent: 20 }], productScaleMode: "progressive" });
    expect((await rowOf())!.productCommission).toBeCloseTo((sales - 10) * 0.2, 0);
  });

  test("comisión extra: dinero por cada vez que hace el servicio, y no con salario", async () => {
    const before = (await rowOf())!;
    const appointment = db.calendar.appointments.find((item) => item.id === before.lines[0].appointmentId)!;
    const serviceId = appointment.serviceIds[0];
    const extra = (extraCommission: number) => {
      db.team.members = db.team.members.map((item) =>
        item.id === MEMBER ? { ...item, services: [...item.services.filter((row) => row.serviceId !== serviceId), { ...(item.services.find((row) => row.serviceId === serviceId) ?? { serviceId, offered: true, price: null, newClientPrice: null, loyaltyPrice: null, durationMin: null, splitCommission: null, extraCommission: null }), extraCommission }] } : item
      );
    };
    extra(5);
    const line = (await rowOf())!.lines.find((item) => item.appointmentId === appointment.id)!;
    expect(line.extra).toBe(5);
    expect(line.commission).toBeCloseTo(before.lines[0].commission + 5, 2);
    pay({ type: "salary", salary: 600 });
    expect((await rowOf())!.lines.every((item) => item.extra === 0)).toBe(true);
  });

  test("un administrador que también atiende guarda cómo se le paga y entra en la nómina", async () => {
    const manager = db.team.members.find((item) => item.role === "admin" && item.branchIds.includes("ma"))!;
    db.team.members = db.team.members.map((item) => (item.id === manager.id ? { ...item, isAlsoBarber: true } : item));
    const compensation = { ...db.team.members.find((item) => item.id === MEMBER)!.compensation!, basic: 55 };
    expect((await call(`/team/members/${manager.id}`, { method: "PATCH", body: JSON.stringify({ compensation }) })).status).toBe(200);
    expect(db.team.members.find((item) => item.id === manager.id)?.compensation?.basic).toBe(55);
    expect((await rowOf(FROM, TO, manager.id))?.payout).toBe("commission");
  });

  test("el servidor no guarda una escala vacía ni un valor por unidad en cero", async () => {
    const current = db.team.members.find((item) => item.id === MEMBER)!.compensation!;
    const save = async (patch: Partial<MockCompensation>) => (await call(`/team/members/${MEMBER}`, { method: "PATCH", body: JSON.stringify({ compensation: { ...current, ...patch } }) })).status;
    expect(await save({ type: "scale", scale: [] })).toBe(422);
    expect(await save({ productType: "scale", productScale: [{ from: 1, percent: 5 }, { from: 1, percent: 6 }] })).toBe(422);
    expect(await save({ productType: "fixed", productAmount: 0 })).toBe(422);
    expect(await save({ productType: "fixed", productAmount: 2 })).toBe(200);
  });
});
