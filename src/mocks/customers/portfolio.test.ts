import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";
import { sessionOf } from "../session";

const OWNER = "mock-acc_admin-portfolio";
const BARBER = "mock-acc_barber-portfolio";
const RECEPTION = "mock-acc_reception-portfolio";
const call = (token: string, path: string) => fetch(`http://localhost/api${path}`, { headers: { authorization: `Bearer ${token}` } });

describe("Mi cartera (docs/BARBERO_VISTA.md)", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
    db.sessions.set(BARBER, "acc_barber");
    db.sessions.set(RECEPTION, "acc_reception");
  });

  const memberOf = (token: string) => sessionOf(new Request("http://localhost/api", { headers: { authorization: `Bearer ${token}` } }))?.memberId;

  test("el barbero ve la suya, aunque pida la de otro", async () => {
    // Arrange
    const me = memberOf(BARBER);
    const other = db.team.members.find((member) => member.role === "barbero-comision" && member.id !== me)?.id;
    // Act
    const own = await (await call(BARBER, "/customers-v2/portfolio")).json();
    const asked = await (await call(BARBER, `/customers-v2/portfolio?barbero=${other}`)).json();
    // Assert
    expect(own.barber.id).toBe(me);
    expect(asked.barber.id).toBe(me);
    expect(own.funnel.map((step: { stage: string }) => step.stage)).toEqual(["new", "retained", "repeat", "vip"]);
    for (const id of [...own.clients, ...own.left, ...own.came]) expect(own.people[id]).toBeDefined();
  });

  test("el dueño ve la de cualquier barbero con ?barbero=, y sin él le pide cuál", async () => {
    const me = memberOf(BARBER);
    expect((await (await call(OWNER, `/customers-v2/portfolio?barbero=${me}`)).json()).barber.id).toBe(me);
    expect((await call(OWNER, "/customers-v2/portfolio")).status).toBe(422);
    expect((await call(OWNER, "/customers-v2/portfolio?barbero=nadie")).status).toBe(404);
  });

  test("recepción no la ve", async () => {
    expect((await call(RECEPTION, "/customers-v2/portfolio")).status).toBe(403);
  });
});
