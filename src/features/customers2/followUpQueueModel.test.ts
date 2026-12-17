import { describe, expect, test } from "vitest";
import type { QueueItem } from "./followUpTypes";
import {
  DESK,
  NO_QUEUE_FILTERS,
  dueBucketOf,
  hasQueueFilters,
  matchesQueue,
  nextQueueSort,
  panelFilterCount,
  parseQueueFilters,
  parseQueueSort,
  rhythmBucketOf,
  sortQueue,
  ticketCutsOf,
  ticketTierOf,
  visitBucketOf,
} from "./followUpQueueModel";

const NOW = new Date("2026-11-27T12:00:00");
const daysAgo = (days: number) => new Date(NOW.getTime() - days * 86_400_000).toISOString();

function item(overrides: Partial<QueueItem> = {}): QueueItem {
  return {
    clientId: "c1",
    name: "Javier Hernández",
    phone: "3000000000",
    avatarUrl: null,
    branchId: "ma",
    stage: "repeat",
    reason: "late",
    channel: "message",
    assignee: { kind: "barber", barberId: "b1" },
    lastVisitAt: daysAgo(35),
    expectedAt: daysAgo(5),
    rhythmDays: 30,
    completedVisits: 4,
    attempts: 0,
    misses: 0,
    ticket: 50,
    offer: null,
    consent: true,
    milestoneMonths: null,
    expiring: null,
    pausedUntil: null,
    task: "write",
    contactedAt: null,
    response: null,
    note: null,
    complaint: null,
    ...overrides,
  };
}

const ctx = { now: NOW, cuts: null };

describe("filtro de queja", () => {
  test("«Con queja sin resolver» deja solo los casos que la llevan y se lee de la URL", () => {
    const complaint = { responseId: "r1", rating: 2, answeredAt: daysAgo(3), barberName: "Valeria", comment: "", theme: null, status: "open" as const };
    const filters = parseQueueFilters(new URLSearchParams("queja=yes"));
    expect(filters.complaint).toBe("yes");
    expect(matchesQueue(item({ complaint }), filters, ctx)).toBe(true);
    expect(matchesQueue(item(), filters, ctx)).toBe(false);
    expect(panelFilterCount(filters)).toBe(1);
  });
});

describe("parseQueueFilters", () => {
  test("lee los filtros conocidos y descarta lo que no reconoce", () => {
    const filters = parseQueueFilters(new URLSearchParams("motivo=late&tarea=fax&debia=week&desde=2026-11-01&hasta=ayer&promos=no&hueco=yes"));
    expect(filters).toMatchObject({ reason: "late", task: null, due: "week", lastFrom: "2026-11-01", lastTo: null, consent: "no", offer: "yes" });
  });

  test("sin parámetros no hay filtros", () => {
    expect(hasQueueFilters(parseQueueFilters(new URLSearchParams()))).toBe(false);
  });

  test("el número del botón cuenta solo los del panel", () => {
    expect(panelFilterCount({ ...NO_QUEUE_FILTERS, reason: "late", rhythm: "weekly", tried: "yes" })).toBe(2);
  });
});

describe("tramos", () => {
  test("cuánto hace que debía volver", () => {
    expect(dueBucketOf(item({ expectedAt: daysAgo(3) }), NOW)).toBe("week");
    expect(dueBucketOf(item({ expectedAt: daysAgo(10) }), NOW)).toBe("twoWeeks");
    expect(dueBucketOf(item({ expectedAt: daysAgo(20) }), NOW)).toBe("month");
    expect(dueBucketOf(item({ expectedAt: daysAgo(60) }), NOW)).toBe("older");
    expect(dueBucketOf(item({ expectedAt: null }), NOW)).toBe("none");
  });

  test("ritmo y visitas", () => {
    expect(rhythmBucketOf(item({ rhythmDays: 7 }))).toBe("weekly");
    expect(rhythmBucketOf(item({ rhythmDays: 14 }))).toBe("biweekly");
    expect(rhythmBucketOf(item({ rhythmDays: 28 }))).toBe("monthly");
    expect(rhythmBucketOf(item({ rhythmDays: 60 }))).toBe("longer");
    expect(rhythmBucketOf(item({ rhythmDays: null }))).toBe("none");
    expect(visitBucketOf(item({ completedVisits: 1 }))).toBe("one");
    expect(visitBucketOf(item({ completedVisits: 3 }))).toBe("few");
    expect(visitBucketOf(item({ completedVisits: 8 }))).toBe("many");
  });

  test("lo que deja por visita, en tercios de la tanda", () => {
    const items = [30, 40, 50, 60, 70, 80].map((ticket) => item({ ticket }));
    const cuts = ticketCutsOf(items);
    expect(ticketTierOf(item({ ticket: 30 }), cuts)).toBe("low");
    expect(ticketTierOf(item({ ticket: 55 }), cuts)).toBe("mid");
    expect(ticketTierOf(item({ ticket: 80 }), cuts)).toBe("high");
    expect(ticketTierOf(item({ ticket: null }), cuts)).toBeNull();
    expect(ticketCutsOf([item({ ticket: null })])).toBeNull();
  });
});

describe("matchesQueue", () => {
  test("Recepción es la fila sin barbero", () => {
    const desk = item({ assignee: { kind: "desk", barberId: null } });
    expect(matchesQueue(desk, { ...NO_QUEUE_FILTERS, assignee: DESK }, ctx)).toBe(true);
    expect(matchesQueue(item(), { ...NO_QUEUE_FILTERS, assignee: DESK }, ctx)).toBe(false);
  });

  test("el rango de la última visita incluye los dos extremos y deja fuera a quien nunca vino", () => {
    const last = item({ lastVisitAt: new Date("2026-11-10T18:00:00").toISOString() });
    expect(matchesQueue(last, { ...NO_QUEUE_FILTERS, lastFrom: "2026-11-10", lastTo: "2026-11-10" }, ctx)).toBe(true);
    expect(matchesQueue(last, { ...NO_QUEUE_FILTERS, lastFrom: "2026-11-11" }, ctx)).toBe(false);
    expect(matchesQueue(item({ lastVisitAt: null }), { ...NO_QUEUE_FILTERS, lastTo: "2026-12-31" }, ctx)).toBe(false);
  });

  test("promociones, hueco ofrecido e intentos previos", () => {
    expect(matchesQueue(item({ consent: false }), { ...NO_QUEUE_FILTERS, consent: "no" }, ctx)).toBe(true);
    expect(matchesQueue(item(), { ...NO_QUEUE_FILTERS, consent: "no" }, ctx)).toBe(false);
    expect(matchesQueue(item(), { ...NO_QUEUE_FILTERS, offer: "yes" }, ctx)).toBe(false);
    expect(matchesQueue(item({ attempts: 2 }), { ...NO_QUEUE_FILTERS, tried: "yes" }, ctx)).toBe(true);
  });

  test("«Cruzaron hoy» deja solo a quien hoy pasó un umbral (ritmo de 30: tarde el día 39)", () => {
    const crossed = { ...NO_QUEUE_FILTERS, crossed: "yes" } as const;
    expect(matchesQueue(item({ lastVisitAt: daysAgo(39) }), crossed, ctx)).toBe(true);
    expect(matchesQueue(item({ lastVisitAt: daysAgo(40) }), crossed, ctx)).toBe(false);
    expect(matchesQueue(item({ lastVisitAt: null }), crossed, ctx)).toBe(false);
  });
});

describe("orden", () => {
  test("la primera vez va en su dirección natural y la segunda la invierte", () => {
    expect(nextQueueSort(null, "client")).toEqual({ key: "client", dir: "asc" });
    expect(nextQueueSort(null, "ticket")).toEqual({ key: "ticket", dir: "desc" });
    expect(nextQueueSort({ key: "ticket", dir: "desc" }, "ticket")).toEqual({ key: "ticket", dir: "asc" });
    expect(parseQueueSort(new URLSearchParams("orden=due"))).toEqual({ key: "due", dir: "asc" });
    expect(parseQueueSort(new URLSearchParams("orden=nada"))).toBeNull();
  });

  test("lo que no tiene valor queda al final en las dos direcciones", () => {
    const rows = [item({ clientId: "a", name: "Ana", ticket: null }), item({ clientId: "b", name: "Beto", ticket: 20 }), item({ clientId: "c", name: "Ciro", ticket: 90 })];
    const name = () => "";
    expect(sortQueue(rows, { key: "ticket", dir: "desc" }, name).map((row) => row.clientId)).toEqual(["c", "b", "a"]);
    expect(sortQueue(rows, { key: "ticket", dir: "asc" }, name).map((row) => row.clientId)).toEqual(["b", "c", "a"]);
  });

  test("sin orden elegido, lo más urgente arriba: agendar, volver a llamar, llamar; el resto en el orden que llegó", () => {
    const rows = [item({ clientId: "a", task: "call" }), item({ clientId: "b", task: "reschedule" }), item({ clientId: "c", task: "call" }), item({ clientId: "d", task: "callBack" })];
    expect(sortQueue(rows, null, () => "").map((row) => row.clientId)).toEqual(["b", "d", "a", "c"]);
  });

  test("el filtro de tarea deja solo esa tarea", () => {
    expect(matchesQueue(item({ task: "callBack" }), { ...NO_QUEUE_FILTERS, task: "callBack" }, ctx)).toBe(true);
    expect(matchesQueue(item({ task: "call" }), { ...NO_QUEUE_FILTERS, task: "callBack" }, ctx)).toBe(false);
  });
});
