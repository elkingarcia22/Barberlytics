import { describe, expect, test } from "vitest";
import { followUpCasesOf, followUpTaskOf, type CaseContact, type CaseVisit, type FollowUpCase } from "./followUpCases";

const NOW = new Date("2026-11-27T12:00:00.000Z");
const day = (offset: number) => new Date(NOW.getTime() + offset * 86_400_000).toISOString();

const contact = (id: string, at: string, outcome: CaseContact["outcome"], channel: CaseContact["channel"] = "whatsapp"): CaseContact => ({ id, at, channel, outcome, by: "Ana", reason: "late" });
const visit = (start: string, status: CaseVisit["status"], total = 0): CaseVisit => ({ start, status, preference: "none", requestedBarberId: null, barberId: "b1", walkIn: false, total });

describe("followUpCasesOf", () => {
  test("un mensaje sin respuesta con la ventana abierta espera", () => {
    // Act
    const [only] = followUpCasesOf([contact("c1", day(-3), "sent")], [], NOW);
    // Assert
    expect(only).toMatchObject({ status: "waiting", channel: "message", attempts: 1, response: null, heldOut: false });
  });

  test("la respuesta se suma al caso y la última manda", () => {
    // Arrange
    const contacts = [contact("c1", day(-5), "sent"), contact("c2", day(-4), "later"), contact("c3", day(-2), "booked")];
    // Act
    const cases = followUpCasesOf(contacts, [], NOW);
    // Assert
    expect(cases).toHaveLength(1);
    expect(cases[0]).toMatchObject({ response: "booked", attempts: 3, status: "waiting" });
  });

  test("volvió cuando la agenda tiene una reserva posterior, aunque nadie lo marque", () => {
    // Act
    const [only] = followUpCasesOf([contact("c1", day(-5), "sent")], [visit(day(4), "booked")], NOW);
    // Assert
    expect(only).toMatchObject({ status: "returned", returnedAt: day(4), revenue: 0 });
  });

  test("lo cobrado cuenta solo las visitas completadas dentro de la ventana", () => {
    // Act
    const [only] = followUpCasesOf([contact("c1", day(-20), "sent")], [visit(day(-15), "completed", 30), visit(day(-1), "completed", 50)], NOW);
    // Assert
    expect(only).toMatchObject({ status: "returned", returnedAt: day(-15), revenue: 30 });
  });

  test("pasada la ventana sin volver, no volvió; «no va» lo cierra antes", () => {
    // Act
    const [late] = followUpCasesOf([contact("c1", day(-20), "sent")], [], NOW);
    const [declined] = followUpCasesOf([contact("c2", day(-2), "sent"), contact("c3", day(-1), "declined")], [], NOW);
    // Assert
    expect(late.status).toBe("notReturned");
    expect(declined.status).toBe("notReturned");
  });

  test("un contacto tras la ventana abre otro caso, y van del más nuevo al más viejo", () => {
    // Act
    const cases = followUpCasesOf([contact("c1", day(-40), "sent"), contact("c2", day(-3), "noAnswer", "call")], [], NOW);
    // Assert
    expect(cases.map((item) => item.id)).toEqual(["c2", "c1"]);
    expect(cases[0]).toMatchObject({ channel: "call", status: "waiting", response: "noAnswer" });
  });

  test("el apartado para medir no cuenta como intento ni tiene canal", () => {
    // Act
    const [only] = followUpCasesOf([contact("c1", day(-2), "heldOut")], [], NOW);
    // Assert
    expect(only).toMatchObject({ heldOut: true, channel: null, attempts: 0, status: "waiting" });
  });
});

describe("followUpTaskOf", () => {
  const NOW_T = new Date("2026-12-09T12:00:00Z");
  const ago = (days: number) => new Date(NOW_T.getTime() - days * 86_400_000).toISOString();
  const latest = (rest: Partial<FollowUpCase> = {}): FollowUpCase => ({ id: "c", startedAt: ago(5), windowEndsAt: ago(-9), reason: "late", heldOut: false, channel: "message", by: "Ana", response: null, attempts: 1, status: "waiting", returnedAt: null, revenue: 0, action: "reminder", auto: false, lastContactAt: ago(5), ...rest });

  test("sin respuesta a los 3 días de escribirle, hay que llamarlo; antes, espera", () => {
    expect(followUpTaskOf(latest(), NOW_T)).toBe("callBack");
    expect(followUpTaskOf(latest({ lastContactAt: ago(2) }), NOW_T)).toBeNull();
  });

  test("si dijo que sí o quiere otra hora y no tiene cita, hay que agendarlo", () => {
    expect(followUpTaskOf(latest({ response: "later" }), NOW_T)).toBe("reschedule");
    expect(followUpTaskOf(latest({ response: "booked" }), NOW_T)).toBe("reschedule");
  });

  test("lo cerrado, lo apartado, una llamada ya hecha o un saludo no piden nada", () => {
    expect(followUpTaskOf(latest({ status: "returned" }), NOW_T)).toBeNull();
    expect(followUpTaskOf(latest({ heldOut: true, channel: null }), NOW_T)).toBeNull();
    expect(followUpTaskOf(latest({ response: "noAnswer" }), NOW_T)).toBeNull();
    expect(followUpTaskOf(latest({ channel: "call" }), NOW_T)).toBeNull();
    expect(followUpTaskOf(latest({ reason: "birthday" }), NOW_T)).toBeNull();
  });
});
