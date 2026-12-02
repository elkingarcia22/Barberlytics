import { describe, expect, test } from "vitest";
import { peekLensOf } from "./peekLens";

describe("el lente del vistazo", () => {
  test("bloqueado: cuenta por qué, con sus faltas primero y sin agendar", () => {
    const lens = peekLensOf({ action: "blocked", completedVisits: 4, showMoney: true });
    expect(lens.id).toBe("blocked");
    expect(lens.facts[0]).toBe("misses");
    expect(lens.stats.slice(0, 2)).toEqual(["noShows", "cancellations"]);
  });

  test("sin primera visita: cómo llegó, sin cifras que todavía no existen", () => {
    const lens = peekLensOf({ action: "firstVisit", completedVisits: 0, showMoney: true });
    expect(lens.id).toBe("prospect");
    expect(lens.facts).toEqual(["signedUp", "source", "referredBy"]);
    expect(lens.stats).toEqual([]);
  });

  test("con cita: lo que hay que preparar para esa cita", () => {
    const lens = peekLensOf({ action: "booked", completedVisits: 6, showMoney: true });
    expect(lens.id).toBe("upcoming");
    expect(lens.facts).toEqual(["nextWith", "rhythm", "last", "formula", "conduct"]);
  });

  test("con cita y faltón: sus faltas suben al lado de la cita", () => {
    const lens = peekLensOf({ action: "confirm", completedVisits: 6, showMoney: true });
    expect(lens.id).toBe("upcoming");
    expect(lens.facts.slice(0, 2)).toEqual(["nextWith", "misses"]);
    expect(lens.stats[0]).toBe("noShows");
  });

  test("una sola visita: la primera y cómo llegó, sin repetir la última", () => {
    const lens = peekLensOf({ action: "second", completedVisits: 1, showMoney: true });
    expect(lens.id).toBe("firstTimer");
    expect(lens.facts).not.toContain("last");
    expect(lens.facts).toContain("source");
  });

  test("dos visitas aún aprendiendo su ritmo: también es de sus primeras visitas, ya con la última", () => {
    const lens = peekLensOf({ action: "wait", completedVisits: 2, showMoney: true });
    expect(lens.id).toBe("firstTimer");
    expect(lens.facts).toContain("last");
  });

  test("atrasado y perdido: cada uno con lo suyo", () => {
    expect(peekLensOf({ action: "remind", completedVisits: 7, showMoney: true }).id).toBe("late");
    const lost = peekLensOf({ action: "winBack", completedVisits: 7, showMoney: true });
    expect(lost.id).toBe("lost");
    expect(lost.facts).toEqual(["last", "rhythmBefore", "barber", "usualService", "conduct"]);
    expect(lost.stats[0]).toBe("ltv");
  });

  test("cumpleaños", () => {
    expect(peekLensOf({ action: "birthday", completedVisits: 7, showMoney: true }).facts[0]).toBe("birthday");
  });

  test("le toca: cuándo suele venir y con quién, para ofrecerle su hueco de siempre", () => {
    const lens = peekLensOf({ action: "soon", completedVisits: 7, showMoney: true });
    expect(lens.id).toBe("due");
    expect(lens.facts.slice(0, 2)).toEqual(["usualSlot", "barber"]);
  });

  test("al día: lo de la silla (su última visita, con quién y su fórmula), sin repetir la fecha del título", () => {
    const lens = peekLensOf({ action: "none", completedVisits: 7, showMoney: true });
    expect(lens.id).toBe("regular");
    expect(lens.facts).not.toContain("expected");
    expect(lens.facts).toContain("barber");
  });

  test("sin permiso de dinero no salen el valor de vida ni el ticket", () => {
    const lens = peekLensOf({ action: "winBack", completedVisits: 7, showMoney: false });
    expect(lens.stats).not.toContain("ltv");
    expect(lens.stats).not.toContain("ticket");
    expect(lens.stats.length).toBeGreaterThan(0);
  });
});
