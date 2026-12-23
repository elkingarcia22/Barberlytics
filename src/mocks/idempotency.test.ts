import { beforeEach, describe, expect, test } from "vitest";
import { db } from "./db";
import { IDEMPOTENCY_HEADER, REPLAYED_HEADER } from "@/lib/api/attempts";

const OWNER = "mock-idempotency-owner";
const OTHER = "mock-idempotency-other";
let round = 0;

const send = (path: string, body: unknown, key?: string, token = OWNER) =>
  fetch(`http://localhost/api${path}`, {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json", authorization: `Bearer ${token}`, ...(key ? { [IDEMPOTENCY_HEADER]: key } : {}) },
  });

describe("la misma clave no guarda dos veces", () => {
  let key = "";
  const product = () => db.products.items[0].id;
  const sale = (qty = 1) => ({ branchId: "ma", method: "cash", items: [{ productId: product(), qty }] });

  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
    db.sessions.set(OTHER, "acc_reception");
    round += 1;
    key = `clave-${round}`;
  });

  test("una venta repetida devuelve la primera", async () => {
    const before = db.calendar.sales.length;
    const first = await send("/sales", sale(), key);
    const again = await send("/sales", sale(), key);
    expect(first.status).toBe(201);
    expect(again.status).toBe(201);
    expect((await again.json()).id).toBe((await first.json()).id);
    expect(first.headers.get(REPLAYED_HEADER)).toBeNull();
    expect(again.headers.get(REPLAYED_HEADER)).toBe("true");
    expect(db.calendar.sales).toHaveLength(before + 1);
  });

  test("dos envíos a la vez con la misma clave guardan uno", async () => {
    const before = db.calendar.sales.length;
    const answers = await Promise.all([send("/sales", sale(), key), send("/sales", sale(), key)]);
    expect(answers.map((answer) => answer.status)).toEqual([201, 201]);
    expect(db.calendar.sales).toHaveLength(before + 1);
  });

  test("con otro contenido avisa y no guarda", async () => {
    const before = db.calendar.sales.length;
    await send("/sales", sale(1), key);
    const other = await send("/sales", sale(2), key);
    expect(other.status).toBe(409);
    expect((await other.json()).code).toBe("already_saved");
    expect(db.calendar.sales).toHaveLength(before + 1);
  });

  test("un rechazo no gasta la clave", async () => {
    expect((await send("/sales", { ...sale(), items: [] }, key)).status).toBe(422);
    expect((await send("/sales", sale(), key)).status).toBe(201);
  });

  test("sin sesión no se devuelve lo guardado", async () => {
    await send("/sales", sale(), key);
    expect((await send("/sales", sale(), key, "nadie")).status).toBe(401);
  });

  test("un movimiento de caja repetido queda una vez", async () => {
    const movement = { branchId: "ma", date: "2030-01-07", type: "out", amount: 20, reason: "Sencillo" };
    const first = await (await send("/register/movements", movement, key)).json();
    const again = await (await send("/register/movements", movement, key)).json();
    expect(again.id).toBe(first.id);
    expect(db.register?.movements?.filter((item) => item.date === "2030-01-07")).toHaveLength(1);
  });
});
