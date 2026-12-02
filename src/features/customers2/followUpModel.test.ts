import { describe, expect, it } from "vitest";
import { DEFAULT_PLAYS } from "@/features/customers/engine";
import { callWhyOf, firstName, messageKeyOf, pauseUntil, senderFor, signerOf, tidyText, worthOf } from "./followUpModel";

const OFFER = { start: "2026-11-20T15:00:00.000Z", barberId: "b2", branchId: "ma" };

describe("callWhyOf", () => {
  it("a quien se le escribe no se le explica nada", () => {
    expect(callWhyOf({ channel: "message", offer: OFFER, consent: true, reason: "late" })).toBeNull();
  });

  it.each([
    [{ channel: "call", offer: null, consent: true, reason: "late" }, "noOffer"],
    [{ channel: "call", offer: OFFER, consent: false, reason: "late" }, "noConsent"],
    [{ channel: "call", offer: OFFER, consent: true, reason: "late" }, "attempts"],
    [{ channel: "call", offer: OFFER, consent: true, reason: "unreliable" }, "misses"],
  ] as const)("dice por qué se le llama", (item, why) => {
    expect(callWhyOf(item)).toBe(why);
  });
});

describe("el mensaje", () => {
  it("cambia según quién firma y el motivo", () => {
    expect(messageKeyOf("barber", "late")).toBe("book.msg.barber.late");
    expect(messageKeyOf("shop", "lost")).toBe("book.msg.shop.lost");
  });

  it("lo firma su barbero o, si lo sigue recepción, el del hueco que se le ofrece", () => {
    const names = (id: string | null) => ({ b1: "Andrés Beltrán", b2: "Norma Ruiz" })[id ?? ""] ?? null;
    expect(signerOf({ assignee: { kind: "barber", barberId: "b1" }, offer: OFFER }, names)).toBe("Andrés");
    expect(signerOf({ assignee: { kind: "desk", barberId: null }, offer: OFFER }, names)).toBe("Norma");
    expect(signerOf({ assignee: { kind: "desk", barberId: null }, offer: null }, names)).toBeNull();
  });

  it("si el hueco es de otro barbero, firma la barbería", () => {
    expect(senderFor({ sender: "barber" }, { assignee: { kind: "barber", barberId: "b1" }, offer: OFFER, reason: "late" })).toBe("shop");
    expect(senderFor({ sender: "barber" }, { assignee: { kind: "barber", barberId: "b2" }, offer: OFFER, reason: "late" })).toBe("barber");
    expect(senderFor({ sender: "barber" }, { assignee: { kind: "desk", barberId: null }, offer: OFFER, reason: "late" })).toBe("barber");
    expect(senderFor({ sender: "shop" }, { assignee: { kind: "barber", barberId: "b2" }, offer: OFFER, reason: "late" })).toBe("shop");
    // El saludo de cumpleaños no ofrece hueco: lo firma su barbero.
    expect(senderFor({ sender: "barber" }, { assignee: { kind: "barber", barberId: "b1" }, offer: OFFER, reason: "birthday" })).toBe("barber");
  });

  it("cada motivo puede tener su firma; sin ella, la general", () => {
    const plays = { ...DEFAULT_PLAYS, lost: { ...DEFAULT_PLAYS.lost, sender: "shop" as const }, late: { ...DEFAULT_PLAYS.late, sender: "barber" as const } };
    const mine = { assignee: { kind: "barber" as const, barberId: "b2" }, offer: OFFER };
    expect(senderFor({ sender: "barber", plays }, { ...mine, reason: "lost" })).toBe("shop");
    expect(senderFor({ sender: "shop", plays }, { ...mine, reason: "late" })).toBe("barber");
    expect(senderFor({ sender: "shop", plays }, { ...mine, reason: "slipping" })).toBe("shop");
  });

  it("no deja dos puntos seguidos cuando la fecha acaba en punto", () => {
    expect(tidyText("Tengo libre el martes, 1:30 p. m..")).toBe("Tengo libre el martes, 1:30 p. m.");
    expect(tidyText("Espera...")).toBe("Espera...");
  });

  it("usa el nombre de pila", () => {
    expect(firstName("  Marcus  Bell ")).toBe("Marcus");
  });
});

describe("la tanda", () => {
  it("suma una visita de cada uno, sin contar a quien no trae dinero", () => {
    expect(worthOf([{ ticket: 40 }, { ticket: null }, { ticket: 60 }])).toBe(100);
  });

  it("la pausa termina a las 9 de la mañana del día que toque", () => {
    const until = new Date(pauseUntil(7, new Date("2026-11-17T20:30:00")));
    expect(until.getDate()).toBe(24);
    expect(until.getHours()).toBe(9);
  });
});
