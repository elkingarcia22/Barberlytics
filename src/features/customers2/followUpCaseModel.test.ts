import { describe, expect, test } from "vitest";
import { caseInsightOf, nextMovesOf, roundsWithContacts } from "./followUpCaseModel";
import type { FollowUpContact, FollowUpRound } from "./followUpTypes";

const NOW = new Date("2026-12-08T12:00:00Z");
const daysAgo = (days: number) => new Date(NOW.getTime() - days * 86_400_000).toISOString();

function round(over: Partial<FollowUpRound> & { ago: number }): FollowUpRound {
  const { ago, ...rest } = over;
  return { id: `r${ago}`, startedAt: daysAgo(ago), windowEndsAt: daysAgo(ago - 14), reason: "slipping", heldOut: false, channel: "message", response: null, attempts: 1, status: "notReturned", returnedAt: null, revenue: null, action: "reminder", auto: false, ...rest };
}

describe("caseInsightOf", () => {
  test("con menos de dos seguimientos cerrados todavía no se puede saber", () => {
    const insight = caseInsightOf([round({ ago: 2, status: "waiting" }), round({ ago: 60, status: "returned", returnedAt: daysAgo(55) })]);
    expect(insight).toMatchObject({ total: 2, decided: 1, verdict: "early", best: null });
  });

  test("dice qué forma lo hace volver más y cuánto tarda", () => {
    const insight = caseInsightOf([
      round({ ago: 30, action: "discount", status: "returned", returnedAt: daysAgo(26), response: "booked" }),
      round({ ago: 90, action: "reminder" }),
      round({ ago: 150, action: "discount", status: "returned", returnedAt: daysAgo(144) }),
      round({ ago: 200, heldOut: true, channel: null, action: null }),
    ]);
    expect(insight.verdict).toBe("works");
    expect(insight.best).toEqual({ way: "discount", tries: 2, returned: 2 });
    expect(insight).toMatchObject({ total: 3, returned: 2, replied: 1, daysToReturn: 5 });
  });

  test("si nunca volvió, nada le ha funcionado", () => {
    expect(caseInsightOf([round({ ago: 30 }), round({ ago: 90, channel: "call", action: null })]).verdict).toBe("nothing");
  });
});

describe("nextMovesOf", () => {
  const early = caseInsightOf([]);
  const item = { channel: "message" as const, offer: null, consent: true, reason: "slipping" as const, misses: 0, attempts: 0 };

  test("en la cola recomienda escribir con lo que le funciona", () => {
    const insight = caseInsightOf([round({ ago: 30, action: "gift", status: "returned", returnedAt: daysAgo(25) }), round({ ago: 90 })]);
    const moves = nextMovesOf({ mode: "todo", item, latest: null, insight, canWrite: true, now: NOW });
    expect(moves[0]).toEqual({ id: "write", why: { kind: "works", way: "gift", returned: 1, tries: 1 } });
    expect(moves.map((move) => move.id)).toEqual(["write", "book", "pause"]);
  });

  test("con una queja sin resolver recomienda llamarlo por ella, aunque le funcione escribirle", () => {
    const insight = caseInsightOf([round({ ago: 30, action: "gift", status: "returned", returnedAt: daysAgo(25) })]);
    const complaint = { responseId: "r1", rating: 2, answeredAt: daysAgo(3), barberName: "Valeria", comment: "", theme: null, status: "open" as const };
    const moves = nextMovesOf({ mode: "todo", item: { ...item, channel: "call", complaint }, latest: null, insight, canWrite: true, now: NOW });
    expect(moves[0]).toEqual({ id: "logCall", why: { kind: "complaint", rating: 2 } });
  });

  test("si no contesta en días, sugiere llamarlo antes de anotar", () => {
    const moves = nextMovesOf({ mode: "waiting", item: null, latest: round({ ago: 4, status: "waiting" }), insight: early, canWrite: true, now: NOW });
    expect(moves.map((move) => move.id)).toEqual(["logCall", "reply", "book"]);
    expect(moves[0].why).toEqual({ kind: "noReply", days: 4 });
  });

  test("si quiere otra hora, lo primero es agendarlo", () => {
    expect(nextMovesOf({ mode: "waiting", item: null, latest: round({ ago: 1, status: "waiting", response: "later" }), insight: early, canWrite: true, now: NOW })[0].id).toBe("book");
  });

  test("si dijo que no va, sugiere descartarlo; tras tres sin volver, también", () => {
    expect(nextMovesOf({ mode: "notReturned", item: null, latest: round({ ago: 20, response: "declined" }), insight: early, canWrite: true, now: NOW })[0].id).toBe("discard");
    const tired = caseInsightOf([round({ ago: 20 }), round({ ago: 60 }), round({ ago: 100 })]);
    expect(nextMovesOf({ mode: "notReturned", item: null, latest: round({ ago: 20 }), insight: tired, canWrite: true, now: NOW }).map((move) => move.id)).toEqual(["book", "discard"]);
  });
});

describe("roundsWithContacts", () => {
  test("cada contacto va al seguimiento en cuya ventana cae, del más nuevo al más viejo", () => {
    const contact = (id: string, ago: number): FollowUpContact => ({ id, clientId: "c", at: daysAgo(ago), channel: "whatsapp", outcome: "sent", by: "Ana", reason: null, batchId: null });
    const [recent, old] = roundsWithContacts([round({ ago: 10 }), round({ ago: 60 })], [contact("a", 60), contact("b", 10), contact("c", 5)]);
    expect(recent.contacts.map((item) => item.id)).toEqual(["c", "b"]);
    expect(old.contacts.map((item) => item.id)).toEqual(["a"]);
  });
});
