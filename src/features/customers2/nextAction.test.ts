import { describe, expect, test } from "vitest";
import type { EngineVisit } from "@/features/customers/engine";
import { followUpLinkOf, nextActionOf } from "./nextAction";
import type { BookClientState, BookRow } from "./types";

const NOW = new Date("2026-11-18T15:00:00Z");
const DAY_MS = 86_400_000;
const ago = (days: number) => new Date(NOW.getTime() - days * DAY_MS).toISOString();

const state = (over: Partial<BookClientState> = {}): BookClientState => ({
  stage: "repeat",
  completedVisits: 6,
  cancellations: 0,
  noShows: 0,
  firstVisitAt: ago(300),
  lastVisitAt: ago(20),
  rhythmDays: 28,
  condition: { kind: "onRhythm", expectedAt: ago(-8) },
  relationship: { kind: "shop", barberId: null, since: null },
  wonBackAt: null,
  nextAppointment: null,
  ...over,
});
const row = (over: Partial<BookClientState> = {}, restrictions: BookRow["restrictions"] = []) => ({ state: state(over), restrictions });
const miss = (days: number): EngineVisit => ({ start: ago(days), status: "noShow", preference: "none", requestedBarberId: null, barberId: null, walkIn: false });
const of = (input: ReturnType<typeof row>, visits: EngineVisit[] = [], birthdayInDays: number | null = null) => nextActionOf({ row: input, visits, birthdayInDays, now: NOW });

describe("la siguiente mejor acción", () => {
  test("bloqueado: no se hace nada, aunque vaya tarde", () => {
    expect(of(row({ condition: { kind: "late", expectedAt: ago(10) } }, ["blocked"])).id).toBe("blocked");
  });

  test("con cita: nada, salvo que falle seguido, que se le confirma", () => {
    const booked = { start: ago(-3), barberId: "b1", newToBarber: false };
    expect(of(row({ nextAppointment: booked })).id).toBe("booked");
    expect(of(row({ nextAppointment: booked }), [miss(10), miss(30)])).toEqual({ id: "confirm", followUp: "unreliable", cta: "followUp" });
  });

  test("sin visitas: agendarle la primera", () => {
    expect(of(row({ completedVisits: 0, stage: "none", condition: null, lastVisitAt: null }))).toEqual({ id: "firstVisit", followUp: null, cta: "book" });
  });

  test("lo que sale del ritmo lleva a Seguimiento con su motivo", () => {
    expect(of(row({ condition: { kind: "late", expectedAt: ago(5) } }))).toEqual({ id: "remind", followUp: "late", cta: "followUp" });
    expect(of(row({ condition: { kind: "late", expectedAt: ago(5) }, completedVisits: 1, stage: "new" })).id).toBe("second");
    expect(of(row({ condition: { kind: "slipping", expectedAt: ago(30) } })).followUp).toBe("slipping");
    expect(of(row({ condition: { kind: "lost", expectedAt: ago(120) } })).id).toBe("winBack");
  });

  test("el cumpleaños va antes que el ritmo", () => {
    expect(of(row({ condition: { kind: "late", expectedAt: ago(5) } }), [], 3).id).toBe("birthday");
    expect(of(row(), [], 30).id).toBe("none");
  });

  test("a su ritmo no se le escribe; sin ritmo todavía, se espera", () => {
    expect(of(row()).cta).toBeNull();
    expect(of(row({ condition: { kind: "due", expectedAt: ago(1) } })).id).toBe("soon");
    expect(of(row({ condition: { kind: "learning", expectedAt: ago(-20) }, rhythmDays: null })).id).toBe("wait");
  });
});

describe("followUpLinkOf", () => {
  test("un momento lleva a Fidelización › Momentos y lo de recuperar a Seguimiento", () => {
    expect(followUpLinkOf("birthday")).toEqual({ path: "/fidelizacion/momentos?motivo=birthday", label: "book.next.goMoments" });
    expect(followUpLinkOf("late")).toEqual({ path: "/clientes/seguimiento?motivo=late", label: "book.next.goFollowUp" });
  });
});
