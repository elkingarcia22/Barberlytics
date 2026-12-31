import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";
import { barberFree } from "../booking/logic";

const OWNER = "mock-acc_admin-series";
const call = (path: string, init: RequestInit = {}) => fetch(`http://localhost/api${path}`, { ...init, headers: { "content-type": "application/json", authorization: `Bearer ${OWNER}` } });
const pad = (value: number) => String(value).padStart(2, "0");

/** Los próximos lunes desde la semana que viene, como «AAAA-MM-DD». */
function monday(weeks: number): string {
  const day = new Date();
  day.setDate(day.getDate() + 1);
  while (day.getDay() !== 1) day.setDate(day.getDate() + 1);
  day.setDate(day.getDate() + weeks * 7);
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
}

const input = (extra: object = {}) => ({
  branchId: "ma",
  barberId: "team-04",
  category: "meeting",
  repeat: "custom",
  startDate: monday(0),
  endDate: monday(3),
  startTime: "06:00",
  endTime: "06:30",
  days: [{ weekday: 1, startTime: "06:00", endTime: "06:30" }],
  ...extra,
});

const create = async (extra?: object) => {
  const response = await call("/blocks", { method: "POST", body: JSON.stringify(input(extra)) });
  expect(response.status).toBe(201);
  return (await response.json()) as { id: string };
};
const blocksOn = async (date: string, category = "meeting") => {
  const day = (await (await call(`/calendar/day?branchId=ma&date=${date}`)).json()) as { blocks: { category: string; barberId: string; startTime: string }[] };
  return day.blocks.filter((item) => item.category === category && item.barberId === "team-04" && item.startTime < "08:00");
};

describe("series de bloqueos en el servidor simulado", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
  });

  test("quitar solo un día deja los demás", async () => {
    const block = await create();
    expect(await blocksOn(monday(1))).toHaveLength(1);
    const removed = await call(`/blocks/${block.id}?scope=one&on=${monday(1)}`, { method: "DELETE" });
    expect(removed.ok).toBe(true);
    expect(await blocksOn(monday(0))).toHaveLength(1);
    expect(await blocksOn(monday(1))).toHaveLength(0);
    expect(await blocksOn(monday(2))).toHaveLength(1);
  });

  test("quitar este y los siguientes deja los de antes", async () => {
    const block = await create();
    await call(`/blocks/${block.id}?scope=following&on=${monday(1)}`, { method: "DELETE" });
    expect(await blocksOn(monday(0))).toHaveLength(1);
    expect(await blocksOn(monday(1))).toHaveLength(0);
    expect(await blocksOn(monday(3))).toHaveLength(0);
  });

  test("cambiar solo un día mueve ese y no los otros", async () => {
    const block = await create();
    const changed = await call(`/blocks/${block.id}`, {
      method: "PATCH",
      body: JSON.stringify(input({ scope: "one", on: monday(1), repeat: "none", startDate: monday(1), endDate: monday(1), startTime: "07:00", endTime: "07:30", days: undefined })),
    });
    expect(changed.ok).toBe(true);
    expect((await blocksOn(monday(1))).map((item) => item.startTime)).toEqual(["07:00"]);
    expect((await blocksOn(monday(2))).map((item) => item.startTime)).toEqual(["06:00"]);
  });

  test("un bloqueo que permite reservas en línea no quita la hora a la reserva", async () => {
    const date = monday(0);
    const minute = Array.from({ length: 16 }, (_, index) => 10 * 60 + index * 30).find((value) => barberFree("ma", "team-04", date, value, 30));
    expect(minute).toBeDefined();
    const clock = (value: number) => `${pad(Math.floor(value / 60))}:${pad(value % 60)}`;
    const span = { startTime: clock(minute!), endTime: clock(minute! + 30) };
    const block = await create({ ...span, days: [{ weekday: 1, ...span }], allowBooking: true });
    expect(barberFree("ma", "team-04", date, minute!, 30)).toBe(true);
    await call(`/blocks/${block.id}`, { method: "DELETE" });
    await create({ ...span, days: [{ weekday: 1, ...span }], allowBooking: false });
    expect(barberFree("ma", "team-04", date, minute!, 30)).toBe(false);
  });
});
